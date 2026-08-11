import { ButtonHTMLAttributes, MouseEvent } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ai" | "ghost" | "outline";
}

const VARIANT_CLASSES: Record<string, string> = {
  primary:
    "bg-brand-gradient text-white shadow-soft hover:shadow-soft-lg hover:-translate-y-0.5",
  ai: "bg-ai-gradient text-white shadow-soft hover:shadow-soft-lg hover:-translate-y-0.5",
  ghost: "text-muted hover:text-ink dark:hover:text-dark-text",
  outline:
    "border border-gray-200 dark:border-slate-700 text-ink dark:text-dark-text hover:bg-gray-50 dark:hover:bg-slate-800",
};

export default function RippleButton({ variant = "primary", className = "", children, onClick, ...rest }: Props) {
  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const dot = document.createElement("span");
    const size = Math.max(rect.width, rect.height);
    dot.className = "ripple-dot";
    dot.style.width = dot.style.height = `${size}px`;
    dot.style.left = `${e.clientX - rect.left - size / 2}px`;
    dot.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(dot);
    setTimeout(() => dot.remove(), 650);
    onClick?.(e);
  }

  return (
    <button
      onClick={handleClick}
      className={`ripple inline-flex items-center justify-center gap-2 rounded-2xl font-medium transition-all duration-200 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
