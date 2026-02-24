# Settings Page - Implementation Plan

## Page Structure & Layout

### Visual Wireframe

```
┌─────────────────────────────────────────┐
│  ← Settings                             │
├─────────────────────────────────────────┤
│                                          │
│  AI Configuration                        │
│  ───────────────────────────────────────│
│                                          │
│  API Key                                 │
│  ┌────────────────────────────────────┐ │
│  │ sk-ant-••••••••••••••   [👁] [×]  │ │
│  └────────────────────────────────────┘ │
│  [Set API Key]                           │
│                                          │
│  🔒 Your API key is encrypted and stored │
│     locally on your device. We never see │
│     or store your key on our servers.    │
│                                          │
│  Model Selection                         │
│  ┌────────────────────────────────────┐ │
│  │ Claude Sonnet 4.5           [▾]   │ │
│  └────────────────────────────────────┘ │
│                                          │
│  Assistant Name                          │
│  ┌────────────────────────────────────┐ │
│  │ FPL Advisor                        │ │
│  └────────────────────────────────────┘ │
│  Default: "FPL Assistant"                │
│                                          │
│  ───────────────────────────────────────│
│                                          │
│  Appearance                              │
│  ───────────────────────────────────────│
│                                          │
│  Theme                                   │
│  ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐        │
│  │ ✓ │ │   │ │   │ │   │ │   │        │
│  └───┘ └───┘ └───┘ └───┘ └───┘        │
│  Default Forest  Ocean  Sunset  Mono   │
│                                          │
│  ───────────────────────────────────────│
│                                          │
│  FPL Connection                          │
│  ───────────────────────────────────────│
│                                          │
│  FPL ID: 12345678                        │
│  [Change FPL ID]                         │
│                                          │
│  ───────────────────────────────────────│
│                                          │
│  Account                                 │
│  ───────────────────────────────────────│
│                                          │
│  Name                                    │
│  ┌────────────────────────────────────┐ │
│  │ John Doe                           │ │
│  └────────────────────────────────────┘ │
│                                          │
│  Email                                   │
│  ┌────────────────────────────────────┐ │
│  │ john@example.com                   │ │
│  └────────────────────────────────────┘ │
│                                          │
│  [Save Changes]                          │
│                                          │
│  ───────────────────────────────────────│
│                                          │
│  Danger Zone                             │
│  ───────────────────────────────────────│
│                                          │
│  [Delete Account]                        │
│  This action cannot be undone            │
│                                          │
│  ───────────────────────────────────────│
│                                          │
│  About                                   │
│  ───────────────────────────────────────│
│                                          │
│  Version: 1.0.0                          │
│  Created by @yourusername                │
│                                          │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│    🏠 Home              ⚙️ Settings     │
└─────────────────────────────────────────┘
```

---

## Component Breakdown

### 1. API Key Section

**Elements:**
- Masked input field (shows `sk-ant-••••••••`)
- Eye icon button (toggle show/hide)
- Remove key button (×)
- "Set API Key" button (if no key exists)
- Security disclaimer box (colored background, lock icon)

**States:**
- No key: Empty input + "Set API Key" button
- Key exists: Masked display + show/hide + remove buttons
- Editing: Full input field with save/cancel

**Modal for Setting Key:**
```
┌─────────────────────────────────────┐
│  Set API Key                   [×]  │
├─────────────────────────────────────┤
│                                     │
│  Anthropic API Key                  │
│  ┌───────────────────────────────┐ │
│  │                               │ │
│  └───────────────────────────────┘ │
│                                     │
│  🔒 Your key is encrypted and      │
│     stored locally. We never see   │
│     it.                            │
│                                     │
│  How to get a key:                 │
│  1. Go to console.anthropic.com    │
│  2. Create an API key              │
│  3. Paste it here                  │
│                                     │
│  [Test Connection]                  │
│                                     │
│  [Cancel]  [Save]                  │
└─────────────────────────────────────┘
```

