export default function Button({
  children,
  className = "",
  variant = "dark",
  type = "button",
  ...props
}) {
  const variants = {
    dark: "bg-zinc-950 text-white hover:bg-zinc-800",
    light: "bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50",
    accent: "bg-amber-500 text-white hover:bg-amber-600",
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
