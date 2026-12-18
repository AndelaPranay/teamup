// ============================================================
// TeamUp - projects.js
// Post-project page: create a project, or edit one of your own
// Needs js/storage.js to be loaded first
// ============================================================

const projectForm = document.getElementById("projectForm");
const submitButton = document.getElementById("submitBtn");
const profileNotice = document.getElementById("profileNotice");
const afterPostLink = document.getElementById("afterPostLink");
const formTitle = document.getElementById("formTitle");

// If the address is post-project.html?edit=123, editId is "123"
const editId = new URLSearchParams(window.location.search).get("edit");
let editingProject = null; // stays null when we are creating a new project

// ---------- Small helpers ----------
function showMessage(text, type) {
  const messageBox = document.getElementById("formMessage");
  messageBox.textContent = text;
  messageBox.className = "form-message " + type;
}

function disableForm(message) {
  showMessage(message, "error");
  submitButton.disabled = true;
  afterPostLink.textContent = "Back to Explore";
  afterPostLink.hidden = false;
}

// ---------- Read the form into a plain object ----------
function readProjectForm() {
  return {
    title: document.getElementById("projectTitle").value.trim(),
    description: document.getElementById("projectDescription").value.trim(),
    type: document.getElementById("projectType").value,
    domain: document.getElementById("projectDomain").value,
    experience: document.getElementById("projectLevel").value,
    teamSize: Number(document.getElementById("teamSize").value),
    skills: splitList(document.getElementById("projectSkills").value)
  };
}

// ---------- Put a saved project back into the form (edit mode) ----------
function fillProjectForm(project) {
  document.getElementById("projectTitle").value = project.title;
  document.getElementById("projectDescription").value = project.description;
  document.getElementById("projectType").value = project.type;
  document.getElementById("projectDomain").value = project.domain;
  document.getElementById("projectLevel").value = project.experience;
  document.getElementById("teamSize").value = project.teamSize;
  document.getElementById("projectSkills").value = project.skills.join(", ");
}

// ---------- Validate: returns a list of problems (empty = all good) ----------
// ignoreId lets the project being edited skip the duplicate check against itself
function validateProject(data, owner, ignoreId) {
  const errors = [];

  if (data.title.length < 3) {
    errors.push("Please enter a project title (at least 3 characters).");
  }
  if (data.description.length < 20) {
    errors.push("Please write a description of at least 20 characters.");
  }
  if (data.type === "") {
    errors.push("Please select a project type.");
  }
  if (data.domain === "") {
    errors.push("Please select a project domain.");
  }
  if (data.experience === "") {
    errors.push("Please select the experience level required.");
  }
  if (!Number.isInteger(data.teamSize) || data.teamSize < 1 || data.teamSize > 10) {
    errors.push("Teammates required must be a whole number from 1 to 10.");
  }
  if (data.skills.length === 0) {
    errors.push("Please add at least one required skill.");
  }
  if (data.skills.length > 15) {
    errors.push("Please list at most 15 skills.");
  }

  const isDuplicate = getProjects().some(function (project) {
    return project.id !== ignoreId &&
           project.owner.id === owner.id &&
           project.title.toLowerCase() === data.title.toLowerCase();
  });
  if (isDuplicate) {
    errors.push("You already posted a project with this title.");
  }

  return errors;
}

// ---------- Create ----------
function createProject(data, profile) {
  const now = new Date().toISOString();

  const project = {
    id: Date.now().toString(),
    ...data,
    owner: {
      id: profile.id,
      name: profile.fullName,
      college: profile.college
    },
    createdAt: now,
    updatedAt: now
  };

  const projects = getProjects();
  projects.push(project);
  saveProjects(projects);

  return project;
}

// ---------- Update ----------
function updateProject(id, data) {
  const projects = getProjects();
  const index = projects.findIndex(project => project.id === id);

  if (index === -1) {
    return false;
  }

  // Keep id, owner and createdAt; replace only the edited fields
  projects[index] = { ...projects[index], ...data, updatedAt: new Date().toISOString() };
  saveProjects(projects);
  return true;
}

// ---------- Events ----------
projectForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const profile = getCurrentProfile();
  if (!profile) {
    showMessage("Please create your profile before posting a project.", "error");
    return;
  }

  const data = readProjectForm();
  const errors = validateProject(data, profile, editingProject ? editingProject.id : null);

  if (errors.length > 0) {
    showMessage(errors[0], "error");
    return;
  }

  try {
    if (editingProject) {
      updateProject(editingProject.id, data);
      showMessage("Changes saved!", "success");
      afterPostLink.textContent = "Back to Explore";
    } else {
      const project = createProject(data, profile);
      console.log("Saved project:", project);
      projectForm.reset();
      showMessage("Project posted successfully!", "success");
      afterPostLink.textContent = "View on Explore";
      afterPostLink.hidden = false;
    }
  } catch (error) {
    console.error(error);
    showMessage("Sorry, your project could not be saved in this browser.", "error");
  }
});

projectForm.addEventListener("reset", function () {
  showMessage("", "");
  if (!editingProject) {
    afterPostLink.hidden = true;
  }
});

// ---------- When the page loads ----------
const currentProfile = getCurrentProfile();

if (!currentProfile) {
  profileNotice.hidden = false;
  submitButton.disabled = true;
} else if (editId) {
  const project = getProjects().find(p => p.id === editId);

  if (!project) {
    disableForm("That project could not be found.");
  } else if (project.owner.id !== currentProfile.id) {
    disableForm("You can only edit your own projects.");
  } else {
    editingProject = project;
    fillProjectForm(project);
    formTitle.textContent = "Edit your post";
    submitButton.textContent = "Save Changes";
    afterPostLink.textContent = "Cancel";
    afterPostLink.hidden = false;
  }
}