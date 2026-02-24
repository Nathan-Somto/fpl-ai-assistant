"use client";

interface SettingsSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  return (
    <section className="rounded-2xl border border-border-theme bg-surface-raised overflow-hidden">
      <div className="border-b border-border-theme px-5 py-4">
        <h2 className="text-sm font-semibold text-white/80 uppercase tracking-wider">
          {title}
        </h2>
        {description && (
          <p className="mt-0.5 text-xs text-white/40">{description}</p>
        )}
      </div>
      <div className="p-5 space-y-5">{children}</div>
    </section>
  );
}
