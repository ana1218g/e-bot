import 'dotenv/config';
import { Client, Events, GatewayIntentBits } from 'discord.js';
import { setMotd } from './motd.js';
import { startAlerts } from './alerts.js';
import { commands } from './commands/index.js';
import { startPremium } from './premium.js';

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, (d) => {
  console.log(`Logged in as ${d.user.tag}`);
  setMotd(d);
  startAlerts(d);
  startPremium().catch(console.error);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = commands.find((c) => c.data.name === interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(error);
  }
});

client.login(process.env.DISCORD_TOKEN);
