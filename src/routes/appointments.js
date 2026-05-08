const router = require("express").Router();
const pool   = require("../db");
const auth   = require("../middleware/auth");

function formatAppt(r) {
  return {
    id:          r.id,
    patientName: r.patient_name,
    patientId:   r.patient_id,
    doctorId:    r.doctor_id,
    doctorName:  r.doctor_name || null,
    wardId:      r.ward_id,
    wardName:    r.ward_name   || null,
    date:        r.appt_date,
    time:        r.appt_time?.slice(0, 5),
    type:        r.type,
    status:      r.status,
    notes:       r.notes,
    createdAt:   r.created_at,
  };
}

const BASE = `
  SELECT a.*,
    CONCAT(e.first_name,' ',e.last_name) as doctor_name,
    d.name as ward_name
  FROM appointments a
  LEFT JOIN employees   e ON a.doctor_id = e.id
  LEFT JOIN departments d ON a.ward_id   = d.id
`;

// GET /api/appointments
router.get("/", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(BASE + " ORDER BY a.appt_date DESC, a.appt_time DESC");
    res.json(rows.map(formatAppt));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/today
router.get("/today", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      BASE + " WHERE a.appt_date = CURRENT_DATE ORDER BY a.appt_time",
    );
    res.json(rows.map(formatAppt));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/stats
router.get("/stats", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'SCHEDULED') as scheduled,
        COUNT(*) FILTER (WHERE status = 'COMPLETED') as completed,
        COUNT(*) FILTER (WHERE status = 'CANCELLED') as cancelled,
        COUNT(*) FILTER (WHERE appt_date = CURRENT_DATE) as today
       FROM appointments`
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(BASE + " WHERE a.id = $1", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: "Topilmadi" });
    res.json(formatAppt(rows[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/appointments
router.post("/", auth, async (req, res) => {
  try {
    const {
      patientName, patientId, doctorId, wardId,
      date, time, type = "Konsultatsiya", status = "SCHEDULED", notes,
    } = req.body;

    if (!patientName || !date || !time)
      return res.status(400).json({ message: "patientName, date, time majburiy" });

    const { rows } = await pool.query(
      `INSERT INTO appointments
        (patient_name, patient_id, doctor_id, ward_id, appt_date, appt_time, type, status, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING id`,
      [patientName, patientId || null, doctorId || null, wardId || null,
       date, time, type, status, notes || null]
    );
    const { rows: full } = await pool.query(BASE + " WHERE a.id = $1", [rows[0].id]);
    res.status(201).json(formatAppt(full[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/appointments/:id
router.put("/:id", auth, async (req, res) => {
  try {
    const { rows: cur } = await pool.query("SELECT * FROM appointments WHERE id = $1", [req.params.id]);
    if (!cur[0]) return res.status(404).json({ message: "Topilmadi" });
    const a = cur[0];

    const {
      patientName, patientId, doctorId, wardId,
      date, time, type, status, notes,
    } = req.body;

    await pool.query(
      `UPDATE appointments SET
        patient_name=$1, patient_id=$2, doctor_id=$3, ward_id=$4,
        appt_date=$5, appt_time=$6, type=$7, status=$8, notes=$9
       WHERE id=$10`,
      [
        patientName ?? a.patient_name,
        patientId   !== undefined ? patientId || null : a.patient_id,
        doctorId    !== undefined ? doctorId  || null : a.doctor_id,
        wardId      !== undefined ? wardId    || null : a.ward_id,
        date   ?? a.appt_date,
        time   ?? a.appt_time,
        type   ?? a.type,
        status ?? a.status,
        notes  ?? a.notes,
        req.params.id,
      ]
    );
    const { rows: full } = await pool.query(BASE + " WHERE a.id = $1", [req.params.id]);
    res.json(formatAppt(full[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/appointments/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM appointments WHERE id = $1", [req.params.id]);
    if (!rowCount) return res.status(404).json({ message: "Topilmadi" });
    res.json({ message: "O'chirildi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
