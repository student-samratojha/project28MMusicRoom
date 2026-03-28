const userModel = require("../db/models/user.model");
const auditModel = require("../db/models/audit.model");
const { auditLog } = require("./auth.controller");
const playlistModel = require("../db/models/playlist.model");
const songModel = require("../db/models/song.model");
async function getAdmin(req, res) {
  try {
    const playlists = await playlistModel.find().populate("songs").populate("user");
    const songs = await songModel.find();
    const users = await userModel.find();
    const audits = await auditModel
      .find()
      .populate("user")
      .sort({ createdAt: -1 })
      .limit(10);
    res.render("admin", { users, audits,
      playlists,
      songs,
      admin: req.user });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function deleteUser(req, res) {
  try {
    const { id } = req.body;
    const user = await userModel.findById(id);
    if (!user) {
      await auditLog(req, "Delete Failed-User Not Found");
      return res.status(404).json({ message: "User Not Found" });
    }
    user.isDeleted = true;
    await user.save();
    await auditLog(req, "Delete Success");
    res.redirect("/secure/admin?delete=success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function restoreUser(req, res) {
  try {
    const { id } = req.body;
    const user = await userModel.findById(id);
    if (!user) {
      await auditLog(req, "Restore Failed-User Not Found");
      return res.status(404).json({ message: "User Not Found" });
    }
    user.isDeleted = false;
    await user.save();
    await auditLog(req, "Restore Success");
    res.redirect("/secure/admin?restore=success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function getUser(req, res) {
  try {
    const playlists = await playlistModel.find({ user: req.user._id });
    const songs = await songModel.find();
    res.render("user", { user: req.user , playlists, songs});
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
module.exports = {
  getAdmin,
  deleteUser,
  restoreUser,
  getUser,
};
