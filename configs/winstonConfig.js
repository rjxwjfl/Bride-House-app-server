const winston = require("winston");
const winstonDaily = require("winston-daily-rotate-file");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv").config();

var env = process.env.NODE_ENV;

const logsDir = path.join(__dirname, "logs");
fs.existsSync(logsDir) || fs.mkdirSync(logsDir);

const errorLogDir = path.join(logsDir, "errorLog");
fs.existsSync(errorLogDir) || fs.mkdirSync(errorLogDir);

const requestLogDir = path.join(logsDir, "requestLog");
fs.existsSync(requestLogDir) || fs.mkdirSync(requestLogDir);


const enumerateErrorFormat = winston.format((info) => {
  if (info instanceof Error) {
    Object.assign(info, { message: info.stack });
  }
  return info;
});

const requestTransport = new winstonDaily({
  filename: path.join(requestLogDir, "SUCCESS-%DATE%.log"),
  datePattern: "YYYYMMDD",
  zippedArchive: true,
  maxSize: "20m",
  maxFiles: "30d",
});

const errorTransport = new winstonDaily({
  filename: path.join(errorLogDir, "ERROR-%DATE%.log"),
  datePattern: "YYYYMMDD",
  zippedArchive: true,
  maxSize: "20m",
  maxFiles: "30d",
});

const requestLogger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    env === "development"
      ? winston.format.colorize()
      : winston.format.uncolorize(),
    winston.format.splat(),
    winston.format.timestamp(),
    winston.format.printf(({ level, message }) => {
      return `[${level}]: ${message}`;
    })
  ),
  transports: [requestTransport],
});

const errorLogger = winston.createLogger({
  level: "error",
  format: winston.format.combine(
    enumerateErrorFormat(),
    env === "development"
      ? winston.format.colorize()
      : winston.format.uncolorize(),
    winston.format.splat(),
    winston.format.timestamp(),
    winston.format.printf(({ level, message }) => {
      return `[${level}]: ${message}`;
    })
  ),
  transports: [errorTransport],
});

module.exports = { successLogger: requestLogger, errorLogger };
