import { BottomTabNav } from "@/components/layout/BottomTabNav";
import { Sidebar } from "@/components/layout/Sidebar";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Sidebar />
      <div id="dashboard-children" className="md:pl-(--sidebar-w) transition-[padding-left] duration-300">
        {children}
      </div>
      <BottomTabNav />
    </>
  );
}
