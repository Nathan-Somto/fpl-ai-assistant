"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useSettings } from "@/hooks/useSettings";
import { useToast, ToastContainer } from "@/components/settings/SettingsToast";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { ApiKeySection } from "@/components/settings/ApiKeySection";
import { ModelSelector } from "@/components/settings/ModelSelector";
import { AssistantNameInput } from "@/components/settings/AssistantNameInput";
import { ThemeSelector } from "@/components/settings/ThemeSelector";
import { FplConnectionSection } from "@/components/settings/FplConnectionSection";
import { AccountSection } from "@/components/settings/AccountSection";
import { DangerZone } from "@/components/settings/DangerZone";
import { AboutSection } from "@/components/settings/AboutSection";
import { FplAssistLogo } from "@/components/shared/FplAssistLogo";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { user } = useUser();
  const router = useRouter();
  const { toasts, addToast, removeToast } = useToast();

  const {
    hasApiKey,
    selectedModel,
    assistantName,
    activeTheme,
    isLoaded,
    saveApiKey,
    removeApiKey,
    getApiKey,
    setModel,
    setAssistantName,
    setTheme,
    clearAll,
  } = useSettings();

  const userData = useQuery(
    api.users.getUserWithTeam,
    user ? { clerkId: user.id } : "skip"
  );

  const fplTeamInfo = userData?.fplId
    ? {
        fplId: userData.fplId,
        teamName: userData.team?.teamName ?? "Your Team",
        managerName: userData.team?.managerName ?? userData.name ?? "Manager",
      }
    : null;

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-app-bg flex items-center justify-center pb-20">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white/60" />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-app-bg text-white pb-24">
      {/* Header */}
      <div className="!sticky z-[10] w-full mx-auto top-0 z-10 border-b border-border-theme bg-app-bg/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center max-w-5xl mx-auto justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/8 hover:text-white"
              aria-label="Go back"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <FplAssistLogo iconSize={20} />
          </div>
         
      </div>

      </div>
      {/* Content */}
      <div className="mx-auto max-w-5xl space-y-4 px-4 pt-5">
        {/* AI Configuration */}
        <SettingsSection
          title="AI Configuration"
          description="Configure the AI assistant behaviour"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/50">Anthropic API Key</label>
            <ApiKeySection
              hasApiKey={hasApiKey}
              onSave={saveApiKey}
              onRemove={removeApiKey}
              getApiKey={getApiKey}
              onToast={addToast}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/50">AI Model</label>
            <ModelSelector
              selectedModel={selectedModel}
              onSelect={setModel}
              onToast={addToast}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/50">Assistant Name</label>
            <AssistantNameInput
              value={assistantName}
              onChange={setAssistantName}
              onToast={addToast}
            />
          </div>
        </SettingsSection>

        {/* Appearance */}
        <SettingsSection title="Appearance" description="Choose your colour theme">
          <ThemeSelector
            activeTheme={activeTheme}
            onSelect={setTheme}
            onToast={addToast}
          />
        </SettingsSection>

        {/* FPL Connection */}
        <SettingsSection title="FPL Connection" description="Your connected Fantasy team">
          <FplConnectionSection
            teamInfo={fplTeamInfo}
            onToast={addToast}
          />
        </SettingsSection>

        {/* Account */}
        <SettingsSection title="Account" description="Manage your profile information">
          <AccountSection
            initialName={userData?.name ?? user?.firstName ?? ""}
            email={userData?.email ?? user?.emailAddresses[0]?.emailAddress ?? ""}
            onToast={addToast}
          />
        </SettingsSection>

        {/* Danger Zone */}
        <SettingsSection title="Danger Zone">
          <DangerZone onClearLocalStorage={clearAll} onToast={addToast} />
        </SettingsSection>

        {/* About */}
        <SettingsSection title="About">
          <AboutSection />
        </SettingsSection>
      </div>

      {/* Toasts */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