**Test Connection Flow:**
```
User enters key → Click "Test Connection"
        ↓
Show loading spinner
        ↓
Make test API call
        ↓
✅ "Valid key! Ready to use"
OR
❌ "Invalid key. Please check and try again"
```

---

### 2. Model Selection

**Dropdown Options:**
```
Claude Opus 4.5        (Most capable, slower)
Claude Sonnet 4.5      (Balanced - recommended) ← default
Claude Haiku 4.5       (Fast and efficient)
```

**Display:**
- Dropdown/select component
- Show brief description on hover/focus
- Default to Sonnet 4.5
- Save immediately on change (with toast confirmation)

---

### 3. Assistant Name

**Elements:**
- Text input field
- Placeholder: "FPL Assistant"
- Character limit: 30 characters
- Shows character count when typing
- "Reset to default" button

**Behavior:**
- User types custom name
- Updates immediately in chat interface header
- Stored in Convex user preferences
- Default: "FPL Assistant"

**Examples:**
- "My FPL Advisor"
- "Transfer Expert"
- "Captain Picker"

---

### 4. Theme Selection

**5 Theme Presets:**

```typescript
type Theme = {
  id: string;
  name: string;
  colors: {
    primary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
  };
};
```

**Visual Selector:**
```
┌───────────────────────────────────────┐
│  Theme                                │
│                                       │
│  ┌─────┐  ┌─────┐  ┌─────┐          │
│  │ ✓   │  │     │  │     │          │
│  │ 🟢  │  │ 🟣  │  │ 🔵  │          │
│  └─────┘  └─────┘  └─────┘          │
│  Default   Bubble Gum    Ocean           │
│                                       │
│  ┌─────┐  ┌─────┐                   │
│  │     │  │     │                    │
│  │ 🧡  │  │ ⚫  │                     │
│  └─────┘  └─────┘                   │
│  Neon Lights    Mono                      │
└───────────────────────────────────────┘
```

**Theme Definitions:**

1. **Default (FPL Purple)**
   **our current theme**

2. **Bubble Gum**
    - Primary: #ec4899 (pink)
    - Accent: #f43f5e (red)
    - Fun, vibrant

3. **Ocean (Blue)**
   - Primary: #0284c7 (sky blue)
   - Accent: #06b6d4 (cyan)
   - Cool, professional

4. **Neon Lights**
   - Primary: #0ff (cyan)
   - Accent: #f0f (magenta)
   - Bright, futuristic

5. **Mono (Grayscale)**
   - Primary: #1f2937 (dark gray)
   - Accent: #6b7280 (medium gray)
   - Minimal, focused

6. **Glassmorphism**
   - Primary: rgba(255, 255, 255, 0.1) (frosted white)
   - Accent: rgba(255, 255, 255, 0.2) (brighter frost)
   - Background: rgba(255, 255, 255, 0.05) (subtle frost)
   - Text: #ffffff (white)
   - Sleek, modern

7. **Gamified**
   - Primary: #22c55e (green)
   - Accent: #3b82f6 (blue)
   - Background: #1e293b (dark slate)
   - Text: #f8fafc (off-white)
   - Energetic, playful

**Behavior:**
- Click theme card to select
- Checkmark shows active theme
- Theme applies immediately (no save button)
- Persists across sessions

---

### 5. Change FPL ID

**Initial Display:**
```
┌───────────────────────────────────┐
│  FPL Connection                   │
│  ─────────────────────────────────│
│                                   │
│  Current FPL ID: 12345678         │
│  Team: John's Team                │
│  Manager: John Doe                │
│                                   │
│  [Change FPL ID]                  │
└───────────────────────────────────┘
```

