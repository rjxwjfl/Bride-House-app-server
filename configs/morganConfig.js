const morgan = require("morgan");
const {successLogger, errorLogger} = require("./winstonConfig");
const useragent = require("express-useragent");

morgan.token("message", (req, res) => res.locals.errorMessage || "");

const successResponseFormat = `[:date[clf]] [:remote-addr - :remote-user ":referrer" ":user-agent"] "[:method] :url" :status :res[content-length] (:response-time ms)`;
const errorResponseFormat = `[:date[clf]] [:remote-addr - :remote-user ":referrer" ":user-agent"] "[:method] :url" :status :res[content-length] (:response-time ms) - :message`;

const errorLoggingHandler = morgan(errorResponseFormat, {
  skip: (req, res) => res.statusCode < 400,
  stream: {
    write: (message) => errorLogger.error(message.trim()),
  },
});

const successLoggingHandler = morgan(successResponseFormat, {
  skip: (req, res) => res.statusCode >= 400,
  stream: {
    write: (message) => successLogger.info(message.trim()),
  },
});

module.exports = {successLoggingHandler, errorLoggingHandler};
