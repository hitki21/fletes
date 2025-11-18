// src/authService.js
const db = require("./db"); // igual que en solicitudService
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

async function login(email, password) {
  // Buscar usuario por email
  const [rows] = await db.query(
    "SELECT * FROM usuarios WHERE email = ?",
    [email]
  );

  const user = rows[0];
  if (!user) {
    return null; // no existe ese correo
  }

  // Comparar password contra el hash
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    return null; // password incorrecta
  }

  const payload = {
    id: user.id,
    email: user.email,
    nombre: user.nombre,
    rol: user.rol,
  };

  const secret = process.env.JWT_SECRET || "secreto_fletes_dev";
  const token = jwt.sign(payload, secret, { expiresIn: "8h" });

  return { token, user: payload };
}

module.exports = {
  login,
};
