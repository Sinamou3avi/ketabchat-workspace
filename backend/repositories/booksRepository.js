const { getPool } = require('../db/pool');

const BOOK_SELECT = `
  SELECT
    b.id,
    b.title,
    b.price_amount,
    b.publisher,
    b.language,
    b.description,
    b.page_count,
    b.cover_color,
    b.background_color,
    COALESCE((
      SELECT json_agg(a.name ORDER BY a.name)
      FROM book_authors ba
      JOIN authors a ON a.id = ba.author_id
      WHERE ba.book_id = b.id
    ), '[]'::json) AS authors,
    COALESCE((
      SELECT json_agg(c.name ORDER BY c.name)
      FROM book_categories bc
      JOIN categories c ON c.id = bc.category_id
      WHERE bc.book_id = b.id
    ), '[]'::json) AS categories,
    COALESCE((
      SELECT json_agg(t.name ORDER BY t.name)
      FROM book_tags bt
      JOIN tags t ON t.id = bt.tag_id
      WHERE bt.book_id = b.id
    ), '[]'::json) AS tags
  FROM books b
`;

function toApiBook(row) {
  const price = Number(row.price_amount);
  if (!Number.isSafeInteger(price) || price < 0) {
    throw new Error(`Book ${row.id} has a price outside the safe integer range`);
  }

  const authors = Array.isArray(row.authors) ? row.authors : [];
  const categories = Array.isArray(row.categories) ? row.categories : [];
  const tags = Array.isArray(row.tags) ? row.tags : [];

  return {
    id: row.id,
    title: row.title,
    author: authors[0] ?? '',
    authors,
    price,
    priceFormatted: `${new Intl.NumberFormat('fa-IR').format(price)} تومان`,
    category: categories[0] ?? '',
    categories,
    pages: row.page_count,
    publisher: row.publisher,
    language: row.language,
    description: row.description,
    coverColor: row.cover_color,
    bgColor: row.background_color,
    tags
  };
}

async function listBooks({ category, q } = {}) {
  const values = [];
  const conditions = [];

  if (category && category !== 'همه') {
    values.push(category);
    const position = values.length;
    conditions.push(`EXISTS (
      SELECT 1
      FROM book_categories bc
      JOIN categories c ON c.id = bc.category_id
      WHERE bc.book_id = b.id AND c.name = $${position}
    )`);
  }

  if (q) {
    values.push(q);
    const position = values.length;
    conditions.push(`(
      b.title ILIKE '%' || $${position} || '%'
      OR EXISTS (
        SELECT 1
        FROM book_authors ba
        JOIN authors a ON a.id = ba.author_id
        WHERE ba.book_id = b.id AND a.name ILIKE '%' || $${position} || '%'
      )
      OR EXISTS (
        SELECT 1
        FROM book_tags bt
        JOIN tags t ON t.id = bt.tag_id
        WHERE bt.book_id = b.id AND t.name ILIKE '%' || $${position} || '%'
      )
    )`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await getPool().query(`${BOOK_SELECT} ${where} ORDER BY b.id COLLATE "C"`, values);
  return result.rows.map(toApiBook);
}

async function findBookById(id) {
  const result = await getPool().query(`${BOOK_SELECT} WHERE b.id = $1`, [id]);
  return result.rows[0] ? toApiBook(result.rows[0]) : null;
}

async function listCategories() {
  const result = await getPool().query(`
    SELECT DISTINCT c.name
    FROM categories c
    JOIN book_categories bc ON bc.category_id = c.id
    ORDER BY c.name
  `);
  return result.rows.map(row => row.name);
}

module.exports = { findBookById, listBooks, listCategories };
