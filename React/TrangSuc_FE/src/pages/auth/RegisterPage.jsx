import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerApi } from "../../api/authApi";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      setError("");
      await registerApi(form);
      navigate("/login");
    } catch (err) {
      setError(err?.response?.data?.message || "Đăng ký thất bại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.22),_transparent_45%),linear-gradient(180deg,#0f172a_0%,#111827_100%)] px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-[2rem] border border-white/10 bg-white p-8 shadow-2xl">
        <div>
          <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Create account</div>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950">Đăng ký</h1>
        </div>
        <Input label="Họ tên" value={form.name} onChange={handleChange("name")} required />
        <Input label="Email" type="email" value={form.email} onChange={handleChange("email")} required />
        <Input label="Mật khẩu" type="password" value={form.password} onChange={handleChange("password")} required />
        <Input label="Số điện thoại" value={form.phone} onChange={handleChange("phone")} />
        <Input label="Địa chỉ" value={form.address} onChange={handleChange("address")} />
        {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Đang tạo tài khoản..." : "Đăng ký"}
        </Button>
        <p className="text-center text-sm text-zinc-500">
          Đã có tài khoản? <Link to="/login" className="font-semibold text-zinc-950">Đăng nhập</Link>
        </p>
      </form>
    </div>
  );
}
