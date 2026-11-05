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

    if (!channelExistsInDB) {
      await interaction.editReply(`This channel has not been configured for modlogs`);
      return;
    }

    try {
      await ModlogsChannelCol.findOneAndDelete(query);
      await interaction.editReply(`Remove ${targetChannel} from viewing moderation logs.`);

    } catch (error) {
      await interaction.editReply(`Database error. Please try again in a moment.`);
      console.error(`DB error in ${__filename}:\n${error}`);
    }

  } catch (error) {
    console.error(`There was an error when removing modlogs channel: ${error}`);
    await interaction.editReply("There was an error trying to remove modlogs channel.");
  }
}