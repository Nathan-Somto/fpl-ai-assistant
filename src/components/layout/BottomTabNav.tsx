"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Settings } from "lucide-react";

const TABS = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function BottomTabNav() {
  const pathname = usePathname();
   
 
  const HIDE_PATHS =['/onboarding']


  if (HIDE_PATHS.includes(pathname)) {
    return null;
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border-theme bg-app-bg/90 backdrop-blur-xl">
      <div className="max-w-5xl mx-auto flex h-16 items-center">
        {TABS.map(({ label, href, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className="flex-1 flex flex-col items-center justify-center gap-1 h-full"
            >
              <Icon
                className={`w-5 h-5 transition-colors ${
                  active ? "text-accent-primary" : "text-white/30"
                }`}
              />
              <span
                className={`text-[10px] font-semibold tracking-wide transition-colors ${
                  active ? "text-accent-primary" : "text-white/30"
                }`}
              >
                {label}
              </span>
              {active && (
                <span className="absolute bottom-0 w-8 h-0.5 rounded-full bg-accent-primary" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
