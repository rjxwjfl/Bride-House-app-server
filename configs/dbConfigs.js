const mysql = require("mysql2");
const dotenv = require("dotenv").config();

const TAG_SUCCESS = "Server has created a database connection pool.";
const TAG_CONNECTED = "Database connection established successfully.";
const TAG_CONNECTION_ERROR = "Failed to connect to the database.";
const TAG_PROTOCOL_CONNECTION_LOST = "Database connection was closed.";
const TAG_ER_CON_COUNT_ERROR = "Database has too many connections.";
const TAG_ECONNREFUSED = "Database connection was refused.";

// Create the pool
const pool = mysql.createPool({
  host: process.env.MYSQL_ADDRESS,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.SCHEME_NAME,
  connectionLimit: 10,
});

// Test the connection
pool.getConnection((err, connection) => {
  if (err) {
    if (err.code === "PROTOCOL_CONNECTION_LOST") {
      console.error(`${TAG_PROTOCOL_CONNECTION_LOST} ${err.message}`);
    } else if (err.code === "ER_CON_COUNT_ERROR") {
      console.error(`${TAG_ER_CON_COUNT_ERROR} ${err.message}`);
    } else if (err.code === "ECONNREFUSED") {
      console.error(`${TAG_ECONNREFUSED} ${err.message}`);
    } else {
      console.error(`${TAG_CONNECTION_ERROR} ${err.message}`);
    }
  } else {
    console.log(TAG_CONNECTED);
    connection.release(); // Release connection back to pool
    console.log(TAG_SUCCESS);
  }
});


module.exports = pool;