import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/95 text-white backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6">
        <Link to="/" className="flex items-center gap-3 font-semibold tracking-wide">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-zinc-950">
            S
          </span>
          <span>
            Trang Sức Bạc
          </span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm text-zinc-300 md:flex">
          <Link to="/" className="transition hover:text-white">Trang chủ</Link>
          <Link to="/orders" className="transition hover:text-white">Đơn hàng</Link>
          <Link to="/cart" className="transition hover:text-white">Giỏ hàng</Link>
          {user?.role === "ADMIN" ? (
            <Link to="/admin" className="transition hover:text-white">Admin</Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden text-sm text-zinc-300 md:inline">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
