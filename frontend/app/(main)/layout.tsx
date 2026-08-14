import Navbar from "@/components/navbar";
import Sidebar from "@/components/side-bar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="pb-24">
      <div className="app-shell pt-5">
        <Navbar />
      </div>
      <Sidebar />
      <main className="app-shell mt-8 text-base">{children}</main>
    </div>
  );
}
