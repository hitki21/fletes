// src/usuarioService.js
const db = require('./db');

async function obtenerUsuarios() {
  const [rows] = await db.query(
    `SELECT id, nombre, email, rol, telefono, vehiculo, reputacion, creado_en
     FROM usuarios
     ORDER BY id ASC`
  );
  return rows;
}

module.exports = {
  obtenerUsuarios
};
