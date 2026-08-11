import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import WeekView from "./pages/WeekView";
import Onboarding from "./pages/Onboarding";
import AIResult from "./pages/AIResult";
import Settings from "./pages/Settings";
import Stats from "./pages/Stats";

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface dark:bg-dark-bg">
        <div className="w-10 h-10 rounded-full border-4 border-royal border-t-transparent animate-spin" />
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route path="/inicio" element={<Home />} />
        <Route path="/agenda" element={<WeekView />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/onboarding/resultado" element={<AIResult />} />
        <Route path="/estatisticas" element={<Stats />} />
        <Route path="/perfil" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
