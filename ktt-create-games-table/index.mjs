import pg from 'pg';
const { Client } = pg;

async function dbOps() {
  const connectionConfig = {
    host: process.env.ProxyHostName,
    port: Number(process.env.Port) || 5432,
    user: process.env.DBUserName,
    password: process.env.DBPassword,
    database: process.env.DBName,
    ssl: {
      rejectUnauthorized: false
    }
  };

  const client = new Client(connectionConfig);
  await client.connect();

  try {
    // 1. Create the Games table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS games (
        id SERIAL PRIMARY KEY,
        metagame INTEGER NOT NULL,
        seatorder BOOLEAN DEFAULT FALSE,
        winner SMALLINT NOT NULL,
        seat1 VARCHAR,
        seat2 VARCHAR,
        seat3 VARCHAR,
        seat4 VARCHAR,
        image VARCHAR,
        calendar DATE DEFAULT CURRENT_DATE,
        minutes INTEGER,
        description VARCHAR
      );
    `);

    // 2. Insert a test row only if the table is currently empty
    await client.query(`
      INSERT INTO games (metagame, seatorder, winner, seat1, seat2, seat3, seat4, image, minutes, description)
      SELECT '1', FALSE, '0', 'player1', 'player2', 'player3', 'player4', '', '0', ''
      WHERE NOT EXISTS (SELECT 1 FROM games);
    `);

    // 3. Query and return all games
    const res = await client.query('SELECT * FROM games');
    
    return res.rows;
  } finally {
    await client.end();
  }
}

export const handler = async (event) => {
  const rows = await dbOps();

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "http://localhost:5173",
      "Access-Control-Allow-Headers": "Content-Type"
    },
    body: JSON.stringify({
      games: rows
    })
  };
};
