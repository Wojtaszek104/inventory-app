import { sql } from "slonik";
import { db } from "../app";
import { asyncHandler } from "../utils/asyncHandler";

const findAuthors = asyncHandler(async (req, res) => {
  const { query, page } = req.query;

  const parsedPage = parseInt(page?.toString() || "1", 10);

  // Za mało autorów mamy póki co.
  // if (query.length < 1) {
  //   res.json({ authors: [], hasMore: false });
  // }

  const limit = 3;

  const authors = await db.any(sql.unsafe`
    select * from authors
    where name ilike ${`%${query || "%"}%`}
    limit ${limit} offset ${(parsedPage - 1) * limit}
  `);
  // ^ We will need to append to the data that we have.

  const hasMore = await db.oneFirst(sql.unsafe`
    select exists(
      select 1 from authors
      where name ilike ${`%${query || "%"}%`}
      offset ${parsedPage * limit}
    )
  `);

  res.json({ authors, nextCursor: hasMore ? parsedPage + 1 : null });
});

export const authorContoller = {
  findAuthors,
};
