import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ApplicationIntegrationType,
  EmbedBuilder,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import type { IInfraction } from "@/models/modlogs";
import ModlogsCol from "@/models/modlogs";
import ModlogsChannelCol from "@/models/modlogsChannel";

const data = new SlashCommandBuilder()
  .setName("warn")
  .setDescription("Warns a member from the server")
  .setIntegrationTypes(ApplicationIntegrationType.GuildInstall)
  .setContexts(InteractionContextType.Guild)
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addUserOption((option) =>
    option.setName("member").setDescription("The member to warn").setRequired(true),
  )
  .addStringOption((option) => option.setName("reason").setDescription("The reason for warn"));

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const targetUser = interaction.options.getUser("member", true);
    const reason = interaction.options.getString("reason") || "No reason provided";

    // Get guild
    const guild = interaction.guild;
    if (!guild) return;

    // Check if configured with modlogs channel
    const modlogsChannelDoc = await ModlogsChannelCol.findOne({
      guildId: guild.id,
    });

    if (!modlogsChannelDoc) {
      await interaction.editReply(
        "This server has not been configured with modlogs channel yet. Please use /modlogs-channel setup",
      );
      return;
    }

    // Check if user exist
    const targetMember = await guild.members.fetch(targetUser.id).catch(() => null);
    if (!targetMember) {
      await interaction.editReply("That user doesn't exit in this server.");
      return;
    }

    // Check if it's server owner
    const ownerId = guild.ownerId || (await guild.fetch()).ownerId;
    if (targetMember.id === ownerId) {
      await interaction.editReply("You can't warn the server owner.");
      return;
    }

    // Check if it's a bot
    if (targetUser.bot) {
      await interaction.editReply("You can't warn bots");
      return;
    }

    // Check role hierarchies
    const targetRolePos = targetMember.roles.highest.position; // Highest role of the user

    const executor = await guild.members.fetch(interaction.user.id); // Get interaction.user
    const executorRolePos = executor.roles.highest.position; // Highest role of user running this cmd

    const me = guild.members.me || (await guild.members.fetchMe()); // Get bot
    const botRolePos = me.roles.highest.position; // Highest role of the bot

    // Check if bot's role is high enough
    if (targetRolePos >= botRolePos && targetRolePos > 0) {
      await interaction.editReply(
        "I can't warn that user because they have the same/higher role than me.",
      );
      return;
    }

    // Check if not server owner && interaction.user's role is high enough
    const isExecutorOwner = executor.id === ownerId;
    if (!isExecutorOwner && targetRolePos >= executorRolePos) {
      await interaction.editReply(
        "You can't warn that user because they have the same/higher role than you.",
      );
      return;
    }

    //// After Validation ////
    // Warn the user
    // Save to Modlogs collection
    let currentCaseId = 1;
    let userRecordDoc;
    try {
      const existingUserRecordDoc = await ModlogsCol.findOne({
        guildId: guild.id,
        userId: targetUser.id,
      });

      if (existingUserRecordDoc && existingUserRecordDoc.infractions.length > 0) {
        currentCaseId =
          Math.max(...existingUserRecordDoc.infractions.map((i: IInfraction) => i.caseId)) + 1;
      }

      userRecordDoc = await ModlogsCol.findOneAndUpdate(
        {
          guildId: guild.id,
          userId: targetUser.id,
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

    const modlogsChannel = await guild.channels.fetch(modlogsChannelDoc.channelId);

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
          .setDescription(
            `${targetUser} was automatically banned after reaching 3 warnings or above.`,
          )
          .addFields(
            {
              name: "User:",
              value: `${targetUser} \`${targetUser.id}\``,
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
            value: `${targetUser} \`${targetUser.id}\``,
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
    await interaction.editReply(
      `${targetUser} was warned (Warning #${totalWarns})\nReason: ${reason}\n${totalWarns >= 3 ? `This user is banned for reaching 3 warnings or above` : ""}`,
    );
  } catch (error) {
    console.error(`There was an error when warning: ${error}`);
    await interaction.editReply("There was an error trying to warn this user.");
  }
}

export default {
  data,
  run,
};