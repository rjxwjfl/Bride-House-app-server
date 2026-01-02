const pool = require("../configs/dbConfigs");

const runQuery = async (query, params) => {
  let connection;
  try {
    connection = await pool.promise().getConnection();
    const [rows, fields] = await connection.execute(query, params);
    return rows;
  } catch (error) {
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

module.exports = runQuery;
