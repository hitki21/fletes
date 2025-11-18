const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '51966394', // tu clave MySQL
  database: 'fletes_db',
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;
