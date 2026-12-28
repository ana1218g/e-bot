import { SlashCommandBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('ping')
  .setDescription('Botの応答を確認します');

export async function execute(interaction) {
  await interaction.reply(`Pong! ${interaction.client.ws.ping}ms`);
}
