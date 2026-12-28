import { ActivityType } from 'discord.js';

export function setMotd(client) {
  client.user.setActivity('年末も稼働中', { type: ActivityType.Custom });
}
