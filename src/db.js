import mariadb from 'mariadb';

let pool; // 使うときに初めて作る（deploy.jsが接続しないように）

export function query(sql, params) {
  pool ??= mariadb.createPool({
    socketPath: '/run/mysqld/mysqld.sock',
    user: 'bot',
    password: process.env.DB_PASSWORD,
    database: 'ebot',
    connectionLimit: 3,
  });
  return pool.query(sql, params);
}

export const initDb = () => query(`
  CREATE TABLE IF NOT EXISTS vp_alerts (
    mode      VARCHAR(10) NOT NULL,
    id        VARCHAR(20) NOT NULL,
    threshold INT UNSIGNED NOT NULL,
    sent      BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (mode, id)
  )`);
