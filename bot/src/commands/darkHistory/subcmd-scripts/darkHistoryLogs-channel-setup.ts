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

    // Check if welcome channel exist in DB
    const channelExistsInDB = await DarkHistoryLogsChannelCol.findOne({
      guildId: guild.id,
    });

    if (channelExistsInDB) {
      await interaction.editReply(
        `<#${channelExistsInDB.channelId}> has already been configured as welcome channel.`,
      );
      return;
    }

    // If not exist, save new dark history channel config
    try {
      await DarkHistoryLogsChannelCol.create({
        guildId: guild.id,
        channelId: targetChannel.id,
      });
      await interaction.editReply(`Configured <#${targetChannel.id}> to send dark history embeds.`);
    } catch (error) {
      await interaction.editReply(`Database error. Please try again in a moment.`);
      console.error(`DB error in ${__filename}:\n${error}`);
    }
  } catch (error) {
    console.error(`There was an error when setting up dark history channel: ${error}`);
    await interaction.editReply("There was an error trying to set up dark history channel.");
  }
};