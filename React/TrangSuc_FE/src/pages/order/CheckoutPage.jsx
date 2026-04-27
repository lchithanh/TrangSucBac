import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../../components/layout/MainLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import useAuth from "../../hooks/useAuth";
import { createOrder } from "../../api/orderApi";
import { getCart } from "../../api/cartApi";

const money = new Intl.NumberFormat("vi-VN");

export default function CheckoutPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [shippingAddress, setShippingAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await getCart(user.id);
        setCart(data);
      } catch {
        setCart({ items: [] });
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      load();
    }
  }, [user?.id]);

  const total = useMemo(
    () => cart?.items?.reduce((sum, item) => sum + Number(item.subtotal || 0), 0) || 0,
    [cart]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      setMessage("");
      await createOrder(user.id, { shippingAddress, phone });
      setMessage("Đặt hàng thành công.");
      navigate("/orders");
    } catch (err) {
      setMessage(err?.response?.data?.message || "Đặt hàng thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit} className="space-y-5 rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div>
            <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Thanh toán</div>
            <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Thông tin giao hàng</h1>
          </div>

          <Input
            label="Địa chỉ giao hàng"
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            placeholder="Số nhà, đường, phường, quận..."
            required
          />
          <Input
            label="Số điện thoại"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Nhập số điện thoại"
            required
          />

          {message ? <div className="rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-zinc-700">{message}</div> : null}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Đang xử lý..." : "Xác nhận đặt hàng"}
          </Button>
        </form>

        <div className="h-fit rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Đơn hàng</div>
          {loading ? (
            <div className="mt-4 text-zinc-500">Đang tải...</div>
          ) : (
            <>
              <div className="mt-4 space-y-3">
                {cart?.items?.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-3 border-b border-zinc-100 pb-3">
                    <div>
                      <div className="font-medium text-zinc-900">{item.productName}</div>
                      <div className="text-sm text-zinc-500">{item.variantName} x {item.quantity}</div>
                    </div>
                    <div className="font-semibold text-zinc-900">{money.format(item.subtotal)} đ</div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4">
                <span className="font-semibold text-zinc-700">Tổng</span>
                <span className="text-2xl font-bold text-amber-600">{money.format(total)} đ</span>
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
