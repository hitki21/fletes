const db = require('./db');

// Guardar que una oferta fue aceptada para una solicitud
async function aceptarOferta({ solicitud_id, oferta_id }) {
  // Insertamos en la tabla selecciones
  const [result] = await db.query(
    `
    INSERT INTO selecciones (solicitud_id, oferta_id)
    VALUES (?, ?)
    `,
    [solicitud_id, oferta_id]
  );

  // También podemos marcar la solicitud como "cerrada"
  await db.query(
    `
    UPDATE solicitudes
    SET estado = 'cerrada'
    WHERE id = ?
    `,
    [solicitud_id]
  );

  return {
    seleccion_id: result.insertId,
    solicitud_id,
    oferta_id
  };
}

// Obtener la selección (quién ganó) de una solicitud
async function obtenerSeleccionPorSolicitud(solicitud_id) {
  const [rows] = await db.query(
    `
    SELECT 
      s.id           AS seleccion_id,
      s.confirmado_en,
      o.id           AS oferta_id,
      o.precio,
      o.mensaje,
      u.id           AS fletero_id,
      u.nombre       AS fletero_nombre,
      u.telefono,
      u.vehiculo
    FROM selecciones s
    JOIN ofertas o   ON o.id = s.oferta_id
    JOIN usuarios u  ON u.id = o.fletero_id
    WHERE s.solicitud_id = ?
    LIMIT 1
    `,
    [solicitud_id]
  );

  if (rows.length === 0) return null;
  return rows[0];
}

module.exports = {
  aceptarOferta,
  obtenerSeleccionPorSolicitud,
};
