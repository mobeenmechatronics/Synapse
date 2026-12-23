# SYNAPSE design system

- Pair the custom interlocking mark with a tracked uppercase wordmark. Keep the mark clear at small sizes. Use Geist Sans for interface text and Geist Mono for drawing captions, step numbers and short section labels.
- Use warm paper #FAF9F6 and white surfaces, slate #1E293B headings, muted #546270 text, deep teal #0F766E actions and copper #C2410C details. Use status text alongside color. Use shared tokens in app/globals.css.
- Marketing content has a maximum width of 1304px. Use a short two-line headline, concise copy, a subtle drafting grid and engineering renders with a consistent perspective. Keep the carousel user-controlled. Images in public are locally served WebP illustrations.
- Prefer 8px spacing increments, 8px button radii, 12–14px panel radii, thin dividers and restrained shadows. Use 18–22px Lucide icons for most controls. Dashboard headings are smaller and tables use a tighter rhythm.
- Below 1081px, move the workspace sidebar into a drawer. Below 821px, stack dashboard columns. Stack the hero at 790px and below. Keep search, notifications and the profile menu accessible on phones.
- Provide semantic links, keyboard access, visible focus, reduced motion, meaningful image descriptions and accessible names matching visible labels. Check at 320px through desktop sizes.

## Phase 2 patterns

- Preserve the engineering illustrations on the landing page. Covers and portraits use locally generated fictional imagery. Use initials for other students and distinct engineering symbols for companies and letter marks for departments. Avoid real institutional logos and implied endorsements.
- Use profile headers with cover, identity, relationships, contextual controls and keyboard-accessible section buttons. Use linked rows for directories and dashboards, a two-column project grid for comparison, and expandable evidence for matching. Display status in words.
- Keep primary actions visible. Label required inputs, provide cancel paths, and require confirmation for awards, acknowledgement, assignment, withdrawals, deletions and resets. Use a read-only view when the account lacks permission.
- app/globals.css defines public styling and tokens. app/demo/workspace.css contains the shell. app/platform.css covers profiles, marketplace, forms and responsive controls. At phone widths filters expand on demand and profile tabs scroll horizontally. Review /screenshots for captured examples.

## Phase 3 patterns

- Keep the public hero under two concise lines at laptop widths. Use the technical drawing as a user-controlled project link. Use the dark teal band for the problem statement and a compact demo qualifier near the hero.
- Show account responsibility in a pale teal panel above the dashboard and below collaboration steps. Use ordered steps with text, checkmarks and numbers. Copper highlights the current step. A terminal request explains why progress stopped. Collapse to two rows on small screens.
- Make alternatives comparable. Keep selection checkboxes in each recommendation and use bounded, keyboard-scrollable tables on narrow displays. Show points out of the actual weight, supporting evidence and unconfirmed requirements. Keep the disclosure accessible by keyboard.
- Use local WebP renders for research listings and industry-specific covers. Keep images proportional. Use distinct research stages and commercial request statuses. Red text with a confirmation dialog identifies destructive decisions. Feedback should name the result and leave the record accessible.
- Gallery captures are 1440px wide on desktop and 390px wide on mobile. Avoid overlays, stale alerts and debug controls. Show real comparison dialogs when the dialog is the subject.

## First-time-use refresh
- Preserve the teal workspace design tokens; the public homepage uses navy #0B213E, royal blue #1254AE, turquoise #59DCCA and white to align with the presentation branding.
- Lead with the product proposition, two meaningful actions and a user-controlled engineering illustration. Role tabs reveal a relevant workflow and explicit demo sign-in. Actual public record counts are identified as demo data.
- Use non-blocking account-specific onboarding, action links and an optional quick tour. Remember dismissal separately from collaboration data. Keep navigation keyboard-accessible and guide links permission-scoped.
- Show profile editing actions on the dashboard and in the account menu; preview photos/logos and covers before saving. The homepage project showcase uses a navy two-column image and details panel, rotates the three selected published engineering projects every two and a half seconds, and offers pause/play, previous/next and direct selection. Keep rotating on pointer hover; pause on keyboard focus and respect reduced-motion preferences.
