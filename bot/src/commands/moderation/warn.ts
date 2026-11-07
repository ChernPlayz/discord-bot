import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, EmbedBuilder, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import ModlogsCol, { IInfraction } from "../../models/modlogs";
import ModlogsChannelCol from "../../models/modlogsChannel";

const data = new SlashCommandBuilder()
  .setName("warn")
  .setDescription("Warns a member from the server")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall
  )
  .setContexts(
    InteractionContextType.Guild
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addUserOption((option) =>
    option
      .setName("member")
      .setDescription("The member to warn")
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName("reason")
      .setDescription("The reason for warn")
  )

async function run(client: Client, interaction: ChatInputCommandInteraction) {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const targetMemberInput = interaction.options.getUser("member", true);
    const reason= interaction.options.getString("reason") || "No reason provided";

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
      await interaction.editReply("You can't warn that user because they're the server owner.");
      return;
    }

    // Check role hierarchies
    const targetMemberRolePosition = targetMember.roles.highest.position; // Highest role of the user
    const requestMember = interaction.guild?.members.cache.get(interaction.user.id) ?? await interaction.guild?.members.fetch(interaction.user.id); // Get interaction.user
    const requestMemberRolePosition = requestMember?.roles.highest.position ?? 0; // Highest role of user running this cmd
    const botRolePosition = interaction.guild?.members.me?.roles.highest.position ?? 0; // Highest role of the bot

    // Check if bot's role is high enough
    if (targetMemberRolePosition >= botRolePosition) {
      await interaction.editReply("I can't warn that user because they have the same/higher role than me.");
      return;
    }

    // Check if not owner
    const isOwner = interaction.guild?.ownerId === interaction.user.id;
    if (!isOwner) {
      // Check if target's role is high/equal to interaction.user's role
      if (targetMemberRolePosition >= requestMemberRolePosition) {
        await interaction.editReply("You can't warn that user because they have the same/higher role than you.");
        return;
      }
    }

    // Warn the user
    // Save to Modlogs collection
    let currentCaseId = -1;
    let userRecordDoc;
    try {
      const existingUserRecordDoc = await ModlogsCol.findOne({
        guildId: interaction.guildId!,
        userId: targetMember.id,
      });

      currentCaseId = existingUserRecordDoc && existingUserRecordDoc.infractions.length > 0
        ? Math.max(...existingUserRecordDoc.infractions.map((i: IInfraction) => i.caseId)) + 1
        : 1;

      userRecordDoc = await ModlogsCol.findOneAndUpdate(
        {
          guildId: interaction.guildId,
          userId: targetMemberInput.id,
        },
        {
          $push: {
            infractions: {
              caseId: currentCaseId,
              infractionType: "WARN",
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
      console.error(`Failed to save to DB [warn]: ${error}`);
    }

    // Check if 3 warns = ban
    const totalWarns = userRecordDoc 
      ? userRecordDoc.infractions.filter((i: IInfraction) => i.infractionType === "WARN").length 
      : 1;
    const modlogsChannel = 
      interaction.guild?.channels.cache.get(modlogsChannelDoc.channelId) ||
      await interaction.guild?.channels.fetch(modlogsChannelDoc.channelId).catch(() => null);
    
    // 3 warns = ban
    if (totalWarns >= 3) {
      const banReason = `Reached 3 warnings.`;

      // Ban member
      await targetMember.ban({ reason: banReason });

      // Send embed
      if (modlogsChannel && modlogsChannel.isTextBased()) {
        const autoBanEmbed = new EmbedBuilder()
        .setTitle(`Automatic Ban`)
        .setColor("#ff0000")
        .setDescription(`${targetMemberInput} was automatically banned after reaching 3 warnings or above.`)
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

        await modlogsChannel.send({ embeds: [autoBanEmbed] });
      }
    }

    // Send normal embed
    if (modlogsChannel && modlogsChannel.isTextBased()) {
      const warnEmbed = new EmbedBuilder()
        .setTitle(`Member Warned | Case #${currentCaseId} | Warning #${totalWarns}`)
        .setColor("#8c00ff")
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

      await modlogsChannel.send({ embeds: [warnEmbed] });
    }

    // Final reply message
    await interaction.editReply(`
      ${targetMemberInput} was warned (Warning #${totalWarns})\nReason: ${reason}\n${totalWarns >= 3 ? `This user is banned for reaching 3 warnings or above` : ""}`)

  } catch (error) {
    console.error(`There was an error when warning: ${error}`);
    await interaction.editReply("There was an error trying to warn this user.");
  }
}

export default { 
  data,
  run,
}