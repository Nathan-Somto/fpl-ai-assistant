import { BottomTabNav } from "@/components/layout/BottomTabNav";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <BottomTabNav />
    </>
  );
}