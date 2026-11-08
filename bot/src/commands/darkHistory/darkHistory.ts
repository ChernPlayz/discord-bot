import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, EmbedBuilder, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import DarkHistoryChannelCol from "../../models/darkHistoryChannel";
import DarkHistoryLogsChannelCol from "../../models/darkHistoryLogsChannel";

const data = new SlashCommandBuilder()
  .setName("dark-history")
  .setDescription("Sends a dark history")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall
  )
  .setContexts(
    InteractionContextType.Guild
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ViewChannel)
  .addStringOption((option) =>
    option
      .setName("message")
      .setDescription("Your dark history message")
      .setRequired(true)
  )
  .addAttachmentOption((option) =>
    option
      .setName("attachment")
      .setDescription("Any attachment with your dark history message")
  )

async function run(client: Client, interaction: ChatInputCommandInteraction) {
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
    const darkHistoryChannelDoc = await DarkHistoryChannelCol.findOne({
      guildId: guild.id,
    });

    const darkHistoryLogsChannelDoc = await DarkHistoryLogsChannelCol.findOne({
      guildId: guild.id,
    });

    if (!darkHistoryChannelDoc) {
      await interaction.editReply("This server has not been configured with dark history channel yet.\nPlease use `/dark-history-config channel setup`");
      return;
    }

    if (!darkHistoryLogsChannelDoc) {
      await interaction.editReply("This server has not been configured with dark history logs channel yet.\nPlease use `/dark-history-config logs setup`");
      return;
    }

    // Send msg to dark history channel
    const darkHistoryChannel = 
      guild.channels.cache.get(darkHistoryChannelDoc.channelId) ||
      (await guild.channels.fetch(darkHistoryChannelDoc.channelId).catch(() => null));
    
    const darkHistoryLogsChannel = 
      guild.channels.cache.get(darkHistoryLogsChannelDoc.channelId) ||
      (await guild.channels.fetch(darkHistoryLogsChannelDoc.channelId).catch(() => null));
    
    if (darkHistoryChannel && darkHistoryChannel.isTextBased() && darkHistoryLogsChannel && darkHistoryLogsChannel.isTextBased()) {
      const darkHistoryEmbed = new EmbedBuilder()
        .setTitle(`Dark History by ???`)
        .setDescription(`${message}\n${attachment}`)
        .setColor("#000000")
        .setTimestamp();

      darkHistoryChannel.send({ embeds: [darkHistoryEmbed] })
    }

  } catch (error) {
    console.error(`There was an error when sending dark history: ${error}`);
    await interaction.editReply("There was an error trying to send dark history.");
  }
}

export default { 
  data,
  run,
}