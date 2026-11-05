import { ChatInputCommandInteraction, MessageFlags } from "discord.js";
import ModlogsChannelCol from "../../../models/modlogsChannel"

export default async (interaction: ChatInputCommandInteraction) => {
  try {
    const targetChannel = interaction.options.getChannel("channel", true);

    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    const query = {
      guildId: interaction.guildId!,
      channelId: targetChannel.id,
    };

    const channelExistsInDB = await ModlogsChannelCol.exists(query);

    if (channelExistsInDB) {
      await interaction.editReply(`This channel has already been configured for modlogs`);
      return;
    }

    try {
      await ModlogsChannelCol.create(query);
      await interaction.editReply(`Configured ${targetChannel} to view moderation logs.`);

    } catch (error) {
      await interaction.editReply(`Database error. Please try again in a moment.`);
      console.error(`DB error in ${__filename}:\n${error}`);
    }

  } catch (error) {
    console.error(`There was an error when setting up modlogs channel: ${error}`);
    await interaction.editReply("There was an error trying to set up modlogs channel.");
  }
}