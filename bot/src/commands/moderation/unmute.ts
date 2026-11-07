import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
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
    const targetMemberInput = interaction.options.getUser("member", true);
    const reason= interaction.options.getString("reason") || "No reason provided";

    // Check if configured with modlogs channel
    const modlogsChannelDoc = await ModlogsChannelCol.findOne({
      guildId: interaction.guildId!,
    });

    if (!modlogsChannelDoc) {
      await interaction.editReply("This server has not been configured with modlogs channel yet. Please use /modlogs-channel setup");
      return;
    }

    // Check target member
    const targetMember = await interaction.guild?.members.fetch(targetMemberInput.id);

    if (!targetMember) {
      await interaction.editReply("That user doesn't exit in this server.");
      return;
    }

    if (targetMember.id === interaction.guild?.ownerId) {
      await interaction.editReply("You can't unmute that user because they're the server owner.");
      return;
    }

    // Check role hierarchies
    const targetMemberRolePosition = targetMember.roles.highest.position; // Highest role of the user
    const requestMember = interaction.guild?.members.cache.get(interaction.user.id) ?? await interaction.guild?.members.fetch(interaction.user.id); // Get interaction.user
    const requestMemberRolePosition = requestMember?.roles.highest.position ?? 0; // Highest role of user running this cmd
    const botRolePosition = interaction.guild?.members.me?.roles.highest.position ?? 0; // Highest role of the bot

    // Check if bot's role is high enough
    if (targetMemberRolePosition >= botRolePosition) {
      await interaction.editReply("I can't unmute that user because they have the same/higher role than me.");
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
      await interaction.editReply(`${targetMemberInput} don't have timeout`);
      return;
    }

    // Unmute the user
    await targetMember.timeout(null, reason);

    // Send msg to modlogs channel
    const modlogsChannel = 
      interaction.guild?.channels.cache.get(modlogsChannelDoc.channelId) ||
      await interaction.guild?.channels.fetch(modlogsChannelDoc.channelId).catch(() => null);
    
    if (modlogsChannel && modlogsChannel.isTextBased()) {
      await modlogsChannel.send(`Unmuted ${targetMemberInput} by ${interaction.user}\nReason: ${reason}`);
    }

    // Final reply message
    await interaction.editReply(`${targetMemberInput} was unmuted\nReason: ${reason}`);

  } catch (error) {
    console.error(`There was an error when unmuting: ${error}`);
    await interaction.editReply("There was an error trying to unmute this user.");
  }
}

export default { 
  data,
  run,
}