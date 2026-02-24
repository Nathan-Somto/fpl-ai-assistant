import { FplAssistLogo } from "@/components/shared/FplAssistLogo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center px-4 py-12">
      {/* Subtle radial glow behind the card */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, color-mix(in srgb, var(--accent-primary) 12%, transparent), transparent 70%)",
        }}
      />

      <div className="w-full max-w-md">
        {/* Logo + tagline */}
        <div className="text-center mb-8 space-y-3">
          <div className="flex justify-center">
            <FplAssistLogo variant="full" iconSize={36} />
          </div>
          <p className="text-white/50 text-sm">
            Your intelligent Fantasy Premier League companion
          </p>
        </div>

        {children}
      </div>
    </div>
  );
}