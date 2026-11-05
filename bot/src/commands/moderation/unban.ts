import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import ModlogsChannelCol from "../../models/modlogsChannel";

const data = new SlashCommandBuilder()
  .setName("unban")
  .setDescription("Unbans a member from the server")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall
  )
  .setContexts(
    InteractionContextType.Guild
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
  .addStringOption((option) =>
    option
      .setName("user_id")
      .setDescription("The userId to unban")
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName("reason")
      .setDescription("The reason for unbanning")
  )

async function run(client: Client, interaction: ChatInputCommandInteraction) {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const userId = interaction.options.getString("user_id", true);
    const reason = interaction.options.getString("reason") || "No reason provided";
    
    // Check if configured with modlogs channel
    const modlogsChannelDoc = await ModlogsChannelCol.findOne({
      guildId: interaction.guildId!,
    });

    if (!modlogsChannelDoc) {
      await interaction.editReply("This server has not been configured with modlogs channel yet. Please use /modlogs-channel setup");
      return;
    }

    // Check owner
    if (userId === interaction.guild?.ownerId) {
      await interaction.editReply("You can't unban that user because they're the server owner.");
      return;
    }

    // Unban the user
    await interaction.guild?.members.unban(userId, reason);

    // Send msg to modlogs channel
    const modlogsChannel = 
      interaction.guild?.channels.cache.get(modlogsChannelDoc.channelId) ||
      await interaction.guild?.channels.fetch(modlogsChannelDoc.channelId).catch(() => null);
    
    if (modlogsChannel && modlogsChannel.isTextBased()) {
      await modlogsChannel.send(`Unbanned user with ID: ${userId} by ${interaction.user}\nReason: ${reason}`);
    }

    // Final reply message
    await interaction.editReply(`Successfully unbanned user with ID: ${userId}\nReason: ${reason}`);

  } catch (error) {
    console.error(`There was an error when unbanning: ${error}`);
    await interaction.editReply("There was an error trying to unban this user.");
  }
}

export default { 
  data,
  run,
}