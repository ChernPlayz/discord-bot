import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, EmbedBuilder, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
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
    
    // Get guild
    const guild = interaction.guild;
    if (!guild) return;

    // Check if configured with modlogs channel
    const modlogsChannelDoc = await ModlogsChannelCol.findOne({
      guildId: guild.id,
    });

    if (!modlogsChannelDoc) {
      await interaction.editReply("This server has not been configured with modlogs channel yet. Please use /modlogs-channel setup");
      return;
    }

    // Fetch targetUser
    const targetUser = await client.users.fetch(userId).catch(() => null);
    if (!targetUser) {
      await interaction.editReply("Invalid User ID or user not found.");
      return;
    }

    // Check if it's server owner
    const ownerId = guild.ownerId || (await guild.fetch()).ownerId;
    if (targetUser.id === ownerId) {
      await interaction.editReply("You can't unban the server owner.");
      return;
    }

    // Check if it's a bot
    if (targetUser.bot) {
      await interaction.editReply("You can't unban bots.");
      return;
    }
    
    // Check if the user is actually banned in the server before unbanning
    const ban = await guild.bans.fetch(targetUser.id).catch(() => null);
    if (!ban) {
      await interaction.editReply("That user is not currently banned in this server.");
      return;
    }

    //// After Validation ////
    // Unban the user
    await guild.members.unban(userId, reason);

    // Send msg to modlogs channel
    const modlogsChannel = 
      guild.channels.cache.get(modlogsChannelDoc.channelId) ||
      (await guild.channels.fetch(modlogsChannelDoc.channelId).catch(() => null));
    
    if (modlogsChannel && modlogsChannel.isTextBased()) {
      const unbanEmbed = new EmbedBuilder()
        .setTitle("Member Unbanned")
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

      await modlogsChannel.send({ embeds: [unbanEmbed] });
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