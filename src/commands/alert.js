import { MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { setVpAlert } from '../alerts.js';

export const data = new SlashCommandBuilder()
  .setName('alert')
  .setDescription('通知設定')
  .addStringOption((o) =>
    o.setName('type').setDescription('種類').setRequired(true).addChoices({ name: 'vp', value: 'vp' }),
  )
  .addStringOption((o) =>
    o.setName('mode').setDescription('通知先（省略でDM）')
      .addChoices({ name: 'dm', value: 'dm' }, { name: 'channel', value: 'channel' }),
  )
  .addIntegerOption((o) => o.setName('at').setDescription('残り何票で通知（0で解除）').setMinValue(0));

export async function execute(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const mode = interaction.options.getString('mode') ?? 'dm';
  const at = interaction.options.getInteger('at') ?? 100;

  if (mode === 'channel' && !interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
    await interaction.editReply('チャンネル通知には「チャンネルの管理」権限が必要です');
    return;
  }

  const id = mode === 'dm' ? interaction.user.id : interaction.channelId;
  await setVpAlert(mode, id, at);
  await interaction.editReply(at ? `残り${at}票以下で通知します（${mode}）` : '通知を解除しました');
}
