import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, EmbedBuilder, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import ModlogsCol, { IInfraction } from "../../models/modlogs";
import ModlogsChannelCol from "../../models/modlogsChannel";

const data = new SlashCommandBuilder()
  .setName("ban")
  .setDescription("Bans a member from the server")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall
  )
  .setContexts(
    InteractionContextType.Guild
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
  .addUserOption((option) =>
    option
      .setName("member")
      .setDescription("The member to ban")
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName("reason")
      .setDescription("The reason for banning")
  )

async function run(client: Client, interaction: ChatInputCommandInteraction) {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const targetMemberInput = interaction.options.getUser("member", true);
    const reason = interaction.options.getString("reason") || "No reason provided";

    // Check if configured with modlogs channel
    const modlogsChannelDoc = await ModlogsChannelCol.findOne({
      guildId: interaction.guildId!,
    });

    if (!modlogsChannelDoc) {
      await interaction.editReply("This server has not been configured with modlogs channel yet. Please use /modlogs-channel setup");
      return;
    }

    // Check target member
    const targetMember = await interaction.guild?.members.fetch(targetMemberInput.id);

    if (!targetMember) {
      await interaction.editReply("That user doesn't exit in this server.");
      return;
    }

    if (targetMember.id === interaction.guild?.ownerId) {
      await interaction.editReply("You can't ban that user because they're the server owner.");
      return;
    }

    // Check role hierarchies
    const targetMemberRolePosition = targetMember.roles.highest.position; // Highest role of the user
    const requestMember = interaction.guild?.members.cache.get(interaction.user.id) ?? await interaction.guild?.members.fetch(interaction.user.id); // Get interaction.user
    const requestMemberRolePosition = requestMember?.roles.highest.position ?? 0; // Highest role of user running this cmd
    const botRolePosition = interaction.guild?.members.me?.roles.highest.position ?? 0; // Highest role of the bot

    // Check if bot's role is high enough
    if (targetMemberRolePosition >= botRolePosition) {
      await interaction.editReply("I can't ban that user because they have the same/higher role than me.");
      return;
    }

    // Check if not owner
    const isOwner = interaction.guild?.ownerId === interaction.user.id;
    if (!isOwner) {
      // Check if target's role is high/equal to interaction.user's role
      if (targetMemberRolePosition >= requestMemberRolePosition) {
        await interaction.editReply("You can't ban that user because they have the same/higher role than you.");
        return;
      }
    }

    // Ban the user
    await targetMember.ban({ reason });

    // Save to Modlogs collection
    let currentCaseId = -1;
    try {
      const userRecordDoc = await ModlogsCol.findOne({
        guildId: interaction.guildId!,
        userId: targetMember.id,
      });

      currentCaseId = userRecordDoc && userRecordDoc.infractions.length > 0
        ? Math.max(...userRecordDoc.infractions.map((i: IInfraction) => i.caseId)) + 1
        : 1;

      await ModlogsCol.findOneAndUpdate(
        {
          guildId: interaction.guildId,
          userId: targetMemberInput.id,
        },
        {
          $push: {
            infractions: {
              caseId: currentCaseId,
              infractionType: "BAN",
              reason: reason,
              moderatorId: interaction.user.id,
            },
          },
        },
        {
          upsert: true,
          returnDocument: "after",
        },
      );
      
    } catch (error) {
      console.error(`Failed to save to DB [ban]: ${error}`);
    }

    // Send msg to modlogs channel
    const modlogsChannel = 
      interaction.guild?.channels.cache.get(modlogsChannelDoc.channelId) ||
      await interaction.guild?.channels.fetch(modlogsChannelDoc.channelId).catch(() => null);
    
    if (modlogsChannel && modlogsChannel.isTextBased()) {
      const banEmbed = new EmbedBuilder()
        .setTitle(`Member Banned | Case #${currentCaseId}`)
        .setColor("#ff0000")
        .addFields(
          {
            name: "User:",
            value: `${targetMemberInput} \`${targetMemberInput.id}\``,
          },
          {
            name: "Moderator:",
            value: `${interaction.user}`,
          },
          {
            name: "Reason:",
            value: reason,
          },
        )
        .setTimestamp();

      await modlogsChannel.send({ embeds: [banEmbed] });
    }

    // Final reply message
    await interaction.editReply(`${targetMemberInput} was banned from the server\nReason: ${reason}`);

  } catch (error) {
    console.error(`There was an error when banning: ${error}`);
    await interaction.editReply("There was an error trying to ban this user.");
  }
}

export default { 
  data,
  run,
}