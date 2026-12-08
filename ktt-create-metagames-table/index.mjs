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
    // 1. Create the Metagames table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS metagames (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        image VARCHAR(500),
        color VARCHAR(50),
        description TEXT
      );
    `);

    // 2. Insert a test row only if the table is currently empty
    await client.query(`
      INSERT INTO metagames (name, image, color, description)
      SELECT 'Test Meta', '', '', ''
      WHERE NOT EXISTS (SELECT 1 FROM metagames);
    `);

    // 3. Query and return all metagames
    const res = await client.query('SELECT * FROM metagames');
    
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
      metagames: rows
    })
  };
};
