import 'dotenv/config';
import { Client, Events, GatewayIntentBits } from 'discord.js';
import { setMotd } from './motd.js';
import * as ping from './commands/ping.js';

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, (d) => {
  console.log(`Logged in as ${d.user.tag}`);
  setMotd(d);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName === 'ping') await ping.execute(interaction);
});

client.login(process.env.DISCORD_TOKEN);