**Change FPL ID Modal:**
```
┌─────────────────────────────────────┐
│  Change FPL ID                 [×]  │
├─────────────────────────────────────┤
│                                     │
│  ⚠️ WARNING                         │
│                                     │
│  Changing your FPL ID will:         │
│  • Clear all chat history          │
│  • Reset dashboard widgets         │
│  • Remove saved preferences        │
│                                     │
│  This action cannot be undone.     │
│                                     │
│  Current ID: 12345678              │
│                                     │
│  New FPL ID                        │
│  ┌───────────────────────────────┐ │
│  │                               │ │
│  └───────────────────────────────┘ │
│                                     │
│  [Verify ID]                       │
│                                     │
│  Type "CONFIRM" to proceed:        │
│  ┌───────────────────────────────┐ │
│  │                               │ │
│  └───────────────────────────────┘ │
│                                     │
│  [Cancel]  [Change ID]             │
└─────────────────────────────────────┘
```

**Verification Flow:**
```
User enters new ID → Click "Verify ID"
        ↓
Call FPL API to check ID exists
        ↓
Show team name/manager for confirmation
        ↓
User types "CONFIRM"
        ↓
Update ID in Convex
        ↓
Clear conversations
        ↓
Redirect to dashboard
        ↓
Toast: "FPL ID updated successfully"
```

---

### 6. Update Profile

**Editable Fields:**
```
┌───────────────────────────────────┐
│  Account                          │
│  ─────────────────────────────────│
│                                   │
│  Name                             │
│  ┌─────────────────────────────┐ │
│  │ John Doe                    │ │
│  └─────────────────────────────┘ │
│                                   │
│  Email                            │
│  ┌─────────────────────────────┐ │
│  │ john@example.com            │ │
│  └─────────────────────────────┘ │
│  ⓘ Email managed by Clerk       │
│                                   │
│  [Save Changes]                   │
│                                   │
│  Changes saved ✓ (toast)          │
└───────────────────────────────────┘
```

**Behavior:**
- Name: Editable text field
- Email: Read-only (link to Clerk management)
- Save button: Only enabled when changes made
- Success toast on save
- Error handling for validation

---

### 7. Delete Account

**Danger Zone Section:**
```
┌───────────────────────────────────┐
│  Danger Zone                      │
│  ─────────────────────────────────│
│                                   │
│  ⚠️ Delete Account                │
│                                   │
│  Permanently delete your account  │
│  and all associated data.         │
│                                   │
│  This action cannot be undone.    │
│                                   │
│  [Delete Account]                 │
│  (red button, outlined)           │
└───────────────────────────────────┘
```

**Delete Confirmation Modal:**
```
┌─────────────────────────────────────┐
│  Delete Account                [×]  │
├─────────────────────────────────────┤
│                                     │
│  🚨 This will permanently delete:   │
│                                     │
│  ✓ Your account                     │
│  ✓ All chat conversations          │
│  ✓ Dashboard preferences           │
│  ✓ Saved settings                  │
│                                     │
│  Your FPL data on fantasy.pl       │
│  will NOT be affected.             │
│                                     │
│  Type "DELETE" to confirm:         │
│  ┌───────────────────────────────┐ │
│  │                               │ │
│  └───────────────────────────────┘ │
│                                     │
│  [Cancel]  [Delete Forever]        │
│            (red, requires typing)   │
└─────────────────────────────────────┘
```

**Deletion Flow:**
```
Click "Delete Account"
        ↓
Show confirmation modal
        ↓
User types "DELETE"
        ↓
Delete button becomes enabled
        ↓
Click "Delete Forever"
        ↓
Call Convex to delete all user data
        ↓
Call Clerk to delete auth account
        ↓
Clear localStorage (API key, theme, etc.)
        ↓
Redirect to landing page
        ↓
Toast: "Account deleted"
```

---

### 8. Security Disclaimer

**Placement:** Directly under API Key input

**Visual Design:**
```
┌─────────────────────────────────────┐
│  🔒 Your API key is encrypted and   │
│     stored locally on your device.  │
│     We never see or store your key  │
│     on our servers.                 │
│                                     │
│  [Learn more about security →]     │
└─────────────────────────────────────┘
```

**Styling:**
- Light blue/gray background
- Lock icon
- Small text, readable
- Link to help article (opens modal or new page)

