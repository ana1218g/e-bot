import { query, batch } from './db.js';

const MAP_URL = 'https://map.earthmc.net/tiles/players.json';

async function update() {
  const res = await fetch(MAP_URL, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`地図エラー: ${res.status}`);
  const { players } = await res.json();

  const yes = players.filter((p) => p.premium).map((p) => [p.uuid]);
  const no = players.filter((p) => !p.premium).map((p) => p.uuid);

  if (yes.length) {
    await batch(
      `INSERT INTO premium (uuid, expires_at) VALUES (?, NOW() + INTERVAL 7 DAY)
       ON DUPLICATE KEY UPDATE expires_at = VALUES(expires_at)`,
      yes,
    );
  }
  if (no.length) {
    await query(`DELETE FROM premium WHERE uuid IN (${no.map(() => '?')})`, no);
  }
}

export async function startPremium() {
  await query(`
    CREATE TABLE IF NOT EXISTS premium (
      uuid       CHAR(32) PRIMARY KEY,
      expires_at DATETIME NOT NULL
    )`);
  const run = () => update().catch(console.error);
  run(); // 起動直後に1回
  setInterval(run, 5 * 60_000);
}

export async function getPremium() {
  try {
    const rows = await query('SELECT uuid FROM premium WHERE expires_at > NOW()');
    return new Set(rows.map((r) => r.uuid));
  } catch (e) {
    console.error(e);
    return new Set();
  }
}

export const mark = (premium, uuid) => (premium.has(uuid.replaceAll('-', '')) ? '★' : '');
