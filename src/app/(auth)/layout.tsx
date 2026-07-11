import { FplAssistLogo } from "@/components/shared/FplAssistLogo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="auth-ambient relative min-h-screen overflow-hidden bg-app-bg flex items-center justify-center px-6 py-12">
      <div className="relative w-full max-w-90">
        <div className="mb-10 flex justify-center">
          <FplAssistLogo variant="icon" iconSize={30} />
        </div>

        {children}
      </div>
    </div>
  );
}