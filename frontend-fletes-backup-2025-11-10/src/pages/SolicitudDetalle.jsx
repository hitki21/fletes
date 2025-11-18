// src/pages/SolicitudDetalle.jsx
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "@/api";

function fmtDate(d) {
  if (!d) return "-";
  try {
    const iso = typeof d === "string" ? d : new Date(d).toISOString().slice(0, 10);
    const [y,m,dd] = iso.split("-");
    return `${dd}/${m}/${y}`;
  } catch { return String(d); }
}

export default function SolicitudDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const rol = localStorage.getItem("rol") || ""; // 'usuario' | 'tecnico' | 'admin'

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await api.get(`/solicitudes/${id}`);
        if (mounted) setItem(data?.data || null);
      } catch (e) {
        const status = e?.response?.status;
        if (status === 404) setError("Solicitud no encontrada");
        else if (status === 401) { localStorage.clear(); navigate("/login", { replace:true }); }
        else setError(e?.response?.data?.error || e.message || "Error al cargar");
      }
    })();
    return () => { mounted = false; };
  }, [id, navigate]);

  async function cambiarEstado(nuevo) {
    if (!nuevo || nuevo === item.estado) return;
    try {
      setGuardando(true);
      await api.patch(`/solicitudes/${id}/estado`, { estado: nuevo });
      setItem(prev => ({ ...prev, estado: nuevo }));
    } catch (e) {
      alert(e?.response?.data?.error || "No se pudo cambiar el estado");
    } finally {
      setGuardando(false);
    }
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <p className="mb-4">{error}</p>
          <Link to="/solicitudes" className="text-emerald-400 hover:underline">Volver</Link>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">Cargando…</div>
      </div>
    );
  }

  const puedeEditar = rol === 'tecnico' || rol === 'admin';

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-start justify-center p-6">
      <div className="w-full max-w-3xl bg-slate-800/70 border border-slate-700 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Solicitud #{item.id}</h1>
          <Link to="/solicitudes" className="text-emerald-400 hover:underline">← Volver</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-slate-400 text-sm">Origen</div>
            <div className="text-base">{item.origen}</div>
          </div>
          <div>
            <div className="text-slate-400 text-sm">Destino</div>
            <div className="text-base">{item.destino}</div>
          </div>
          <div className="md:col-span-2">
            <div className="text-slate-400 text-sm">Descripción</div>
            <div className="text-base">{item.descripcion}</div>
          </div>
          <div>
            <div className="text-slate-400 text-sm">Fecha servicio</div>
            <div className="text-base">{fmtDate(item.fecha_servicio)}</div>
          </div>
          <div>
            <div className="text-slate-400 text-sm">Estado</div>
            {!puedeEditar ? (
              <div className="text-base capitalize">{item.estado}</div>
            ) : (
              <select
                disabled={guardando}
                value={item.estado}
                onChange={(e) => cambiarEstado(e.target.value)}
                className="w-full rounded bg-slate-900/60 border border-slate-700 px-3 py-2 outline-none focus:border-emerald-500 capitalize"
              >
                <option value="pendiente">pendiente</option>
                <option value="asignado">asignado</option>
                <option value="completado">completado</option>
              </select>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
