import { useEffect, useMemo, useState } from "react";
import { getProducts } from "../../api/productApi";
import { getAllOrders } from "../../api/orderApi";
import { getUsers } from "../../api/userApi";
import { getCategories } from "../../api/categoryApi";
import { getSubcategories } from "../../api/subcategoryApi";
import { getSuppliers } from "../../api/supplierApi";

const money = new Intl.NumberFormat("vi-VN");

// Đảm bảo luôn ra array dù BE trả về List hay Page (sau khi đã unwrap)
const toArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  return [];
};

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    products: 0, categories: 0, subcategories: 0,
    suppliers: 0, orders: 0, users: 0, revenue: 0,
  });

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [products, ordersData, users, categories, subcategories, suppliers] =
          await Promise.all([
            getProducts(),           // no params → backward compatible list
            getAllOrders({ page: 0, size: 9999 }),
            getUsers(),
            getCategories(),
            getSubcategories(),
            getSuppliers(),
          ]);

        const orderList = toArray(ordersData);

        const revenue = orderList
          .filter((o) => o.status === "COMPLETED")
          .reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);

        setStats({
          products:      toArray(products).length,
          categories:    toArray(categories).length,
          subcategories: toArray(subcategories).length,
          suppliers:     toArray(suppliers).length,
          orders:        orderList.length,
          users:         toArray(users).length,
          revenue,
        });
      } catch (err) {
        console.error("Lỗi tải dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const cards = useMemo(() => [
    { label: "Sản phẩm",     value: stats.products,                      icon: "📦" },
    { label: "Danh mục",     value: stats.categories,                    icon: "🗂️" },
    { label: "Danh mục con", value: stats.subcategories,                 icon: "📂" },
    { label: "Nhà cung cấp", value: stats.suppliers,                     icon: "🏭" },
    { label: "Đơn hàng",     value: stats.orders,                        icon: "🛒" },
    { label: "Người dùng",   value: stats.users,                         icon: "👤" },
    { label: "Doanh thu",    value: `${money.format(stats.revenue)} đ`,  icon: "💰" },
  ], [stats]);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Dashboard</div>
        <h1 className="text-3xl font-semibold text-zinc-950">Tổng quan hệ thống</h1>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-zinc-500">
          Đang tải thống kê...
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <div key={card.label} className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm text-zinc-500">
                <span>{card.icon}</span>
                {card.label}
              </div>
              <div className="mt-3 text-3xl font-bold text-zinc-950">{card.value}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

