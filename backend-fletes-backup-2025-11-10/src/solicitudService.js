// src/solicitudService.js
const db = require('./db'); // tu pool MySQL

async function crearSolicitud({ usuario_id, origen, destino, descripcion, fecha_servicio }) {
  const [result] = await db.query(
    `INSERT INTO solicitudes (usuario_id, origen, destino, descripcion, fecha_servicio)
     VALUES (?, ?, ?, ?, ?)`,
    [usuario_id, origen, destino, descripcion, fecha_servicio]
  );

  return {
    id: result.insertId,
    usuario_id,
    origen,
    destino,
    descripcion,
    fecha_servicio
  };
}

async function obtenerSolicitudes() {
  const [rows] = await db.query(
    `SELECT s.id,
            s.origen,
            s.destino,
            s.descripcion,
            s.fecha_servicio,
            u.nombre   AS solicitante,
            u.telefono AS telefono
     FROM solicitudes s
     JOIN usuarios u ON u.id = s.usuario_id
     ORDER BY s.id DESC`
  );

  return rows;
}

module.exports = {
  crearSolicitud,
  obtenerSolicitudes
};
