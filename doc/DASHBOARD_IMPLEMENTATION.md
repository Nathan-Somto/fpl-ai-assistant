We are implementing a completely new dashboard experience.

This is NOT a redesign of the previous dashboard.

Do not reuse the old widget layout or old dashboard architecture.

You should treat this document as the source of truth.

Your job is to faithfully implement this dashboard, not redesign it.

Do not invent new sections.
Do not remove sections.
Do not simplify sections.
Do not manufacture statistics.
Do not add AI-looking features.
Do not change the information hierarchy.

If you think something can be improved, ask first instead of changing the design.

----------------------------------------------------
GOAL
----------------------------------------------------

This application exists for one purpose:

Help Fantasy Premier League managers make better gameweek decisions.

The dashboard should feel like sitting at your football manager's tactical desk before the deadline.

Users should immediately understand:

• What deserves my attention?
• What should I think about?
• Why?
• What should I explore further?

The AI assistant exists to provide deeper reasoning.

The dashboard itself should already provide confidence.

----------------------------------------------------
HEADER
----------------------------------------------------

Top left

Application logo.

Top right

Gameweek indicator.

Live countdown timer.

Example

Deadline in
2d 13h 24m

The countdown should update in real time.

----------------------------------------------------
KEY METRICS
----------------------------------------------------

Immediately below the header.

Do NOT use cards.

Use typography only.

Metrics:

• Gameweek Points
• Gameweek Rank
• Overall Rank
• Overall Rank movement (green/red badge)
• Money in Bank
• Free Transfers

These should feel lightweight and premium.

----------------------------------------------------
MAIN DASHBOARD
----------------------------------------------------

Three-column responsive layout.

----------------------------------------------------

LEFT

"This Week"

CENTER

"My Team"

RIGHT

"Decision Helpers"

----------------------------------------------------

The three columns should remain balanced.
Note: This week is the only heading label that should be visible, don't include a My Team, or Decision Helpers label.
Do NOT leave large empty areas around the pitch.

----------------------------------------------------
LEFT COLUMN

"This Week"

----------------------------------------------------

This is the most important section.

It should feel like an experienced FPL analyst reviewing the user's team.

This section is NOT static.

It is generated dynamically.

The number of recommendations changes every gameweek.

Examples:

Captain recommendation.

Bench recommendation.

Transfer recommendation.

Roll recommendation.

Chip planning.

Injury concern.

Fixture concern.

Every recommendation should contain:

Headline.

Short reasoning.

Optional expandable "Why?" section.

Example

Captain Salah

Home fixture.
Strong recent form.

[Why?]

Clicking "Why?" expands additional reasoning.

This should NOT open the AI assistant.

----------------------------------------------------
CENTER COLUMN

"My Team"

----------------------------------------------------

Contains

Club badge.

Team name.

Formation

Interactive football pitch.

The pitch is the visual centre of the application.

It should display:

Current XI.

Captain.

Vice Captain.

Injuries.

Suspensions.

Fixture indicators.

Important player states.

The pitch should NOT dominate the screen.

It should remain balanced with the left and right columns.

The application cannot mutate FPL teams.

The pitch exists for visualization only.

----------------------------------------------------
RIGHT COLUMN

Decision Helpers

----------------------------------------------------

Contains three compact sections.

1.

Best Captaincy Options

Maximum 5 players.

2.

Best Players To Buy

Tabs
GKP

DEF

MID

FWD

Maximum 5 players.

3.

Differential Finder

Shows interesting lower-owned players.

These sections should remain compact.

They support decisions.

They do NOT replace the recommendation engine.

----------------------------------------------------
CHIP STRATEGY

----------------------------------------------------

Appears below the main dashboard.

This section is dynamic.

It should never be a generic paragraph.

Possible states

No chip recommended.

Wildcard planning.

Free Hit recommended.

Triple Captain opportunity.

Bench Boost opportunity.

Already used.

Every recommendation must include reasoning.

Examples

No chip recommended.

Your Wildcard is likely more valuable around GW16 due to fixture swings.

or

Free Hit recommended.

Reason

Multiple blank fixtures this week.

4 flagged players.

High expected value.

Where appropriate

Allow the user to preview the suggested team.

----------------------------------------------------
GAMEWEEK PROGRESSION

----------------------------------------------------

Appears below Chip Strategy.

Simple clean graph.

Shows historical performance.

Shows overall rank trend.

Shows gameweek points trend.

This is for reflection.

It should not dominate the dashboard.

----------------------------------------------------
AI ASSISTANT

----------------------------------------------------

Floating trigger button.

Small.

Subtle.

Premium.

Pulse animation.

Positioned bottom-right.

Clicking opens a glassmorphic assistant panel.

The AI is NOT the homepage.

The AI explains recommendations.

The dashboard provides recommendations.

----------------------------------------------------
CUSTOMIZATION

----------------------------------------------------

Users own their workspace.

Allow:

Drag widgets.

Resize widgets.

Move widgets.

Hide widgets.

Persist layout.

The experience should feel like a premium desktop workspace.

Do NOT allow chaotic free placement.

Use snapping and alignment.

----------------------------------------------------
DESIGN LANGUAGE

----------------------------------------------------

Premium.

Football-first.

Minimal.

Information-dense without feeling cluttered.

Typography over decoration.

No emojis.

No giant cards.

No fake statistics.

No AI confidence scores.

No squad rating.

No health score.

Use subtle Motion animations.

Hover.

Layout transitions.

Expansion.

Loading.

Interactions should feel intentional.

----------------------------------------------------
IMPLEMENTATION RULES

----------------------------------------------------

Before writing any code:

Explain how each section maps to this specification.

List any assumptions.

If something is unclear, ask instead of inventing behaviour.

Implement incrementally.

Do NOT redesign this specification.