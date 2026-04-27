import Header from "./Header";
import Footer from "./Footer";

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.18),_transparent_36%),linear-gradient(180deg,#fafaf9_0%,#f4f4f5_100%)] text-zinc-900">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        {children}
      </main>
      <Footer />
    </div>
  );
}
