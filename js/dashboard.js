// ============================================================
// TeamUp - dashboard.js
// Fills the dashboard with real data from Local Storage
// Needs js/storage.js to be loaded first
// ============================================================

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

// What percentage of the profile is filled in?
function profileCompleteness(profile) {
  const parts = [
    profile.fullName,
    profile.college,
    profile.branch,
    profile.year,
    profile.skills,
    profile.languages,
    profile.interests,
    profile.domains
  ];

  const filled = parts.filter(function (value) {
    return Array.isArray(value) ? value.length > 0 : String(value).trim() !== "";
  }).length;

  return Math.round((filled / parts.length) * 100);
}

// The list of projects owned by this user (NEW)
function renderMyProjects(profile) {
  const box = document.getElementById("myProjects");

  const mine = profile
    ? getProjects().filter(project => project.owner.id === profile.id)
    : [];

  setText("statProjects", mine.length);

  if (!profile) {
    box.innerHTML = "<p>Create your profile first, then you can post projects.</p>";
    return;
  }

  if (mine.length === 0) {
    box.innerHTML = "<p>You haven't posted any projects yet.</p>";
    return;
  }

  box.innerHTML = '<ul class="my-projects">' + mine.map(function (project) {
    return `
      <li>
        <span>
          <strong>${escapeHtml(project.title)}</strong><br>
          <span class="meta-text">${escapeHtml(project.type)} &bull; ${escapeHtml(project.domain)}</span>
        </span>
        <a href="post-project.html?edit=${encodeURIComponent(project.id)}" class="btn-secondary btn-small">Edit</a>
      </li>
    `;
  }).join("") + "</ul>";
}

function renderDashboard() {
  const profile = getCurrentProfile();

  setText("statStudents", getProfiles().length);
  renderMyProjects(profile);

  if (!profile) {
    return;
  }

  const percent = profileCompleteness(profile);

  setText("welcomeTitle", `Welcome back, ${profile.fullName}!`);
  setText("statSkills", profile.skills.length);
  setText(
    "profileStatus",
    percent === 100
      ? "Your profile is complete. Nice work!"
      : `Your profile is ${percent}% complete. Add more details to help others find you.`
  );
  setText("profileLink", "Edit my profile");

  document.getElementById("profileProgress").hidden = false;
  document.getElementById("progressBar").style.width = percent + "%";
}

renderDashboard();