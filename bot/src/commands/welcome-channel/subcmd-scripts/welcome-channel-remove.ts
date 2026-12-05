import type { ChatInputCommandInteraction } from "discord.js";
import { MessageFlags } from "discord.js";
import WelcomeChannelCol from "@/models/welcomeChannel";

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
    const channelExistsDoc = await WelcomeChannelCol.findOne({
      guildId: guild.id,
    });

    if (!channelExistsDoc) {
      await interaction.editReply("This server has not been configured for welcome messages.");
      return;
    }

    // If guild have configed channel / the doc exists, check if removing right channel
    if (targetChannel.id !== channelExistsDoc.channelId) {
      await interaction.editReply(
        `<#${channelExistsDoc.channelId}> is currently configured as welcome channel, not <#${targetChannel.id}>.`,
      );
      return;
    }

    // After validation, remove channel
    try {
      await WelcomeChannelCol.findOneAndDelete({
        guildId: guild.id,
      });
      await interaction.editReply(
        `Removed <#${targetChannel.id}> from receiving welcome messages.`,
      );
    } catch (error) {
      await interaction.editReply(`Database error. Please try again in a moment.`);
      console.error(`DB error in ${__filename}:\n${error}`);
    }
  } catch (error) {
    console.error(`There was an error when removing welcome channel: ${error}`);
    await interaction.editReply("There was an error trying to remove welcome channel.");
  }
};