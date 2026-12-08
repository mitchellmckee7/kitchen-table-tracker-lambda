import pg from 'pg';
const { Client } = pg;

async function dbOps(metagameId) {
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

    const res = await client.query('SELECT * FROM games WHERE metagame=$1::int', [metagameId]);
    
    return res.rows
  } finally {
    await client.end();
  }
}

export const handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "http://localhost:5173",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  try {
    const rawId = event.pathParameters?.metagameId;
    const metagameId = Number(rawId);

    if (!rawId || Number.isNaN(metagameId)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: `Invalid or missing metagameId: ${rawId}` })
      };
    }

    const rows = await dbOps(metagameId);

    return {
      statusCode: rows ? 200 : 404,
      headers,
      body: JSON.stringify(rows)
    };
  } catch (err) {
    console.error("Lambda error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message })
    };
  }
};