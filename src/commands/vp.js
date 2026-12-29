import { SlashCommandBuilder } from 'discord.js';
import { getServer } from '../api.js';
import { embed, bar, error } from '../ui.js';

export const data = new SlashCommandBuilder().setName('vp').setDescription('Vote Partyの残り票数');

export async function execute(interaction) {
  await interaction.deferReply();
  try {
    const { voteParty: vp } = await getServer();
    const done = vp.target - vp.numRemaining;
    const ratio = done / vp.target;
    await interaction.editReply(
      embed('Vote Party', `\`[${bar(ratio)}]\` ${(ratio * 100).toFixed(1)}%\n残り **${vp.numRemaining}** 票（${done} / ${vp.target}）`),
    );
  } catch (e) {
    await interaction.editReply(error(e.message));
  }
}
