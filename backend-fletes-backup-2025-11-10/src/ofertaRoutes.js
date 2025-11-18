const express = require('express');
const router = express.Router();
const ofertaService = require('./ofertaService');

// GET /ofertas/:solicitudId
// → el cliente (dueño de la solicitud) ve todas las ofertas recibidas
router.get('/:solicitudId', async (req, res) => {
  try {
    const solicitudId = req.params.solicitudId;
    const data = await ofertaService.obtenerOfertasPorSolicitud(solicitudId);
    res.json({ ok: true, data });
  } catch (err) {
    console.error('Error al obtener ofertas:', err);
    res.status(500).json({ ok: false, error: 'No se pudieron obtener ofertas' });
  }
});

// POST /ofertas
// → un fletero manda su oferta a una solicitud
router.post('/', async (req, res) => {
  try {
    const { solicitud_id, fletero_id, precio, mensaje } = req.body;

    if (!solicitud_id || !fletero_id || !precio) {
      return res.status(400).json({
        ok: false,
        error: 'Faltan campos obligatorios (solicitud_id, fletero_id, precio)'
      });
    }

    const nueva = await ofertaService.crearOferta({
      solicitud_id,
      fletero_id,
      precio,
      mensaje: mensaje || ''
    });

    res.status(201).json({
      ok: true,
      message: 'Oferta enviada',
      data: nueva
    });

  } catch (err) {
    console.error('Error al crear oferta:', err);
    res.status(500).json({ ok: false, error: 'No se pudo crear la oferta' });
  }
});

module.exports = router;
