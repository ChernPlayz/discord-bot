import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, EmbedBuilder, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder, User } from "discord.js";
import ModlogsCol, { IInfraction } from "../../models/modlogs";
import ModlogsChannelCol from "../../models/modlogsChannel";

const data = new SlashCommandBuilder()
  .setName("kick")
  .setDescription("Kicks a member from the server")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall
  )
  .setContexts(
    InteractionContextType.Guild
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
  .addUserOption((option) =>
    option
      .setName("member")
      .setDescription("The member to kick")
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName("reason")
      .setDescription("The reason for kicking")
  )

async function run(client: Client, interaction: ChatInputCommandInteraction) {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const targetUser = interaction.options.getUser("member", true);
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

    // Check if user exist
    const targetMember = await guild.members.fetch(targetUser.id).catch(() => null);
    if (!targetMember) {
      await interaction.editReply("That user doesn't exit in this server.");
      return;
    }

    // Check if it's server owner
    const ownerId = guild.ownerId || (await guild.fetch()).ownerId;
    if (targetMember.id === ownerId) {
      await interaction.editReply("You can't kick the server owner.");
      return;
    }

    // Check if it's a bot
    if (targetUser.bot) {
      await interaction.editReply("You can't kick bots");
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
      await interaction.editReply("I can't kick that user because they have the same/higher role than me.");
      return;
    }

    // Check if not server owner && interaction.user's role is high enough
    const isExecutorOwner = executor.id === ownerId;
    if (!isExecutorOwner && targetRolePos >= executorRolePos) {
      await interaction.editReply(`You can't kick that user because they have the same/higher role than you.aasdasd`);
      return;
    }

    //// After Validation ////
    // Kick the user
    await targetMember.kick(reason);

    // Save to Modlogs collection
    let currentCaseId = 1;
    try {
      const userRecordDoc = await ModlogsCol.findOne({
        guildId: guild.id,
        userId: targetUser.id,
      });

      if (userRecordDoc && userRecordDoc.infractions.length > 0) {
        currentCaseId = Math.max(...userRecordDoc.infractions.map((i: IInfraction) => i.caseId)) + 1
      }

      await ModlogsCol.findOneAndUpdate(
        {
          guildId: guild.id,
          userId: targetUser.id,
        },
        {
          $push: {
            infractions: {
              caseId: currentCaseId,
              infractionType: "KICK",
              reason: reason,
              moderatorId: interaction.user.id,
            },
          },
        },
        {
          upsert: true,
          returnDocument: "after",
        },
      );
      
    } catch (error) {
      console.error(`Failed to save to DB [kick]: ${error}`);
    }

    // Send msg to modlogs channel
    const modlogsChannel = 
      guild.channels.cache.get(modlogsChannelDoc.channelId) ||
      (await guild.channels.fetch(modlogsChannelDoc.channelId).catch(() => null));
    
    if (modlogsChannel && modlogsChannel.isTextBased()) {
      const kickEmbed = new EmbedBuilder()
        .setTitle(`Member Kicked | Case #${currentCaseId}`)
        .setColor("#ffff00")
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

      await modlogsChannel.send({ embeds: [kickEmbed] });
    }

    // Final reply message
    await interaction.editReply(`${targetUser} was kicked from the server\nReason: ${reason}`);

  } catch (error) {
    console.error(`There was an error when kicking: ${error}`);
    await interaction.editReply("There was an error trying to kick this user.");
  }
}

export default { 
  data,
  run,
}