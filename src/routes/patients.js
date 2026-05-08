const router = require("express").Router();
const pool   = require("../db");
const auth   = require("../middleware/auth");

function formatPatient(r) {
  return {
    id:           r.id,
    fullName:     r.full_name,
    birthDate:    r.birth_date,
    gender:       r.gender,
    phone:        r.phone,
    bloodType:    r.blood_type,
    diagnosis:    r.diagnosis,
    status:       r.status,
    admittedDate: r.admitted_date,
    doctorId:     r.doctor_id,
    doctorName:   r.doctor_name || null,
    wardId:       r.ward_id,
    wardName:     r.ward_name  || null,
    notes:        r.notes,
    createdAt:    r.created_at,
  };
}

const BASE = `
  SELECT p.*,
    CONCAT(e.first_name,' ',e.last_name) as doctor_name,
    d.name as ward_name
  FROM patients p
  LEFT JOIN employees   e ON p.doctor_id = e.id
  LEFT JOIN departments d ON p.ward_id   = d.id
`;

// GET /api/patients
router.get("/", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(BASE + " ORDER BY p.id DESC");
    res.json(rows.map(formatPatient));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/patients/count
router.get("/count", auth, async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT COUNT(*) FROM patients");
    res.json(parseInt(rows[0].count));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/patients/critical
router.get("/critical", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(BASE + " WHERE p.status = 'CRITICAL' ORDER BY p.id DESC");
    res.json(rows.map(formatPatient));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/patients/search?name=...
router.get("/search", auth, async (req, res) => {
  try {
    const { name = "" } = req.query;
    const { rows } = await pool.query(
      BASE + " WHERE p.full_name ILIKE $1 ORDER BY p.id DESC",
      [`%${name}%`]
    );
    res.json(rows.map(formatPatient));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/patients/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const { rows } = await pool.query(BASE + " WHERE p.id = $1", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: "Topilmadi" });
    res.json(formatPatient(rows[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/patients
router.post("/", auth, async (req, res) => {
  try {
    const {
      fullName, birthDate, gender, phone, bloodType,
      diagnosis, status = "ADMITTED", admittedDate, doctorId, wardId, notes,
    } = req.body;

    if (!fullName || !phone || !diagnosis)
      return res.status(400).json({ message: "fullName, phone, diagnosis majburiy" });

    const { rows } = await pool.query(
      `INSERT INTO patients
        (full_name, birth_date, gender, phone, blood_type, diagnosis, status, admitted_date, doctor_id, ward_id, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id`,
      [fullName, birthDate || null, gender || null, phone, bloodType || null,
       diagnosis, status, admittedDate || new Date().toISOString().slice(0,10),
       doctorId || null, wardId || null, notes || null]
    );
    const { rows: full } = await pool.query(BASE + " WHERE p.id = $1", [rows[0].id]);
    res.status(201).json(formatPatient(full[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/patients/:id
router.put("/:id", auth, async (req, res) => {
  try {
    const { rows: cur } = await pool.query("SELECT * FROM patients WHERE id = $1", [req.params.id]);
    if (!cur[0]) return res.status(404).json({ message: "Topilmadi" });
    const p = cur[0];

    const {
      fullName, birthDate, gender, phone, bloodType,
      diagnosis, status, admittedDate, doctorId, wardId, notes,
    } = req.body;

    await pool.query(
      `UPDATE patients SET
        full_name=$1, birth_date=$2, gender=$3, phone=$4, blood_type=$5,
        diagnosis=$6, status=$7, admitted_date=$8, doctor_id=$9, ward_id=$10, notes=$11
       WHERE id=$12`,
      [
        fullName     ?? p.full_name,    birthDate    ?? p.birth_date,
        gender       ?? p.gender,       phone        ?? p.phone,
        bloodType    ?? p.blood_type,   diagnosis    ?? p.diagnosis,
        status       ?? p.status,       admittedDate ?? p.admitted_date,
        doctorId     !== undefined ? doctorId || null : p.doctor_id,
        wardId       !== undefined ? wardId   || null : p.ward_id,
        notes        ?? p.notes,
        req.params.id,
      ]
    );
    const { rows: full } = await pool.query(BASE + " WHERE p.id = $1", [req.params.id]);
    res.json(formatPatient(full[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/patients/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM patients WHERE id = $1", [req.params.id]);
    if (!rowCount) return res.status(404).json({ message: "Topilmadi" });
    res.json({ message: "O'chirildi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
