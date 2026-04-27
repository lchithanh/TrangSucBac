import { useEffect, useState } from "react";
import Button from "../../components/common/Button";
import { deleteUser, getUsers } from "../../api/userApi";

export default function UserManager() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const data = await getUsers();
    setUsers(data || []);
  };

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        await load();
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa người dùng này?")) return;
    await deleteUser(id);
    await load();
  };

  const roleLabel = (role) => {
    if (role === "ADMIN") return "Quản trị";
    if (role === "USER") return "Khách hàng";
    return role || "-";
  };

  return (
    <div className="space-y-6">
        <div>
          <div className="text-sm uppercase tracking-[0.25em] text-zinc-400">Người dùng</div>
          <h1 className="text-3xl font-semibold text-zinc-950">Quản lý người dùng</h1>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-zinc-500">Đang tải danh sách người dùng...</div>
        ) : (
          <div className="overflow-hidden rounded-[2rem] border border-zinc-200 bg-white shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 text-sm text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Tên</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t">
                    <td className="px-4 py-4 font-medium text-zinc-900">{user.name}</td>
                    <td className="px-4 py-4 text-zinc-600">{user.email}</td>
                    <td className="px-4 py-4 text-zinc-600">{roleLabel(user.role)}</td>
                    <td className="px-4 py-4">
                      <Button variant="light" onClick={() => handleDelete(user.id)}>Xóa</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </div>
  );
}
