// controllers/linkController.js
const db = require("../db");
const { isValidCode, isValidUrl } = require("../utils/validators");

function randomCode(len = 6) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (let i = 0; i < len; i++)
    out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

exports.createLink = async (req, res) => {
  const { url, code } = req.body;

  if (!url || !isValidUrl(url))
    return res.status(400).json({ error: "Invalid URL" });

  let finalCode = code ? code : randomCode(6);

  if (code && !isValidCode(code))
    return res.status(400).json({ error: "Code must match [A-Za-z0-9]{6,8}" });

  try {
    const result = await db.query(
      `INSERT INTO links (code, url) VALUES ($1, $2)
       RETURNING code, url, clicks, last_clicked, created_at`,
      [finalCode, url]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505")
      return res.status(409).json({ error: "Code already exists" });

    res.status(500).json({ error: "Server error" });
  }
};

exports.listLinks = async (req, res) => {
  const { rows } = await db.query(
    `SELECT code, url, clicks, last_clicked, created_at
     FROM links ORDER BY created_at DESC`
  );
  res.json(rows);
};

exports.getLink = async (req, res) => {
  const { code } = req.params;

  const result = await db.query(
    `SELECT code, url, clicks, last_clicked, created_at
     FROM links WHERE code = $1`,
    [code]
  );

  if (result.rows.length === 0)
    return res.status(404).json({ error: "Not found" });

  res.json(result.rows[0]);
};

exports.deleteLink = async (req, res) => {
  const { code } = req.params;

  const result = await db.query(`DELETE FROM links WHERE code = $1`, [code]);

  if (result.rowCount === 0)
    return res.status(404).json({ error: "Not found" });

  res.status(204).send();
};
