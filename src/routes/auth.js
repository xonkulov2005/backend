const router  = require("express").Router();
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const pool    = require("../db");

// POST /api/users/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email va parol majburiy" });

    const { rows } = await pool.query(
      "SELECT * FROM users WHERE email = $1", [email]
    );
    const user = rows[0];
    if (!user)
      return res.status(401).json({ message: "Email yoki parol noto'g'ri" });

    if (user.status === "INACTIVE")
      return res.status(403).json({ message: "Hisobingiz bloklangan" });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ message: "Email yoki parol noto'g'ri" });

    const token = jwt.sign(
      { id: user.id, email: user.email, roleName: user.role_name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      accessToken: token,
      user: {
        id:       user.id,
        username: user.username,
        email:    user.email,
        roleName: user.role_name,
        status:   user.status,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server xatoligi" });
  }
});

// POST /api/users/logout
router.post("/logout", (req, res) => {
  res.json({ message: "Tizimdan chiqildi" });
});

module.exports = router;
