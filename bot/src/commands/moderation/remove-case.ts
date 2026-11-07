import { ActionRowBuilder, ApplicationIntegrationType, ButtonBuilder, ButtonStyle, ChatInputCommandInteraction, Client, EmbedBuilder, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import ModlogsCol, { IInfraction } from "../../models/modlogs";

const data = new SlashCommandBuilder()
  .setName("remove-case")
  .setDescription("Remove a member case")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall
  )
  .setContexts(
    InteractionContextType.Guild
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addUserOption((option) =>
    option
      .setName("member")
      .setDescription("The member to remove case")
      .setRequired(true)
  )
  .addNumberOption((option) =>
    option
      .setName("case_id")
      .setDescription("The case number to remove")
      .setRequired(true)
  )

async function run(client: Client, interaction: ChatInputCommandInteraction) {
  try {
    // Defer reply
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    // Get options
    const targetUser = interaction.options.getUser("member", true);
    const caseId = interaction.options.getNumber("case_id", true);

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

    const caseExists = userRecordDoc.infractions.some((i: IInfraction) => i.caseId === caseId);
    if (!caseExists) {
      await interaction.editReply(`No case with ID #${caseId} was found for this user.`);
      return;
    }

    // Confirm caseId embed + btns
    const confirmEmbed = new EmbedBuilder()
      .setTitle(`Removing Case #${caseId}`)
      .setDescription(`Are you sure you want to remove Case #${caseId} from ${targetUser}?`)
      .setColor("#ff0000")
      .addFields(
        {
          name: `Type: **${userRecordDoc.infractions.find((i: IInfraction) => i.caseId === caseId)?.infractionType}**` || "Unknown",
          value: `Reason: ${userRecordDoc.infractions.find((i: IInfraction) => i.caseId === caseId)?.reason}` || "No reason provided",
          inline: false
        }
      )

    const cancelBtn = new ButtonBuilder()
      .setCustomId("cancel")
      .setLabel("Cancel")
      .setStyle(ButtonStyle.Secondary);
    
    const removeBtn = new ButtonBuilder()
      .setCustomId("remove")
      .setLabel("Remove")
      .setStyle(ButtonStyle.Danger);

    const btnsRow = new ActionRowBuilder<ButtonBuilder>().addComponents(cancelBtn, removeBtn);

    const response = await interaction.editReply({
      embeds: [confirmEmbed],
      components: [btnsRow]
    });

    // Btn interaction
    try {
      const btnInteraction = await response.awaitMessageComponent({
        filter: (i) => i.user.id === interaction.user.id,
        time: 1000 * 60 * 3, // 3 mins
      });

      if (!btnInteraction) return;

      if (btnInteraction.customId === "cancel") {
        await btnInteraction.update({ 
          content: "Case removal cancelled.",
          embeds: [],
          components: [],
        });
        return;
      }
      
      if (btnInteraction.customId === "remove") {
        await btnInteraction.update({
          content: `Removing Case #${caseId} from ${targetUser}...`,
          embeds: [],
          components: [],
        });

        // Remove caseId from the user
        await ModlogsCol.findOneAndUpdate(
          {
            guildId: guild.id,
            userId: targetUser.id,
          },
          {
            $pull: {
              infractions: { 
                caseId: caseId 
              },
            },
          },
        );

        // Final reply message
        await interaction.editReply({
          content: `Successfully removed Case #${caseId} from ${targetUser}`,
          embeds: [],
          components: [],
        });
      }

    } catch (error) {
      await interaction.editReply({
        content: "You didn't respond in time.",
        embeds: [],
        components: [],
      });
    }

  } catch (error) {
    console.error(`There was an error when removing case: ${error}`);
    await interaction.editReply({
      content: "There was an error trying to remove case from this user.",
      embeds: [],
      components: [],
    });
  }
}

export default { 
  data,
  run,
}