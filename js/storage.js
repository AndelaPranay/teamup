// ============================================================
// TeamUp - storage.js
// Shared helpers: Local Storage access and profile card HTML
// Loaded on every page that works with profiles or projects
// ============================================================

const PROFILES_KEY = "teamup_profiles";
const CURRENT_USER_KEY = "teamup_currentUserId";
const PROJECTS_KEY = "teamup_projects"; // NEW

// ---------- Profiles ----------
function getProfiles() {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error("Could not read profiles:", error);
    return [];
  }
}

function saveProfiles(profiles) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

function getCurrentUserId() {
  return localStorage.getItem(CURRENT_USER_KEY);
}

function setCurrentUserId(id) {
  localStorage.setItem(CURRENT_USER_KEY, id);
}

function getCurrentProfile() {
  const id = getCurrentUserId();
  return getProfiles().find(profile => profile.id === id) || null;
}

function deleteProfile(id) {
  const remaining = getProfiles().filter(profile => profile.id !== id);
  saveProfiles(remaining);
  if (getCurrentUserId() === id) {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

// ---------- Projects (NEW) ----------
function getProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error("Could not read projects:", error);
    return [];
  }
}

function saveProjects(projects) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

// ---------- Shared utility (NEW: moved here from profile.js) ----------
// "HTML, css,  React ," -> ["HTML", "css", "React"]
function splitList(text) {
  const items = text
    .split(",")
    .map(item => item.trim())
    .filter(item => item !== "");
  return [...new Set(items)];
}

// ---------- Safe text for HTML ----------
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ---------- Profile card building ----------
function yearLabel(year) {
  const labels = { "1": "1st", "2": "2nd", "3": "3rd", "4": "4th" };
  return labels[year] || year;
}

function getInitials(name) {
  return name
    .split(" ")
    .filter(part => part !== "")
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join("");
}

function chipsHtml(items) {
  if (!items || items.length === 0) {
    return "<li>Not added</li>";
  }
  return items.map(item => `<li>${escapeHtml(item)}</li>`).join("");
}

function profileCardHtml(profile, isMine) {
  return `
    <article class="profile-card">
      <div class="profile-card-top">
        <div class="avatar">${escapeHtml(getInitials(profile.fullName))}</div>
        <div>
          <h3>${escapeHtml(profile.fullName)}${isMine ? ' <span class="badge">You</span>' : ""}</h3>
          <p class="meta">${escapeHtml(profile.branch)} &bull; ${escapeHtml(yearLabel(profile.year))} year</p>
          <p class="meta">${escapeHtml(profile.college)}</p>
        </div>
      </div>
      ${profile.lookingForTeam ? '<span class="badge competition">Looking for a team</span>' : ""}
      <p class="card-label">Skills</p>
      <ul class="skills">${chipsHtml(profile.skills)}</ul>
      <p class="card-label">Languages</p>
      <ul class="skills">${chipsHtml(profile.languages)}</ul>
      <p class="card-label">Interests</p>
      <ul class="skills">${chipsHtml(profile.interests)}</ul>
      <p class="card-label">Preferred domains</p>
      <ul class="skills">${chipsHtml(profile.domains)}</ul>
    </article>
  `;
}