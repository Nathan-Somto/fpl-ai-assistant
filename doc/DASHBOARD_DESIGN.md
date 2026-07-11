# FPL Assistant Dashboard Redesign Brief

## Product Vision

This application is an AI-powered Fantasy Premier League decision assistant.

The goal is not to overwhelm users with statistics.

The goal is to help an FPL manager make their final gameweek decisions with confidence.

When a user opens the app, they should immediately understand:

- What decisions require attention?
- What should they consider before the deadline?
- Why does the system recommend this?

The dashboard should feel like having an experienced FPL analyst reviewing your team.

The user remains in control.
The system provides analysis, not commands.

---

# Dashboard Philosophy

The dashboard is a decision workspace, not an analytics dashboard.

Do not show every available piece of information.

Do not expose every widget by default.

Information should be prioritized by usefulness for making decisions.

The dashboard should answer:

"Given my current team and this gameweek, what should I think about?"

---

# Primary Experience

The first thing users should see:

## Gameweek Overview

Example:

"Your team has 3 things worth reviewing before the deadline."

or:

"Your team looks strong this week. No urgent decisions."

The number of decisions should be dynamic.

Do not always show a fixed number.

---

# Main Layout

The dashboard should have three main zones:
GAMEWEEK OVERVIEW

Your team has X things worth reviewing

LEFT CENTER RIGHT

DECISIONS YOUR TEAM INSIGHTS

Decision feed Interactive Captain options
pitch
Transfer XI visualization Transfer targets

Bench concerns Injuries


---

# Interactive Pitch

The pitch is the visual centre of the application.

However, it should not consume the entire screen.

It should:

- Display the user's current XI.
- Show player positions.
- Allow clicking players for more information.
- Highlight relevant player states.

Examples:

- Injury indicator.
- Captain recommendation.
- Fixture difficulty.
- Form.

Do not treat it as a team builder because FPL mutations are not supported.

The pitch is for understanding and analysis.

---

# Decision Feed

This is the most important component.

Do not create separate cards for every possible statistic.

Combine information into actionable decisions.

Examples:

## Captain Decision

"Salah is the strongest captain candidate."

Reason:
- Good fixture
- Strong form
- High expected involvement


## Transfer Decision

"Consider improving your midfield."

Reason:
- Upcoming difficult fixtures
- Better alternatives available


## Bench Decision

"Consider starting Player X."

Reason:
- Easier fixture
- Better attacking opportunity


The system should explain reasoning.

---

# Right Side Insights

These support decisions.

Possible widgets:

- Captain options
- Transfer targets
- Injuries
- Fixture difficulty

Keep them compact.

---

# Customization

Users should have ownership over their workspace.

Allow:

- Dragging widgets.
- Rearranging layout.
- Resizing widgets.
- Hiding widgets.
- Saving layout preferences.

The experience should feel like:

"my personal FPL command centre."

Not:

"configuring a dashboard."

Use a polished grid/canvas system.

Do not create chaos.

---

# AI Assistant

The AI assistant is not the homepage.

It is a deeper reasoning tool.

The dashboard surfaces decisions.

The user can ask:

"Why?"

or:

"Explain this transfer."

The AI should open through a subtle trigger.

Do not use a large obvious AI button.

The trigger should feel premium and unobtrusive.

Opening the assistant should use smooth animations.

---

# Design Direction

The product should feel:

- Premium
- Football-first
- Calm
- Intelligent
- Interactive

Avoid:

- Generic AI aesthetics.
- Emojis as UI elements.
- Giant cards.
- Fake scores.
- Manufactured metrics.
- Information overload.

Do not create metrics such as:

- Squad rating.
- Team health score.
- AI confidence score.

Unless backed by real calculations.

---

# Important Constraints

Do not remove functionality.

Do not create unnecessary pages.

Do not create new sections simply to preserve old widgets.

Do not redesign the entire application architecture.

Focus only on creating a better dashboard experience.
