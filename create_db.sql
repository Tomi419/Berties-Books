-- Run as a MySQL admin user: mysql -u root -p < create_db.sql
-- Change the password before running and pass it to the app as DB_PASSWORD.
CREATE DATABASE IF NOT EXISTS myBookshop;
USE myBookshop;
CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(6, 2) UNSIGNED NOT NULL
);
INSERT INTO books (name, price) VALUES
    ('Brighton Rock', 20.25),
    ('Brave New World', 25.00),
    ('Animal Farm', 12.99);
CREATE USER IF NOT EXISTS 'appuser'@'localhost' IDENTIFIED BY 'change-me';
GRANT ALL PRIVILEGES ON myBookshop.* TO 'appuser'@'localhost';
