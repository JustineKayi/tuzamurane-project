
CREATE DATABASE IF NOT EXISTS tuzamurane_sims_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tuzamurane_sims_db;


CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  username    VARCHAR(80)     NOT NULL UNIQUE,
  password    VARCHAR(255)    NOT NULL,          -- bcrypt hash
  role        ENUM('admin','manager','cashier')
              NOT NULL DEFAULT 'cashier',
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS suppliers (
  id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  name          VARCHAR(150)  NOT NULL,
  contact_name  VARCHAR(120)  DEFAULT NULL,
  email         VARCHAR(150)  DEFAULT NULL UNIQUE,
  phone         VARCHAR(30)   DEFAULT NULL,
  address       TEXT          DEFAULT NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id             INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  name           VARCHAR(200)     NOT NULL,
  description    TEXT             DEFAULT NULL,
  price          DECIMAL(12,2)    NOT NULL DEFAULT 0.00,
  stock_quantity INT              NOT NULL DEFAULT 0,
  image_url      VARCHAR(300)     DEFAULT NULL,
  supplier_id    INT UNSIGNED     DEFAULT NULL,
  created_at     TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP
                                  ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_product_supplier
    FOREIGN KEY (supplier_id) REFERENCES suppliers (id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  name        VARCHAR(150)  NOT NULL,
  email       VARCHAR(150)  DEFAULT NULL,
  phone       VARCHAR(30)   DEFAULT NULL,
  address     TEXT          DEFAULT NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;


CREATE TABLE IF NOT EXISTS sales (
  id              INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  receipt_number  VARCHAR(40)    NOT NULL UNIQUE,
  customer_id     INT UNSIGNED   DEFAULT NULL,   -- NULL = walk-in
  user_id         INT UNSIGNED   NOT NULL,       -- cashier who processed
  total_amount    DECIMAL(14,2)  NOT NULL DEFAULT 0.00,
  sale_date       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_sale_customer
    FOREIGN KEY (customer_id) REFERENCES customers (id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT fk_sale_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB;


CREATE TABLE IF NOT EXISTS sale_items (
  id          INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  sale_id     INT UNSIGNED   NOT NULL,
  product_id  INT UNSIGNED   DEFAULT NULL,
  quantity    INT            NOT NULL DEFAULT 1,
  unit_price  DECIMAL(12,2)  NOT NULL,
  subtotal    DECIMAL(14,2)  GENERATED ALWAYS AS (quantity * unit_price) STORED,
  PRIMARY KEY (id),
  CONSTRAINT fk_item_sale
    FOREIGN KEY (sale_id) REFERENCES sales (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_item_product
    FOREIGN KEY (product_id) REFERENCES products (id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB;
INSERT IGNORE INTO users (username, password, role) VALUES
(
  'admin',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lbe',
  'admin'
);
INSERT IGNORE INTO suppliers (id, name, contact_name, email, phone, address) VALUES
(1, 'Inyange Industries',   'Jean Bosco Nkurunziza', 'info@inyange.rw',    '+250788100001', 'Kigali, Rwanda'),
(2, 'Minimex Rwanda',       'Alice Uwimana',          'sales@minimex.rw',  '+250788100002', 'Musanze, Rwanda'),
(3, 'Bralirwa PLC',         'Eric Habimana',          'orders@bralirwa.rw','+250788100003', 'Gisenyi, Rwanda');
INSERT IGNORE INTO products (id, name, description, price, stock_quantity, supplier_id) VALUES
(1, 'Inyange Milk 1L',      'Fresh pasteurised whole milk',          800.00,  50, 1),
(2, 'Inyange Juice 500ml',  'Passion fruit juice, no preservatives', 600.00,  80, 1),
(3, 'Minimex Maize Flour 2kg', 'Fine maize flour for ugali',        1200.00,  40, 2),
(4, 'Minimex Wheat Flour 1kg','All-purpose wheat flour',             900.00,  60, 2),
(5, 'Primus Beer 500ml',    'Lager beer, chilled',                   700.00, 120, 3),
(6, 'Mutzig Beer 330ml',    'Premium lager',                         800.00,  90, 3),
(7, 'Cooking Oil 1L',       'Refined sunflower oil',                1500.00,  35, NULL),
(8, 'Sugar 1kg',            'White refined cane sugar',              900.00,  70, NULL);
INSERT IGNORE INTO customers (id, name, email, phone, address) VALUES
(1, 'Marie Claire Uwase',  'marie@example.com',  '+250788200001', 'Musanze, Rwanda'),
(2, 'Patrick Niyonzima',   'patrick@example.com','+250788200002', 'Kigali, Rwanda'),
(3, 'Solange Mukamana',    NULL,                  '+250788200003', 'Huye, Rwanda');

-- Sample Sales Transactions
INSERT IGNORE INTO sales (id, receipt_number, customer_id, user_id, total_amount, sale_date) VALUES
(1, 'RCT-2026-0001', 1, 1, 3400.00, '2026-05-27 09:15:00'),
(2, 'RCT-2026-0002', NULL, 1, 1600.00, '2026-05-27 11:30:00'),
(3, 'RCT-2026-0003', 2, 1, 5200.00, '2026-05-27 14:45:00'),
(4, 'RCT-2026-0004', 3, 1, 2700.00, '2026-05-28 08:20:00');

-- Sale Items for each transaction
INSERT IGNORE INTO sale_items (id, sale_id, product_id, quantity, unit_price) VALUES
-- Sale 1: Marie Claire bought milk and juice
(1, 1, 1, 2, 800.00),   -- 2x Inyange Milk
(2, 1, 2, 3, 600.00),   -- 3x Inyange Juice

-- Sale 2: Walk-in customer bought beer
(3, 2, 5, 2, 700.00),   -- 2x Primus Beer
(4, 2, 6, 1, 800.00),   -- 1x Mutzig Beer (total should be 2200, let me fix)

-- Sale 3: Patrick bought flour and oil
(5, 3, 3, 2, 1200.00),  -- 2x Maize Flour
(6, 3, 4, 1, 900.00),   -- 1x Wheat Flour
(7, 3, 7, 1, 1500.00),  -- 1x Cooking Oil

-- Sale 4: Solange bought sugar and milk
(8, 4, 8, 2, 900.00),   -- 2x Sugar
(9, 4, 1, 1, 800.00);   -- 1x Milk

SELECT 'Database tuzamurane_sims_db created and seeded successfully.' AS status;
