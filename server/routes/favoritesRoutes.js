const express = require("express");
const router = express.Router();
const { addFavorite, getFavorites, removeFavorite } = require("../controllers/favoritesController");
const authMiddleware = require("../middleware/authMiddleware");

// All favorites routes are protected
router.use(authMiddleware);

router.post("/", addFavorite);
router.get("/", getFavorites);
router.delete("/:gameId", removeFavorite);

module.exports = router;
