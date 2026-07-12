"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { Home, LineChart, Hammer, GitCompare, Sparkles, Settings, ChevronLeft } from "lucide-react";
import { FplAssistLogo } from "@/components/shared/FplAssistLogo";

interface NavItem {
  label: string;
  href: string | null;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Projections", href: null, icon: LineChart },
  { label: "Builder", href: null, icon: Hammer },
  { label: "Compare", href: null, icon: GitCompare },
  { label: "Assistant", href: null, icon: Sparkles },
  { label: "Settings", href: "/settings", icon: Settings },
];

const STORAGE_KEY = "fpl_assist_sidebar_collapsed";
const HIDE_PATHS = ["/onboarding"];
const EXPANDED_W = 76;
const COLLAPSED_W = 60;

/** Lean icon rail — labels sit under the icons rather than beside them, which is what
 *  keeps this narrow in both states. Projections/Builder/Compare/Assistant are disabled
 *  "Soon" items — those pages don't exist yet, this is dashboard-scoped work, not a place
 *  to invent new routes. Hidden below md; BottomTabNav covers mobile instead. */
export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEY) === "1";
  });

  useEffect(() => {
    document.documentElement.style.setProperty("--sidebar-w", `${collapsed ? COLLAPSED_W : EXPANDED_W}px`);
  }, [collapsed]);

  useEffect(() => {
    if(HIDE_PATHS.includes(pathname)){
      const children =document.getElementById('dashboard-children')
      children?.classList.remove('md:pl-(--sidebar-w)');
    }
  }, [pathname])
  if (HIDE_PATHS.includes(pathname)) return null;
  const toggle = () => {
    setCollapsed((c) => {
      const next = !c;
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      return next;
    });
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? COLLAPSED_W : EXPANDED_W }}
      transition={{ type: "spring", stiffness: 300, damping: 32 }}
      className="hidden md:flex fixed left-0 top-0 bottom-0 z-40 flex-col border-r border-border-theme bg-app-bg backdrop-blur-xl"
    >
      {/* Collapse toggle — sits just outside the rail, not a row inside it */}
      <button
        type="button"
        onClick={toggle}
        title={collapsed ? "Expand" : "Collapse"}
        className="absolute top-14 -right-3 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-border-theme bg-surface-raised text-white/50 hover:text-white transition-colors"
      >
        <motion.span animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronLeft className="w-3 h-3" />
        </motion.span>
      </button>

      <div className="flex items-center justify-center h-16 shrink-0">
        <FplAssistLogo variant="icon" iconSize={22} />
      </div>

      <nav className="flex-1 flex flex-col items-center gap-1 px-2 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const enabled = item.href !== null;
          const active = enabled && pathname.startsWith(item.href!);

          const content = (
            <div
              className={`relative flex flex-col items-center justify-center gap-2 w-full py-2.5 rounded-md transition-colors ${
                !enabled
                  ? "text-white/25 cursor-not-allowed"
                  : active
                  ? "bg-accent-primary/10 text-accent-primary"
                  : "text-white/50 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="text-[9px] font-light leading-none">{item.label}</span>}
              {!enabled && <span className="absolute top-1 right-1/2 translate-x-3 h-1 w-1 rounded-full bg-white/20" />}
            </div>
          );

          return enabled ? (
            <Link key={item.label} href={item.href!} className="w-full">
              {content}
            </Link>
          ) : (
            <div key={item.label} title="Coming soon" className="w-full">
              {content}
            </div>
          );
        })}
      </nav>

      <div className="flex items-center justify-center py-4">
        <UserButton afterSignOutUrl="/sign-in" appearance={{ elements: { avatarBox: "w-7 h-7" } }} />
      </div>
    </motion.aside>
  );
}
