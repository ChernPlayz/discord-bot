import type { ChatInputCommandInteraction } from "discord.js";
import { MessageFlags } from "discord.js";
import WelcomeChannelCol from "@/models/welcomeChannel";

export default async (interaction: ChatInputCommandInteraction) => {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const targetChannel = interaction.options.getChannel("channel", true);
    const customMsg = interaction.options.getString("custom-message");

    // Get guild
    const guild = interaction.guild;
    if (!guild) return;

    // Check if welcome channel exist in DB
    const channelExistsInDB = await WelcomeChannelCol.findOne({
      guildId: guild.id,
    });

    if (channelExistsInDB) {
      await interaction.editReply(
        `<#${channelExistsInDB.channelId}> has already been configured as welcome channel.`,
      );
      return;
    }

    // If not exist, save new welcome channel config
    try {
      await WelcomeChannelCol.create({
        guildId: guild.id,
        channelId: targetChannel.id,
        customMessage: customMsg ?? undefined,
      });
      await interaction.editReply(`Configured <#${targetChannel.id}> to receive welcome messages.`);
    } catch (error) {
      await interaction.editReply(`Database error. Please try again in a moment.`);
      console.error(`DB error in ${__filename}:\n${error}`);
    }
  } catch (error) {
    console.error(`There was an error when setting up welcome channel: ${error}`);
    await interaction.editReply("There was an error trying to set up welcome channel.");
  }
};