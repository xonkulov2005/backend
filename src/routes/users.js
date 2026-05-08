const router = require("express").Router();
const bcrypt = require("bcryptjs");
const pool   = require("../db");
const auth   = require("../middleware/auth");

// GET /api/users
router.get("/", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, username, email, role_name as \"roleName\", status, created_at FROM users ORDER BY id"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, username, email, role_name as \"roleName\", status, created_at FROM users WHERE id = $1",
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: "Topilmadi" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/users
router.post("/", auth, async (req, res) => {
  try {
    const { username, email, password, roleName = "USER", status = "ACTIVE" } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email va parol majburiy" });

    const hashed = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (username, email, password, role_name, status)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, username, email, role_name as "roleName", status`,
      [username, email, hashed, roleName, status]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "23505")
      return res.status(400).json({ message: "Bu email allaqachon mavjud" });
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/users/:id
router.put("/:id", auth, async (req, res) => {
  try {
    const { username, email, password, roleName, status } = req.body;
    const { rows: current } = await pool.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
    if (!current[0]) return res.status(404).json({ message: "Topilmadi" });

    const u = current[0];
    const newPassword = password ? await bcrypt.hash(password, 10) : u.password;

    const { rows } = await pool.query(
      `UPDATE users SET
        username  = $1,
        email     = $2,
        password  = $3,
        role_name = $4,
        status    = $5
       WHERE id = $6
       RETURNING id, username, email, role_name as "roleName", status`,
      [
        username  ?? u.username,
        email     ?? u.email,
        newPassword,
        roleName  ?? u.role_name,
        status    ?? u.status,
        req.params.id,
      ]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/users/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM users WHERE id = $1", [req.params.id]);
    if (!rowCount) return res.status(404).json({ message: "Topilmadi" });
    res.json({ message: "O'chirildi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
