# FPL AI Assistant - UI Implementation Plan

## Overview
A mobile-first chat interface with floating action button, bottom sheet, and tab navigation.

---

## Visual Wireframes

### 1. Dashboard with Floating Button (Initial State)

```
┌─────────────────────────────────────────┐
│  FPL AI Assistant              [Profile]│
├─────────────────────────────────────────┤
│                                          │
│  ┌────────┐  ┌────────┐  ┌────────┐    │
│  │ GW Pts │  │  Rank  │  │   FTs  │    │
│  │   68   │  │  245K  │  │    2   │    │
│  └────────┘  └────────┘  └────────┘    │
│                                          │
│  [Team Pitch Visualization]              │
│                                          │
│  [Other Widgets...]                      │
│                                          │
│                                          │
│                                          │
│                                          │
│                                   ┌────┐│
│                                   │ 💬 ││  <- Floating Button
│                                   │    ││     (z-index: 50)
│                                   └────┘│
├─────────────────────────────────────────┤
│    🏠 Home              ⚙️ Settings     │  <- Bottom Tab Nav
└─────────────────────────────────────────┘
```

---

### 2. Sheet Opens (Half Screen - Default)

```
┌─────────────────────────────────────────┐
│  FPL AI Assistant              [Profile]│
├─────────────────────────────────────────┤
│                                          │
│  [Dimmed/Blurred Dashboard Content]     │
│                                          │
│                                          │
│═════════════════════════════════════════│
│  ╔═══════════════════════════════════╗ │
│  ║  AI Assistant            [↕] [×]  ║ │  <- Drag handle & Close
│  ╠═══════════════════════════════════╣ │
│  ║                                    ║ │
│  ║  My Chats        [+ New Chat]     ║ │  <- Chat History Header
│  ║  ─────────────────────────────────║ │
│  ║  📝 Transfer advice - 2h ago      ║ │  <- Recent chats
│  ║  📝 Captain picks GW25 - 1d ago   ║ │     (scrollable)
│  ║  📝 Wildcard timing - 3d ago      ║ │
│  ║                                    ║ │
│  ║  Sample Questions:                 ║ │
│  ║  ┌─────────────────────────────┐  ║ │
│  ║  │ Analyze my team weaknesses │  ║ │  <- Clickable buttons
│  ║  └─────────────────────────────┘  ║ │
│  ║  ┌─────────────────────────────┐  ║ │
│  ║  │ Who should I captain?       │  ║ │
│  ║  └─────────────────────────────┘  ║ │
│  ║  ┌─────────────────────────────┐  ║ │
│  ║  │ Find differentials under 8m │  ║ │
│  ║  └─────────────────────────────┘  ║ │
│  ║                                    ║ │
│  ╚═══════════════════════════════════╝ │
├─────────────────────────────────────────┤
│    🏠 Home              ⚙️ Settings     │
└─────────────────────────────────────────┘
```

---

### 3. Active Chat View (Half Screen)

```
┌─────────────────────────────────────────┐
│  FPL AI Assistant              [Profile]│
├─────────────────────────────────────────┤
│                                          │
│  [Dimmed Dashboard]                      │
│                                          │
│═════════════════════════════════════════│
│  ╔═══════════════════════════════════╗ │
│  ║  [←] Transfer advice     [↕] [×]  ║ │  <- Back, Expand, Close
│  ╠═══════════════════════════════════╣ │
│  ║                                    ║ │
│  ║  You:                              ║ │
│  ║  ┌──────────────────────────────┐ ║ │
│  ║  │ What transfers should I make?│ ║ │
│  ║  └──────────────────────────────┘ ║ │
│  ║                                    ║ │
│  ║  Assistant:                        ║ │
│  ║  ┌──────────────────────────────┐ ║ │
│  ║  │ Based on your team...        │ ║ │
│  ║  │ • Salah → Son (save 1.5m)    │ ║ │
│  ║  │ • Watkins → Haaland          │ ║ │
│  ║  └──────────────────────────────┘ ║ │
│  ║                                    ║ │
│  ║  [Thinking...] ⏳                  ║ │  <- Loading state
│  ║                                    ║ │
│  ╠═══════════════════════════════════╣ │
│  ║  [Type your message...    ] [→]   ║ │  <- Input bar
│  ╚═══════════════════════════════════╝ │
├─────────────────────────────────────────┤
│    🏠 Home              ⚙️ Settings     │
└─────────────────────────────────────────┘
```

---

### 4. Full Screen Expanded View

