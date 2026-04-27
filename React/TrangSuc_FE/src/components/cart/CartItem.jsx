import { resolveImageUrl } from "../../utils/imageUrl";

const money = new Intl.NumberFormat("vi-VN");

export default function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 md:flex-row md:items-center">
      <img
        src={resolveImageUrl(item.imageUrl) || "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=600&q=80"}
        alt={item.productName}
        className="h-24 w-24 rounded-xl object-cover"
      />

      <div className="flex-1">
        <div className="text-lg font-semibold text-zinc-900">{item.productName}</div>
        <div className="text-sm text-zinc-500">{item.variantName}</div>
        <div className="mt-2 font-semibold text-amber-600">{money.format(item.price)} đ</div>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => onDecrease(item)} className="h-10 w-10 rounded-xl border border-zinc-200 text-lg">-</button>
        <span className="min-w-8 text-center font-semibold">{item.quantity}</span>
        <button onClick={() => onIncrease(item)} className="h-10 w-10 rounded-xl border border-zinc-200 text-lg">+</button>
      </div>

      <div className="flex items-center gap-3 md:justify-end">
        <div className="font-bold text-zinc-900">
          {money.format(item.subtotal)} đ
        </div>
        <button onClick={() => onRemove(item)} className="rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-600">
          Xóa
        </button>
      </div>
    </div>
  );
}
