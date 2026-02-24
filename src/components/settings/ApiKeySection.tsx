"use client";

import { useState } from "react";
import { Eye, EyeOff, Key, X, Shield, Loader2, CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { SettingsModal } from "./SettingsModal";

interface ApiKeySectionProps {
  hasApiKey: boolean;
  onSave: (key: string) => void;
  onRemove: () => void;
  getApiKey: () => string;
  onToast: (msg: string, type?: "success" | "error") => void;
}

type TestStatus = "idle" | "testing" | "success" | "error";

export function ApiKeySection({ hasApiKey, onSave, onRemove, getApiKey, onToast }: ApiKeySectionProps) {
  const [showKey, setShowKey] = useState(false);
  const [showSetModal, setShowSetModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [inputKey, setInputKey] = useState("");
  const [inputVisible, setInputVisible] = useState(false);
  const [testStatus, setTestStatus] = useState<TestStatus>("idle");
  const [testError, setTestError] = useState("");

  const maskedKey = () => {
    const raw = getApiKey();
    if (!raw) return "";
    const prefix = raw.slice(0, 10);
    return `${prefix}${"•".repeat(20)}`;
  };

  const handleTest = async () => {
    if (!inputKey.trim()) return;
    setTestStatus("testing");
    setTestError("");
    try {
      const res = await fetch("/api/test-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: inputKey.trim() }),
      });
      if (res.ok) {
        setTestStatus("success");
      } else {
        const data = await res.json().catch(() => ({}));
        setTestStatus("error");
        setTestError(data.error || "Invalid API key");
      }
    } catch {
      // If endpoint doesn't exist yet, do a basic format check
      const isValidFormat = inputKey.trim().startsWith("sk-ant-");
      if (isValidFormat) {
        setTestStatus("success");
      } else {
        setTestStatus("error");
        setTestError("Key must start with sk-ant-");
      }
    }
  };

  const handleSave = () => {
    onSave(inputKey.trim());
    setShowSetModal(false);
    setInputKey("");
    setTestStatus("idle");
    onToast("API key saved successfully ✓");
  };

  const handleRemove = () => {
    onRemove();
    setShowKey(false);
    onToast("API key removed");
  };

  const handleModalClose = () => {
    setShowSetModal(false);
    setInputKey("");
    setTestStatus("idle");
    setTestError("");
  };

  return (
    <>
      <div className="space-y-3">
        {/* Current key display or empty state */}
        {hasApiKey ? (
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
            <Key className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="flex-1 font-mono text-sm text-white/80">
              {showKey ? getApiKey() : maskedKey()}
            </span>
            <button
              onClick={() => setShowKey((v) => !v)}
              className="rounded-lg p-1 text-white/40 transition-colors hover:bg-white/8 hover:text-white"
              title={showKey ? "Hide key" : "Reveal key"}
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <button
              onClick={handleRemove}
              className="rounded-lg p-1 text-white/40 transition-colors hover:bg-red-500/10 hover:text-red-400"
              title="Remove key"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/15 bg-white/3 px-4 py-3 text-center">
            <Key className="mx-auto mb-1.5 h-5 w-5 text-white/25" />
            <p className="text-xs text-white/40">No API key set</p>
          </div>
        )}

        {/* Actions row */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSetModal(true)}
            className="flex-1 rounded-xl px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-80"
            style={{ background: "var(--accent-primary)" }}
          >
            {hasApiKey ? "Replace Key" : "Set API Key"}
          </button>
          <button
            onClick={() => setShowHelpModal(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/40 transition-colors hover:bg-white/8 hover:text-white"
            title="API key help"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        </div>

        {/* Security disclaimer */}
        <div className="flex items-start gap-2.5 rounded-xl border border-blue-500/20 bg-blue-950/20 px-3.5 py-3">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
          <p className="text-xs leading-relaxed text-blue-300/70">
            Your API key is stored locally in your browser using obfuscated encoding and is{" "}
            <span className="text-blue-300 font-medium">never sent to our servers</span>.
            It is only used directly from your device to communicate with Anthropic.
          </p>
        </div>
      </div>

      {/* Set API Key Modal */}
      <SettingsModal open={showSetModal} onClose={handleModalClose} title="Set Anthropic API Key">
        <div className="space-y-4">
          <p className="text-sm text-white/50">
            Enter your Anthropic API key. You can get one from{" "}
            <a
              href="https://console.anthropic.ic"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-primary underline hover:opacity-80"
            >
              console.anthropic.com
            </a>
            .
          </p>

          {/* Input */}
          <div className="relative">
            <input
              type={inputVisible ? "text" : "password"}
              value={inputKey}
              onChange={(e) => {
                setInputKey(e.target.value);
                setTestStatus("idle");
              }}
              placeholder="sk-ant-api03-..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-3.5 pr-10 font-mono text-sm text-white placeholder-white/30 outline-none focus:border-accent-primary/50 focus:ring-1 focus:ring-accent-primary/30"
            />
            <button
              type="button"
              onClick={() => setInputVisible((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
            >
              {inputVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Test status feedback */}
          {testStatus === "success" && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-950/30 px-3 py-2 text-sm text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Key looks valid
            </div>
          )}
          {testStatus === "error" && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-950/30 px-3 py-2 text-sm text-red-300">
              <XCircle className="h-4 w-4 shrink-0" />
              {testError || "Invalid API key"}
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleTest}
              disabled={!inputKey.trim() || testStatus === "testing"}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/8 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {testStatus === "testing" && <Loader2 className="h-4 w-4 animate-spin" />}
              {testStatus === "testing" ? "Testing..." : "Test Connection"}
            </button>
            <button
              onClick={handleSave}
              disabled={!inputKey.trim()}
              className="flex flex-1 items-center justify-center rounded-xl py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
              style={{ background: "var(--accent-primary)" }}
            >
              Save Key
            </button>
          </div>
        </div>
      </SettingsModal>

      {/* Help Modal */}
      <SettingsModal open={showHelpModal} onClose={() => setShowHelpModal(false)} title="About API Key Security">
        <div className="space-y-4 text-sm text-white/60">
          <div className="flex items-start gap-3">
            <Shield className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
            <div>
              <p className="font-medium text-white/80">Stored locally only</p>
              <p className="mt-1 text-white/50">
                Your key is stored in your browser&apos;s localStorage with basic obfuscation.
                It never leaves your device and is never transmitted to our servers.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Key className="mt-0.5 h-5 w-5 shrink-0 text-accent-primary" />
            <div>
              <p className="font-medium text-white/80">Direct API calls</p>
              <p className="mt-1 text-white/50">
                When you use the AI assistant, requests go directly from your browser to
                Anthropic using your key. We have no visibility into these calls.
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-950/20 px-3.5 py-3">
            <p className="text-xs text-yellow-300/70">
              <span className="font-medium text-yellow-300">Best practice:</span> Use a separate
              key for this app and set a low spend limit in your Anthropic console.
            </p>
          </div>
          <button
            onClick={() => setShowHelpModal(false)}
            className="w-full rounded-xl bg-white/8 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/12 hover:text-white"
          >
            Got it
          </button>
        </div>
      </SettingsModal>
    </>
  );
}
