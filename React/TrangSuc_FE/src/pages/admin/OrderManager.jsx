import { useEffect, useState } from "react";
import { getAllOrders, updateOrderStatus } from "../../api/orderApi";
import Pagination from "../../components/common/Pagination";

const money = new Intl.NumberFormat("vi-VN");

const statuses = ["PENDING", "CONFIRMED", "SHIPPING", "COMPLETED", "CANCELLED"];

const statusLabel = {
  PENDING:   "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  SHIPPING:  "Đang giao",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã hủy",
};

const statusColor = {
  PENDING:   "bg-yellow-50 text-yellow-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  SHIPPING:  "bg-purple-50 text-purple-700",
  COMPLETED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
};

const FINISHED = ["COMPLETED", "CANCELLED"];
const PAGE_SIZE = 3;

const validTransitions = {
  PENDING:   ["PENDING", "CONFIRMED", "CANCELLED"],
  CONFIRMED: ["CONFIRMED", "SHIPPING", "CANCELLED"],
  SHIPPING:  ["SHIPPING", "COMPLETED"],
};

function normalizePage(data) {
  if (!data) return { content: [], totalPages: 1 };
  if (Array.isArray(data.content)) return data;
  if (Array.isArray(data)) return { content: data, totalPages: 1, _isList: true };
  return { content: [], totalPages: 1 };
}

export default function OrderManager() {
  const [allOrders, setAllOrders] = useState([]);
  const [pageData, setPageData]   = useState({ content: [], totalPages: 1 });
  const [isList, setIsList]       = useState(false);
  const [page, setPage]           = useState(0);
  const [keyword, setKeyword]     = useState("");
  const [status, setStatus]       = useState("");
  const [fromDate, setFromDate]   = useState("");  // ← thêm
  const [toDate, setToDate]       = useState("");  // ← thêm
  const [loading, setLoading]     = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const raw = await getAllOrders({
        page, size: PAGE_SIZE, keyword, status,
        fromDate, toDate,  // ← thêm
      });
      const normalized = normalizePage(raw);
      if (normalized._isList) {
        setIsList(true);
        setAllOrders(normalized.content);
      } else {
        setIsList(false);
        setPageData(normalized);
      }
    } catch (err) {
      console.error("Lỗi tải đơn hàng:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, keyword, status, fromDate, toDate]);  // ← thêm deps

  const handleChangeStatus = async (id, newStatus, currentStatus) => {
    if (newStatus === currentStatus) return;
    try {
      await updateOrderStatus(id, newStatus);
      load();
    } catch (err) {
      const msg = err?.response?.data?.message || "Cập nhật trạng thái thất bại";
      alert(msg);
    }
  };

  const getStatusOptions = (currentStatus) => {
    if (FINISHED.includes(currentStatus)) return [currentStatus];
    return validTransitions[currentStatus] || [currentStatus];
  };

  const filtered = isList
    ? allOrders.filter((o) => {
        const matchKeyword = !keyword || o.orderCode?.toLowerCase().includes(keyword.toLowerCase());
        const matchStatus  = !status  || o.status === status;
        return matchKeyword && matchStatus;
      })
    : [];

  const feTotalPages = isList ? Math.ceil(filtered.length / PAGE_SIZE) || 1 : 1;
  const feContent    = isList ? filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE) : [];
  const orders       = isList ? feContent : pageData.content || [];
  const totalPages   = isList ? feTotalPages : pageData.totalPages || 1;

  return (
    <div className="space-y-6">

      <div>
        <div className="text-sm uppercase text-zinc-400">Đơn hàng</div>
        <h1 className="text-3xl font-semibold">Quản lý đơn hàng</h1>
      </div>

      {/* ===== FILTER BAR ===== */}
      <div className="flex flex-wrap gap-3 border bg-white p-4 rounded-2xl">
        <input
          value={keyword}
          onChange={(e) => { setKeyword(e.target.value); setPage(0); }}
          placeholder="Tìm mã đơn (ORD-...)"
          className="border px-3 py-2 rounded-xl text-sm"
        />
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(0); }}
          className="border px-3 py-2 rounded-xl text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{statusLabel[s]}</option>
          ))}
        </select>

        {/* ← thêm filter ngày */}
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-500">Từ</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => { setFromDate(e.target.value); setPage(0); }}
            className="border px-3 py-2 rounded-xl text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-500">Đến</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => { setToDate(e.target.value); setPage(0); }}
            className="border px-3 py-2 rounded-xl text-sm"
          />
        </div>

        {/* Nút xóa filter ngày */}
        {(fromDate || toDate) && (
          <button
            onClick={() => { setFromDate(""); setToDate(""); setPage(0); }}
            className="text-sm text-red-500 hover:underline px-2"
          >
            Xóa ngày
          </button>
        )}
      </div>

      {/* ===== DANH SÁCH ===== */}
      {loading ? (
        <div className="p-6 text-gray-500">Đang tải...</div>
      ) : orders.length === 0 ? (
        <div className="p-6 text-gray-400">Không có đơn hàng</div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="border bg-white p-5 rounded-2xl shadow-sm">

              <div className="flex justify-between items-start gap-4">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-zinc-800">{order.orderCode}</div>

                  {/* ← thêm userName và giờ đặt */}
                  <div className="text-sm text-gray-500">
                    👤 {order.userName || "Khách hàng"}
                  </div>
                  <div className="text-sm text-gray-400">
                    🕐 {order.createdAt
                      ? new Date(order.createdAt).toLocaleString("vi-VN", {
                          day: "2-digit", month: "2-digit", year: "numeric",
                          hour: "2-digit", minute: "2-digit",
                        })
                      : "—"}
                  </div>

                  <div className="text-lg font-semibold text-zinc-900">
                    {money.format(order.totalPrice)} đ
                  </div>
                  <div className="text-sm text-gray-500">{order.shippingAddress}</div>
                  <div className="text-sm text-gray-400">📞 {order.phone}</div>
                </div>

                {FINISHED.includes(order.status) ? (
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor[order.status]}`}>
                    {statusLabel[order.status]}
                  </span>
                ) : (
                  <select
                    value={order.status}
                    onChange={(e) => handleChangeStatus(order.id, e.target.value, order.status)}
                    className="border px-2 py-1 rounded-xl text-sm"
                  >
                    {getStatusOptions(order.status).map((s) => (
                      <option key={s} value={s}>{statusLabel[s]}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className={`mt-2 inline-block px-3 py-1 rounded-full text-sm ${statusColor[order.status]}`}>
                {statusLabel[order.status]}
              </div>

              <div className="mt-4 grid md:grid-cols-2 gap-2">
                {order.items?.map((item) => (
                  <div key={item.id} className="bg-gray-50 p-3 rounded-xl">
                    <div className="font-medium">{item.productName}</div>
                    <div className="text-sm text-gray-500">{item.variantName} x {item.quantity}</div>
                    <div className="text-sm font-semibold text-amber-600">
                      {money.format(item.subtotal)} đ
                    </div>
                  </div>
                ))}
              </div>

            </div>
          ))}

          <Pagination
            page={page + 1}
            totalPages={totalPages}
            goTo={(p) => setPage(p - 1)}
          />
        </div>
      )}
    </div>
  );
}