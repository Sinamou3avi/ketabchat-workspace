const { v5: uuidv5 } = require('uuid');
const catalogue = require('../data/books.json');
const { closePool, getPool } = require('../db/pool');

const SEED_NAMESPACE = 'c2f0f3a6-6b3b-4c92-8f1e-1e1f4d0b9a21';
const CATEGORY_SLUGS = Object.freeze({
  'داستان و رمان': 'dastan-va-roman',
  'روان‌شناسی': 'ravanshenasi',
  'توسعه فردی': 'tosee-fardi'
});

function stableId(kind, value) {
  return uuidv5(`ketabchat:${kind}:${value}`, SEED_NAMESPACE);
}

function asNames(value) {
  const values = Array.isArray(value) ? value : value == null ? [] : [value];
  return [...new Set(values.filter(name => typeof name === 'string').map(name => name.trim()).filter(Boolean))];
}

async function ensureAuthor(client, name) {
  const id = stableId('author', name);
  const inserted = await client.query(
    'INSERT INTO authors (id, name) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING id',
    [id, name]
  );
  const existing = inserted.rows[0] ?? (await client.query('SELECT id FROM authors WHERE name = $1', [name])).rows[0];
  if (!existing) throw new Error(`Could not resolve seeded author: ${name}`);
  return { id: existing.id, inserted: inserted.rowCount };
}

async function ensureCategory(client, name) {
  const slug = CATEGORY_SLUGS[name];
  if (!slug) throw new Error(`No stable category slug is configured for: ${name}`);
  const id = stableId('category', slug);
  const inserted = await client.query(
    'INSERT INTO categories (id, name, slug) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING id, name, slug',
    [id, name, slug]
  );
  const existing = inserted.rows[0] ?? (await client.query(
    'SELECT id, name, slug FROM categories WHERE slug = $1 OR name = $2',
    [slug, name]
  )).rows;
  const row = Array.isArray(existing) ? existing[0] : existing;
  if (!row || (Array.isArray(existing) && existing.length !== 1) || row.name !== name || row.slug !== slug) {
    throw new Error(`Conflicting catalogue category already exists: ${name}`);
  }
  return { id: row.id, inserted: inserted.rowCount };
}

async function ensureTag(client, name) {
  const id = stableId('tag', name);
  const inserted = await client.query(
    'INSERT INTO tags (id, name) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING id',
    [id, name]
  );
  const existing = inserted.rows[0] ?? (await client.query('SELECT id FROM tags WHERE name = $1', [name])).rows[0];
  if (!existing) throw new Error(`Could not resolve seeded tag: ${name}`);
  return { id: existing.id, inserted: inserted.rowCount };
}

async function seedCatalogue(client, books = catalogue) {
  const stats = {
    booksInserted: 0,
    authorsInserted: 0,
    categoriesInserted: 0,
    tagsInserted: 0,
    bookAuthorsInserted: 0,
    bookCategoriesInserted: 0,
    bookTagsInserted: 0
  };

  for (const book of books) {
    if (typeof book.id !== 'string' || !book.id) throw new Error('Every seeded book must have a non-empty string ID');
    if (!Number.isSafeInteger(book.price) || book.price < 0) throw new Error(`Invalid integer Toman price for book ${book.id}`);
    if (!Number.isSafeInteger(book.pages) || book.pages <= 0) throw new Error(`Invalid page count for book ${book.id}`);

    const authors = asNames(book.authors ?? book.author);
    const categories = asNames(book.categories ?? book.category);
    const tags = asNames(book.tags);
    if (!authors.length || !categories.length) throw new Error(`Book ${book.id} must have at least one author and category`);

    const insertedBook = await client.query(
      `INSERT INTO books
        (id, title, price_amount, publisher, language, description, page_count, cover_color, background_color)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO NOTHING`,
      [
        book.id, book.title, book.price, book.publisher ?? null, book.language ?? null,
        book.description ?? null, book.pages, book.coverColor ?? null, book.bgColor ?? null
      ]
    );
    stats.booksInserted += insertedBook.rowCount;

    for (const authorName of authors) {
      const author = await ensureAuthor(client, authorName);
      stats.authorsInserted += author.inserted;
      const link = await client.query(
        'INSERT INTO book_authors (book_id, author_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [book.id, author.id]
      );
      stats.bookAuthorsInserted += link.rowCount;
    }

    for (const categoryName of categories) {
      const category = await ensureCategory(client, categoryName);
      stats.categoriesInserted += category.inserted;
      const link = await client.query(
        'INSERT INTO book_categories (book_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [book.id, category.id]
      );
      stats.bookCategoriesInserted += link.rowCount;
    }

    for (const tagName of tags) {
      const tag = await ensureTag(client, tagName);
      stats.tagsInserted += tag.inserted;
      const link = await client.query(
        'INSERT INTO book_tags (book_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [book.id, tag.id]
      );
      stats.bookTagsInserted += link.rowCount;
    }
  }

  return stats;
}

async function main() {
  let client;
  try {
    client = await getPool().connect();
    await client.query('BEGIN');
    const stats = await seedCatalogue(client);
    await client.query('COMMIT');
    console.log(`Catalogue seed complete: ${JSON.stringify(stats)}`);
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.error(`Catalogue seed failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (client) client.release();
    await closePool();
  }
}

if (require.main === module) main();

module.exports = { seedCatalogue, stableId };
