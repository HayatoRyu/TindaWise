USE tindawise;

SELECT id, name, category, cost, price, stock, min_stock FROM product;
SELECT id, name, username, role FROM users;                 -- passwords are stored hashed
SELECT id, total, profit, cashier, created_at FROM sale ORDER BY created_at DESC;
SELECT s.id AS sale_id, i.name, i.qty, i.price FROM sale_item i JOIN sale s ON s.id = i.sale_id;
SELECT * FROM stock_movement ORDER BY created_at DESC;
SELECT * FROM expense ORDER BY expense_date DESC;

-- Products that need restocking
SELECT name, stock, min_stock FROM product WHERE stock <= min_stock;

-- Clear test data (keeps products and users)
-- Workbench blocks DELETE without WHERE (safe mode). Use "WHERE id > 0" as below.
DELETE FROM sale_item WHERE id > 0;
DELETE FROM sale WHERE id > 0;
DELETE FROM stock_movement WHERE id > 0;
DELETE FROM expense WHERE id > 0;

-- Fix a wrong stock number by hand
-- UPDATE product SET stock = 25 WHERE name = 'Century Tuna';
