CREATE TABLE IF NOT EXISTS users (
 id SERIAL PRIMARY KEY, username TEXT UNIQUE NOT NULL, phone TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL, wallet_balance NUMERIC(12,2) NOT NULL DEFAULT 0,
 created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS packages (
 id SERIAL PRIMARY KEY, title TEXT NOT NULL, price NUMERIC(12,2) NOT NULL,
 active BOOLEAN NOT NULL DEFAULT true, created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS keys_stock (
 id SERIAL PRIMARY KEY, package_id INTEGER REFERENCES packages(id) ON DELETE CASCADE,
 key_value TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'available',
 order_id INTEGER, created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS deposits (
 id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id), amount NUMERIC(12,2) NOT NULL,
 receipt_url TEXT, status TEXT NOT NULL DEFAULT 'pending', created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS orders (
 id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id), package_id INTEGER REFERENCES packages(id),
 amount NUMERIC(12,2) NOT NULL, key_id INTEGER REFERENCES keys_stock(id),
 status TEXT NOT NULL DEFAULT 'completed', created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wallet_transactions (
 id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id), amount NUMERIC(12,2) NOT NULL,
 kind TEXT NOT NULL, description TEXT NOT NULL, deposit_id INTEGER, order_id INTEGER,
 created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS payment_settings (
 id INTEGER PRIMARY KEY DEFAULT 1, method_name TEXT NOT NULL DEFAULT 'Bank Transfer',
 instructions TEXT NOT NULL DEFAULT 'Contact admin for payment details.'
);
INSERT INTO packages(title,price) VALUES
 ('1 Hour',100),('2 Hours',180),('3 Hours',220),('1 Day',500),
 ('3 Days',650),('7 Days',900),('10 Days',1500)
 ON CONFLICT DO NOTHING;
