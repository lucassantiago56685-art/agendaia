interface Props {
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  size?: number;
  className?: string;
}

export default function Avatar({ name, email, avatarUrl, size = 40, className = "" }: Props) {
  const initial = (name || email || "?").trim().charAt(0).toUpperCase();

  if (avatarUrl) {
    const src = avatarUrl.startsWith("http") ? avatarUrl : `${import.meta.env.VITE_API_URL || ""}${avatarUrl}`;
    return (
      <img
        src={src}
        alt={name || email || "Avatar"}
        style={{ width: size, height: size }}
        className={`rounded-full object-cover shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      className={`rounded-full bg-brand-gradient text-white flex items-center justify-center font-heading font-semibold shrink-0 ${className}`}
    >
      {initial}
    </div>
  );
}
