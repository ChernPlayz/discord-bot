import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, EmbedBuilder, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import ModlogsChannelCol from "../../models/modlogsChannel";

const data = new SlashCommandBuilder()
  .setName("unmute")
  .setDescription("Unmute a member that has been timeout")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall
  )
  .setContexts(
    InteractionContextType.Guild
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.MuteMembers)
  .addUserOption((option) =>
    option
      .setName("member")
      .setDescription("The member to unmute")
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName("reason")
      .setDescription("The reason for unmute")
  )

async function run(client: Client, interaction: ChatInputCommandInteraction) {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const targetUser = interaction.options.getUser("member", true);
    const reason= interaction.options.getString("reason") || "No reason provided";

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

    // Check if user exist
    const targetMember = await guild.members.fetch(targetUser.id).catch(() => null);
    if (!targetMember) {
      await interaction.editReply("That user doesn't exit in this server.");
      return;
    }

    // Check if it's server owner
    const ownerId = guild.ownerId || (await guild.fetch()).ownerId;
    if (targetMember.id === ownerId) {
      await interaction.editReply("You can't unmute the server owner.");
      return;
    }

    // Check if it's a bot
    if (targetUser.bot) {
      await interaction.editReply("You can't unmute bots");
      return;
    }

    // Check role hierarchies
    const targetRolePos = targetMember.roles.highest.position; // Highest role of the user
    
    const executor = await guild.members.fetch(interaction.user.id); // Get interaction.user
    const executorRolePos = executor.roles.highest.position; // Highest role of user running this cmd
    
    const me = guild.members.me || (await guild.members.fetchMe()); // Get bot
    const botRolePos = me.roles.highest.position; // Highest role of the bot

    // Check if bot's role is high enough
    if (targetRolePos >= botRolePos && targetRolePos > 0) {
      await interaction.editReply("I can't unmute that user because they have the same/higher role than me.");
      return;
    }

    // Check if not server owner && interaction.user's role is high enough
    const isExecutorOwner = executor.id === ownerId;
    if (!isExecutorOwner && targetRolePos >= executorRolePos) {
      await interaction.editReply("You can't unmute that user because they have the same/higher role than you.");
      return;
    }

    // Check if not owner
    const isOwner = interaction.guild?.ownerId === interaction.user.id;
    if (!isOwner) {
      // Check if target's role is high/equal to interaction.user's role
      if (targetMemberRolePosition >= requestMemberRolePosition) {
        await interaction.editReply("You can't unmute that user because they have the same/higher role than you.");
        return;
      }
    }

    // Check if been timed out
    if (!targetMember.isCommunicationDisabled()) {
      // If user don't have timeout
      await interaction.editReply(`${targetUser} don't have timeout`);
      return;
    }

    //// After Validation ////
    // Unmute the user
    await targetMember.timeout(null, reason);

    // Send msg to modlogs channel
    const modlogsChannel = 
      guild.channels.cache.get(modlogsChannelDoc.channelId) ||
      (await guild.channels.fetch(modlogsChannelDoc.channelId).catch(() => null));
    
    if (modlogsChannel && modlogsChannel.isTextBased()) {
      const unmuteEmbed = new EmbedBuilder()
        .setTitle("Member Unmuted")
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
      
      await modlogsChannel.send({ embeds: [unmuteEmbed] });
    }

    // Final reply message
    await interaction.editReply(`${targetUser} was unmuted\nReason: ${reason}`);

  } catch (error) {
    console.error(`There was an error when unmuting: ${error}`);
    await interaction.editReply("There was an error trying to unmute this user.");
  }
}

export default { 
  data,
  run,
}