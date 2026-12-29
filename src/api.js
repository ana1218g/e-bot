import { setTimeout as sleep } from 'node:timers/promises';

const BASE = 'https://api.earthmc.net/v4';
const LIMIT = 180;       // 1分あたりの上限
const WINDOW = 60_000;
const sent = [];         // 直近1分に送った時刻

async function waitTurn() {
  for (;;) {
    const now = Date.now();
    while (sent.length && now - sent[0] >= WINDOW) sent.shift(); // 古い記録を捨てる
    if (sent.length < LIMIT) return sent.push(now);
    await sleep(WINDOW - (now - sent[0])); // 枠が空くまで待つ
  }
}

async function request(path, body, retry = 2) {
  await waitTurn();
  const res = await fetch(`${BASE}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${process.env.EARTHMC_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(10_000), // 10秒で諦める
  });

  if (res.status === 429 && retry > 0) {
    await sleep(5000);
    return request(path, body, retry - 1);
  }
  if (!res.ok) throw new Error(`APIエラー: ${res.status}`);
  return res.json();
}

// 100件ずつに分けてPOSTする
async function query(path, ids, template) {
  const results = [];
  for (let i = 0; i < ids.length; i += 100) {
    results.push(...(await request(path, { query: ids.slice(i, i + 100), template })));
  }
  return results;
}

export const getServer = () => request('');
export const getOnline = () => request('online');
export const getPlayers = (ids, template) => query('players', ids, template);
export const getTowns = (ids, template) => query('towns', ids, template);
export const getNations = (ids, template) => query('nations', ids, template);
