import { NavLink } from "react-router-dom";

const linkBase = ({ isActive }) =>
  `block rounded-xl px-4 py-3 text-sm font-medium transition ${
    isActive
      ? "bg-white text-zinc-950"
      : "text-zinc-300 hover:bg-white/10 hover:text-white"
  }`;

export default function SideBar() {
  const handleLogout = () => {
    const confirmLogout = window.confirm("Bạn có chắc muốn đăng xuất không?");
    if (!confirmLogout) return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/login";
  };

  return (
    <aside className="border-b border-white/10 bg-zinc-950 p-4 text-white md:min-h-screen md:w-72 md:border-b-0 md:border-r">
      <div className="mb-8 rounded-2xl bg-white/10 p-4">
        <div className="text-xs uppercase tracking-[0.3em] text-zinc-400">
          Admin
        </div>
        <div className="mt-2 text-xl font-semibold">Trang Sức Bạc</div>
      </div>

      <nav className="grid gap-2">
        <NavLink to="/admin" end className={linkBase}>
          Dashboard
        </NavLink>
        <NavLink to="/admin/categories" className={linkBase}>
          Danh mục
        </NavLink>
        <NavLink to="/admin/subcategories" className={linkBase}>
          Danh mục con
        </NavLink>
        <NavLink to="/admin/suppliers" className={linkBase}>
          Nhà cung cấp
        </NavLink>
        <NavLink to="/admin/products" className={linkBase}>
          Sản phẩm
        </NavLink>
        <NavLink to="/admin/orders" className={linkBase}>
          Đơn hàng
        </NavLink>
        <NavLink to="/admin/users" className={linkBase}>
          Người dùng
        </NavLink>

        {/* Logout button */}
        <button
          onClick={handleLogout}
          className="mt-6 w-full rounded-xl bg-red-500 px-4 py-3 text-left text-sm font-medium text-white transition hover:bg-red-600"
        >
          Đăng xuất
        </button>
      </nav>
    </aside>
  );
}