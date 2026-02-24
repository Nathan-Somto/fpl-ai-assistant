"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "../../../../convex/_generated/api";
import { fplApiClient } from "@/services/fpl";
import type { ProcessedTeamData } from "@/services/fpl/types";
import { FplAssistLogo } from "@/components/shared/FplAssistLogo";
import { Loader2, ExternalLink, CheckCircle } from "lucide-react";
import Image from "next/image";

export default function OnboardingPage() {
  const { user } = useUser();
  const router = useRouter();
  const updateUserFplId = useMutation(api.users.updateUserFplId);

  const [fplId, setFplId] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [validationStep, setValidationStep] = useState<'input' | 'confirmed' | 'connecting'>('input');
  const [teamData, setTeamData] = useState<ProcessedTeamData | null>(null);
  const [error, setError] = useState("");
  console.log("the team data is", teamData);
  const validateFplId = async () => {
    if (!fplId || isNaN(Number(fplId))) {
      setError("Please enter a valid FPL ID (numbers only)");
      return;
    }

    setIsValidating(true);
    setError("");

    try {
      const result = await fplApiClient.getProcessedTeamData(parseInt(fplId));
      console.log("the processed team data is", result);

      if (result.error || !result.data) {
        setError("FPL ID not found. Please check your ID and try again.");
        setIsValidating(false);
        return;
      }

      setTeamData(result.data);
      setValidationStep('confirmed');
    } catch (error) {
      console.error('FPL validation error:', error);
      setError("Failed to validate FPL ID. Please check your connection and try again.");
    } finally {
      setIsValidating(false);
    }
  };

  const connectTeam = async () => {
    if (!user || !teamData) return;

    setIsConnecting(true);
    setValidationStep('connecting');

    try {
      await updateUserFplId({
        clerkId: user.id,
        fplId: fplId
      });

      // Redirect to dashboard after successful connection
      router.push('/dashboard');
    } catch (error) {
      console.error('Error connecting FPL team:', error);
      setError("Failed to connect your team. Please try again.");
      setIsConnecting(false);
      setValidationStep('confirmed');
    }
  };

  const resetForm = () => {
    setFplId("");
    setTeamData(null);
    setValidationStep('input');
    setError("");
  };

  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center p-4">
      {/* Subtle radial glow */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, color-mix(in srgb, var(--accent-primary) 12%, transparent), transparent 70%)",
        }}
      />

      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <FplAssistLogo variant="full" iconSize={32} />
          </div>
          <p className="text-white/40 text-sm">Set up your account to get started</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
          {/* Header strip */}
          <div
            className="px-6 py-4 border-b border-white/10"
            style={{ background: "color-mix(in srgb, var(--accent-primary) 10%, transparent)" }}
          >
            <h1 className="text-lg font-semibold text-white">Connect Your FPL Team</h1>
            <p className="text-sm text-white/50 mt-0.5">
              Link your team to get personalised AI-powered insights
            </p>
          </div>

          <div className="p-6 space-y-5">
            {/* Step 1: FPL ID Input */}
            {validationStep === 'input' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="fplId" className="block text-sm font-medium text-white/70">
                    Your FPL ID
                  </label>
                  <input
                    id="fplId"
                    type="text"
                    placeholder="e.g. 123456"
                    value={fplId}
                    onChange={(e) => setFplId(e.target.value)}
                    disabled={isValidating}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-center text-lg font-mono tracking-widest focus:border-accent-primary/50 focus:ring-2 focus:ring-accent-primary/20 focus:outline-none transition-colors disabled:opacity-50"
                  />
                </div>

                {/* Help box */}
                <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-white/60 text-xs font-semibold uppercase tracking-wider">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                    </svg>
                    Where to find your FPL ID
                  </div>
                  <p className="text-xs text-white/50 leading-relaxed">
                    Go to{" "}
                    <a
                      href="https://fantasy.premierleague.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium"
                      style={{ color: "var(--accent-primary)" }}
                    >
                      fantasy.premierleague.com
                      <ExternalLink className="h-3 w-3" />
                    </a>{" "}
                    and sign in. Your ID is in the URL:{" "}
                    <code className="bg-white/10 px-1.5 py-0.5 rounded text-white/70">
                      ...entry/<strong>YOUR_ID</strong>/event
                    </code>
                  </p>
                </div>

                <button
                  onClick={validateFplId}
                  disabled={!fplId || isValidating}
                  className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-50"
                  style={{ background: "var(--accent-primary)" }}
                >
                  {isValidating ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Validating...
                    </span>
                  ) : (
                    "Verify Team"
                  )}
                </button>
              </div>
            )}

            {/* Step 2: Team Confirmation */}
            {validationStep === 'confirmed' && teamData && (
              <div className="space-y-4">
                <div className="text-center space-y-1">
                  <CheckCircle className="mx-auto h-10 w-10 mb-2" style={{ color: "var(--accent-primary)" }} />
                  <h3 className="text-base font-semibold text-white">Team Found!</h3>
                  <p className="text-sm text-white/50">Confirm this is your team:</p>
                </div>

                {/* Team card */}
                <div
                  className="rounded-xl border p-4 space-y-4"
                  style={{
                    background: "color-mix(in srgb, var(--accent-primary) 8%, transparent)",
                    borderColor: "color-mix(in srgb, var(--accent-primary) 25%, transparent)",
                  }}
                >
                  <div className="text-center">
                    {
                      teamData.favouriteTeamCode ?
                        (<div className="shrink-0 w-20 h-20 mx-auto flex items-center justify-center">
                          <Image
                            src={`https://resources.premierleague.com/premierleague/badges/t${teamData.favouriteTeamCode}.png`}
                            alt={teamData.favouriteTeamName ?? "Club"}
                            width={48}
                            height={48}
                            unoptimized
                            className="object-contain drop-shadow-lg"
                          />
                        </div>
                        ) : (
                          <div className="shrink-0 w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                            <span className="text-white/20 text-xl">⚽</span>
                          </div>
                        )}
                    <h4 className="font-bold text-base text-white">{teamData.teamName}</h4>
                    <p className="text-xs text-white/40 mt-0.5">Formation: {teamData.formation}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-center">
                    {[
                      { label: "Points", value: teamData.points.toLocaleString() },
                      { label: "Rank", value: teamData.rank.toLocaleString() },
                      { label: "Team Value", value: `£${teamData.totalValue.toFixed(1)}m` },
                      { label: "Bank", value: `£${teamData.bank.toFixed(1)}m` },
                    ].map(({ label, value }) => (
                      <div key={label} className="rounded-lg bg-white/5 px-3 py-2">
                        <p className="text-xs text-white/40 uppercase tracking-wide">{label}</p>
                        <p className="font-semibold text-sm text-white mt-0.5">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-white/10 text-center space-y-1">
                    <p className="text-xs text-white/40">
                      Captain:{" "}
                      <span className="font-medium text-white/80">{teamData.captain.web_name}</span>
                    </p>
                    <p className="text-xs text-white/40">
                      Vice Captain:{" "}
                      <span className="font-medium text-white/80">{teamData.viceCaptain.web_name}</span>
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={resetForm}
                    disabled={isConnecting}
                    className="flex-1 py-3 rounded-xl text-sm font-medium text-white/70 border border-white/10 bg-white/5 hover:bg-white/10 transition-colors disabled:opacity-50"
                  >
                    Wrong Team
                  </button>
                  <button
                    onClick={connectTeam}
                    disabled={isConnecting}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-60"
                    style={{ background: "var(--accent-primary)" }}
                  >
                    {isConnecting ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Connecting...
                      </span>
                    ) : (
                      "Connect Team"
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Connecting State */}
            {validationStep === 'connecting' && (
              <div className="text-center space-y-4 py-6">
                <div
                  className="mx-auto h-16 w-16 rounded-full flex items-center justify-center"
                  style={{ background: "color-mix(in srgb, var(--accent-primary) 15%, transparent)" }}
                >
                  <Loader2 className="h-8 w-8 animate-spin" style={{ color: "var(--accent-primary)" }} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">Connecting Your Team</h3>
                  <p className="text-sm text-white/50 mt-1">Setting up your personalised dashboard...</p>
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20">
                <svg className="h-4 w-4 text-red-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}