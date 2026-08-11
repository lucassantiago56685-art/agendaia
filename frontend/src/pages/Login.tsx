import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import RippleButton from "../components/RippleButton";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate("/inicio");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-gradient px-4">
      <div className="w-full max-w-sm bg-card dark:bg-dark-card rounded-card shadow-soft-lg p-7 animate-scaleIn">
        <div className="w-12 h-12 rounded-2xl bg-ai-gradient flex items-center justify-center mx-auto mb-4 animate-floaty">
          <Sparkles className="text-white" size={22} />
        </div>
        <h1 className="font-heading text-xl font-bold text-center mb-1">Agenda de Estudos</h1>
        <p className="text-sm text-muted text-center mb-6">Entre na sua conta</p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            required
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-200 dark:border-slate-700 bg-transparent rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
          />
          <input
            type="password"
            required
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-200 dark:border-slate-700 bg-transparent rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <RippleButton type="submit" disabled={loading} className="w-full py-2.5 text-sm">
            {loading ? "Entrando..." : "Entrar"}
          </RippleButton>
        </form>
        <p className="text-sm text-center text-muted mt-4">
          Não tem conta?{" "}
          <Link to="/register" className="text-royal font-medium">
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  );
}
