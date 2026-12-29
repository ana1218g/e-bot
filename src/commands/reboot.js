import { execFile } from 'node:child_process';
import { MessageFlags, SlashCommandBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('reboot')
  .setDescription('再起動します（管理者のみ）')
  .addStringOption((o) =>
    o.setName('type').setDescription('何を再起動するか').setRequired(true).addChoices(
      { name: 'bot', value: 'bot' },
      { name: 'system', value: 'system' },
    ),
  );

export async function execute(interaction) {
  const reply = (content) => interaction.reply({ content, flags: MessageFlags.Ephemeral });

  if (interaction.user.id !== process.env.ADMIN_USER) {
    await reply('権限がありません');
    return;
  }

  if (interaction.options.getString('type') === 'bot') {
    await reply('Botを再起動します');
    await interaction.client.destroy(); // Discordから切断
    process.exit(0); // あとはsystemdが起こしてくれる
  }

  await reply('ラズパイを再起動します');
  execFile('sudo', ['-n', '/usr/bin/systemctl', 'reboot'], (e) => {
    if (e) console.error(e);
  });
}
