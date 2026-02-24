"use client";

import { useState } from "react";
import { Plug, AlertTriangle, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { SettingsModal } from "./SettingsModal";
import { useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useUser } from "@clerk/nextjs";

interface FplTeamInfo {
  fplId: string;
  teamName: string;
  managerName: string;
}

interface FplConnectionSectionProps {
  teamInfo: FplTeamInfo | null;
  onToast: (msg: string, type?: "success" | "error") => void;
  onFplIdChanged?: () => void;
}

type VerifyStatus = "idle" | "verifying" | "success" | "error";

interface VerifiedTeam {
  teamName: string;
  managerName: string;
}

export function FplConnectionSection({ teamInfo, onToast, onFplIdChanged }: FplConnectionSectionProps) {
  const { user } = useUser();
  const updateFplId = useMutation(api.users.updateFplId);

  const [showModal, setShowModal] = useState(false);
  const [newId, setNewId] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [verifyStatus, setVerifyStatus] = useState<VerifyStatus>("idle");
  const [verifyError, setVerifyError] = useState("");
  const [verifiedTeam, setVerifiedTeam] = useState<VerifiedTeam | null>(null);
  const [saving, setSaving] = useState(false);

  const handleVerify = async () => {
    if (!newId.trim()) return;
    setVerifyStatus("verifying");
    setVerifyError("");
    setVerifiedTeam(null);
    try {
      const res = await fetch(`/api/fpl?endpoint=${encodeURIComponent(`entry/${newId.trim()}/`)}`);
      if (!res.ok) throw new Error("Team not found");
      const data = await res.json();
      setVerifiedTeam({
        teamName: data.name ?? "Unknown Team",
        managerName: `${data.player_first_name ?? ""} ${data.player_last_name ?? ""}`.trim(),
      });
      setVerifyStatus("success");
    } catch {
      setVerifyStatus("error");
      setVerifyError("Could not find that FPL team ID. Please check and try again.");
    }
  };

  const handleSave = async () => {
    if (!user || !verifiedTeam || confirmText !== "CONFIRM") return;
    setSaving(true);
    try {
      await updateFplId({ clerkId: user.id, fplId: newId.trim() });
      onToast("FPL ID changed successfully ✓");
      onFplIdChanged?.();
      handleClose();
    } catch {
      onToast("Failed to update FPL ID", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setNewId("");
    setConfirmText("");
    setVerifyStatus("idle");
    setVerifyError("");
    setVerifiedTeam(null);
  };

  const canSave = verifyStatus === "success" && confirmText === "CONFIRM" && !saving;

  return (
    <>
      <div className="space-y-3">
        {/* Current connection */}
        {teamInfo ? (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/15 px-4 py-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="mt-0.5 h-2 w-2 rounded-full bg-emerald-400" />
                <div>
                  <p className="text-sm font-medium text-white/90">{teamInfo.teamName}</p>
                  <p className="text-xs text-white/50">{teamInfo.managerName} · ID: {teamInfo.fplId}</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/15 bg-white/3 px-4 py-3 text-center">
            <Plug className="mx-auto mb-1 h-4 w-4 text-white/25" />
            <p className="text-xs text-white/40">No FPL team connected</p>
          </div>
        )}

        <button
          onClick={() => setShowModal(true)}
          className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/8 hover:text-white"
        >
          {teamInfo ? "Change FPL ID" : "Connect FPL Team"}
        </button>
      </div>

      <SettingsModal open={showModal} onClose={handleClose} title="Change FPL ID">
        <div className="space-y-4">
          {/* Warning */}
          <div className="flex items-start gap-2.5 rounded-xl border border-yellow-500/20 bg-yellow-950/20 px-3.5 py-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
            <p className="text-xs leading-relaxed text-yellow-300/70">
              Changing your FPL ID will update your team data. Your chat history will be cleared.
            </p>
          </div>

          {/* New ID input */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/50">New FPL Team ID</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newId}
                onChange={(e) => {
                  setNewId(e.target.value);
                  setVerifyStatus("idle");
                  setVerifiedTeam(null);
                }}
                placeholder="e.g. 1234567"
                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-accent-primary/50 focus:ring-1 focus:ring-accent-primary/30"
              />
              <button
                onClick={handleVerify}
                disabled={!newId.trim() || verifyStatus === "verifying"}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/8 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {verifyStatus === "verifying" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Verify"
                )}
              </button>
            </div>
          </div>

          {/* Verify feedback */}
          {verifyStatus === "success" && verifiedTeam && (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-950/30 px-3.5 py-3">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-medium text-white/90">{verifiedTeam.teamName}</p>
                <p className="text-xs text-white/50">{verifiedTeam.managerName}</p>
              </div>
            </div>
          )}
          {verifyStatus === "error" && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-950/30 px-3 py-2.5 text-sm text-red-300">
              <XCircle className="h-4 w-4 shrink-0" />
              {verifyError}
            </div>
          )}

          {/* CONFIRM input */}
          {verifyStatus === "success" && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-white/50">
                Type <span className="font-mono text-white/80">CONFIRM</span> to proceed
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="CONFIRM"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/30"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleClose}
              className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-white/60 transition-colors hover:bg-white/8 hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!canSave}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
              style={{ background: "var(--accent-primary)" }}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Change ID
            </button>
          </div>
        </div>
      </SettingsModal>
    </>
  );
}
