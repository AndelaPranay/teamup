// ============================================================
// TeamUp - explore.js
// Shows saved projects as cards with search, filters, sorting,
// and Edit / Delete buttons on your own projects
// Needs js/storage.js to be loaded first
// ============================================================

const projectGrid = document.getElementById("projectGrid");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const skillFilter = document.getElementById("skillFilter");
const sortSelect = document.getElementById("sortSelect");
const resultCount = document.getElementById("resultCount");
const clearButton = document.getElementById("clearFilters");

// ---------- Small helpers ----------
function formatDate(isoText) {
  return new Date(isoText).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function typeBadgeClass(type) {
  if (type === "Hackathon") return "hackathon";
  if (type === "Coding Competition") return "competition";
  return "";
}

// ---------- Build one project card (data in, HTML out) ----------
function projectCardHtml(project, isMine) {
  // NEW: Edit and Delete buttons, only for the owner
  const actions = isMine
    ? `
      <div class="card-actions">
        <a href="post-project.html?edit=${encodeURIComponent(project.id)}" class="btn-secondary btn-small">Edit</a>
        <button type="button" class="btn-danger btn-small" data-delete="${escapeHtml(project.id)}">Delete</button>
      </div>`
    : "";

  return `
    <article class="project-card">
      <span class="badge ${typeBadgeClass(project.type)}">${escapeHtml(project.type)}</span>
      <h3>${escapeHtml(project.title)}${isMine ? ' <span class="badge">Your post</span>' : ""}</h3>
      <p>${escapeHtml(project.description)}</p>
      <ul class="skills">${chipsHtml(project.skills)}</ul>
      <p class="meta">
        ${escapeHtml(project.domain)} &bull; ${escapeHtml(project.experience)} &bull;
        Teammates needed: ${escapeHtml(project.teamSize)}
      </p>
      <p class="meta">
        Posted by ${escapeHtml(project.owner.name)} (${escapeHtml(project.owner.college)})
        on ${escapeHtml(formatDate(project.createdAt))}
      </p>
      ${actions}
    </article>
  `;
}

// ---------- Fill the Skill dropdown from the data ----------
function getAllSkills(projects) {
  const seen = {};

  projects.forEach(function (project) {
    project.skills.forEach(function (skill) {
      const key = skill.toLowerCase();
      if (!(key in seen)) {
        seen[key] = skill;
      }
    });
  });

  return Object.values(seen).sort((a, b) => a.localeCompare(b));
}

function populateSkillFilter() {
  const previous = skillFilter.value;
  const skills = getAllSkills(getProjects());

  skillFilter.innerHTML = '<option value="">All skills</option>' +
    skills.map(skill => `<option value="${escapeHtml(skill)}">${escapeHtml(skill)}</option>`).join("");

  skillFilter.value = previous;
  if (skillFilter.selectedIndex === -1) {
    skillFilter.selectedIndex = 0; // the old skill no longer exists, so reset to "All skills"
  }
}

// ---------- Sorting rules ----------
const sorters = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  title: (a, b) => a.title.localeCompare(b.title),
  teammates: (a, b) => b.teamSize - a.teamSize
};

// ---------- Search + filter + sort ----------
function getVisibleProjects() {
  const query = searchInput.value.trim().toLowerCase();
  const type = typeFilter.value;
  const skill = skillFilter.value.toLowerCase();

  const matches = getProjects().filter(function (project) {
    const matchesSearch =
      query === "" ||
      project.title.toLowerCase().includes(query) ||
      project.skills.some(s => s.toLowerCase().includes(query));

    const matchesType = type === "" || project.type === type;

    const matchesSkill =
      skill === "" || project.skills.some(s => s.toLowerCase() === skill);

    return matchesSearch && matchesType && matchesSkill;
  });

  return matches.sort(sorters[sortSelect.value]);
}

// ---------- Draw the page ----------
function renderProjects() {
  const total = getProjects().length;
  const visible = getVisibleProjects();
  const currentId = getCurrentUserId();

  if (total === 0) {
    resultCount.textContent = "";
    projectGrid.innerHTML = `
      <div class="empty-state" style="flex: 1 1 100%;">
        <h2>No projects yet</h2>
        <p>Be the first to post a project or hackathon team.</p>
        <a href="post-project.html" class="btn-primary">Post a Project</a>
      </div>
    `;
    return;
  }

  resultCount.textContent = `Showing ${visible.length} of ${total} project${total === 1 ? "" : "s"}`;

  if (visible.length === 0) {
    projectGrid.innerHTML = `
      <div class="empty-state" style="flex: 1 1 100%;">
        <h2>No matches</h2>
        <p>Try a different search or clear the filters.</p>
      </div>
    `;
    return;
  }

  projectGrid.innerHTML = visible
    .map(project => projectCardHtml(project, currentId !== null && project.owner.id === currentId))
    .join("");
}

// ---------- Delete (NEW) ----------
function deleteProject(id) {
  const project = getProjects().find(p => p.id === id);
  if (!project) return;

  // Re-check ownership in code, not only in the buttons we showed
  if (project.owner.id !== getCurrentUserId()) {
    alert("You can only delete your own projects.");
    return;
  }

  const confirmed = confirm(`Delete "${project.title}"? This cannot be undone.`);
  if (!confirmed) return;

  saveProjects(getProjects().filter(p => p.id !== id));
  populateSkillFilter();
  renderProjects();
}

// ---------- Events ----------
searchInput.addEventListener("input", renderProjects);
typeFilter.addEventListener("change", renderProjects);
skillFilter.addEventListener("change", renderProjects);
sortSelect.addEventListener("change", renderProjects);

clearButton.addEventListener("click", function () {
  searchInput.value = "";
  typeFilter.value = "";
  skillFilter.value = "";
  sortSelect.value = "newest";
  renderProjects();
});

// NEW: one listener on the grid handles every Delete button (event delegation)
projectGrid.addEventListener("click", function (event) {
  const deleteButton = event.target.closest("[data-delete]");
  if (deleteButton) {
    deleteProject(deleteButton.dataset.delete);
  }
});

// ---------- When the page loads ----------
populateSkillFilter();
renderProjects();