import pg from 'pg';
const { Client } = pg;

async function createDeck(deckData) {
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
    const {
      metagameId,
      name = 'My Deck Name',
      image = '',
      decklist = '',
      description = 'Deck Description'
    } = deckData;

    const insertQuery = `
      INSERT INTO decks (metagame, name, image, decklist, description)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;

    const values = [
      metagameId,
      name,
      image,
      decklist,
      description
    ];

    const res = await client.query(insertQuery, values);
    return res.rows;
  } finally {
    await client.end();
  }
}

export const handler = async (event) => {
  try {
    // 1. Parse the JSON body from the POST request
    const body = typeof event.body === 'string' ? JSON.parse(event.body) : (event.body || {});

    // 2. Validate that metagameId is provided in the body
    if (!body.metagameId) {
      return {
        statusCode: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "http://localhost:5173",
          "Access-Control-Allow-Headers": "Content-Type"
        },
        body: JSON.stringify({ error: "metagameId is required in the request body" })
      };
    }

    const rows = await createDeck(body);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "http://localhost:5173",
        "Access-Control-Allow-Headers": "Content-Type"
      },
      body: JSON.stringify({ decks: rows })
    };
  } catch (error) {
    console.error("Error inserting game:", error);
    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "http://localhost:5173",
        "Access-Control-Allow-Headers": "Content-Type"
      },
      body: JSON.stringify({ error: error.message })
    };
  }
};
