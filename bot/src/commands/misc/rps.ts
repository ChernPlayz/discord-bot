import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ActionRowBuilder,
  ApplicationIntegrationType,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  InteractionContextType,
  MessageFlags,
  SlashCommandBuilder,
} from "discord.js";

const data = new SlashCommandBuilder()
  .setName("rps")
  .setDescription("Play rock paper scissors with other member in the server!")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  )
  .setContexts(InteractionContextType.Guild, InteractionContextType.PrivateChannel)
  .setDefaultMemberPermissions(null)
  .addUserOption((option) =>
    option.setName("user").setDescription("The user to play with").setRequired(true),
  );

const choices = [
  {
    name: "Rock",
    emoji: "🪨",
    beats: "Scissors",
  },
  {
    name: "Paper",
    emoji: "📃",
    beats: "Rock",
  },
  {
    name: "Scissors",
    emoji: "✂️",
    beats: "Paper",
  },
];

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  try {
    // Get options
    const targetUser = interaction.options.getUser("user", true);

    // Check interaction
    if (interaction.user.id === targetUser.id) {
      await interaction.reply({
        content: "You cannot play rock paper scissors with yourself",
        flags: [MessageFlags.Ephemeral],
      });
      return;
    }

    if (targetUser.bot) {
      await interaction.reply({
        content: "You cannot play rock paper scissors with a bot",
        flags: [MessageFlags.Ephemeral],
      });
      return;
    }

    // Initial embed & btns
    const embed = new EmbedBuilder()
      .setTitle("Rock Paper Scissors")
      .setDescription(`It's currently ${targetUser}'s turn.`)
      .setColor("Yellow")
      .setTimestamp(new Date());

    const btns = choices.map((choice) => {
      return new ButtonBuilder()
        .setCustomId(choice.name)
        .setLabel(choice.name)
        .setEmoji(choice.emoji)
        .setStyle(ButtonStyle.Primary);
    });

    const btnsRow = new ActionRowBuilder<ButtonBuilder>().addComponents(btns);

    const response = await interaction.reply({
      content: `${targetUser}, you have been challenged to a game of Rock Paper Scissors by ${interaction.user}. To start playing, click one of the buttons below.`,
      embeds: [embed],
      components: [btnsRow],
    });

    try {
      // 2nd player press btn
      const targetUserInteraction = await response.awaitMessageComponent({
        filter: (i) => i.user.id === targetUser.id,
        time: 1000 * 30, // 30 sec
      });

      if (!targetUserInteraction) return;

      const targetUserChoice = choices.find(
        (choice) => choice.name === targetUserInteraction.customId,
      );

      await targetUserInteraction.reply({
        content: `You picked ${targetUserChoice?.name ?? "Unknown"} ${targetUserChoice?.emoji ?? ""}`,
        flags: [MessageFlags.Ephemeral],
      });

      try {
        // Edit embed for 1st player turn
        embed.setDescription(`It's currently ${interaction.user}'s turn.`);

        await interaction.editReply({
          content: `${interaction.user}, it's your turn now!`,
          embeds: [embed],
        });

        // 1st player press btn
        const initialUserInteraction = await response.awaitMessageComponent({
          filter: (i) => i.user.id === interaction.user.id,
          time: 1000 * 30, // 30 sec
        });

        if (!initialUserInteraction) return;

        const initialUserChoice = choices.find(
          (choice) => choice.name === initialUserInteraction.customId,
        );

        let result;

        if (targetUserChoice?.beats === initialUserChoice?.name) {
          result = `${targetUser} won!`;
        }

        if (initialUserChoice?.beats === targetUserChoice?.name) {
          result = `${interaction.user} won!`;
        }

        if (targetUserChoice?.name === initialUserChoice?.name) {
          result = `It was a tie!`;
        }

        embed.setDescription(
          `${targetUser} picked ${targetUserChoice?.name ?? "Unknown"} ${targetUserChoice?.emoji ?? ""}\n${interaction.user} picked ${initialUserChoice?.name ?? "Unknown"} ${initialUserChoice?.emoji ?? ""}\n\n**${result}**`,
        );

        await initialUserInteraction.update({
          content: "",
          embeds: [embed],
          components: [],
        });
      } catch {
        embed.setDescription(`Game over. ${interaction.user} did not respond in time.`);
        await interaction.editReply({
          embeds: [embed],
          components: [],
        });
      }
    } catch {
      embed.setDescription(`Game over. ${targetUser} did not respond in time.`);
      await interaction.editReply({
        embeds: [embed],
        components: [],
      });
    }
  } catch (error) {
    console.error(`There was an error when running this command: ${error}`);
    await interaction.editReply("There was an error when running this command.");
  }
}

export default {
  data,
  run,
};