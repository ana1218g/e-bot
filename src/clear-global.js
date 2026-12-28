import 'dotenv/config';
import { REST, Routes } from 'discord.js';

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

await rest.put(
  Routes.applicationCommands(process.env.CLIENT_ID), // GUILD_IDなし = グローバル
  { body: [] }, // 空で上書き = 全部削除
);
console.log('除霊しました');
