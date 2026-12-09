import pg from 'pg';
const { Client } = pg;

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "http://localhost:5173",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "DELETE,OPTIONS"
};

async function deleteGame(gameId) {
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
      DELETE FROM games
      WHERE id = $1::int
      RETURNING *;
    `;
    const res = await client.query(deleteQuery, [gameId]);
    return res.rows;
  } finally {
    await client.end();
  }
}

export const handler = async (event) => {
  try {
    // 1. Extract gameid from query string parameters (supports lowercase or camelCase)
    const gameId = event.queryStringParameters?.gameid || event.queryStringParameters?.gameId;

    // 2. Validate that gameid is provided
    if (!gameId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "gameid is required as a query parameter" })
      };
    }

    const rows = await deleteGame(gameId);

    // 3. Return 404 if no game matched the given ID
    if (rows.length === 0) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: `Game with id ${gameId} not found` })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ deletedGame: rows[0] })
    };
  } catch (error) {
    console.error("Error deleting game:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
