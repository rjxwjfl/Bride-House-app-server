const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv").config();
const helmet = require("helmet");
const jwtTokenFilter = require("./security/tokenFilter");
const useragnet = require("express-useragent");
const {
  successLoggingHandler,
  errorLoggingHandler,
} = require("./configs/morganConfig");
const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(helmet());
app.use(useragnet.express());
app.use(successLoggingHandler);
app.use(errorLoggingHandler);

app.use("/item", require("./src/router/itemRouter"));
app.use("/history", require("./src/router/historyRouter"))
app.use("/customer", require("./src/router/customerRouter"));

app.use(function onError(err, req, res, next) {
  // The error id is attached to `res.sentry` to be returned
  // and optionally displayed to the user for support.
  res.statusCode = 500;
  res.end(res.sentry + "\n");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