```
┌─────────────────────────────────────────┐
│  [←] Transfer advice           [↓] [×]  │  <- Back, Minimize, Close
├─────────────────────────────────────────┤
│                                          │
│  You:                                    │
│  ┌────────────────────────────────────┐ │
│  │ What transfers should I make?      │ │
│  └────────────────────────────────────┘ │
│                                          │
│  Assistant:                              │
│  ┌────────────────────────────────────┐ │
│  │ Based on your team and upcoming    │ │
│  │ fixtures, here are my suggestions: │ │
│  │                                     │ │
│  │ 1. Salah → Son                     │ │
│  │    Saves: £1.5m                    │ │
│  │    Son has WHU(H), BUR(A)          │ │
│  │                                     │ │
│  │ 2. Watkins → Haaland               │ │
│  │    Cost: £5.0m                     │ │
│  │    Haaland: BUR(H), BRE(H)         │ │
│  │                                     │ │
│  │ After these transfers:              │ │
│  │ • Remaining budget: £0.3m          │ │
│  │ • Free transfers used: 2/2         │ │
│  └────────────────────────────────────┘ │
│                                          │
│  You:                                    │
│  ┌────────────────────────────────────┐ │
│  │ What about keeping Salah?          │ │
│  └────────────────────────────────────┘ │
│                                          │
│  Assistant:                              │
│  ┌────────────────────────────────────┐ │
│  │ Good point! Salah's fixtures...    │ │
│  └────────────────────────────────────┘ │
│                                          │
│                                          │
├─────────────────────────────────────────┤
│  [Type your message...            ] [→] │
└─────────────────────────────────────────┘
```

---

### 5. Settings Page (Placeholder)

```
┌─────────────────────────────────────────┐
│  Settings                                │
├─────────────────────────────────────────┤
│                                          │
│                                          │
│                                          │
│            ⚙️                            │
│                                          │
│       Settings Coming Soon               │
│                                          │
│                                          │
│                                          │
│                                          │
│                                          │
│                                          │
│                                          │
│                                          │
│                                          │
│                                          │
│                                          │
├─────────────────────────────────────────┤
│    🏠 Home              ⚙️ Settings     │
└─────────────────────────────────────────┘
```

---

## Component Structure

```typescript
// App layout structure
app/
  (protected)/
    layout.tsx                  // Contains BottomTabNav
    dashboard/
      page.tsx                  // Dashboard + FloatingChatButton
    settings/
      page.tsx                  // Settings placeholder
      
components/
  layout/
    BottomTabNav.tsx           // Fixed bottom navigation
    
  assistant/
    FloatingChatButton.tsx     // Floating action button
    ChatSheet.tsx              // Main sheet component
    ChatList.tsx               // Chat history view
    ChatView.tsx               // Active conversation
    ChatMessage.tsx            // Individual message bubble
    ChatInput.tsx              // Message input bar
    SampleQuestions.tsx        // Quick action buttons
```

---

## Type Definitions

```typescript
// Chat related types
type Chat = {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: number;
  messageCount: number;
};

type Message = {
  id: string;
  chatId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  toolCalls?: ToolCall[];
};

type ToolCall = {
  name: string;
  args: Record<string, any>;
};

type SheetState = 'closed' | 'half' | 'full';

type ChatViewState = 'list' | 'conversation';

// Sample questions
type SampleQuestion = {
  id: string;
  text: string;
  category: 'team' | 'transfers' | 'captain' | 'chips';
};
```

---

## State Management

```typescript
// Sheet state
type ChatSheetState = {
  isOpen: boolean;
  size: SheetState; // 'closed' | 'half' | 'full'
  view: ChatViewState; // 'list' | 'conversation'
  activeChatId: string | null;
};

// Actions
type ChatSheetActions = {
  open: () => void;
  close: () => void;
  expand: () => void;
  minimize: () => void;
  selectChat: (chatId: string) => void;
  createNewChat: () => void;
  backToList: () => void;
};
```

---

## Component Specs

### 1. FloatingChatButton

**Position:**
- Fixed bottom-right
- 16px from right edge
- 80px from bottom (above tab nav)
- z-index: 50

**States:**
- Default: Solid circle with chat icon
- Hover: Slight scale up (1.05)
- Active: Pressed state

**Behavior:**
- Click → Opens ChatSheet in 'half' mode
- Shows notification badge if unread messages

---

### 2. ChatSheet (shadcn Sheet)

**Sizes:**
- Half: 60vh height (mobile), 70vh (desktop)
- Full: 100vh height
- Closed: 0vh (fully hidden)

**Transitions:**
- Opening: Slide up from bottom (300ms ease-out)
- Closing: Slide down (200ms ease-in)
- Expanding: Smooth height transition (250ms)

**Header:**
- Left: Back button (when in conversation view)
- Center: Title ("AI Assistant" or chat title)
- Right: 
  - Expand/Minimize button (↕ / ↓)
  - Close button (×)

