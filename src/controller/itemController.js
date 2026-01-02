const pool = require("../../configs/dbConfigs");
const runQuery = require("../../util/runQuery");
const { bucket } = require("../../configs/gcpConfigs");
const sharp = require("sharp");

const itemController = {
  getItemList: async (req, res) => {
    const query = `
      SELECT
        id,
        event_type AS eventType,
        item_type AS itemType,
        serial_no AS serialNo,
        state,
        first_inbound AS firstInbound,
        image,
        thumbnail,
        w_price AS wPrice,
        d_price AS dPrice
      FROM item
    `;

    try {
      const result = await runQuery(query);
      return res.status(200).send({ success: true, result });
    } catch (error) {
      res.locals.errorMessage = error;
      return res.status(500).send({ success: false, error });
    }
  },

  getItem: async (req, res) => {
    const code = req.params.code;
    const event = parseInt(code.slice(0, 2), 10);
    const item = parseInt(code.slice(2, 4), 10);
    const serial = code.slice(4);
    const query = `
      SELECT *
      FROM item
      WHERE event_type = ? AND item_type = ? AND serial_no = ?
    `;

    try {
      const result = await runQuery(query, [event, item, serial]);
      return res.status(200).send({ success: true, result });
    } catch (error) {
      res.locals.errorMessage = error;
      return res.status(500).send({ success: false, error });
    }
  },

  addItem: async (req, res) => {
    const { event_type, item_type, w_price, d_price } = req.body;
    const checkSerial = `
      SELECT 
        MAX(serial_no) AS serial 
      FROM item 
      WHERE event_type = ? AND item_type = ?
    `;

    const insertItemQuery = `
      INSERT INTO item (event_type, item_type, serial_no, image, thumbnail, w_price, d_price)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    let connection;
    let originUrl, thumbnailUrl;

    try {
      connection = await pool.promise().getConnection();
      await connection.beginTransaction();

      const row = await connection.query(checkSerial, [event_type, item_type]);
      const serial = row[0][0].serial || 0;
      const newSerial = serial + 1;

    
      
      if (req.file) {
        const imageUrlPromise = new Promise((resolve, reject) => {
          const file = req.file;
          const { originalname } = file;
          const fileName = `images/${itemId}_${originalname}`;
          const thumbnailName = `images/thumbnail/${itemId}_${originalname}`;
          const fileUpload = bucket.file(fileName);
          const thumbnailUpload = bucket.file(thumbnailName);
          const blobStream = fileUpload.createWriteStream();
          
          blobStream.end(file.buffer);
          
          blobStream.on("finish", async () => {
            originUrl = `https://storage.googleapis.com/${process.env.GOOGLE_CLOUD_STORAGE_BUCKET}/${fileName}`;
            
            try {
              // 썸네일 품질 조정 후 업로드
              const thumbnailBuffer = await sharp(file.buffer).jpeg({ quality: 30 }).toBuffer();
              const thumbnailStream = thumbnailUpload.createWriteStream();
              thumbnailStream.end(thumbnailBuffer);
              
              thumbnailStream.on("finish", async () => {
                thumbnailUrl = `https://storage.googleapis.com/${process.env.GOOGLE_CLOUD_STORAGE_BUCKET}/${thumbnailName}`;
                resolve();
              });
              
              thumbnailStream.on("error", (error) => {
                reject(error);
              });
            } catch (error) {
              reject(error);
            }
          });
          
          blobStream.on("error", (error) => {
            reject(error);
          });
        });
        
        await imageUrlPromise;
      }

      await connection.query(insertItemQuery, [event_type, item_type, newSerial, originUrl, thumbnailUrl, w_price, d_price]);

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

  insertImage: async (req, res) => {
    const itemId = req.params.itemId;
    const insertImage = `
      UPDATE item
      SET
        image = ?,
        thumbnail = ?
      WHERE id = ?
    `;

    let connection;
    let originUrl, thumbnailUrl;

    try {
      connection = await pool.promise().getConnection();
      await connection.beginTransaction();

      if (req.file) {
        const imageUrlPromise = new Promise((resolve, reject) => {
          const file = req.file;
          const { originalname } = file;
          const fileName = `images/${itemId}_${originalname}`;
          const thumbnailName = `images/thumbnail/${itemId}_${originalname}`;
          const fileUpload = bucket.file(fileName);
          const thumbnailUpload = bucket.file(thumbnailName);
          const blobStream = fileUpload.createWriteStream();

          blobStream.end(file.buffer);

          blobStream.on("finish", async () => {
            originUrl = `https://storage.googleapis.com/${process.env.GOOGLE_CLOUD_STORAGE_BUCKET}/${fileName}`;

            try {
              // 썸네일 품질 조정 후 업로드
              const thumbnailBuffer = await sharp(file.buffer).jpeg({ quality: 30 }).toBuffer();
              const thumbnailStream = thumbnailUpload.createWriteStream();
              thumbnailStream.end(thumbnailBuffer);

              thumbnailStream.on("finish", async () => {
                thumbnailUrl = `https://storage.googleapis.com/${process.env.GOOGLE_CLOUD_STORAGE_BUCKET}/${thumbnailName}`;
                resolve();
              });

              thumbnailStream.on("error", (error) => {
                reject(error);
              });
            } catch (error) {
              reject(error);
            }
          });

          blobStream.on("error", (error) => {
            reject(error);
          });
        });

        await imageUrlPromise;
      }

      await connection.query(insertImage, [originUrl, thumbnailUrl, itemId]);

      await connection.commit();

      return res.status(200).send({ success: true });
    } catch (error) {
      if (connection) await connection.rollback();
      res.locals.errorMessage = error;
      return res.status(500).send({ success: false, error });
    } finally {
      if (connection) connection.release();
    }
  },

  updateImage: async (req, res) => {
    const itemId = req.params.itemId;
    const getImage = `
      SELECT 
        image, 
        thumbnail 
      FROM item
      WHERE id = ?
    `;

    const updateImage = `
      UPDATE item
      SET
        image = ?,
        thumbnail = ?
      WHERE id = ?
    `;


    let connection;
    let originUrl, thumbnailUrl;

    try {
      connection = await pool.promise().getConnection();
      await connection.beginTransaction();

      const rows = await connection.query(getImage, [itemId]);
      const { image, thumbnail } = rows[0][0] || {};

      if (image) {
        const originPath = image.split(`${process.env.GOOGLE_CLOUD_STORAGE_BUCKET}/`)[1];
        await bucket.file(originPath).delete().catch((err) => {
          console.error(`Failed to delete original image: ${err.message}`);
        });
      }
  
      if (thumbnail) {
        const thumbnailPath = thumbnail.split(`${process.env.GOOGLE_CLOUD_STORAGE_BUCKET}/`)[1];
        await bucket.file(thumbnailPath).delete().catch((err) => {
          console.error(`Failed to delete thumbnail: ${err.message}`);
        });
      }

      if (req.file) {
        const imageUrlPromise = new Promise((resolve, reject) => {
          const file = req.file;
          const { originalname } = file;
          const fileName = `images/${itemId}_${originalname}`;
          const thumbnailName = `images/thumbnail/${itemId}_${originalname}`;
          const fileUpload = bucket.file(fileName);
          const thumbnailUpload = bucket.file(thumbnailName);
          const blobStream = fileUpload.createWriteStream();

          blobStream.end(file.buffer);

          blobStream.on("finish", async () => {
            originUrl = `https://storage.googleapis.com/${process.env.GOOGLE_CLOUD_STORAGE_BUCKET}/${fileName}`;

            try {
              // 썸네일 품질 조정 후 업로드
              const thumbnailBuffer = await sharp(file.buffer).jpeg({ quality: 30 }).toBuffer();
              const thumbnailStream = thumbnailUpload.createWriteStream();
              thumbnailStream.end(thumbnailBuffer);

              thumbnailStream.on("finish", async () => {
                thumbnailUrl = `https://storage.googleapis.com/${process.env.GOOGLE_CLOUD_STORAGE_BUCKET}/${thumbnailName}`;
                resolve();
              });

              thumbnailStream.on("error", (error) => {
                reject(error);
              });
            } catch (error) {
              reject(error);
            }
          });

          blobStream.on("error", (error) => {
            reject(error);
          });
        });

        await imageUrlPromise;
      }

      await connection.query(updateImage, [originUrl, thumbnailUrl, itemId]);

      await connection.commit();
      return res.status(200).send({ success: true });
    } catch (error) {
      if (connection) await connection.rollback();
      res.locals.errorMessage = error;
      return res.status(500).send({ success: false, error });
    } finally {
      if (connection) connection.release();
    }
  },

  deleteImage: async(req, res) => {
    const itemId = req.params.itemId;
    const getImage = `
      SELECT 
        image, 
        thumbnail 
      FROM item
      WHERE id = ?
    `;

    const deleteImage = `
      UPDATE item
      SET
        image = NULL,
        thumbnail = NULL
      WHERE id = ?
    `;


    let connection;

    try {
      connection = await pool.promise().getConnection();
      await connection.beginTransaction();

      const rows = await connection.query(getImage, [itemId]);
      const { image, thumbnail } = rows[0][0] || {};

      if (image) {
        const originPath = image.split(`${process.env.GOOGLE_CLOUD_STORAGE_BUCKET}/`)[1];
        await bucket.file(originPath).delete().catch((err) => {
          console.error(`Failed to delete original image: ${err.message}`);
        });
      }
  
      if (thumbnail) {
        const thumbnailPath = thumbnail.split(`${process.env.GOOGLE_CLOUD_STORAGE_BUCKET}/`)[1];
        await bucket.file(thumbnailPath).delete().catch((err) => {
          console.error(`Failed to delete thumbnail: ${err.message}`);
        });
      }

      await connection.query(deleteImage, [itemId]);

      await connection.commit();
      return res.status(200).send({ success: true });
    } catch (error) {
      if (connection) await connection.rollback();
      res.locals.errorMessage = error;
      return res.status(500).send({ success: false, error });
    } finally {
      if (connection) connection.release();
    }
  },

  updatePrice: async (req, res) => {
    const itemId = req.params.itemId;
    const { w_price, d_price } = req.body;
    const query = `
      UPDATE item
      SET
        w_price = COALESCE(NULLIF(?, w_price), w_price),
        d_price = COALESCE(NULLIF(?, d_price), d_price)
      WHERE item_id = ?
    `;

    let connection;

    try {
      connection = await pool.promise().getConnection();
      await connection.beginTransaction();

      await connection.query(query, [w_price, d_price, itemId]);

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
  }
};

module.exports = itemController;
