import pg from 'pg';
const { Client } = pg;

async function getMetagame(metagameId) {
  const connectionConfig = {
    host: process.env.ProxyHostName,
    port: Number(process.env.Port) || 5432,
    user: process.env.DBUserName,
    password: process.env.DBPassword,
    database: process.env.DBName,
    ssl: { rejectUnauthorized: false }
  };

  const client = new Client(connectionConfig);
  await client.connect();

  try {
    const res = await client.query('SELECT * FROM metagames WHERE id=$1::int', [metagameId]);
    return res.rows[0];
  } finally {
    await client.end();
  }
}

export const handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "http://localhost:5173",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
  };

  // Handle CORS preflight request if API Gateway passes OPTIONS through
  if (event.httpMethod === 'OPTIONS' || event.requestContext?.http?.method === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const metagameId = event.pathParameters?.metagameId;


    if (!metagameId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Missing or empty 'metagameId' integer parameter" })
      };
    }

    const result = await getMetagame(metagameId);

    if (!result) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: `Metagame '${metagameId}' not found` })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result)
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
