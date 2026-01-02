const pool = require("../../configs/dbConfigs");
const runQuery = require("../../util/runQuery");
const { bucket } = require("../../configs/gcpConfigs");

const historyController = {
  getReservationList: async (req, res) => {
    const query = `
      SELECT
        h.id,
        JSON_OBJECT (
          'id', i.id,
          'eventType', i.event_type,
          'itemType', i.item_type,
          'serialNo', i.serial_no,
          'state', i.state,
          'firstInbound', i.first_inbound,
          'image', i.image,
          'thumbnail', i.thumbnail,
          'wPrice', i.w_price,
          'dPrice', i.d_price
        ) AS item,
        JSON_OBJECT (
          'id', c.id,
          'username', c.username,
          'contact', c.contact
        ) AS customer,
        h.event_type AS eventType,
        h.price,
        h.reserved_date AS reservedDate,
        h.outbound_flag AS outboundFlag,
        h.outbound_date AS outboundDate,
        h.inbound_date AS inboundDate
      FROM history h
      INNER JOIN customer c ON h.customer_id = c.id
      INNER JOIN item_history ih ON h.id = ih.history_id
      LEFT JOIN item i ON ih.item_id = i.id
    `;

    try {
      const result = await runQuery(query);
      return res.status(200).send({ success: true, result });
    } catch (error) {
      res.locals.errorMessage = error;
      return res.status(500).send({ success: false, error });
    }
  },

  getReservation: async (req, res) => {
    const itemId = req.params.itemId;
    const query = `
      SELECT
        h.id,
        JSON_OBJECT (
          'id', c.id,
          'username', c.username,
          'contact', c.contact
        ) AS customer,
        h.event_type AS eventType,
        h.price,
        h.reserved_date AS reservedDate,
        h.outbound_flag AS outboundFlag,
        h.outbound_date AS outboundDate,
        h.inbound_date AS inboundDate
      FROM item i
      INNER JOIN item_history ih ON i.id = ih.item_id
      LEFT JOIN history h ON ih.history_id = h.id
      LEFT JOIN customer c ON h.customer_id = c.id
      WHERE i.id = ?
    `;

    try {
      const result = await runQuery(query, [itemId]);
      return res.status(200).send({ success: true, result });
    } catch (error) {
      res.locals.errorMessage = error;
      return res.status(500).send({ success: false, error });
    }
  },

  addReservation: async (req, res) => {
    const itemId = req.params.itemId;
    const { username, contact, event_type, price, reserved_date } = req.body;
    const checkUserQuery = `
      SELECT id
      FROM customer
      WHERE username = ? AND contact = ?
    `;

    const insertUserQuery = `
      INSERT INTO customer (username, contact)
      VALUES (?, ?)
    `;

    const historyQuery = `
      INSERT INTO history (customer_id, event_type, price, reserved_date)
      VALUES (?, ?, ?, ?)
    `;

    const itemHistory = `
      INSERT INTO item_history (item_id, history_id)
      VALUES (?, ?)
    `;

    let connection;

    try {
      connection = await pool.promise().getConnection();
      await connection.beginTransaction();

      let rows = await connection.query(checkUserQuery, [username, contact]);
      let customerId;

      if (rows[0].length > 0) {
        customerId = rows[0].id;
      } else {
        const insertResult = await connection.query(insertUserQuery, [username, contact]);
        customerId = insertResult[0].insertId;
      }

      const ins = await connection.query(historyQuery, [customerId, event_type, price, reserved_date]);
      const rid = ins[0].insertId;

      await connection.query(itemHistory, [itemId, rid]);

      connection.commit();
      return res.status(200).send({ success: true });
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

  setOutbound: async (req, res) => {
    const itemId = req.params.itemId;
    const historyId = req.params.hId;
    const { outbound_date } = req.body;
    const itemQuery = `
      UPDATE item
      SET state = 1
      WHERE id = ?
    `;

    const outboundQuery = `
      UPDATE history
      SET
        outbound_flag = 1,
        outbound_date = ?
      WHERE id = ?
    `;

    let connection;

    try {
      connection = await pool.promise().getConnection();
      await connection.beginTransaction();

      await connection.query(outboundQuery, [outbound_date, historyId]);
      await connection.query(itemQuery, [itemId]);

      connection.commit();
      return res.status(200).send({ success: true });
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

  setInbound: async (req, res) => {
    const itemId = req.params.itemId;
    const historyId = req.params.hId;
    const { inbound_date } = req.body;
    const itemQuery = `
      UPDATE item
      SET state = 0
      WHERE id = ?
    `;

    const inboundQuery = `
      UPDATE history
      SET
        inbound_date = ?
      WHERE id = ?
    `;

    let connection;

    try {
      connection = await pool.promise().getConnection();
      await connection.beginTransaction();

      await connection.query(inboundQuery, [inbound_date, historyId]);
      await connection.query(itemQuery, [itemId]);

      connection.commit();
      return res.status(200).send({ success: true });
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

  cancelReservation: async (req, res) => {
    const itemId = req.params.itemId;
    const historyId = req.params.hId;
    const deleteHistory = `
      DELETE FROM history
      WHERE id = ?
    `;

    const deleteItemHistory = `
      DELETE FROM item_history
      WHERE item_id = ? AND history_id = ?
    `;

    let connection;

    try {
      connection = await pool.promise().getConnection();
      await connection.beginTransaction();

      await connection.query(deleteItemHistory, [itemId, historyId]);
      await connection.query(deleteHistory, [historyId]);

      connection.commit();
      return res.status(200).send({ success: true });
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

module.exports = historyController;
