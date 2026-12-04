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
  .setName("clearwarns")
  .setDescription("Clear all warnings of a member")
  .setIntegrationTypes(ApplicationIntegrationType.GuildInstall)
  .setContexts(InteractionContextType.Guild)
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addUserOption((option) =>
    option
      .setName("member")
      .setDescription("The member to clear all warnings from")
      .setRequired(true),
  )
  .addStringOption((option) =>
    option.setName("reason").setDescription("The reason for clearing all warnings"),
  );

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

    // Check if it's a bot
    if (targetUser.bot) {
      await interaction.editReply("You can't clear warnings from bots");
      return;
    }

    // Check if user has warnings
    const userRecordDoc = await ModlogsCol.findOne({
      guildId: guild.id,
      userId: targetUser.id,
    });

    if (!userRecordDoc || userRecordDoc.infractions.length === 0) {
      await interaction.editReply(`${targetUser} has no infractions in this server.`);
      return;
    }

    const warnings = userRecordDoc.infractions.filter(
      (infraction: IInfraction) => infraction.infractionType === "WARN",
    );
    const warningsCount = warnings.length;

    if (warningsCount === 0) {
      await interaction.editReply(`${targetUser} has no active warnings in this server.`);
      return;
    }

    // Filter out all "WARN" objects
    userRecordDoc.infractions = userRecordDoc.infractions.filter(
      (infraction: IInfraction) => infraction.infractionType !== "WARN",
    );

    await userRecordDoc.save();

    // Send msg to modlogs channel
    const modlogsChannel = await guild.channels.fetch(modlogsChannelDoc.channelId);

    if (modlogsChannel && modlogsChannel.isTextBased()) {
      const clearWarnsEmbed = new EmbedBuilder()
        .setTitle(`All Warnings Cleared`)
        .setColor("#5865F2")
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

      await modlogsChannel.send({ embeds: [clearWarnsEmbed] });
    }

    // Final reply message
    await interaction.editReply(
      `Successfully cleared ${warningsCount} warnings from ${targetUser}.`,
    );
  } catch (error) {
    console.error(`There was an error when clearing all warnings: ${error}`);
    await interaction.editReply("There was an error trying to clear all warnings from this user.");
  }
}

export default {
  data,
  run,
};