// ============================================================
// TeamUp - profile.js
// Profile page: save, edit (pre-fill), show card, delete
// Needs js/storage.js to be loaded first
// (splitList() now lives in storage.js)
// ============================================================

const profileForm = document.getElementById("profileForm");

// ---------- Small utilities ----------
function getCheckedValues(name) {
  const boxes = document.querySelectorAll(`input[name="${name}"]:checked`);
  return Array.from(boxes).map(box => box.value);
}

function showMessage(text, type) {
  const messageBox = document.getElementById("formMessage");
  messageBox.textContent = text;
  messageBox.className = "form-message " + type;
}

// ---------- Read, validate, save ----------
function readForm() {
  return {
    fullName: document.getElementById("fullName").value.trim(),
    college: document.getElementById("college").value.trim(),
    branch: document.getElementById("branch").value,
    year: document.getElementById("year").value,
    skills: splitList(document.getElementById("skills").value),
    languages: getCheckedValues("languages"),
    interests: splitList(document.getElementById("interests").value),
    domains: getCheckedValues("domains"),
    lookingForTeam: document.getElementById("lookingForTeam").checked
  };
}

function validateProfile(data) {
  const errors = [];
  if (data.fullName.length < 2) errors.push("Please enter your full name (at least 2 characters).");
  if (data.college.length < 2) errors.push("Please enter your college name.");
  if (data.branch === "") errors.push("Please select your branch.");
  if (data.year === "") errors.push("Please select your year of study.");
  if (data.skills.length === 0) errors.push("Please add at least one technical skill.");
  return errors;
}

function saveProfile(data) {
  const profiles = getProfiles();
  const currentId = getCurrentUserId();
  const index = profiles.findIndex(profile => profile.id === currentId);
  const now = new Date().toISOString();

  if (index !== -1) {
    profiles[index] = { ...profiles[index], ...data, updatedAt: now };
    saveProfiles(profiles);
    return "updated";
  }

  const newProfile = {
    id: Date.now().toString(),
    ...data,
    createdAt: now,
    updatedAt: now
  };
  profiles.push(newProfile);
  saveProfiles(profiles);
  setCurrentUserId(newProfile.id);
  return "created";
}

// ---------- Pre-fill the form with a saved profile (the "Update" part of CRUD) ----------
function fillForm(profile) {
  document.getElementById("fullName").value = profile.fullName;
  document.getElementById("college").value = profile.college;
  document.getElementById("branch").value = profile.branch;
  document.getElementById("year").value = profile.year;
  document.getElementById("skills").value = profile.skills.join(", ");
  document.getElementById("interests").value = profile.interests.join(", ");
  document.getElementById("lookingForTeam").checked = profile.lookingForTeam;

  document.querySelectorAll('input[name="languages"]').forEach(box => {
    box.checked = profile.languages.includes(box.value);
  });
  document.querySelectorAll('input[name="domains"]').forEach(box => {
    box.checked = profile.domains.includes(box.value);
  });
}

// ---------- Show the card, title and Delete button (the "Read" part) ----------
function refreshProfileView() {
  const profile = getCurrentProfile();
  const cardBox = document.getElementById("myProfileCard");
  const title = document.getElementById("formTitle");
  const deleteButton = document.getElementById("deleteProfileBtn");

  if (profile) {
    cardBox.innerHTML = "<h2>Your profile card</h2>" + profileCardHtml(profile, true);
    title.textContent = "Edit your profile";
    deleteButton.hidden = false;
  } else {
    cardBox.innerHTML = "";
    title.textContent = "Create your profile";
    deleteButton.hidden = true;
  }
}

// ---------- Events ----------
profileForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const data = readForm();
  const errors = validateProfile(data);

  if (errors.length > 0) {
    showMessage(errors[0], "error");
    return;
  }

  try {
    const result = saveProfile(data);
    refreshProfileView();
    showMessage(
      result === "created" ? "Profile saved successfully!" : "Profile updated successfully!",
      "success"
    );
  } catch (error) {
    console.error(error);
    showMessage("Sorry, your profile could not be saved in this browser.", "error");
  }
});

profileForm.addEventListener("reset", function () {
  showMessage("", "");
});

// The "Delete" part of CRUD
document.getElementById("deleteProfileBtn").addEventListener("click", function () {
  const profile = getCurrentProfile();
  if (!profile) return;

  const confirmed = confirm("Delete your profile? This cannot be undone.");
  if (!confirmed) return;

  deleteProfile(profile.id);
  profileForm.reset();
  refreshProfileView();
  showMessage("Your profile was deleted.", "success");
});

// ---------- When the page loads ----------
const existingProfile = getCurrentProfile();
if (existingProfile) {
  fillForm(existingProfile);
}
refreshProfileView();