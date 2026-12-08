import pg from 'pg';
const { Client } = pg;

async function dbOps(metagameId, gameData) {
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
    const {
      seatorder = false,
      winner = '0',
      seat1 = 'player1',
      seat2 = 'player2',
      seat3 = 'player3',
      seat4 = 'player4',
      image = '',
      minutes = '0',
      description = ''
    } = gameData;

    const insertQuery = `
      INSERT INTO games (metagame, seatorder, winner, seat1, seat2, seat3, seat4, image, minutes, description)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;

    const values = [
      metagameId,
      seatorder,
      winner,
      seat1,
      seat2,
      seat3,
      seat4,
      image,
      minutes,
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
    // 1. Get metagameId from API Gateway path parameters
    const metagameId = event.pathParameters?.metagameId;

    // 2. Parse the JSON body from the POST request
    const body = typeof event.body === 'string' 
      ? JSON.parse(event.body) 
      : (event.body || {});

    const rows = await dbOps(metagameId, body);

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
