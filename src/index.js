require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const helmet  = require("helmet");

const app = express();

// ─── Middleware ───────────────────────────────
app.use(helmet());
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000"],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ──────────────────────────────────
app.use("/api/users/login",  require("./routes/auth"));
app.use("/api/users/logout", require("./routes/auth"));
app.use("/api/users",        require("./routes/users"));
app.use("/api/departments",  require("./routes/departments"));
app.use("/api/employees",    require("./routes/employees"));
app.use("/api/salaries",     require("./routes/salaries"));
app.use("/api/patients",     require("./routes/patients"));
app.use("/api/appointments", require("./routes/appointments"));

// ─── Health check ─────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status: "✅ MedCore API ishlayapti",
    version: "1.0.0",
    time: new Date().toISOString(),
  });
});

// ─── 404 handler ──────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route topilmadi: ${req.method} ${req.url}` });
});

// ─── Error handler ────────────────────────────
app.use((err, req, res, next) => {
  console.error("❌ Server xatoligi:", err.message);
  res.status(500).json({ message: "Server xatoligi" });
});

// ─── Start ────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 MedCore API: http://localhost:${PORT}`);
  console.log(`📋 Muhit: ${process.env.NODE_ENV || "development"}`);
});
