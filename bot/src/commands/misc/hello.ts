import type { ChatInputCommandInteraction, Client } from "discord.js";
import {
  ApplicationIntegrationType,
  InteractionContextType,
  SlashCommandBuilder,
} from "discord.js";

const data = new SlashCommandBuilder()
  .setName("hello")
  .setDescription("Replies with hello!")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  )
  .setContexts(
    InteractionContextType.Guild,
    InteractionContextType.BotDM,
    InteractionContextType.PrivateChannel,
  )
  .setDefaultMemberPermissions(null)
  .addUserOption((option) =>
    option.setName("user").setDescription("The user you want to greet").setRequired(true),
  );

async function run(_client: Client, interaction: ChatInputCommandInteraction) {
  const targetUser = interaction.options.getUser("user", true);

  await interaction.reply(`Hello, ${targetUser}!`);
}

export default {
  data,
  run,
  // deleted: true,
  // devOnly: true,
  // testOnly: true
};