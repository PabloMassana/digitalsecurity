const express = require("express");
const { ObjectId } = require("mongodb");
const { getDb } = require("../db.js");
const { requireAuth } = require("../middleware/auth.js");
const { isValidId, publicMovie } = require("../utils/serialize.js");

const router = express.Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const { id } = req.user;
    const db = getDb();
    const user = await db.collection("users").findOne({ _id: new ObjectId(id) }, { projection: { favorites: 1 } });
    const favorites = user?.favorites || [];
    if (!favorites.length) return res.json([]);

    const movies = await db.collection("movies").find({ _id: { $in: favorites } }).toArray();
    const byId = new Map(movies.map((movie) => [String(movie._id), movie]));
    return res.json(favorites.map((movieId) => byId.get(String(movieId))).filter(Boolean).map(publicMovie));
  } catch (error) {
    return next(error);
  }
});

router.param("movieId", (req, res, next, id) => {
  if (!isValidId(id)) return res.status(404).json({ error: "Película no encontrada." });
  req.movieId = new ObjectId(id);
  return next();
});

router.put("/:movieId", async (req, res, next) => {
  try {
    const db = getDb();
    const movie = await db.collection("movies").findOne({ _id: req.movieId }, { projection: { _id: 1 } });
    if (!movie) return res.status(404).json({ error: "Película no encontrada." });

    await db.collection("users").updateOne({ _id: new ObjectId(req.user.id) }, {
      $addToSet: { favorites: req.movieId }
    });
    return res.sendStatus(204);
  } catch (error) {
    return next(error);
  }
});

router.delete("/:movieId", async (req, res, next) => {
  try {
    await getDb().collection("users").updateOne({ _id: new ObjectId(req.user.id) }, {
      $pull: { favorites: req.movieId }
    });
    return res.sendStatus(204);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
