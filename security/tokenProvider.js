const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const serviceAccount = require("../serviceAccountKey.json");
const pool = require("../configs/dbConfig");
const client = new OAuth2Client(serviceAccount.client_id);
const dotenv = require("dotenv").config();

const tokenProvider = {
  reissueAccessToken: async (req, res) => {
    const idToken = req.headers.identifier.replace("Bearer ", "");
    const { userId } = req.body;
    const latestAccess = new Date();
    const latestAccessUpdate = `
      UPDATE user_dtl
      SET latest_access = ?
      WHERE user_id = ?
    `;


    if (!userId){
      return res.status(404).send({ success: false, error: "User ID does not exist in the request."});
    }

    let connection;
    
    try {
      const ticket = await client.verifyIdToken({
        idToken: idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      
      const jwtPayload = {
        sub: payload.sub,
        userId: userId,
        email: payload.email,
      };
      
      connection = await pool.promise().getConnection();
      await connection.query(latestAccessUpdate, [latestAccess, userId]);

      const accessToken = generateAccessToken(jwtPayload);

      res.header('authorization', `Bearer ${accessToken}`);

      const result = "A new Access token has been issued.";

      return res.status(200).send({ success: true, result });
    } catch (error) {
      return res.status(401).send({ success: false, error });
    } finally {
      if (connection) {
        connection.release();
      }
    }
  },

  generateAccessToken: generateAccessToken,

  generateRefreshToken: generateRefreshToken,

  tokenDecoder: tokenDecoder,
};

function generateAccessToken(payload) {
  const secretKey = process.env.JWT_SECRET_KEY;
  const option = {
    algorithm: "HS256",
    expiresIn: "1h",
    issuer: "Rally",
  };

  const accessToken = jwt.sign(payload, secretKey, option);

  return accessToken;
}

function generateRefreshToken(payload) {
  const secretKey = process.env.JWT_SECRET_KEY;
  const option = {
    algorithm: "HS256",
    expiresIn: "7d",
    issuer: "Rally",
  };

  const refreshToken = jwt.sign(payload, secretKey, option);

  return refreshToken;
}

function tokenDecoder(header){
  const token = header.replace("Bearer ", "");
  const decoded = jwt.decode(token);
  
  return decoded.userId;
}

module.exports = tokenProvider;
