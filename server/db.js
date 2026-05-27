const mysql = require('mysql2/promise'); // Use the promise-based interface
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DATABASE_HOST | '127.0.0.1',
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    waitForConnections: true,
    connectionLimit: 10, 
    queueLimit: 0
});

module.exports = pool;
