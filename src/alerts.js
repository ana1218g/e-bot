import { getServer } from './api.js';
import { initDb, query } from './db.js';

export async function setVpAlert(mode, id, at) {
  if (at === 0) {
    await query('DELETE FROM vp_alerts WHERE mode = ? AND id = ?', [mode, id]);
    return;
  }
  await query(
    `INSERT INTO vp_alerts (mode, id, threshold) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE threshold = VALUES(threshold), sent = FALSE`,
    [mode, id, at],
  );
}

async function check(client) {
  const rows = await query('SELECT * FROM vp_alerts');
  if (!rows.length) return;
  const { voteParty } = await getServer();

  for (const a of rows) {
    const reached = voteParty.numRemaining <= a.threshold;
    if (reached === Boolean(a.sent)) continue; // 変化なし

    if (reached) {
      try {
        const manager = a.mode === 'dm' ? client.users : client.channels;
        const target = await manager.fetch(a.id);
        await target.send(`VPまであと ${voteParty.numRemaining} 票！`);
      } catch (e) {
        console.error(e);
      }
    }
    await query('UPDATE vp_alerts SET sent = ? WHERE mode = ? AND id = ?', [reached, a.mode, a.id]);
  }
}

export async function startAlerts(client) {
  try {
    await initDb();
  } catch (e) {
    console.error('DBの準備に失敗:', e);
    return;
  }
  setInterval(() => check(client).catch(console.error), 60_000);
}
