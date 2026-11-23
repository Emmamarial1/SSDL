"use strict";

const express = require("express");

const app = express();

app.use(express.json());

// Import Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

app.use(express.json({ limit: "1mb" }));

app.get("/api/v1/health", function (req, res) {
  res.status(200).json({
    status: "ok",
    project: "South Sudan Digital Library",
    note: "Development scaffold only"
  });
});

app.use(function (req, res) {
  res.status(404).json({ error: "Route not found" });
});

module.exports = app;
