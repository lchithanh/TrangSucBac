import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { loginApi } from "../../api/authApi";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      setError("");
      const data = await loginApi({ email, password });
      login(data);
      if (data.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else {
        const redirectTo = location.state?.from?.pathname || "/";
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Sai tài khoản hoặc mật khẩu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.22),_transparent_45%),linear-gradient(180deg,#0f172a_0%,#111827_100%)] px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5 rounded-[2rem] border border-white/10 bg-white p-8 shadow-2xl">
        <div>
          <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Welcome back</div>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Đăng nhập</h1>
        </div>
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input label="Mật khẩu" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </Button>
        <p className="text-center text-sm text-zinc-500">
          Chưa có tài khoản? <Link to="/register" className="font-semibold text-zinc-950">Đăng ký</Link>
        </p>
      </form>
    </div>
  );
}
