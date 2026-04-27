import { Outlet } from "react-router-dom";
import SideBar from "./SideBar";

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 md:flex">
      <SideBar />
      <section className="flex-1 p-4 md:p-8">
        <Outlet />
      </section>
    </div>
  );
}
