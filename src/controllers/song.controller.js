const { auditLog } = require("./auth.controller");
const userModel = require("../db/models/user.model");
const playlistModel = require("../db/models/playlist.model");
const songModel = require("../db/models/song.model");
const axios = require("axios");
async function getAddSong(req, res) {
  try {
    res.render("addSong", { admin: req.user });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function postAddSong(req, res) {
  try {
    const { title, artist, image, audio, category, duration } = req.body;
    const son = await songModel.findOne({ title });
    if (son) {
      await auditLog(req, "Add Song Failed-Song Already Exists");
      return res.status(400).json({ message: "Song Already Exists" });
    }
    const song = new songModel({
      title,
      artist,
      image,
      audio,
      category,
      duration,
    });
    await song.save();
    await auditLog(req, "Add Song Success");
    res.redirect("/secure/admin?addSong=success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function fetchSongs(req, res) {
  try {
    const response = await axios.get(
      "https://itunes.apple.com/search?term=arijit&entity=song",
    );

    const songs = response.data.results;

    for (let item of songs) {
      const exists = await songModel.findOne({ title: item.trackName });

      if (!exists) {
        await songModel.create({
          title: item.trackName,
          artist: item.artistName,
          image: item.artworkUrl100,
          audio: item.previewUrl,
          category: "happy",
          duration: "30 sec",
        });
      }
    }

    return res.redirect("/secure/admin?itunes=success");
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Import Failed" });
  }
}

async function deleteSong(req, res) {
  try {
    const { id } = req.body;
    const song = await songModel.findById(id);
    if (!song) {
      await auditLog(req, "Delete Song Failed-Song Not Found");
      return res.status(404).json({ message: "Song Not Found" });
    }
    song.isDeleted = true;
    await song.save();
    await auditLog(req, "Delete Song Success");
    res.redirect("/secure/admin?deleteSong=success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function restoreSong(req, res) {
  try {
    const { id } = req.body;
    const song = await songModel.findById(id);
    if (!song) {
      await auditLog(req, "Restore Song Failed-Song Not Found");
      return res.status(404).json({ message: "Song Not Found" });
    }
    song.isDeleted = false;
    await song.save();
    await auditLog(req, "Restore Song Success");
    res.redirect("/secure/admin?restoreSong=success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
async function getAddPlaylist(req, res) {
  try {
    const songs = await songModel.find();
    res.render("addPlaylist", { songs, user: req.user });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
async function postAddPlaylist(req, res) {
  try {
    const { name, songs } = req.body;
    const playlist = await playlistModel.findOne({ name });
    if (playlist) {
      await auditLog(req, "Add Playlist Failed-Playlist Already Exists");
      return res.status(400).json({ message: "Playlist Already Exists" });
    }
    const playlist1 = new playlistModel({ name, user: req.user._id, songs });
    await playlist1.save();
    await auditLog(req, "Add Playlist Success");
    res.redirect("/secure/user?addPlaylist=success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function deletePlaylist(req, res) {
  try {
    const { id } = req.body;
    const playlist = await playlistModel.findById(id);
    if (!playlist) {
      await auditLog(req, "Delete Playlist Failed-Playlist Not Found");
      return res.status(404).json({ message: "Playlist Not Found" });
    }
    playlist.isDeleted = true;
    await playlist.save();
    await auditLog(req, "Delete Playlist Success");
    res.redirect("/secure/user?deletePlaylist=success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
async function restorePlaylist(req, res) {
  try {
    const { id } = req.body;
    const playlist = await playlistModel.findById(id);
    if (!playlist) {
      await auditLog(req, "Restore Playlist Failed-Playlist Not Found");
      return res.status(404).json({ message: "Playlist Not Found" });
    }
    playlist.isDeleted = false;
    await playlist.save();
    await auditLog(req, "Restore Playlist Success");
    res.redirect("/secure/user?restorePlaylist=success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
async function getPlay(req, res) {
  try {
    const playlists = await playlistModel.find({ user: req.user._id });
    const songs = await songModel.find();
    res.render("playRoom", { playlists, songs, user: req.user, playlist: null });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
async function fetchPlaylist(req, res) {
  try {
    const { id } = req.params;
    const playlist = await playlistModel.findById(id).populate("songs");
    const songs = await songModel.find();
    const playlists = await playlistModel.find({ user: req.user._id });
    res.render("playRoom", { playlist, songs, user: req.user, playlists });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
module.exports = {
  getAddSong,
  postAddSong,
  getPlay,
  deleteSong,
  restoreSong,
  fetchPlaylist,
  fetchSongsFromDeezer: fetchSongs,
  getAddPlaylist,
  postAddPlaylist,
  deletePlaylist,
  restorePlaylist,
};
