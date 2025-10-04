-- Active: 1758838656339@@localhost@3306
CREATE USER 'cc5002'@'localhost' IDENTIFIED BY 'programacionweb';
GRANT ALL PRIVILEGES ON tarea2.* TO 'cc5002'@'localhost';
FLUSH PRIVILEGES;

SELECT User, Host FROM mysql.user WHERE User='cc5002';