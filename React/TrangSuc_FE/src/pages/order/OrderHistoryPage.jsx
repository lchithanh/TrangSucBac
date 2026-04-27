import { useEffect, useMemo, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import useAuth from "../../hooks/useAuth";
import { getOrdersByUser, updateOrderStatus } from "../../api/orderApi";
import Button from "../../components/common/Button";

const money = new Intl.NumberFormat("vi-VN");

const statusLabel = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  SHIPPING: "Đang giao",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã hủy",
};

const statusStyle = {
  PENDING: "bg-yellow-50 text-yellow-700 border-yellow-200",
  CONFIRMED: "bg-blue-50 text-blue-700 border-blue-200",
  SHIPPING: "bg-purple-50 text-purple-700 border-purple-200",
  COMPLETED: "bg-green-50 text-green-700 border-green-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

const canCancel = (status) => status === "PENDING" || status === "CONFIRMED";

const steps = ["PENDING", "CONFIRMED", "SHIPPING", "COMPLETED"];

function StatusTimeline({ status }) {
  if (status === "CANCELLED") {
    return (
      <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
        Đơn hàng đã bị hủy
      </div>
    );
  }

  const activeIndex = steps.indexOf(status);

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2">
        {steps.map((s, idx) => {
          const done = idx <= activeIndex;
          return (
            <div key={s} className="flex flex-1 flex-col items-center gap-2">
              <div
                className={`h-3 w-3 rounded-full ${
                  done ? "bg-zinc-900" : "bg-zinc-300"
                }`}
              />
              <div
                className={`text-[11px] font-medium ${
                  done ? "text-zinc-900" : "text-zinc-400"
                }`}
              >
                {statusLabel[s]}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 h-[2px] w-full bg-zinc-200">
        <div
          className="h-[2px] bg-zinc-900 transition-all"
          style={{
            width:
              activeIndex <= 0
                ? "0%"
                : activeIndex === 1
                ? "33%"
                : activeIndex === 2
                ? "66%"
                : "100%",
          }}
        />
      </div>
    </div>
  );
}

function LoadingCard() {
  return (
    <div className="animate-pulse rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-4 w-40 rounded bg-zinc-200" />
          <div className="h-6 w-28 rounded bg-zinc-200" />
          <div className="h-4 w-64 rounded bg-zinc-200" />
        </div>
        <div className="h-8 w-24 rounded-full bg-zinc-200" />
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <div className="h-20 rounded-2xl bg-zinc-100" />
        <div className="h-20 rounded-2xl bg-zinc-100" />
      </div>
    </div>
  );
}

export default function OrderHistoryPage() {
  const { user } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState("ALL");

  const fetchOrders = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const data = await getOrdersByUser(user.id);
      setOrders(data || []);
    } catch (err) {
      console.error("Lỗi tải đơn hàng:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user?.id]);

  const filteredOrders = useMemo(() => {
    if (filter === "ALL") return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  const handleCancel = async (orderId) => {
    const ok = window.confirm("Bạn có chắc muốn hủy đơn hàng này không?");
    if (!ok) return;

    try {
      await updateOrderStatus(orderId, "CANCELLED");
      await fetchOrders();
    } catch (err) {
      const msg = err?.response?.data?.message || "Hủy đơn thất bại";
      alert(msg);
    }
  };

  return (
    <MainLayout>
      {/* HEADER */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">
            Đơn hàng
          </div>
          <h1 className="mt-1 text-3xl font-semibold text-zinc-950">
            Lịch sử mua hàng
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Theo dõi trạng thái đơn hàng và quản lý đơn hàng của bạn.
          </p>
        </div>

        {/* FILTER */}
        <div className="flex flex-wrap gap-2">
          {["ALL", "PENDING", "CONFIRMED", "SHIPPING", "COMPLETED", "CANCELLED"].map(
            (s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                  filter === s
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                {s === "ALL" ? "Tất cả" : statusLabel[s]}
              </button>
            )
          )}
        </div>
      </div>

      {/* BODY */}
      {loading ? (
        <div className="space-y-4">
          <LoadingCard />
          <LoadingCard />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-[2rem] border border-zinc-200 bg-white p-10 text-center shadow-sm">
          <div className="text-lg font-semibold text-zinc-900">
            Không có đơn hàng
          </div>
          <div className="mt-2 text-sm text-zinc-500">
            Hiện tại bạn chưa có đơn hàng nào thuộc trạng thái này.
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className="rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              {/* TOP */}
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="text-sm text-zinc-400">
                    Mã đơn:{" "}
                    <span className="font-medium text-zinc-700">
                      {order.orderCode}
                    </span>
                  </div>

                  <div className="mt-2 text-2xl font-semibold text-zinc-950">
                    {money.format(order.totalPrice)} đ
                  </div>

                  <div className="mt-2 space-y-1 text-sm text-zinc-500">
                    <div>
                      <span className="font-medium text-zinc-700">
                        Địa chỉ:
                      </span>{" "}
                      {order.shippingAddress}
                    </div>
                    <div>
                      <span className="font-medium text-zinc-700">
                        SĐT:
                      </span>{" "}
                      {order.phone}
                    </div>
                  </div>
                </div>

                {/* STATUS + ACTION */}
                <div className="flex flex-col items-start gap-3 md:items-end">
                  <span
                    className={`inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold ${
                      statusStyle[order.status] ||
                      "bg-zinc-50 text-zinc-700 border-zinc-200"
                    }`}
                  >
                    {statusLabel[order.status] || order.status}
                  </span>

                  {canCancel(order.status) && (
                    <Button variant="light" onClick={() => handleCancel(order.id)}>
                      Hủy đơn
                    </Button>
                  )}
                </div>
              </div>

              {/* TIMELINE */}
              <StatusTimeline status={order.status} />

              {/* ITEMS */}
              <div className="mt-6">
                <div className="mb-3 text-sm font-semibold text-zinc-900">
                  Sản phẩm ({order.items?.length || 0})
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-semibold text-zinc-900">
                            {item.productName}
                          </div>

                          <div className="mt-1 text-sm text-zinc-500">
                            {item.variantName} ×{" "}
                            <span className="font-semibold text-zinc-800">
                              {item.quantity}
                            </span>
                          </div>
                        </div>

                        <div className="text-sm font-bold text-amber-600">
                          {money.format(item.subtotal)} đ
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </MainLayout>
  );
}