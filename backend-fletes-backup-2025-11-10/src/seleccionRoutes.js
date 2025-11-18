const express = require('express');
const router = express.Router();
const seleccionService = require('./seleccionService');

// POST /selecciones/aceptar
// body: { solicitud_id, oferta_id }
router.post('/aceptar', async (req, res) => {
  try {
    const { solicitud_id, oferta_id } = req.body;

    if (!solicitud_id || !oferta_id) {
      return res.status(400).json({
        ok: false,
        error: 'Faltan campos: solicitud_id y oferta_id son obligatorios'
      });
    }

    const seleccion = await seleccionService.aceptarOferta({ solicitud_id, oferta_id });

    res.status(201).json({
      ok: true,
      message: 'Oferta aceptada. Solicitud cerrada ✅',
      data: seleccion
    });
  } catch (err) {
    console.error('Error al aceptar oferta:', err);
    res.status(500).json({ ok: false, error: 'No se pudo aceptar la oferta' });
  }
});

// GET /selecciones/:solicitudId
// -> "quién fue el fletero elegido para esta solicitud"
router.get('/:solicitudId', async (req, res) => {
  try {
    const solicitudId = req.params.solicitudId;
    const ganador = await seleccionService.obtenerSeleccionPorSolicitud(solicitudId);

    if (!ganador) {
      return res.json({
        ok: true,
        selected: false,
        message: 'Esta solicitud aún no tiene fletero seleccionado'
      });
    }

    res.json({
      ok: true,
      selected: true,
      data: ganador
    });
  } catch (err) {
    console.error('Error al obtener selección:', err);
    res.status(500).json({ ok: false, error: 'No se pudo obtener selección' });
  }
});

module.exports = router;
