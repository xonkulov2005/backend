const router = require("express").Router();
const pool   = require("../db");
const auth   = require("../middleware/auth");

// GET /api/salaries/all
router.get("/all", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT s.*, CONCAT(e.first_name,' ',e.last_name) as employee_name
       FROM salaries s
       LEFT JOIN employees e ON s.employee_id = e.id
       ORDER BY s.id DESC`
    );
    res.json(rows.map(r => ({
      id:           r.id,
      employeeId:   r.employee_id,
      employeeName: r.employee_name,
      amount:       parseFloat(r.amount),
      bonus:        parseFloat(r.bonus),
      currency:     r.currency,
      paymentDate:  r.payment_date,
    })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/salaries/top10
router.get("/top10", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT s.*, CONCAT(e.first_name,' ',e.last_name) as employee_name
       FROM salaries s
       LEFT JOIN employees e ON s.employee_id = e.id
       ORDER BY s.amount DESC LIMIT 10`
    );
    res.json(rows.map(r => ({
      id: r.id, employeeId: r.employee_id,
      employeeName: r.employee_name,
      amount: parseFloat(r.amount), bonus: parseFloat(r.bonus),
      currency: r.currency, paymentDate: r.payment_date,
    })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/salaries/monthly-stats
router.get("/monthly-stats", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT
        TO_CHAR(payment_date, 'YYYY-MM') as month,
        SUM(amount) as "totalAmount",
        SUM(bonus)  as "totalBonus",
        COUNT(*)    as count
       FROM salaries
       GROUP BY month
       ORDER BY month DESC
       LIMIT 12`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/salaries/employee/:id
router.get("/employee/:id", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM salaries WHERE employee_id = $1 ORDER BY payment_date DESC`,
      [req.params.id]
    );
    res.json(rows.map(r => ({
      id: r.id, employeeId: r.employee_id,
      amount: parseFloat(r.amount), bonus: parseFloat(r.bonus),
      currency: r.currency, paymentDate: r.payment_date,
    })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/salaries/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM salaries WHERE id = $1", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: "Topilmadi" });
    const r = rows[0];
    res.json({
      id: r.id, employeeId: r.employee_id,
      amount: parseFloat(r.amount), bonus: parseFloat(r.bonus),
      currency: r.currency, paymentDate: r.payment_date,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/salaries
router.post("/", auth, async (req, res) => {
  try {
    const { employeeId, amount, bonus = 0, currency = "sum", paymentDate } = req.body;
    if (!employeeId || !amount || !paymentDate)
      return res.status(400).json({ message: "employeeId, amount, paymentDate majburiy" });

    const { rows } = await pool.query(
      `INSERT INTO salaries (employee_id, amount, bonus, currency, payment_date)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [employeeId, amount, bonus, currency, paymentDate]
    );
    const r = rows[0];
    res.status(201).json({
      id: r.id, employeeId: r.employee_id,
      amount: parseFloat(r.amount), bonus: parseFloat(r.bonus),
      currency: r.currency, paymentDate: r.payment_date,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/salaries/:id
router.put("/:id", auth, async (req, res) => {
  try {
    const { amount, bonus, currency, paymentDate } = req.body;
    const { rows: cur } = await pool.query("SELECT * FROM salaries WHERE id = $1", [req.params.id]);
    if (!cur[0]) return res.status(404).json({ message: "Topilmadi" });
    const s = cur[0];

    const { rows } = await pool.query(
      `UPDATE salaries SET amount=$1, bonus=$2, currency=$3, payment_date=$4
       WHERE id=$5 RETURNING *`,
      [amount ?? s.amount, bonus ?? s.bonus, currency ?? s.currency, paymentDate ?? s.payment_date, req.params.id]
    );
    const r = rows[0];
    res.json({
      id: r.id, employeeId: r.employee_id,
      amount: parseFloat(r.amount), bonus: parseFloat(r.bonus),
      currency: r.currency, paymentDate: r.payment_date,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/salaries/:id/bonus
router.put("/:id/bonus", auth, async (req, res) => {
  try {
    const { bonus } = req.body;
    if (bonus === undefined)
      return res.status(400).json({ message: "bonus majburiy" });

    const { rows } = await pool.query(
      "UPDATE salaries SET bonus=$1 WHERE id=$2 RETURNING *",
      [bonus, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: "Topilmadi" });
    const r = rows[0];
    res.json({
      id: r.id, employeeId: r.employee_id,
      amount: parseFloat(r.amount), bonus: parseFloat(r.bonus),
      currency: r.currency, paymentDate: r.payment_date,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/salaries/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM salaries WHERE id = $1", [req.params.id]);
    if (!rowCount) return res.status(404).json({ message: "Topilmadi" });
    res.json({ message: "O'chirildi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
