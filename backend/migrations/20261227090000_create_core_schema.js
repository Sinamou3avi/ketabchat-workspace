exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE categories (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL UNIQUE,
      slug text NOT NULL UNIQUE,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE authors (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL UNIQUE,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE books (
      id text PRIMARY KEY,
      title text NOT NULL,
      price_amount bigint NOT NULL CHECK (price_amount >= 0),
      publisher text,
      language text,
      description text,
      page_count integer CHECK (page_count IS NULL OR page_count > 0),
      cover_color text,
      background_color text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    COMMENT ON COLUMN books.price_amount IS 'Integer amount in Toman.';

    CREATE TABLE book_authors (
      book_id text NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      author_id uuid NOT NULL REFERENCES authors(id) ON DELETE RESTRICT,
      PRIMARY KEY (book_id, author_id)
    );
    CREATE INDEX book_authors_author_book_idx ON book_authors (author_id, book_id);

    CREATE TABLE book_categories (
      book_id text NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
      PRIMARY KEY (book_id, category_id)
    );
    CREATE INDEX book_categories_category_book_idx ON book_categories (category_id, book_id);

    CREATE TABLE tags (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL UNIQUE,
      created_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE book_tags (
      book_id text NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      tag_id uuid NOT NULL REFERENCES tags(id) ON DELETE RESTRICT,
      PRIMARY KEY (book_id, tag_id)
    );
    CREATE INDEX book_tags_tag_book_idx ON book_tags (tag_id, book_id);

    CREATE TABLE chat_sessions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      session_token_hash bytea NOT NULL UNIQUE CHECK (octet_length(session_token_hash) = 32),
      user_id uuid,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    COMMENT ON COLUMN chat_sessions.session_token_hash IS 'SHA-256 hash of a 256-bit opaque guest bearer token; raw tokens are never stored.';

    CREATE TABLE chat_messages (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      session_id uuid NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
      role text NOT NULL CHECK (role IN ('user', 'assistant')),
      content text NOT NULL CHECK (length(trim(content)) > 0),
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX chat_messages_session_id_id_idx ON chat_messages (session_id, id);
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    DROP TABLE chat_messages;
    DROP TABLE chat_sessions;
    DROP TABLE book_tags;
    DROP TABLE tags;
    DROP TABLE book_categories;
    DROP TABLE book_authors;
    DROP TABLE books;
    DROP TABLE authors;
    DROP TABLE categories;
  `);
};
