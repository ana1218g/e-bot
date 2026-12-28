import 'dotenv/config';
import { Client, Events, GatewayIntentBits } from 'discord.js';
import { setMotd } from './motd.js';

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, (d) => {
  console.log(`Logged in as ${d.user.tag}`);
  setMotd(d);
});

client.login(process.env.DISCORD_TOKEN);
