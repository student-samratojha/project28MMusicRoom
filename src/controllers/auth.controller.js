const userModel = require("../db/models/user.model");
const auditModel = require("../db/models/audit.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
async function auditLog(req, action) {
  try {
    const audit = new auditModel({
      user: req.user?._id || null,
      action: action,
      route: req.originalUrl,
      ip: req.ip,
      userAgent: req.header("user-agent"),
    });
    await audit.save();
  } catch (err) {
    console.log(err);
  }
}

async function getRegister(req, res) {
  res.render("register");
}

async function postRegister(req, res) {
  try {
    const { name, email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (user) {
      await auditLog(req, "Register Failed-User Already Exists");
      return res.status(400).json({ message: "User Already Exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const use = new userModel({ name, email, password: hashedPassword });
    await use.save();
    await auditLog(req, "Register Success");
    res.redirect("/auth/login?register=success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function getLogin(req, res) {
  res.render("login");
}

async function postLogin(req, res) {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user) {
      await auditLog(req, "Login Failed-User Not Found");
      return res.status(400).json({ message: "User Not Found" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await auditLog(req, "Login Failed-Invalid Password");
      return res.status(400).json({ message: "Invalid Password" });
    }
    if (user.isDeleted) {
      await auditLog(req, "Login Failed-User Deleted");
      return res.status(400).json({ message: "User Deleted" });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
    );
    await auditLog(req, "Login Success");
    res.cookie("token", token, { httpOnly: true });
    res.redirect(`/secure/${user.role}?login=success`);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
async function Logout(req, res) {
  try {
    res.clearCookie("token");
    await auditLog(req, "Logout Success");
    return res.redirect("/auth/login?logout=success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
module.exports = {
  getRegister,
  postRegister,
  getLogin,
  postLogin,
  Logout,
  auditLog,
};
