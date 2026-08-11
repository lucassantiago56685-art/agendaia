import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Calendar, Sparkles, Plus, BarChart3, User, Moon, Sun, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import SessionModal from "./SessionModal";
import Avatar from "./Avatar";
import { toISODate } from "../lib/dates";

const navItems = [
  { to: "/agenda", label: "Agenda", icon: Calendar },
  { to: "/onboarding", label: "IA", icon: Sparkles },
  { to: "__fab__", label: "", icon: Plus },
  { to: "/estatisticas", label: "Estatísticas", icon: BarChart3 },
  { to: "/perfil", label: "Perfil", icon: User },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [quickAdd, setQuickAdd] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-surface dark:bg-dark-bg transition-colors">
      <header className="bg-brand-gradient sticky top-0 z-20 shadow-soft">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => navigate("/inicio")}
            className="font-heading font-bold text-white text-lg flex items-center gap-2"
          >
            <Sparkles size={20} className="opacity-90" />
            Agenda de Estudos
          </button>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-white/80">{user?.name || user?.email}</span>
            <button
              onClick={toggle}
              aria-label="Alternar tema"
              className="text-white/90 hover:text-white transition-transform hover:scale-110"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={logout}
              aria-label="Sair"
              className="text-white/90 hover:text-white transition-transform hover:scale-110"
            >
              <LogOut size={18} />
            </button>
            <button
              onClick={() => navigate("/perfil")}
              aria-label="Perfil"
              className="ring-2 ring-white/50 rounded-full hover:ring-white transition-all hover:scale-105"
            >
              <Avatar name={user?.name} email={user?.email} avatarUrl={user?.avatarUrl} size={30} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-5 pb-24 animate-fadeIn">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-gray-100 dark:border-slate-800 bg-white/90 dark:bg-dark-card/90 backdrop-blur">
        <div className="max-w-5xl mx-auto flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            if (item.to === "__fab__") {
              return (
                <button
                  key="fab"
                  onClick={() => setQuickAdd(true)}
                  className="ripple -mt-7 w-14 h-14 rounded-full bg-ai-gradient text-white shadow-soft-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
                  aria-label="Adicionar horário"
                >
                  <Icon size={26} />
                </button>
              );
            }
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[11px] transition-colors ${
                    isActive
                      ? "text-royal dark:text-royal font-medium"
                      : "text-muted hover:text-ink dark:hover:text-dark-text"
                  }`
                }
              >
                <Icon size={20} />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {quickAdd && (
        <SessionModal
          date={toISODate(new Date())}
          startTime="19:00"
          onClose={() => setQuickAdd(false)}
          onSaved={() => setQuickAdd(false)}
        />
      )}
    </div>
  );
}
