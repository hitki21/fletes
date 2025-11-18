// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Solicitudes from "./pages/Solicitudes";
import NuevaSolicitud from "./pages/NuevaSolicitud";

function RutaPrivada({ children }) {
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  const tieneToken = !!localStorage.getItem("token");

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/solicitudes"
          element={
            <RutaPrivada>
              <Solicitudes />
            </RutaPrivada>
          }
        />

        <Route
          path="/solicitudes/nueva"
          element={
            <RutaPrivada>
              <NuevaSolicitud />
            </RutaPrivada>
          }
        />

        <Route
          path="/"
          element={
            tieneToken ? (
              <Navigate to="/solicitudes" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
