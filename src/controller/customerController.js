const pool = require("../../configs/dbConfigs");

const customerController = {
  getCustomer: async (req, res) => {
    const { contact } = req.body;
    const query = `
      
    `;
  },

  addCustomer: async (req, res) => {
    const { username, contact } = req.body;
    const query = `
      INSERT INTO customer (username, contact)
      VALUES (?, ?)
    `;

    let connection;

    try {
      connection = await pool.promise().getConnection();
      await connection.beginTransaction();

      const ins = await connection.query(query, [username, contact]);
      const uid = ins[0].insertId;

      connection.commit();
      return res.status(200).send({ success: true , uid});
    } catch (error) {
      connection.rollback();
      res.locals.errorMessage = error;
      return res.status(500).send({ success: false, error });
    } finally {
      if (connection) {
        connection.release();
      }
    }
  },

};

module.exports = customerController;
