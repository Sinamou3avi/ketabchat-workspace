const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { closePool, getPool } = require('../db/pool');
const { seedCatalogue } = require('../scripts/seed-catalogue');

const backendDirectory = path.resolve(__dirname, '..');
const migrationCli = path.join(backendDirectory, 'node_modules', 'node-pg-migrate', 'bin', 'node-pg-migrate.js');
const schemaTables = [
  'authors',
  'book_authors',
  'book_categories',
  'book_tags',
  'books',
  'categories',
  'chat_messages',
  'chat_sessions',
  'tags'
];

function runMigration(direction) {
  execFileSync(process.execPath, [migrationCli, direction, '-m', 'migrations'], {
    cwd: backendDirectory,
    env: process.env,
    stdio: 'pipe'
  });
}

async function assertSchemaExists(expected) {
  const result = await getPool().query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = ANY($1::text[]) ORDER BY table_name",
    [schemaTables]
  );
  const actual = result.rows.map(row => row.table_name);
  assert.deepEqual(actual, expected ? schemaTables : []);
}

test('core schema migration supports up, down, and re-apply', {
  skip: !process.env.DATABASE_URL
}, async () => {
  try {
    runMigration('up');
    await assertSchemaExists(true);

    const client = await getPool().connect();
    try {
      await client.query('BEGIN');
      const firstSeed = await seedCatalogue(client);
      await client.query("UPDATE books SET title = 'Operator managed title' WHERE id = '1'");
      const secondSeed = await seedCatalogue(client);
      const preservedBook = await client.query("SELECT title FROM books WHERE id = '1'");
      assert.equal(preservedBook.rows[0].title, 'Operator managed title');
      await client.query('COMMIT');

      assert.deepEqual(firstSeed, {
        booksInserted: 6,
        authorsInserted: 6,
        categoriesInserted: 3,
        tagsInserted: 9,
        bookAuthorsInserted: 6,
        bookCategoriesInserted: 6,
        bookTagsInserted: 12
      });
      assert.deepEqual(secondSeed, {
        booksInserted: 0,
        authorsInserted: 0,
        categoriesInserted: 0,
        tagsInserted: 0,
        bookAuthorsInserted: 0,
        bookCategoriesInserted: 0,
        bookTagsInserted: 0
      });

      const counts = await client.query(`
        SELECT
          (SELECT count(*)::int FROM books) AS books,
          (SELECT count(*)::int FROM authors) AS authors,
          (SELECT count(*)::int FROM categories) AS categories,
          (SELECT count(*)::int FROM tags) AS tags,
          (SELECT count(*)::int FROM book_authors) AS book_authors,
          (SELECT count(*)::int FROM book_categories) AS book_categories,
          (SELECT count(*)::int FROM book_tags) AS book_tags
      `);
      assert.deepEqual(counts.rows[0], {
        books: 6, authors: 6, categories: 3, tags: 9,
        book_authors: 6, book_categories: 6, book_tags: 12
      });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      client.release();
    }

    runMigration('down');
    await assertSchemaExists(false);

    runMigration('up');
    await assertSchemaExists(true);

    const finalClient = await getPool().connect();
    try {
      await finalClient.query('BEGIN');
      await seedCatalogue(finalClient);
      await finalClient.query('COMMIT');
    } catch (error) {
      await finalClient.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      finalClient.release();
    }
  } finally {
    await closePool();
  }
});
