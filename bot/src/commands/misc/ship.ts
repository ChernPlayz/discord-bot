import { ApplicationIntegrationType, ChatInputCommandInteraction, Client, InteractionContextType, MessageFlags, SlashCommandBuilder } from "discord.js";

const data = new SlashCommandBuilder()
  .setName("ship")
  .setDescription("Ship 2 person together")
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall
  )
  .setContexts(
    InteractionContextType.Guild,
    InteractionContextType.PrivateChannel
  )
  .setDefaultMemberPermissions(null)
  .addUserOption((option) =>
    option
      .setName("user1")
      .setDescription("User 1")
      .setRequired(true)
  )
  .addUserOption((option) =>
    option
      .setName("user2")
      .setDescription("User 2")
      .setRequired(true)
  )

async function run(client: Client, interaction: ChatInputCommandInteraction) {
  const user1 = interaction.options.getUser("user1", true);
  const user2 = interaction.options.getUser("user2", true);

  const randPercentage = Math.floor(Math.random() * 101);
  let msg;

  if (randPercentage === 0) {
    msg = "FAILURE!!! Try again haiyaa or use `/gay`";
  } else if (randPercentage < 20) {
    msg = "Haiyaa, stay away from each other";
  } else if (randPercentage < 50) {
    msg = "Can only be friends at most";
  } else if (randPercentage < 75) {
    msg = "There's still some hope, try harder, good luck ;>";
  } else if (randPercentage < 90) {
    msg = "A suitable match, go chase him/her!";
  } else {
    msg = "Soulmates, go marry NOW! :D";
  }

  await interaction.reply(`Compatibility: ${randPercentage}%\n${user1} X ${user2}\n${msg}`);
}

export default {
  data,
  run,
}