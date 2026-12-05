import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ApplicationIntegrationType,
  EmbedBuilder,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import ms, { type StringValue } from "ms";
import type { IInfraction } from "@/models/modlogs";
import ModlogsCol from "@/models/modlogs";
import ModlogsChannelCol from "@/models/modlogsChannel";

const data = new SlashCommandBuilder()
  .setName("timeout")
  .setDescription("Timeout a member from the server")
  .setIntegrationTypes(ApplicationIntegrationType.GuildInstall)
  .setContexts(InteractionContextType.Guild)
  .setDefaultMemberPermissions(PermissionFlagsBits.MuteMembers)
  .addUserOption((option) =>
    option.setName("member").setDescription("The member to timeout").setRequired(true),
  )
  .addStringOption((option) =>
    option
      .setName("duration")
      .setDescription("Timeout duration (30m, 1h, 1 day)")
      .setRequired(true),
  )
  .addStringOption((option) => option.setName("reason").setDescription("The reason for timeout"));

const DURATION_REGEX =
  /^(-?(?:\d+)?\.?\d+)\s*(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i;

function isStringValue(value: string): value is StringValue {
  return DURATION_REGEX.test(value.trim());
}

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  try {
    const { default: prettyMs } = await import("pretty-ms");

    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const targetUser = interaction.options.getUser("member", true);
    const rawDuration = interaction.options.getString("duration", true);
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
      await interaction.editReply("You can't timeout the server owner.");
      return;
    }

    // Check if it's a bot
    if (targetUser.bot) {
      await interaction.editReply("You can't timeout bots");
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
        "I can't timeout that user because they have the same/higher role than me.",
      );
      return;
    }

    // Check if not server owner && interaction.user's role is high enough
    const isExecutorOwner = executor.id === ownerId;
    if (!isExecutorOwner && targetRolePos >= executorRolePos) {
      await interaction.editReply(
        "You can't timeout that user because they have the same/higher role than you.",
      );
      return;
    }

    // Check duration input
    if (!isStringValue(rawDuration)) {
      await interaction.editReply(
        "Please provide a valid duration (e.g. `10m`, `1h`, `1d`, `1w`).",
      );
      return;
    }

    const msDuration = ms(rawDuration);

    if (Number.isNaN(msDuration)) {
      await interaction.editReply("Please provide a valid timeout duration");
      return;
    }

    if (msDuration < 5000 || msDuration > 2.419e9) {
      await interaction.editReply(
        "Timeout duration cannot be less than 5 seconds or more than 28 days",
      );
      return;
    }

    //// After Validation ////
    // Check if been timed out for final msg
    let finalMsg: string;

    if (targetMember.isCommunicationDisabled()) {
      // If user alrd timeout
      finalMsg = `${targetUser}'s timeout has been updated to ${prettyMs(msDuration, { verbose: true })}\nReason: ${reason}`;
    } else {
      // If user don't have timeout
      finalMsg = `${targetUser} was timed out for ${prettyMs(msDuration, { verbose: true })}\nReason: ${reason}`;
    }

    // Timeout the user
    await targetMember.timeout(msDuration, reason);

    // Save to Modlogs collection
    let currentCaseId = 1;
    try {
      const userRecordDoc = await ModlogsCol.findOne({
        guildId: guild.id,
        userId: targetUser.id,
      });

      if (userRecordDoc && userRecordDoc.infractions.length > 0) {
        currentCaseId =
          Math.max(...userRecordDoc.infractions.map((i: IInfraction) => i.caseId)) + 1;
      }

      await ModlogsCol.findOneAndUpdate(
        {
          guildId: guild.id,
          userId: targetUser.id,
        },
        {
          $push: {
            infractions: {
              caseId: currentCaseId,
              infractionType: "MUTE",
              reason: reason,
              moderatorId: interaction.user.id,
              duration: msDuration,
            },
          },
        },
        {
          upsert: true,
          returnDocument: "after",
        },
      );
    } catch (error) {
      console.error(`Failed to save to DB [mute]: ${error}`);
    }

    // Send msg to modlogs channel
    const modlogsChannel = await guild.channels.fetch(modlogsChannelDoc.channelId);

    if (modlogsChannel && modlogsChannel.isTextBased()) {
      const timeoutEmbed = new EmbedBuilder()
        .setTitle(`Member Timed Out | Case #${currentCaseId}`)
        .setColor("#ffa500")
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
            name: "Duration:",
            value: prettyMs(msDuration, { verbose: true }),
          },
          {
            name: "Reason:",
            value: reason,
          },
        )
        .setTimestamp();

      await modlogsChannel.send({ embeds: [timeoutEmbed] });
    }

    // Final reply message
    await interaction.editReply(finalMsg);
  } catch (error) {
    console.error(`There was an error when timeout: ${error}`);
    await interaction.editReply("There was an error trying to timeout this user.");
  }
}

export default {
  data,
  run,
};