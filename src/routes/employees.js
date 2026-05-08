const router = require("express").Router();
const pool   = require("../db");
const auth   = require("../middleware/auth");

// Xodimni formatlash
function formatEmp(e) {
  return {
    id:             e.id,
    fullName:       `${e.first_name} ${e.last_name}`,
    firstName:      e.first_name,
    lastName:       e.last_name,
    phone:          e.phone,
    gender:         e.gender,
    birthDate:      e.birth_date,
    hire_date:      e.hire_date,
    position:       e.position,
    departmentId:   e.department_id,
    departmentName: e.department_name,
    status:         e.status,
    image_path:     e.image_path,
  };
}

const BASE_QUERY = `
  SELECT e.*, d.name as department_name
  FROM employees e
  LEFT JOIN departments d ON e.department_id = d.id
`;

// GET /api/employees
router.get("/", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(BASE_QUERY + " ORDER BY e.id");
    res.json(rows.map(formatEmp));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/employees/count
router.get("/count", auth, async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT COUNT(*) FROM employees");
    res.json(parseInt(rows[0].count));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/employees/active-percentage
router.get("/active-percentage", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT
        ROUND(
          COUNT(*) FILTER (WHERE status = 'ACTIVE') * 100.0 / NULLIF(COUNT(*), 0), 1
        ) as percentage
       FROM employees`
    );
    res.json(parseFloat(rows[0].percentage) || 0);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/employees/new-employees/month
router.get("/new-employees/month", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT COUNT(*) FROM employees
       WHERE hire_date >= DATE_TRUNC('month', CURRENT_DATE)`
    );
    res.json(parseInt(rows[0].count));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/employees/search?name=...
router.get("/search", auth, async (req, res) => {
  try {
    const { name = "" } = req.query;
    const { rows } = await pool.query(
      BASE_QUERY +
      ` WHERE CONCAT(e.first_name,' ',e.last_name) ILIKE $1 ORDER BY e.id`,
      [`%${name}%`]
    );
    res.json(rows.map(formatEmp));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/employees/department/:name
router.get("/department/:name", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      BASE_QUERY + ` WHERE d.name ILIKE $1 ORDER BY e.id`,
      [req.params.name]
    );
    res.json(rows.map(formatEmp));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/employees/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      BASE_QUERY + " WHERE e.id = $1", [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: "Topilmadi" });
    res.json(formatEmp(rows[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/employees/save
router.post("/save", auth, async (req, res) => {
  try {
    const { firstName, lastName, phone, gender, birthDate, hireDate, position, departmentId, status, image_path } = req.body;
    if (!firstName || !lastName || !phone)
      return res.status(400).json({ message: "Ism, familiya va telefon majburiy" });

    const { rows } = await pool.query(
      `INSERT INTO employees
        (first_name, last_name, phone, gender, birth_date, hire_date, position, department_id, status, image_path)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING id`,
      [firstName, lastName, phone, gender, birthDate, hireDate, position, departmentId || null, status || "ACTIVE", image_path || null]
    );
    const { rows: full } = await pool.query(BASE_QUERY + " WHERE e.id = $1", [rows[0].id]);
    res.status(201).json(formatEmp(full[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/employees/:id
router.put("/:id", auth, async (req, res) => {
  try {
    const { firstName, lastName, phone, gender, birthDate, hireDate, position, departmentId, status, image_path } = req.body;
    const { rows: cur } = await pool.query("SELECT * FROM employees WHERE id = $1", [req.params.id]);
    if (!cur[0]) return res.status(404).json({ message: "Topilmadi" });
    const e = cur[0];

    await pool.query(
      `UPDATE employees SET
        first_name    = $1, last_name   = $2, phone      = $3,
        gender        = $4, birth_date  = $5, hire_date  = $6,
        position      = $7, department_id = $8, status   = $9,
        image_path    = $10
       WHERE id = $11`,
      [
        firstName  ?? e.first_name,   lastName   ?? e.last_name,
        phone      ?? e.phone,        gender     ?? e.gender,
        birthDate  ?? e.birth_date,   hireDate   ?? e.hire_date,
        position   ?? e.position,     departmentId ?? e.department_id,
        status     ?? e.status,       image_path ?? e.image_path,
        req.params.id,
      ]
    );
    const { rows: full } = await pool.query(BASE_QUERY + " WHERE e.id = $1", [req.params.id]);
    res.json(formatEmp(full[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/employees/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM employees WHERE id = $1", [req.params.id]);
    if (!rowCount) return res.status(404).json({ message: "Topilmadi" });
    res.json({ message: "O'chirildi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
