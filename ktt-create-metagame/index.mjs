import pg from 'pg';
const { Client } = pg;

async function createMetagameInDb(name) {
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
    const query = `
      INSERT INTO metagames (name, image, color, description)
      VALUES ($1, '', '', '')
      RETURNING *;
    `;
    const res = await client.query(query, [name]);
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
    const body = event.body ? JSON.parse(event.body) : {};
    const name = body.name?.trim();

    if (!name) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Missing or empty 'name' in request body" })
      };
    }

    const newMetagame = await createMetagameInDb(name);

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify(newMetagame)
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
