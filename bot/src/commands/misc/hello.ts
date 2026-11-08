import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, InteractionContextType, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";

const data = new SlashCommandBuilder()
  .setName("hello")
  .setDescription("Replies with hello!")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall
  )
  .setContexts(
    InteractionContextType.Guild,
    InteractionContextType.BotDM,
    InteractionContextType.PrivateChannel
  )
  .setDefaultMemberPermissions(null)
  .addUserOption((option) =>
    option
      .setName("user")
      .setDescription("The user you want to greet")
      .setRequired(true)
  )

async function run(client: Client, interaction: ChatInputCommandInteraction) {
  const targetUser = interaction.options.getUser("user", true);
  interaction.reply(`Hello, ${targetUser}!`);
}

export default { 
  data,
  run,
  // deleted: true,
  // devOnly: true,
  // testOnly: true
}