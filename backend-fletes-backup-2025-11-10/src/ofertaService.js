const db = require('./db');

// Obtener todas las ofertas de una solicitud específica
async function obtenerOfertasPorSolicitud(solicitud_id) {
  const [rows] = await db.query(
    `
    SELECT 
      o.id,
      o.precio,
      o.mensaje,
      o.creada_en,
      u.id   AS fletero_id,
      u.nombre AS fletero_nombre,
      u.telefono,
      u.vehiculo
    FROM ofertas o
    JOIN usuarios u ON u.id = o.fletero_id
    WHERE o.solicitud_id = ?
    ORDER BY o.creada_en ASC
    `,
    [solicitud_id]
  );

  return rows;
}

// Crear una nueva oferta de un fletero a una solicitud
async function crearOferta({ solicitud_id, fletero_id, precio, mensaje }) {
  const [result] = await db.query(
    `
    INSERT INTO ofertas (solicitud_id, fletero_id, precio, mensaje)
    VALUES (?, ?, ?, ?)
    `,
    [solicitud_id, fletero_id, precio, mensaje]
  );

  return {
    id: result.insertId,
    solicitud_id,
    fletero_id,
    precio,
    mensaje
  };
}

module.exports = {
  obtenerOfertasPorSolicitud,
  crearOferta,
};
