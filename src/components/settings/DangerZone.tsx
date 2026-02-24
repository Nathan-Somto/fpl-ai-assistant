"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { SettingsModal } from "./SettingsModal";
import { useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useUser, useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

interface DangerZoneProps {
  onClearLocalStorage: () => void;
  onToast: (msg: string, type?: "success" | "error") => void;
}

export function DangerZone({ onClearLocalStorage, onToast }: DangerZoneProps) {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const deleteAllData = useMutation(api.users.deleteAllUserData);

  const [showModal, setShowModal] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const canDelete = confirmText === "DELETE" && !deleting;

  const handleDelete = async () => {
    if (!user || !canDelete) return;
    setDeleting(true);
    try {
      // 1. Delete Convex data
      await deleteAllData({ clerkId: user.id });
      // 2. Clear localStorage
      onClearLocalStorage();
      // 3. Sign out (Clerk deletes auth session; actual Clerk account deletion
      //    requires a backend webhook or Clerk dashboard – we sign out here)
      await signOut();
      // 4. Redirect
      router.replace("/");
    } catch {
      onToast("Failed to delete account. Please try again.", "error");
      setDeleting(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setConfirmText("");
  };

  return (
    <>
      <div className="space-y-3">
        <p className="text-xs leading-relaxed text-white/40">
          Permanently delete your account and all associated data. This action cannot be undone.
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 py-2.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:border-red-500/50"
        >
          <Trash2 className="h-4 w-4" />
          Delete Account
        </button>
      </div>

      <SettingsModal open={showModal} onClose={handleClose} title="Delete Account">
        <div className="space-y-4">
          {/* Warning box */}
          <div className="rounded-xl border border-red-500/25 bg-red-950/20 px-4 py-3 space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
              <p className="text-sm font-semibold text-red-300">This is permanent</p>
            </div>
            <ul className="space-y-1 text-xs text-red-300/60 list-disc list-inside">
              <li>All your FPL team data will be erased</li>
              <li>All chat history will be deleted</li>
              <li>Your API key will be removed from this device</li>
              <li>Your account settings will be wiped</li>
            </ul>
          </div>

          {/* Confirm input */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/50">
              Type <span className="font-mono text-white/80">DELETE</span> to confirm
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/30"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleClose}
              className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-white/60 transition-colors hover:bg-white/8 hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={!canDelete}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete Forever
            </button>
          </div>
        </div>
      </SettingsModal>
    </>
  );
}