**Help Article Modal:**
```
┌─────────────────────────────────────┐
│  How We Keep Your API Key Safe [×] │
├─────────────────────────────────────┤
│                                     │
│  Your security is our priority.     │
│                                     │
│  ✓ Keys are encrypted using Web    │
│    Crypto API before storage       │
│                                     │
│  ✓ Keys never leave your browser   │
│                                     │
│  ✓ We never see or log your keys   │
│                                     │
│  ✓ All API calls go directly from  │
│    your browser to Anthropic       │
│                                     │
│  ✓ You can remove your key anytime │
│                                     │
│  Best practices:                    │
│  • Set spending limits on your key │
│  • Rotate keys periodically        │
│  • Don't share your key            │
│                                     │
│  [Close]                            │
└─────────────────────────────────────┘
```

---

### 9. About Section

**Layout:**
```
┌───────────────────────────────────┐
│  About                            │
│  ─────────────────────────────────│
│                                   │
│  FPL AI Assistant                 │
│  Version 1.0.0                    │
│                                   │
│  Created with ❤️ by               │
│  @yourusername                    │
│                                   │
│  [GitHub] [Twitter] [Website]     │
│                                   │
│  Open source • MIT License        │
│                                   │
│  [View Changelog]                 │
│  [Report an Issue]                │
└───────────────────────────────────┘
```

**Version Format:**
- Semantic versioning (1.0.0)
- Automatically pulls from package.json
- Click to see changelog modal

**Creator Section:**
- Your name/handle
- Social links (optional)
- Link to project repo

---

## Data Persistence Strategy

### What Goes Where

**localStorage (Client-Side):**
```typescript
// Encrypted API key
'fpl_assistant_api_key': EncryptedKey;

// Theme preference
'fpl_assistant_theme': 'default' | 'forest' | 'ocean' | 'sunset' | 'mono';

// Model preference
'fpl_assistant_model': 'claude-opus-4.5' | 'claude-sonnet-4.5' | 'claude-haiku-4.5';

// Assistant name
'fpl_assistant_name': string;
```

**Convex (Server-Side):**
```typescript
users: {
  clerkId: string;
  name: string;
  email: string;
  fplId: string;
  createdAt: number;
  updatedAt: number;
  // NO API KEY HERE
}

userPreferences: {
  userId: string;
  // Could store non-sensitive preferences here
  // But theme/model/name work fine in localStorage
}
```

---

## State Management

```typescript
type SettingsState = {
  // API Key
  hasApiKey: boolean;
  isKeyVisible: boolean;
  
  // Model
  selectedModel: AnthropicModel;
  
  // Assistant
  assistantName: string;
  
  // Theme
  activeTheme: ThemeId;
  
  // User
  userName: string;
  userEmail: string;
  fplId: string;
  
  // UI State
  isEditingProfile: boolean;
  isSaving: boolean;
  showDeleteModal: boolean;
  showChangeIdModal: boolean;
};
```

---

## Validation Rules

### API Key
- Format: `sk-ant-api03-...` (Anthropic format)
- Length: 95+ characters
- Required before chat usage

### FPL ID
- Format: Numeric, 6-8 digits
- Validation: Call FPL API to verify exists
- Required: Yes

### Assistant Name
- Min length: 1 character
- Max length: 30 characters
- Default: "FPL Assistant"

### Profile Name
- Min length: 2 characters
- Max length: 50 characters
- Required: Yes

---

## User Feedback (Toasts)

```typescript
// Success messages
'API key saved successfully ✓'
'Model updated to Claude Sonnet 4.5 ✓'
'Theme changed ✓'
'Profile updated ✓'
'FPL ID changed successfully ✓'

// Error messages
'Invalid API key. Please check and try again.'
'FPL ID not found. Please verify.'
'Failed to save changes. Try again.'

// Warning messages
'Please enter a valid API key to use chat.'
'This action cannot be undone.'
```

