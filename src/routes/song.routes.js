const router = require("express").Router();
const songController = require("../controllers/song.controller");
const {
  verifyToken,
  verifyAdmin,
  verifyUser,
} = require("../middleware/auth.middleware");
router.get("/fetch/:id",verifyToken,verifyUser,songController.fetchPlaylist);
router.get("/play", verifyToken, verifyUser, songController.getPlay);
router.get("/add", verifyToken, verifyAdmin, songController.getAddSong);
router.post("/add", verifyToken, verifyAdmin, songController.postAddSong);
router.post("/delete", verifyToken, verifyAdmin, songController.deleteSong);
router.post("/restore", verifyToken, verifyAdmin, songController.restoreSong);
router.get(
  "/addPlaylist",
  verifyToken,
  verifyUser,
  songController.getAddPlaylist,
);
router.post(
  "/addPlaylist",
  verifyToken,
  verifyUser,
  songController.postAddPlaylist,
);
router.post(
  "/deletePlaylist",
  verifyToken,
  verifyUser,
  songController.deletePlaylist,
);
router.post(
  "/restorePlaylist",
  verifyToken,
  verifyUser,
  songController.restorePlaylist,
);

router.get("/import", verifyToken, verifyAdmin, songController.fetchSongsFromDeezer);
module.exports = router;
