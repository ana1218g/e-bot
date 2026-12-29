import { EmbedBuilder, escapeMarkdown, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType, MessageFlags } from 'discord.js';

const COLOR = 0x2ecc71;
const block = (text) => `\`\`\`\n${text || 'なし'}\n\`\`\``;
const label = (r) => `${r.name} (${r.nation}, ${r.town})`;

export function embed(title, description) {
  return { embeds: [new EmbedBuilder().setColor(COLOR).setTitle(title).setDescription(description)] };
}

export function paginate(data, length, page = 1) {
  const total = Math.max(1, Math.ceil(data.length / length));
  const current = Math.min(Math.max(page, 1), total); // 範囲外は端に寄せる
  const start = (current - 1) * length;
  return [data.slice(start, start + length), current, total];
}

export function codeList(items) {
  return `\`\`\`\n${items.join(', ') || 'なし'}\n\`\`\``;
}

export function playerList(title, rows, type) {
  if (type === 'table' && rows.length) {
    const column = (heading, key) => ({
      name: heading,
      value: rows.map((r) => escapeMarkdown(r[key])).join('\n').slice(0, 1024),
      inline: true,
    });
    return {
      embeds: [
        new EmbedBuilder()
          .setColor(COLOR)
          .setTitle(title)
          .addFields(column('名前', 'name'), column('国', 'nation'), column('町', 'town')),
      ],
    };
  }

  return embed(title, block(rows.map(label).join('\n')));
}

// function columns(title, rows) {
//   const size = Math.ceil(rows.length / 3);
//   const fields = [0, 1, 2]
//     .map((i) => rows.slice(i * size, (i + 1) * size))
//     .filter((col) => col.length)
//     .map((col) => ({
//       name: '\u200b',
//       value: col.map((r) => escapeMarkdown(label(r))).join('\n').slice(0, 1024),
//       inline: true,
//     }));
//   return { embeds: [new EmbedBuilder().setColor(COLOR).setTitle(title).addFields(fields)] };
// }

function buttons(current, total) {
  const button = (id, text, disabled) =>
    new ButtonBuilder().setCustomId(id).setLabel(text).setStyle(ButtonStyle.Secondary).setDisabled(disabled);

  return new ActionRowBuilder().addComponents(
    button('first', '<<', current === 1),
    button('prev', '<', current === 1),
    button('info', `${current}/${total}`, true),
    button('next', '>', current === total),
    button('last', '>>', current === total),
  );
}

export async function pager(interaction, render, page = 1) {
  let [payload, current, total] = await render(page);
  const message = await interaction.editReply({ ...payload, components: [buttons(current, total)] });

  const collector = message.createMessageComponentCollector({
    componentType: ComponentType.Button,
    idle: 120_000, // 2分操作がなければ終了
  });

  collector.on('collect', async (i) => {
    try {
      if (i.user.id !== interaction.user.id) {
        await i.reply({ content: 'コマンドを打った人だけ操作できます', flags: MessageFlags.Ephemeral });
        return;
      }
      await i.deferUpdate();
      const target = { first: 1, prev: current - 1, next: current + 1, last: total }[i.customId];
      [payload, current, total] = await render(target);
      await i.editReply({ ...payload, components: [buttons(current, total)] });
    } catch (e) {
      console.error(e);
    }
  });

  collector.on('end', () => interaction.editReply({ components: [] }).catch(() => {}));
}

export function bar(ratio, width = 20) {
  const units = Math.floor(Math.min(Math.max(ratio, 0), 1) * width * 2); // 半マス単位
  const full = Math.floor(units / 2);
  const half = units % 2;
  return '\u28FF'.repeat(full) + '\u2847'.repeat(half) + '\u2800'.repeat(width - full - half);
}

export function error(message) {
  const e = embed('エラー', message);
  e.embeds[0].setColor(0xe74c3c);
  return e;
}
