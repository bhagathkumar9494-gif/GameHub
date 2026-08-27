import { Response, NextFunction } from "express";
import { query } from "../db";
import { AuthRequest } from "../middleware/authMiddleware";

// @desc    Add a game to user's favorites
// @route   POST /api/favorites
// @access  Private
export const addFavorite = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized." });
    }
    const userId = req.user.id;
    const gameId = req.body.gameId || req.body.game_id;

    if (!gameId) {
      return res.status(400).json({
        success: false,
        message: "gameId is required.",
      });
    }

    // Parameterized query to check if duplicate
    const checkRes = await query(
      "SELECT * FROM favorites WHERE user_id = $1 AND game_id = $2",
      [userId, gameId]
    );

    if (checkRes.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Game is already in favorites.",
        favorite: checkRes.rows[0],
      });
    }

    // Parameterized query to insert favorite
    const insertRes = await query(
      "INSERT INTO favorites (user_id, game_id) VALUES ($1, $2) RETURNING *",
      [userId, gameId]
    );

    return res.status(201).json({
      success: true,
      message: "Game added to favorites.",
      favorite: insertRes.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's favorites list
// @route   GET /api/favorites
// @access  Private
export const getFavorites = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized." });
    }
    const userId = req.user.id;

    // Parameterized query
    const favRes = await query(
      "SELECT id, game_id, created_at FROM favorites WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );

    return res.json({
      success: true,
      favorites: favRes.rows,
      gameIds: favRes.rows.map((row: any) => row.game_id),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a game from favorites
// @route   DELETE /api/favorites/:gameId
// @access  Private
export const removeFavorite = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized." });
    }
    const userId = req.user.id;
    const { gameId } = req.params;

    if (!gameId) {
      return res.status(400).json({
        success: false,
        message: "gameId parameter is required.",
      });
    }

    // Parameterized query
    const deleteRes = await query(
      "DELETE FROM favorites WHERE user_id = $1 AND game_id = $2 RETURNING *",
      [userId, gameId]
    );

    if (deleteRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Favorite not found or already removed.",
      });
    }

    return res.json({
      success: true,
      message: "Game removed from favorites.",
      removed: deleteRes.rows[0],
    });
  } catch (error) {
    next(error);
  }
};
