export async function api(path, body) {
  const res = await fetch(`https://api.earthmc.net/v4/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${process.env.EARTHMC_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`APIエラー: ${res.status}`);
  return res.json();
}
