import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ApplicationIntegrationType,
  EmbedBuilder,
  InteractionContextType,
  SlashCommandBuilder,
} from "discord.js";

const data = new SlashCommandBuilder()
  .setName("embed")
  .setDescription("Send an embed")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  )
  .setContexts(
    InteractionContextType.Guild,
    InteractionContextType.BotDM,
    InteractionContextType.PrivateChannel,
  )
  .setDefaultMemberPermissions(null);

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  const embed = new EmbedBuilder()
    .setTitle("Embed title")
    .setDescription("This is an embed description")
    .setColor("#ff77f1")
    .addFields(
      {
        name: "Field title",
        value: "Some random value",
        inline: true,
      },
      {
        name: "Field title 2",
        value: "Some random value",
        inline: true,
      },
      {
        name: "Field title 3",
        value: "Some random value",
      },
    );

  await interaction.reply({ embeds: [embed] });
}

export default {
  data,
  run,
  testOnly: true,
  devOnly: true,
};