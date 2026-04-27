export default function ProductItem({ product, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(product)}
      className="w-full rounded-2xl border border-zinc-200 bg-white p-4 text-left transition hover:border-zinc-300 hover:shadow-sm"
    >
      <div className="font-medium text-zinc-900">{product.name}</div>
      <div className="mt-1 text-sm text-zinc-500">{product.description}</div>
    </button>
  );
}
