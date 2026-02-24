"use client";

import { useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useUser } from "@clerk/nextjs";

interface AccountSectionProps {
  initialName: string;
  email: string;
  onToast: (msg: string, type?: "success" | "error") => void;
}

export function AccountSection({ initialName, email, onToast }: AccountSectionProps) {
  const { user } = useUser();
  const updateUser = useMutation(api.users.updateUser);

  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);

  const isDirty = name.trim() !== initialName.trim();

  const handleNameChange = (v: string) => {
    setName(v);
  };

  const handleSave = async () => {
    if (!user || !isDirty) return;
    setSaving(true);
    try {
      await updateUser({ clerkId: user.id, name: name.trim() });
      onToast("Profile updated ✓");
    } catch {
      onToast("Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Name */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-white/50">Display Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-accent-primary/50 focus:ring-1 focus:ring-accent-primary/30"
        />
      </div>

      {/* Email (read-only) */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5">
          <label className="text-xs font-medium text-white/50">Email</label>
          <div className="flex items-center gap-1 rounded-md bg-white/6 px-1.5 py-0.5">
            <Lock className="h-2.5 w-2.5 text-white/30" />
            <span className="text-xs text-white/30">Managed by Clerk</span>
          </div>
        </div>
        <div className="rounded-xl border border-white/8 bg-white/3 px-3.5 py-2.5 text-sm text-white/40 select-all">
          {email}
        </div>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={!isDirty || saving}
        className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
        style={{ background: "var(--accent-primary)" }}
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        Save Changes
      </button>
    </div>
  );
}