**Drag Handle:**
- Visible at top center
- Allows dragging to resize (half ↔ full)
- Visual indicator (horizontal line)

**Backdrop:**
- Semi-transparent overlay (bg-black/20)
- Click backdrop → Close sheet
- Blur dashboard content slightly

---

### 3. ChatList (Default View)

**Header Section:**
```
┌─────────────────────────────────┐
│  My Chats        [+ New Chat]   │
└─────────────────────────────────┘
```

**Chat History:**
- Scrollable list
- Most recent first
- Each item shows:
  - 📝 Icon
  - Chat title (truncated to 1 line)
  - Last message preview (1 line, gray)
  - Timestamp (relative: "2h ago", "1d ago")
- Click → Opens that conversation

**Empty State:**
```
┌─────────────────────────────────┐
│          💬                     │
│   No chats yet                  │
│   Ask a question to get started │
└─────────────────────────────────┘
```

**Sample Questions Section:**
- Always visible below chat list
- 3-4 quick action buttons
- Click → Creates new chat with that question

---

### 4. ChatView (Conversation)

**Header:**
```
[←] Chat Title              [↕] [×]
```

**Message List:**
- Scrollable conversation
- User messages: Right-aligned, blue background
- Assistant messages: Left-aligned, gray background
- Timestamps shown on hover
- Auto-scroll to bottom on new message

**Loading State:**
```
Assistant:
┌────────────────────────┐
│ Thinking... ⏳         │
│ [Animated dots]        │
└────────────────────────┘
```

**Tool Call Indicator:**
```
Assistant:
┌────────────────────────┐
│ 🔍 Analyzing your team │
│ 📊 Checking fixtures   │
└────────────────────────┘
```

**Input Bar:**
- Fixed at bottom of sheet
- Text input (multi-line, max 3 rows)
- Send button (→ icon)
- Disabled when loading

---

### 5. BottomTabNav

**Layout:**
```
┌─────────────────────────────────┐
│  🏠        ⚙️                   │
│ Home     Settings               │
└─────────────────────────────────┘
```



## Interaction Flows

### Flow 1: Opening Chat from Dashboard
```
1. User clicks floating button
2. Sheet slides up (300ms) to half screen
3. ChatList view shows with chat history
4. Sample questions visible at bottom
5. Dashboard content dims/blurs behind sheet
```

### Flow 2: Starting New Chat
```
1. User clicks [+ New Chat] or sample question
2. Sheet transitions to ChatView
3. If sample question: Pre-fills message and sends
4. Input bar active and focused
5. Assistant responds (streaming)
```

### Flow 3: Expanding to Full Screen
```
1. User clicks expand button [↕]
2. Sheet animates to 100vh (250ms)
3. More messages visible
4. Button changes to minimize [↓]
5. Can still close with [×]
```

### Flow 4: Returning to Chat List
```
1. User clicks [←] back button
2. Sheet shows ChatList view
3. Previous chat still accessible in history
4. Can resume or start new chat
```

### Flow 5: Closing Sheet
```
1. User clicks [×] or clicks backdrop
2. Sheet slides down (200ms)
3. Dashboard unblurs
4. Floating button visible again
```

---


## Animation Specifications

```typescript
// Sheet transitions
const sheetVariants = {
  closed: {
    y: '100%',
    transition: { duration: 0.2, ease: 'easeIn' }
  },
  half: {
    y: '40vh', // Mobile
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  full: {
    y: 0,
    transition: { duration: 0.25, ease: 'easeInOut' }
  }
};

// Floating button
const buttonVariants = {
  hover: { scale: 1.05 },
  tap: { scale: 0.95 }
};

// Message appearance
const messageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.2 }
  }
};
```

---

## Accessibility

- Floating button: aria-label="Open AI Assistant"
- Sheet: role="dialog", aria-modal="true"
- Close button: aria-label="Close assistant"
- Expand button: aria-label="Expand to full screen"
- Chat input: aria-label="Type your message"
- Tab navigation: Proper focus management
- Keyboard shortcuts:
  - Escape: Close sheet
  - Cmd/Ctrl + K: Open shee

---

## Sample Questions Data

```typescript
const sampleQuestions: SampleQuestion[] = [
  {
    id: '1',
    text: 'Analyze my team weaknesses',
    category: 'team'
  },
  {
    id: '2',
    text: 'Who should I captain this week?',
    category: 'captain'
  },
  {
    id: '3',
    text: 'Find differential midfielders under 8m',
    category: 'transfers'
  },
  {
    id: '4',
    text: 'Should I use my wildcard now?',
    category: 'chips'
  }
];
```

