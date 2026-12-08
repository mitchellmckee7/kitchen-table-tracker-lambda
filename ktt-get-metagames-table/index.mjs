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
