// src/pages/NuevaSolicitud.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function NuevaSolicitud() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    origen: "",
    destino: "",
    descripcion: "",
    fecha: "",
  });

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setError("");
      setEnviando(true);

      await api.post("/solicitudes", {
        origen: form.origen,
        destino: form.destino,
        descripcion: form.descripcion,
        fecha: form.fecha || new Date().toISOString().slice(0, 10),
      });

      navigate("/solicitudes");
    } catch (e2) {
      const status = e2?.response?.status;
      if (status === 401) {
        localStorage.clear();
        window.location.href = "/login";
        return;
      }
      const msg =
        e2?.response?.data?.error ||
        e2?.response?.data?.message ||
        e2.message ||
        "No se pudo guardar la solicitud";
      setError(msg);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-start justify-center p-6">
      <div className="w-full max-w-xl bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4">Nueva solicitud</h1>

        {error && (
          <div className="bg-red-600/20 border border-red-600 text-red-200 p-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1" htmlFor="origen">
              Origen
            </label>
            <input
              id="origen"
              name="origen"
              type="text"
              value={form.origen}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-600 text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1" htmlFor="destino">
              Destino
            </label>
            <input
              id="destino"
              name="destino"
              type="text"
              value={form.destino}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-600 text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1" htmlFor="descripcion">
              Descripcion
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-600 text-white"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm mb-1" htmlFor="fecha">
              Fecha del servicio
            </label>
            <input
              id="fecha"
              name="fecha"
              type="date"
              value={form.fecha}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-600 text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/solicitudes")}
              className="px-4 py-2 rounded-lg border border-slate-500 text-slate-200 hover:bg-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60"
            >
              {enviando ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
