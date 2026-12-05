import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ApplicationIntegrationType,
  EmbedBuilder,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import type { IInfraction } from "@/models/modlogs";
import ModlogsCol from "@/models/modlogs";

const data = new SlashCommandBuilder()
  .setName("modlogs")
  .setDescription("Check the modlogs of a user")
  .setIntegrationTypes(ApplicationIntegrationType.GuildInstall)
  .setContexts(InteractionContextType.Guild)
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addUserOption((option) =>
    option.setName("member").setDescription("The member to view").setRequired(true),
  )
  .addStringOption((option) =>
    option
      .setName("type")
      .setDescription("The infraction type to view")
      .setRequired(true)
      .setChoices(
        {
          name: "All",
          value: "ALL",
        },
        {
          name: "Ban",
          value: "BAN",
        },
        {
          name: "Kick",
          value: "KICK",
        },
        {
          name: "Mute",
          value: "MUTE",
        },
        {
          name: "Warn",
          value: "WARN",
        },
      ),
  );

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const targetUser = interaction.options.getUser("member", true);
    const type = interaction.options.getString("type", true);

    // Get guild
    const guild = interaction.guild;
    if (!guild) return;

    // Check if user exist
    const targetMember = await guild.members.fetch(targetUser.id).catch(() => null);
    if (!targetMember) {
      await interaction.editReply("That user doesn't exit in this server.");
      return;
    }

    //// After Validation ////
    // Fetch userRecordDoc
    const userRecordDoc = await ModlogsCol.findOne({
      guildId: guild.id,
      userId: targetUser.id,
    });

    if (!userRecordDoc || userRecordDoc.infractions.length === 0) {
      await interaction.editReply(`${targetUser} has no infractions in this server.`);
      return;
    }

    // Filter infractions based on type
    let infractions = userRecordDoc.infractions;
    if (type !== "ALL") {
      infractions = infractions.filter((i: IInfraction) => i.infractionType === type);
    }

    if (infractions.length === 0) {
      await interaction.editReply(`${targetUser} has no infractions of type "**${type}**".`);
      return;
    }

    // Sort infractions by caseId descending
    infractions.sort((a: IInfraction, b: IInfraction) => b.caseId - a.caseId);

    // Embed
    const description = infractions
      .map((i: IInfraction) => {
        return `**Case #${i.caseId}** | Type: \`${i.infractionType}\`\n> **Moderator:** <@${i.moderatorId}>\n> **Reason:** ${i.reason}\n> **Time:** <t:${Math.floor(i.createdAt!.getTime() / 1000)}:R>`;
      })
      .join("\n\n");

    const modlogsEmbed = new EmbedBuilder()
      .setTitle(`Modlogs for ${targetUser.username}`)
      .setColor("#5539CC")
      .setThumbnail(targetUser.displayAvatarURL())
      .setDescription(
        description.length > 4000 ? description.substring(0, 3997) + "..." : description,
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [modlogsEmbed] });
  } catch (error) {
    console.error(`There was an error when viewing modlogs: ${error}`);
    await interaction.editReply("There was an error trying to view modlogs of this user.");
  }
}

export default {
  data,
  run,
};