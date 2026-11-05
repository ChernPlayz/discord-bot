import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, EmbedBuilder, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import ModlogsCol, { IInfraction } from "../../models/modlogs";
import ModlogsChannelCol from "../../models/modlogsChannel";

const data = new SlashCommandBuilder()
  .setName("kick")
  .setDescription("Kicks a member from the server")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall
  )
  .setContexts(
    InteractionContextType.Guild
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
  .addUserOption((option) =>
    option
      .setName("member")
      .setDescription("The member to kick")
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName("reason")
      .setDescription("The reason for kicking")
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
      await interaction.editReply("You can't kick that user because they're the server owner.");
      return;
    }

    // Check role hierarchies
    const targetMemberRolePosition = targetMember.roles.highest.position; // Highest role of the user
    const requestMember = interaction.guild?.members.cache.get(interaction.user.id);
    const requestMemberRolePosition = requestMember?.roles.highest.position ?? 0; // Highest role of user running this cmd
    const botRolePosition = interaction.guild?.members.me?.roles.highest.position ?? 0; // Highest role of the bot

    if (targetMemberRolePosition >= requestMemberRolePosition) {
      await interaction.editReply("You can't kick that user because they have the same/higher role than you.");
      return;
    }

    if (targetMemberRolePosition >= botRolePosition) {
      await interaction.editReply("I can't kick that user because they have the same/higher role than me.");
      return;
    }

    // Kick the user
    await targetMember.kick(reason);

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
              infractionType: "KICK",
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
      console.error(`Failed to save to DB [kick]: ${error}`);
    }

    // Send msg to modlogs channel
    const modlogsChannel = 
      interaction.guild?.channels.cache.get(modlogsChannelDoc.channelId) ||
      await interaction.guild?.channels.fetch(modlogsChannelDoc.channelId).catch(() => null);
    
    if (modlogsChannel && modlogsChannel.isTextBased()) {
      const kickEmbed = new EmbedBuilder()
        .setTitle(`Member Kicked | Case #${currentCaseId}`)
        .setColor("#ffff00")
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

      await modlogsChannel.send({ embeds: [kickEmbed] });
    }

    // Final reply message
    await interaction.editReply(`${targetMemberInput} was kicked from the server\nReason: ${reason}`);

  } catch (error) {
    console.error(`There was an error when kicking: ${error}`);
    await interaction.editReply("There was an error trying to kick this user.");
  }
}

export default { 
  data,
  run,
}