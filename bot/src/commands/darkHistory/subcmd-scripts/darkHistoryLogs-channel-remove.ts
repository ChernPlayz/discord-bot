import type { ChatInputCommandInteraction } from "discord.js";
import { MessageFlags } from "discord.js";
import DarkHistoryLogsChannelCol from "@/models/darkHistoryLogsChannel";

export default async (interaction: ChatInputCommandInteraction) => {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const targetChannel = interaction.options.getChannel("channel", true);

    // Get guild
    const guild = interaction.guild;
    if (!guild) return;

    // Check if dark history channel exist in DB
    const channelExistsDoc = await DarkHistoryLogsChannelCol.findOne({
      guildId: guild.id,
    });

    if (!channelExistsDoc) {
      await interaction.editReply("This server has not been configured for dark history logging.");
      return;
    }

    // If guild have configed channel / the doc exists, check if removing right channel
    if (targetChannel.id !== channelExistsDoc.channelId) {
      await interaction.editReply(
        `<#${channelExistsDoc.channelId}> is currently configured as dark history logs channel, not <#${targetChannel.id}>.`,
      );
      return;
    }

    // After validation, remove channel
    try {
      await DarkHistoryLogsChannelCol.findOneAndDelete({
        guildId: guild.id,
      });
      await interaction.editReply(`Removed <#${targetChannel.id}> from sending dark history.`);
    } catch (error) {
      await interaction.editReply(`Database error. Please try again in a moment.`);
      console.error(`DB error in ${__filename}:\n${error}`);
    }
  } catch (error) {
    console.error(`There was an error when removing dark history channel: ${error}`);
    await interaction.editReply("There was an error trying to remove dark history channel.");
  }
};