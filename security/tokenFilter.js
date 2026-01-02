const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

const tokenFilter = async (req, res, next) => {
  const token = req.headers.authorization.replace("Bearer ", "");
  const secretKey = process.env.JWT_SECRET_KEY;

  if (!token) {
    return res.status(401).send({ success: false, authStatus: "Unauthorized" });
  }

  jwt.verify(token, secretKey, (error) => {
    if (error) {
      return res.status(401).send({ success: false, error });
    }
    next();
  });
};

module.exports = tokenFilter;
