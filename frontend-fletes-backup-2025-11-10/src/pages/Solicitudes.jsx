// src/pages/Solicitudes.jsx
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

// "2025-10-30" -> "30/10/2025"
function fmtDate(d) {
  if (!d) return "-";
  try {
    // si viene como string, creamos un Date
    const dateObj = new Date(d);
    if (Number.isNaN(dateObj.getTime())) return String(d);

    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
    const dd = String(dateObj.getDate()).padStart(2, "0");

    return `${dd}/${mm}/${yyyy}`;
  } catch {
    return String(d);
  }
}

export default function Solicitudes() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    async function cargar() {
      try {
        setError("");
        setCargando(true);

        const { data } = await api.get("/solicitudes");
        const lista = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];
        if (mounted) setItems(lista);
      } catch (e) {
        const status = e?.response?.status;
        if (status === 401) {
          localStorage.clear();
          window.location.href = "/login";
          return;
        }
        const msg =
          e?.response?.data?.error ||
          e?.response?.data?.message ||
          e.message ||
          "No se pudieron cargar las solicitudes";
        if (mounted) setError(msg);
      } finally {
        if (mounted) setCargando(false);
      }
    }

    cargar();
    return () => {
      mounted = false;
    };
  }, []);

  function handleLogout() {
    localStorage.clear();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-start justify-center p-6">
      <div className="w-full max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Solicitudes</h1>

          <div className="flex gap-3">
            <button
              onClick={handleLogout}
              className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Cerrar sesion
            </button>

            <Link
              to="/solicitudes/nueva"
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Nueva solicitud
            </Link>
          </div>
        </div>

        {cargando && (
          <div className="bg-slate-800 border border-slate-700 p-4 rounded-lg">
            Cargando solicitudes...
          </div>
        )}

        {error && !cargando && (
          <div className="bg-red-600/20 border border-red-600 text-red-200 p-3 rounded mb-4">
            {error}
          </div>
        )}

        {!cargando && !error && items.length === 0 && (
          <div className="bg-slate-800 border border-slate-700 p-4 rounded-lg">
            Aun no hay solicitudes.
          </div>
        )}

        {!cargando && !error && items.length > 0 && (
          <div className="overflow-x-auto bg-slate-800 border border-slate-700 rounded-lg">
            <table className="min-w-full text-sm text-slate-100">
              <thead className="bg-slate-700/50 text-slate-50">
                <tr>
                  <th className="text-left px-4 py-3">#</th>
                  <th className="text-left px-4 py-3">Origen</th>
                  <th className="text-left px-4 py-3">Destino</th>
                  <th className="text-left px-4 py-3">Descripcion</th>
                  <th className="text-left px-4 py-3">Fecha</th>
                </tr>
              </thead>
              <tbody className="text-slate-100">
                {items.map((s, i) => (
                  <tr key={s.id ?? i} className="border-t border-slate-700">
                    <td className="px-4 py-3">{s.id ?? i + 1}</td>
                    <td className="px-4 py-3">{s.origen}</td>
                    <td className="px-4 py-3">{s.destino}</td>
                    <td className="px-4 py-3">{s.descripcion}</td>
                    <td className="px-4 py-3">
                      {fmtDate(
                        s.fecha_servicio || s.fechaServicio || s.fecha
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
