export default function Input({ label, className = "", ...props }) {
  return (
    <label className="block space-y-2 text-sm text-zinc-700">
      {label ? <span className="font-medium">{label}</span> : null}
      <input
        className={`w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 ${className}`}
        {...props}
      />
    </label>
  );
}
