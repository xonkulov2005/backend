const router = require("express").Router();
const pool   = require("../db");
const auth   = require("../middleware/auth");

// GET /api/departments/all
router.get("/all", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, name, manager_id FROM departments ORDER BY id"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/departments/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM departments WHERE id = $1", [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: "Topilmadi" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/departments/create
router.post("/create", auth, async (req, res) => {
  try {
    const { name, manager_id } = req.body;
    if (!name) return res.status(400).json({ message: "Nom majburiy" });

    const { rows } = await pool.query(
      "INSERT INTO departments (name, manager_id) VALUES ($1,$2) RETURNING *",
      [name, manager_id || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "23505")
      return res.status(400).json({ message: "Bu nom allaqachon mavjud" });
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/departments/update/:id
router.put("/update/:id", auth, async (req, res) => {
  try {
    const { name, manager_id } = req.body;
    const { rows } = await pool.query(
      "UPDATE departments SET name=$1, manager_id=$2 WHERE id=$3 RETURNING *",
      [name, manager_id || null, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: "Topilmadi" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/departments/delete/:id
router.delete("/delete/:id", auth, async (req, res) => {
  try {
    // Bo'limda xodim bormi tekshirish
    const { rows: emps } = await pool.query(
      "SELECT COUNT(*) FROM employees WHERE department_id = $1", [req.params.id]
    );
    if (parseInt(emps[0].count) > 0)
      return res.status(400).json({ message: "Bu palatada xodimlar bor, avval ularni o'tkazing" });

    const { rowCount } = await pool.query(
      "DELETE FROM departments WHERE id = $1", [req.params.id]
    );
    if (!rowCount) return res.status(404).json({ message: "Topilmadi" });
    res.json({ message: "O'chirildi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
