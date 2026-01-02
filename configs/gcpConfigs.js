const { Storage } = require("@google-cloud/storage");
const Multer = require("multer");
const dotenv = require("dotenv").config();

const storage = new Storage({
  keyFilename: process.env.GOOGLE_SERVICE_ACCOUNT_KEY,
});

const bucket = storage.bucket(process.env.GOOGLE_CLOUD_STORAGE_BUCKET);

const multer = Multer({
  storage: Multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024,
  }
});


module.exports = { multer, bucket };
