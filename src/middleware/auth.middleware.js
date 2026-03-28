const jwt = require("jsonwebtoken");
const userModel = require("../db/models/user.model");
async function verifyToken(req, res, next) {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findById(decoded.id);
    if (!user) {
      res.clearCookie("token");
      return res.status(401).json({ message: "Unauthorized" });
    }
    req.user = user;
    next();
  } catch (err) {
    res.clearCookie("token");
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function verifyAdmin(req, res, next) {
  try {
    if (req.user && req.user.role === "admin") {
    return  next();
    }
    return res.status(401).json({ message: "Unauthorized" });
  } catch (err) {
    console.log(err);
  }
}
async function verifyUser(req, res, next) {
  try {
    if (req.user && req.user.role === "user") {
   return   next();
    }
    return res.status(401).json({ message: "Unauthorized" });
  } catch (err) {
    console.log(err);
  }
}
module.exports = {
  verifyToken,
  verifyAdmin,
  verifyUser,
};
