import { SlashCommandBuilder } from 'discord.js';
import { getOnline, getPlayers } from '../api.js';
import { paginate, playerList, pager, error } from '../ui.js';
import { getPremium, mark } from '../premium.js';

export const data = new SlashCommandBuilder()
  .setName('online')
  .setDescription('EarthMCのオンラインプレイヤーを表示します')
  .addIntegerOption((o) => o.setName('page').setDescription('ページ番号').setMinValue(1))
  .addStringOption((o) =>
    o.setName('type').setDescription('表示形式').addChoices(
      { name: '一覧', value: 'list' },
//      { name: '3列', value: 'columns' },
      { name: '表', value: 'table' },
    ),
  );

export async function execute(interaction) {
  await interaction.deferReply();
  const type = interaction.options.getString('type') ?? 'list';
  const page = interaction.options.getInteger('page') ?? 1;

  try {
    const { count, players } = await getOnline();
    players.sort((a, b) => a.name.localeCompare(b.name));

    const render = async (p) => {
      const [items, current, total] = paginate(players, type === 'table' ? 20 : 30, p);
      const details = await getPlayers(
        items.map((x) => x.uuid),
        { uuid: true, town: true, nation: true },
      );
      const byId = new Map(details.map((d) => [d.uuid, d]));
      const premium = await getPremium();
      const rows = items.map((x) => ({
        name: mark(premium, x.uuid) + x.name,
        nation: byId.get(x.uuid)?.nation?.name ?? '-',
        town: byId.get(x.uuid)?.town?.name ?? '-',
      }));
      return [playerList(`オンライン: ${count}人`, rows, type), current, total];
    };

    await pager(interaction, render, page);
  } catch (e) {
    console.error(e);
    await interaction.editReply(error(e.message));
  }
}
