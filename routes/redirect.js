// routes/redirect.js
const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/:code", async (req, res, next) => {
  const { code } = req.params;

  // prevent conflicts
  if (code === "api" || code === "healthz") return next();

  const result = await db.query(`SELECT url FROM links WHERE code = $1`, [
    code,
  ]);

  if (result.rows.length === 0) return res.status(404).send("Not found");

  await db.query(
    `UPDATE links SET clicks = clicks + 1, last_clicked = now() WHERE code = $1`,
    [code]
  );

  res.redirect(302, result.rows[0].url);
});

module.exports = router;
