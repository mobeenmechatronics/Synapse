# SYNAPSE
Connect Pakistani manufacturing SMEs and engineering companies with faculty-supervised university teams. The project workflow ends at award and team assignment. Exclude grading, execution tracking, payments, production contracts and social features.

## Phase 2 requirements
Replace URL role switching with persistent browser demo sessions. One versioned, relational store must drive public discovery, permission-scoped search, dashboards, editable profiles, project authoring, weighted matches, departmental collaboration, student interest, assignment and research. The administrator observes and resets the ecosystem. Publishing is immediate without technical vetting. Protect student visibility on every route. Scope edits invalidate both confirmations and both NDA/IP acknowledgements. Allow one department per award. All institutions are illustrative and all identities and histories fictional.

## Access and persistence

Open /login and select a demo account to populate credentials. Sign in explicitly, then log out from the avatar menu to change accounts in the same browser. Demo emails use industry, faculty, student or admin followed by @demo.synapse.pk. All four use Synapse123!.

- Visitors browse the public marketplace, industries, departments, faculty, selected featured students and research. Only published records are public.
- Hassan Malik manages Ravi Motion Works, its projects and requests. He can award a project and see the assigned team.
- Dr. Sara Ahmed manages her own profile and UET Lahore Mechanical Engineering. Department faculty share requests and can edit the department, maintain research and experience records, review interests and assign teams.
- Areeba Khan belongs to that department. Students edit their own profiles and personal experiences, ask a faculty member to review an opportunity, and see assigned projects and teammates.
- Bilal Raza can inspect all records and confirm a reset. A reset replaces the demo graph in this browser and keeps the administrator signed in.

The browser stores a versioned snapshot under synapse.browser.v2. Changes persist across refresh and sign-out on this origin. Missing, malformed or incompatible data is reseeded. Tabs receive storage events and writes check the last revision. Demo authentication and visibility checks are client-side. Use fictional data only. There is no multi-device backend, email delivery or production security.

## Workflow

An industry saves a draft or publishes directly. Multiple pending requests can coexist, with one active request per project and department. The sender can withdraw a pending request. The recipient can decline it or accept it to begin discussion. Student interest follows its own faculty queue. Approval there does not assign a team.

Acceptance moves the project to Under Discussion. Both sides review the approach, deliverables, timing, resources, proposed supervisor and notes. Each confirms the scope and acknowledges illustrative NDA/IP terms. Edits to the brief or shared terms invalidate both parties’ approvals. The industry can then award to exactly one department. Remaining active requests close. The winning faculty select a departmental supervisor and students. Assignment keeps the award, updates all linked profiles and sends notifications. Ongoing, Completed and Closed are also represented in the sample history. Completed projects appear automatically and cannot be edited as personal experience.

## Matching

The score is the rounded sum of five illustrative weights. The first three use the fraction of requirements supported by evidence. Department and faculty skill coverage contributes 40 points, skill overlap with earlier projects contributes 25, and named equipment present in lab descriptions contributes 15. Available teams with an available supervisor contribute 7.5 points, a duration within the academic window contributes 7.5, and a matching city contributes 5. Missing evidence earns zero for that component. Recommendations never award projects.

## Demonstration route

Publish a mechanical component template as Ravi Motion Works and invite UET Lahore Mechanical Engineering. As faculty, accept it, edit the scope to add a proposed approach, then confirm and acknowledge. As industry, complete both steps and award. Return as faculty to assign Areeba. Sign in as Areeba to see the project, then refresh. For separate faculty- and student-led demonstrations use the open planetary gearbox and predictive maintenance projects respectively.

## Phase 3 presentation release

The homepage and directories show records from the browser graph. Use the avatar menu for account-scoped saved opportunities at /saved. Faculty and students save published projects. Industry saves departments and research. Public project and listing sign-in returns to the selected record. The marketplace combines search, quick domain selection, individual filters and ordering. Templates are editable examples. Guided drafting uses deterministic keywords, with missing answers flagged for clarification. There is no connected AI service.

An owner can search recommended departments, inspect each factor and compare two or three departments. Matching uses case-insensitive exact skill labels and equipment text in lab names or descriptions. Past work includes department portfolio entries and completed linked projects. The five weights are demonstration assumptions. A score provides a discussion starting point. Departments can also be invited directly from their profiles.

The six-step tracker reads the existing request, approvals and assignment. A party may acknowledge the demo terms after confirming its own scope. Both parties must finish before the award. A change to the scope or brief clears all consent. A declined, withdrawn or competing closed request stops. The award and assignment are distinct. Full agreed work and team summaries are available to the two organizations, assigned students and administrator. No legal agreement is executed.

## Research commercialization

A company opens a listing in /patents, describes an application and creates one pending inquiry per company and listing. The record retains the representative name at submission. The owning department shares the inquiry and can acknowledge it as Under Discussion, accept for further discussion or decline with a response. The requesting industry can withdraw while pending or under discussion. Acceptance prevents new duplicates. A decline or withdrawal permits another approach. Inquiries appear in /commercial, on the relevant listing and in dashboards. Notifications link directly to the exchange. The administrator can inspect inquiries. Listings with correspondence stay in the graph. No patent verification, financial terms, licensing or IP transfers are provided.

## Persistence and deployment

Phase 3 is additive. The v2 schema defaults missing saved and inquiry arrays to empty. Valid existing records remain untouched, including older sample text. New seed content appears on first use of a fresh origin or profile and after explicit admin reset. Unreadable snapshots are backed up locally before recovery when storage permits. Tabs in the same browser profile share the active account. A separate device, browser profile or domain starts an independent demo.

Use Node 22 or 24, npm ci, npm run build and npm start. No API keys or database setup are required. For Vercel, import the folder containing package.json as a Next.js project. Keep the default build and output settings. Static-only hosting cannot serve all dynamic URLs. Keep presentation downloads private if required. The interactive guide lives at /guide and the downloadable original at /DEMO_GUIDE.md. The /screenshots gallery contains isolated Chromium captures, independent of local edits. Use DEMO_GUIDE.md for rehearsals.

## First-time user experience
The public homepage leads visitors to role-specific workflows and a role-selected login. The optional role query can fill public demo credentials but cannot establish a session. The dashboard shows a dismissible getting-started checklist, relevant quick actions and an optional step-by-step guide. Dismissal uses a separate account-keyed local preference; the v2 database is unchanged. A persistent Help & guide route explains the workflows without granting additional access.
