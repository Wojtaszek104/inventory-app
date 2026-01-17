CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL CHECK (char_length(name) >= 3)
);

CREATE TABLE items (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  tagline VARCHAR(150) DEFAULT 'tagline',
  description VARCHAR(1500),
  quantity INT NOT NULL CHECK (quantity >= 0),
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0) DEFAULT 20.00
);

-- Items archive, for when a user borrows a book and returns it, the user can keep track of the history
CREATE TABLE itemsArchive (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  tagline VARCHAR(150) DEFAULT 'tagline',
  description VARCHAR(1500),
  quantity INT NOT NULL CHECK (quantity >= 0),
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0)
);


CREATE TABLE authors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);


CREATE TABLE itemsCategories (
  item_id SERIAL REFERENCES items(id) ON DELETE CASCADE,
  category_id SERIAL REFERENCES categories(id) ON DELETE CASCADE NOT NULL,
  PRIMARY KEY (item_id, category_id),
  UNIQUE (item_id, category_id)
);

CREATE TABLE itemsAuthors (
  item_id SERIAL REFERENCES items(id) ON DELETE CASCADE,
  author_id SERIAL REFERENCES authors(id) ON DELETE CASCADE,
  PRIMARY KEY (item_id, author_id),
  UNIQUE (item_id, author_id)
);


CREATE TABLE options (
  return_interval INTERVAL,
  max_items INT,
  max_prolongations INT,
  overdue_per_day_fine DECIMAL(10, 2) 
);

INSERT INTO options (return_interval, max_items, max_prolongations, overdue_per_day_fine) VALUES ('2 minutes', 10, 2, 0.01);

CREATE TYPE book_status AS ENUM ('processing_borrow', 'borrowed', 'processing_return', 'returned', 'lost'); 

CREATE TABLE itemsBorrowed (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  item_id INT REFERENCES items(id) ON DELETE CASCADE,
  borrowed_at TIMESTAMP DEFAULT NULL,
  return_date TIMESTAMP DEFAULT NULL,
  returned_at TIMESTAMP DEFAULT NULL,
  book_status book_status DEFAULT 'processing_borrow',
  prolonged_times INT DEFAULT 0,
  fine DECIMAL(10, 2) DEFAULT 0.00
);

-- Create trigger to move items to itemsArchive upon add to itemsBorrowed
CREATE OR REPLACE FUNCTION move_to_archive()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN 
  -- Insert if id doesn't exist, select from items by id 
  INSERT INTO itemsArchive (id, name, tagline, description, quantity, price)
  SELECT i.id, i.name, i.tagline, i.description, i.quantity, i.price
  FROM items i
  WHERE i.id = NEW.item_id
  ON CONFLICT DO NOTHING; 
  RETURN NEW; 
END;
$$;

CREATE TRIGGER move_to_archive_trigger
AFTER INSERT ON itemsBorrowed
FOR EACH ROW
EXECUTE FUNCTION move_to_archive();

-- Create a function (non-trigger) to increase fine for overdue items in
-- itemsBorrowed per day. Mock set to MINUTES for testing purposes. 
CREATE OR REPLACE FUNCTION increase_fine()
RETURNS VOID LANGUAGE plpgsql AS $$
BEGIN
  UPDATE itemsBorrowed ib
  SET fine = (SELECT price FROM items WHERE id = ib.item_id) * 
             (SELECT overdue_per_day_fine FROM options) * 
             GREATEST(0, extract(epoch from 
        CURRENT_TIMESTAMP::timestamp - ib.return_date::timestamp
    ) / 60)
  WHERE return_date < CURRENT_TIMESTAMP AND book_status NOT IN ('returned');
END;
$$;
-- CRON_JOB
-- Mock set to run every MINUTE for testing purposes.
-- select cron.schedule('increase_fine_for_overdue_items', '* * * * *', $$SELECT increase_fine()$$);


-- select
--   *
-- from cron.job_run_details
-- order by start_time desc
-- limit 10;
