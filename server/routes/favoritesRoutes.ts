import express from "express";
import { addFavorite, getFavorites, removeFavorite } from "../controllers/favoritesController";
import authMiddleware from "../middleware/authMiddleware";

const router = express.Router();

// All favorites routes are protected
router.use(authMiddleware as express.RequestHandler);

router.post("/", addFavorite as express.RequestHandler);
router.get("/", getFavorites as express.RequestHandler);
router.delete("/:gameId", removeFavorite as express.RequestHandler);

export default router;
