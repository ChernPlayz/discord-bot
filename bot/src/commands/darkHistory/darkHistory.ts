import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ApplicationIntegrationType,
  EmbedBuilder,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import DarkHistoryChannelCol from "@/models/darkHistoryChannel";
import DarkHistoryLogsChannelCol from "@/models/darkHistoryLogsChannel";

const data = new SlashCommandBuilder()
  .setName("dark-history")
  .setDescription("Sends a dark history")
  .setIntegrationTypes(ApplicationIntegrationType.GuildInstall)
  .setContexts(InteractionContextType.Guild)
  .setDefaultMemberPermissions(PermissionFlagsBits.ViewChannel)
  .addStringOption((option) =>
    option.setName("message").setDescription("Your dark history message").setRequired(true),
  )
  .addAttachmentOption((option) =>
    option.setName("attachment").setDescription("Any attachment with your dark history message"),
  );

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const message = interaction.options.getString("message", true);
    const attachment = interaction.options.getAttachment("attachment");

    // Get guild
    const guild = interaction.guild;
    if (!guild) return;

    // Check if configured with darkHistory and darkHistoryLogs channel
    const [darkHistoryChannelDoc, darkHistoryLogsChannelDoc] = await Promise.all([
      DarkHistoryChannelCol.findOne({ guildId: guild.id }),
      DarkHistoryLogsChannelCol.findOne({ guildId: guild.id }),
    ]);

    if (!darkHistoryChannelDoc) {
      await interaction.editReply(
        "This server has not been configured with dark history channel yet.\nPlease use `/dark-history-config channel setup`",
      );
      return;
    }

    if (!darkHistoryLogsChannelDoc) {
      await interaction.editReply(
        "This server has not been configured with dark history logs channel yet.\nPlease use `/dark-history-config logs setup`",
      );
      return;
    }

    // Send msg to dark history channel
    const [darkHistoryChannel, darkHistoryLogsChannel] = await Promise.all([
      guild.channels.fetch(darkHistoryChannelDoc.channelId),
      guild.channels.fetch(darkHistoryLogsChannelDoc.channelId),
    ]);

    if (
      darkHistoryChannel &&
      darkHistoryChannel.isTextBased() &&
      darkHistoryLogsChannel &&
      darkHistoryLogsChannel.isTextBased()
    ) {
      // Send dark history embed
      const darkHistoryEmbed = new EmbedBuilder()
        .setTitle(`Dark History by ???`)
        .setDescription(message)
        .setColor("#41424C")
        .setTimestamp();

      if (attachment && attachment.contentType?.startsWith("image/")) {
        darkHistoryEmbed.setImage(attachment.url);
      } else if (attachment) {
        darkHistoryEmbed.addFields({
          name: "Attachment:",
          value: `[${attachment?.name}](${attachment?.url})`,
        });
      }

      const darkHistoryLogsEmbed = new EmbedBuilder()
        .setTitle(`Dark History Logged`)
        .setDescription(message)
        .setColor("#5865F2")
        .addFields({
          name: "Sender:",
          value: `${interaction.user} \`${interaction.user.id}\``,
        })
        .setTimestamp();

      if (attachment) {
        darkHistoryLogsEmbed.addFields({
          name: "Attachment URL:",
          value: `[${attachment.name}](${attachment.url})`,
        });
      }

      await darkHistoryChannel.send({ embeds: [darkHistoryEmbed] });
      await darkHistoryLogsChannel.send({ embeds: [darkHistoryLogsEmbed] });

      // Final reply message
      await interaction.editReply("Your dark history has been sent anonymously.");
    }
  } catch (error) {
    console.error(`There was an error when sending dark history: ${error}`);
    await interaction.editReply("There was an error trying to send dark history.");
  }
}

export default {
  data,
  run,
};