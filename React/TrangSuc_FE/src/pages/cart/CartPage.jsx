import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../../components/layout/MainLayout";
import CartItem from "../../components/cart/CartItem";
import Button from "../../components/common/Button";
import useAuth from "../../hooks/useAuth";
import { getCart, updateCartItem, removeCartItem } from "../../api/cartApi";

const money = new Intl.NumberFormat("vi-VN");

export default function CartPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadCart = async () => {
      if (!user?.id) return;
      try {
        setLoading(true);
        setError("");
        const data = await getCart(user.id);
        if (active) {
          setCart(data);
        }
      } catch (err) {
        if (!active) return;
        if (err?.response?.status === 404) {
          setCart({ items: [], totalItems: 0 });
        } else {
          setError("Không tải được giỏ hàng.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCart();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const total = useMemo(
    () => cart?.items?.reduce((sum, item) => sum + Number(item.subtotal || 0), 0) || 0,
    [cart]
  );

  const reloadCart = async () => {
    const data = await getCart(user.id);
    setCart(data);
  };

  const handleIncrease = async (item) => {
    await updateCartItem(item.id, { variantId: item.variantId, quantity: item.quantity + 1 });
    await reloadCart();
  };

  const handleDecrease = async (item) => {
    if (item.quantity <= 1) {
      await removeCartItem(item.id);
    } else {
      await updateCartItem(item.id, { variantId: item.variantId, quantity: item.quantity - 1 });
    }
    await reloadCart();
  };

  const handleRemove = async (item) => {
    await removeCartItem(item.id);
    await reloadCart();
  };

  return (
    <MainLayout>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Giỏ hàng</div>
          <h1 className="text-3xl font-semibold text-zinc-950">Sản phẩm đã chọn</h1>
        </div>
        <Button variant="light" onClick={() => navigate("/")}>Tiếp tục mua hàng</Button>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-zinc-500">Đang tải giỏ hàng...</div>
      ) : error ? (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-red-700">{error}</div>
      ) : !cart?.items?.length ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-center text-zinc-500">
          Giỏ hàng của bạn đang trống.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            {cart.items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onIncrease={handleIncrease}
                onDecrease={handleDecrease}
                onRemove={handleRemove}
              />
            ))}
          </div>

          <div className="h-fit rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Tổng thanh toán</div>
            <div className="mt-3 text-3xl font-bold text-amber-600">{money.format(total)} đ</div>
            <div className="mt-2 text-sm text-zinc-500">
              {cart.items.length} sản phẩm, {cart.totalItems || 0} dòng hàng.
            </div>
            <Button className="mt-6 w-full" onClick={() => navigate("/checkout")}>
              Tiến hành đặt hàng
            </Button>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
