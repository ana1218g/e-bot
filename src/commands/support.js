// Stop complaining
import { SlashCommandBuilder } from 'discord.js';
import { embed } from '../ui.js';

// ヘルプを増やすときは、ここに足す
const topics = {
  vp: {
    title: 'VP通知が届かないとき',
    lines: [
      '**1.** `/alert type:vp` で登録しましたか？ `at:0` は解除です',
      '**2.** 通知は、残り票数が `at` 以下になったときに1回だけ届きます（省略時は100）',
      '**3. DMの場合:** サーバー名 → プライバシー設定 →「ダイレクトメッセージ」をオンに',
      '**4. チャンネルの場合:** Botに「チャンネルを見る」「メッセージを送信」の権限があるか確認',
      '**5.** 直したら、もう一度 `/alert` で登録し直してください',
    ],
  },
};

export const data = new SlashCommandBuilder()
  .setName('support')
  .setDescription('困ったときのヘルプ')
  .addStringOption((o) =>
    o.setName('type').setDescription('内容').setRequired(true).addChoices({ name: 'vp(alert)', value: 'vp' }),
  );

export async function execute(interaction) {
  const topic = topics[interaction.options.getString('type')];
  await interaction.reply(embed(topic.title, topic.lines.join('\n')));
}
