import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import { readSession } from "./lib/session";
import Batches from "./pages/Batches";
import Dashboard from "./pages/Dashboard";
import Detection from "./pages/Detection";
import History from "./pages/History";
import Login from "./pages/Login";
import Monitoring from "./pages/Monitoring";
import Predictions from "./pages/Predictions";
import Reports from "./pages/Reports";

function RequireAuth() {
  if (!readSession()) return <Navigate to="/login" replace />;
  return <AppLayout />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireAuth />}>
        <Route index element={<Dashboard />} />
        <Route path="detection" element={<Detection />} />
        <Route path="batches" element={<Batches />} />
        <Route path="monitoring" element={<Monitoring />} />
        <Route path="predictions" element={<Predictions />} />
        <Route path="history" element={<History />} />
        <Route path="reports" element={<Reports />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
