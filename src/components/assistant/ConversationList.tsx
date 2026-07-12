"use client";

import { useState } from "react";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import type { Doc, Id } from "@/../convex/_generated/dataModel";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ConversationListProps {
  sessions: Doc<"chatSessions">[];
  activeSessionId: Id<"chatSessions"> | undefined;
  onSelect: (id: Id<"chatSessions">) => void;
  onNewChat: () => void;
  onRename: (id: Id<"chatSessions">, title: string) => void;
  onDelete: (id: Id<"chatSessions">) => void;
}

/** Today / Yesterday / Previous 7 Days / Older, per doc/ASSISTANT_DESIGN.md §3.
 *  Empty groups are dropped rather than shown with a header and nothing under it. */
function groupByRecency(sessions: Doc<"chatSessions">[]) {
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  const startOfYesterday = startOfToday - 86_400_000;
  const sevenDaysAgo = startOfToday - 7 * 86_400_000;

  const groups: { label: string; sessions: Doc<"chatSessions">[] }[] = [
    { label: "Today", sessions: [] },
    { label: "Yesterday", sessions: [] },
    { label: "Previous 7 Days", sessions: [] },
    { label: "Older", sessions: [] },
  ];

  for (const session of sessions) {
    if (session.updatedAt >= startOfToday) groups[0].sessions.push(session);
    else if (session.updatedAt >= startOfYesterday) groups[1].sessions.push(session);
    else if (session.updatedAt >= sevenDaysAgo) groups[2].sessions.push(session);
    else groups[3].sessions.push(session);
  }

  return groups.filter((g) => g.sessions.length > 0);
}

function formatRowTime(ts: number): string {
  const date = new Date(ts);
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  if (ts >= startOfToday) {
    return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  }
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function ConversationList({
  sessions,
  activeSessionId,
  onSelect,
  onNewChat,
  onRename,
  onDelete,
}: ConversationListProps) {
  const groups = groupByRecency(sessions);

  return (
    <div className="flex h-full w-full flex-col border-r border-border-theme/60">
      <div className="shrink-0 p-3">
        <button
          type="button"
          onClick={onNewChat}
          className="flex w-full items-center gap-2 rounded-lg border border-border-theme bg-surface-raised/60 px-3 py-2 text-xs font-medium text-white/80 hover:bg-white/5 hover:text-white transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          New chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-4">
        {groups.length === 0 && <p className="px-2 pt-4 text-xs text-white/30">No conversations yet.</p>}
        {groups.map((group) => (
          <div key={group.label}>
            <p className="px-2 pb-1.5 font-mono text-[9px] uppercase tracking-wider text-white/30">{group.label}</p>
            <div className="space-y-0.5">
              {group.sessions.map((session) => (
                <ConversationRow
                  key={session._id}
                  session={session}
                  active={session._id === activeSessionId}
                  onSelect={() => onSelect(session._id)}
                  onRename={(title) => onRename(session._id, title)}
                  onDelete={() => onDelete(session._id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConversationRow({
  session,
  active,
  onSelect,
  onRename,
  onDelete,
}: {
  session: Doc<"chatSessions">;
  active: boolean;
  onSelect: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(session.title);

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== session.title) onRename(trimmed);
    setEditing(false);
  };

  return (
    <div
      className={`group relative flex items-center gap-2 overflow-hidden rounded-md py-2 pl-3 pr-1.5 transition-colors ${
        active ? "bg-accent-primary/10" : "cursor-pointer hover:bg-white/5"
      }`}
      onClick={!editing ? onSelect : undefined}
    >
      <span
        className="absolute left-0 top-0 bottom-0 w-0.5"
        style={{ background: active ? "var(--accent-primary)" : "transparent" }}
      />
      <div className="min-w-0 flex-1">
        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitRename();
              }
              if (e.key === "Escape") {
                setDraft(session.title);
                setEditing(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full border-b border-accent-primary/50 bg-transparent text-xs text-white outline-none"
          />
        ) : (
          <p className={`truncate text-xs ${active ? "text-white" : "text-white/70"}`}>{session.title}</p>
        )}
        <p className="text-[10px] text-white/30">{formatRowTime(session.updatedAt)}</p>
      </div>

      {!editing && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              className="shrink-0 rounded p-1 text-white/40 opacity-0 transition-opacity hover:text-white group-hover:opacity-100"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
            >
              <Pencil className="w-3.5 h-3.5" /> Rename
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
