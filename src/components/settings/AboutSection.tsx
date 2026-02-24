"use client";

import { ExternalLink, Github, Twitter, Globe, FileText, Bug } from "lucide-react";

const APP_VERSION = "0.1.0";

export function AboutSection() {
  return (
    <div className="space-y-5">
      {/* App info */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-white/90">FPL Assist</p>
          <p className="text-xs text-white/40">Version {APP_VERSION}</p>
        </div>
        <span className="rounded-lg px-2.5 py-1 text-xs font-medium" style={{ background: "color-mix(in srgb, var(--accent-primary) 15%, transparent)", color: "var(--accent-primary)" }}>
          v{APP_VERSION}
        </span>
      </div>

      {/* Creator */}
      <div className="rounded-xl border border-white/8 bg-white/3 px-4 py-3.5 space-y-1">
        <p className="text-xs text-white/40">Built by</p>
        <p className="text-sm font-medium text-white/80">Somto</p>
        <p className="text-xs text-white/35">
          An AI-powered Fantasy Premier League assistant — helping managers make
          smarter decisions with real-time data and intelligent insights.
        </p>
      </div>

      {/* Links */}
      <div className="grid grid-cols-3 gap-2">
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-white/8 bg-white/3 px-3 py-3 text-white/50 transition-colors hover:bg-white/6 hover:text-white"
        >
          <Github className="h-4 w-4" />
          <span className="text-xs">GitHub</span>
        </a>
        <a
          href="https://twitter.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-white/8 bg-white/3 px-3 py-3 text-white/50 transition-colors hover:bg-white/6 hover:text-white"
        >
          <Twitter className="h-4 w-4" />
          <span className="text-xs">Twitter</span>
        </a>
        <a
          href="https://example.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-white/8 bg-white/3 px-3 py-3 text-white/50 transition-colors hover:bg-white/6 hover:text-white"
        >
          <Globe className="h-4 w-4" />
          <span className="text-xs">Website</span>
        </a>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => {
            // changelog modal placeholder
            alert("Changelog coming soon!");
          }}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm text-white/60 transition-colors hover:bg-white/8 hover:text-white"
        >
          <FileText className="h-4 w-4" />
          Changelog
        </button>
        <a
          href="https://github.com/issues/new"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm text-white/60 transition-colors hover:bg-white/8 hover:text-white"
        >
          <Bug className="h-4 w-4" />
          Report Issue
          <ExternalLink className="h-3 w-3 opacity-50" />
        </a>
      </div>
    </div>
  );
}
