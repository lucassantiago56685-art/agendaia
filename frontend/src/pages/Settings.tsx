import { useRef, useState } from "react";
import { Camera, CalendarClock, UserCircle2, Briefcase } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import Avatar from "../components/Avatar";

export default function Settings() {
  const { user, setUser } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!file.type.startsWith("image/")) {
      setError("Escolha um arquivo de imagem.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("A imagem deve ter no máximo 4MB.");
      return;
    }

    setUploading(true);
    try {
      const res = await api.uploadAvatar(file);
      setUser(res.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="font-heading text-lg font-semibold">Perfil</h1>

      <section className="rounded-card bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 shadow-soft p-4 animate-scaleIn">
        <h2 className="font-medium mb-3 flex items-center gap-2">
          <UserCircle2 size={18} className="text-royal" />
          Conta
        </h2>
        <div className="flex items-center gap-4">
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="relative group"
            aria-label="Alterar foto de perfil"
          >
            <Avatar name={user?.name} email={user?.email} avatarUrl={user?.avatarUrl} size={72} />
            <span className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-colors">
              <Camera
                size={20}
                className={`text-white transition-opacity ${uploading ? "opacity-100 animate-pulse" : "opacity-0 group-hover:opacity-100"}`}
              />
            </span>
          </button>
          <div>
            <p className="text-sm font-medium">{user?.name || user?.email}</p>
            <p className="text-sm text-muted">{user?.email}</p>
            {user?.profession && (
              <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                <Briefcase size={12} />
                {user.profession}
              </p>
            )}
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="text-royal text-xs font-medium mt-1 hover:underline disabled:opacity-60"
            >
              {uploading ? "Enviando..." : "Alterar foto"}
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </div>
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
      </section>

      <section
        className="rounded-card bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 shadow-soft p-4 animate-scaleIn"
        style={{ animationDelay: "80ms" }}
      >
        <h2 className="font-medium mb-2 flex items-center gap-2">
          <CalendarClock size={18} className="text-royal" />
          Google Agenda
        </h2>
        <p className="text-sm text-muted mb-3">
          A sincronização com o Google Agenda ainda não está disponível nesta versão. Quando ativada, cada
          horário de estudo cadastrado aqui será criado como um evento na sua conta do Google, e você poderá
          conectar ou desconectar a qualquer momento.
        </p>
        <button
          disabled
          className="text-sm border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-muted cursor-not-allowed"
        >
          Conectar com Google (em breve)
        </button>
      </section>
    </div>
  );
}
