# TeamUp - Project Status

## Current state
- Version: 1.0.0 (all features built, not deployed yet)
- Git branch: none yet (Git is set up in V1 Step 4)
- Deployment: not deployed

## Completed
- V1 Step 1: Project setup and basic website (responsive pages, mobile menu)
- V1 Step 2: Student profiles and technical skills (Local Storage CRUD)
- V1 Step 3: Project and hackathon listings with search, filters, sort,
  and edit/delete of your own posts

## Pending
- V1 Step 4: First public deployment (Git, GitHub, Vercel, tag v1.0.0, release)
- Version 2 (all four steps)

## Technologies learned
- HTML, CSS (Flexbox, Grid, media queries, variables)
- JavaScript: variables, data types, arrays, objects, nested objects,
  functions, DOM, events, event delegation, form validation, JSON,
  Local Storage, CRUD, filter/map/some/find/sort, URL query strings,
  escaping user text (XSS)
- Tools: VS Code, Live Server, browser DevTools

## Data model (Local Storage, all per browser)
- teamup_profiles: array of profiles
  (id, fullName, college, branch, year, skills[], languages[], interests[],
   domains[], lookingForTeam, createdAt, updatedAt)
- teamup_currentUserId: id of this browser's profile
- teamup_projects: array of projects
  (id, title, description, type, domain, experience, teamSize, skills[],
   owner{id, name, college}, createdAt, updatedAt)
- Local Storage is NOT shared between students, browsers or devices.

## Files
- Pages: index, about, explore, contact, dashboard, profile, students,
  post-project (.html)
- css/style.css
- js/main.js, storage.js, profile.js, students.js, dashboard.js,
  projects.js, explore.js
- docs/PROJECT_STATUS.md

## Known limitations (fixed in Version 2)
- Data is not shared between users.
- Ownership checks are only in the interface; anyone can edit their own
  Local Storage.
- Deleting a profile leaves its projects without an owner.

## Errors encountered and solutions
- Styles not applied: wrong <link> path or file location; checked Network tab.
- New CSS had no effect: pasted inside a media query; moved above it.
- "My Profile" link did nothing: href="#" placeholder; changed to profile.html.
- Explore showed "No projects yet": data saved on a different address
  (localhost vs 127.0.0.1); use one address consistently.

## Exact next step
V1 Step 4, Substep 1: understand Git, GitHub, deployment; install Git.