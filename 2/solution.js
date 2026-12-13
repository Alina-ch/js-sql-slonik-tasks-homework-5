import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

// BEGIN (write your solution here)
export default async (articles) => {
  const pool = await createPool(databaseUrl);

  try {
    const ids = [];

    for (const article of articles) {
      const result = await pool.one(sql.unsafe`
        INSERT INTO articles (title, description)
        VALUES (${article.title}, ${article.description})
        RETURNING id
      `);

      ids.push(result.id);
    }

    return ids;
  } finally {
    await pool.end();
  }
};
// END
