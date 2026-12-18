const studentGrid = document.getElementById("studentGrid");
const studentCount = document.getElementById("studentCount");

function renderStudents() {
  const profiles = getProfiles();
  const currentId = getCurrentUserId();

  if (profiles.length === 0) {
    studentCount.textContent = "No profiles saved in this browser yet.";
    studentGrid.innerHTML = `
      <div class="empty-state" style="flex: 1 1 100%;">
        <h2>No students yet</h2>
        <p>Be the first! Create your profile and it will appear here.</p>
        <a href="profile.html" class="btn-primary">Create my profile</a>
      </div>
    `;
    return;
  }

  // Newest updates first
  const sorted = [...profiles].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  studentCount.textContent =
    sorted.length === 1 ? "1 student profile in this browser." : `${sorted.length} student profiles in this browser.`;

  studentGrid.innerHTML = sorted
    .map(profile => profileCardHtml(profile, profile.id === currentId))
    .join("");
}

renderStudents();