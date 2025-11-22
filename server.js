// server.js
const express = require("express");
const path = require("path");
require("dotenv").config();
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const apiLinksRouter = require("./routes/apiLinks");
const redirectRouter = require("./routes/redirect");

const app = express();
const PORT = process.env.PORT || 3000;

// Helmet: disable CSP only (important for stats.js)
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

app.use(cors());
app.use(express.json());

// Rate limit
const limiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 200 });
app.use(limiter);

// Serve static frontend
app.use(express.static(path.join(__dirname, "public")));

// Healthcheck
app.get("/healthz", (req, res) => {
  res.json({ ok: true, version: "1.0" });
});

// API routes
app.use("/api/links", apiLinksRouter);

// Stats page
app.get("/code/:code", (req, res) => {
  res.sendFile(path.join(__dirname, "public/stats.html"));
});

// Redirect must ALWAYS be last
app.use("/", redirectRouter);

app.listen(PORT, () => console.log(`Server running on ${PORT}`));
