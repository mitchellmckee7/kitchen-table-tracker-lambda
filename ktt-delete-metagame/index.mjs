import pg from 'pg';
const { Client } = pg;

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "http://localhost:5173",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "DELETE,OPTIONS"
};

async function deletedMetagame(metagameId) {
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
    const deleteQuery = `
      DELETE FROM metagames
      WHERE id = $1::int
      RETURNING *;
    `;
    const res = await client.query(deleteQuery, [metagameId]);
    return res.rows;
  } finally {
    await client.end();
  }
}

export const handler = async (event) => {
  try {
    // 1. Extract metagameId from query string parameters (supports lowercase or camelCase)
    const metagameId = event.queryStringParameters?.metagameId || event.queryStringParameters?.metagameId;

    // 2. Validate that gameid is provided
    if (!metagameId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "metagameId is required as a query parameter" })
      };
    }

    const rows = await deletedMetagame(metagameId);

    // 3. Return 404 if no metagame matched the given ID
    if (rows.length === 0) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: `Metagame with id ${metagameId} not found` })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ deletedMetagame: rows[0] })
    };
  } catch (error) {
    console.error("Error deleting metagame:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
