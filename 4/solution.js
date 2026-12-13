import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

// BEGIN (write your solution here)
export default async (user, roomNumber, price) => {
  const pool = await createPool(databaseUrl);

  try {
    await pool.transaction(async (connection) => {
      const insertedUser = await connection.one(sql.unsafe`
        INSERT INTO users (username, phone)
        VALUES (${user.username}, ${user.phone})
        RETURNING id
      `);

      const room = await connection.maybeOne(sql.unsafe`
        UPDATE rooms
        SET status = 'reserved'
        WHERE room_number = ${roomNumber}
          AND status = 'free'
        RETURNING id
      `);

      if (room === null) {
        throw new Error(`Комната ${roomNumber} недоступна`);
      }

      await connection.query(sql.unsafe`
        INSERT INTO orders (user_id, room_id, price)
        VALUES (${insertedUser.id}, ${room.id}, ${price})
      `);
    });
  } finally {
    await pool.end();
  }
};
// END
