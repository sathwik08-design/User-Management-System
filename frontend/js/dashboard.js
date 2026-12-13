requireAuth();

const loading = document.getElementById("loading");
const dashboard = document.getElementById("dashboard");
const message = document.getElementById("message");

document.getElementById("logout-button").addEventListener("click", function () {
  logout();
});

function showError(text) {
  message.textContent = text;
  message.hidden = false;
}

function displayValue(value) {
  if (value === null || value === undefined || String(value).trim() === "") {
    return "Not provided";
  }
  return String(value);
}

function formatDate(value) {
  if (value === null || value === undefined || String(value).trim() === "") {
    return "Not provided";
  }
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Not provided";
  }
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function initials(fullName) {
  const parts = String(fullName || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) {
    return "";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function setText(id, value) {
  document.getElementById(id).textContent = displayValue(value);
}

function renderDashboard(data) {
  const profile = data.profile || {};
  const photo = document.getElementById("photo");
  const avatar = document.getElementById("avatar");
  const url = photoUrl(profile.profile_photo_path);

  setText("full-name", profile.full_name);
  setText("username", data.username);
  setText("email", data.email);

  if (url) {
    photo.src = url;
    photo.alt = displayValue(profile.full_name);
    photo.hidden = false;
    avatar.textContent = "";
    avatar.hidden = true;
  } else {
    photo.removeAttribute("src");
    photo.alt = "";
    photo.hidden = true;
    avatar.textContent = initials(profile.full_name);
    avatar.hidden = false;
  }

  document.getElementById("date-of-birth").textContent = formatDate(profile.date_of_birth);
  setText("gender", profile.gender);
  setText("phone", profile.phone);
  setText("address", profile.address);
  setText("highest-qualification", profile.highest_qualification);
  setText("university", profile.university);
  setText("graduation-year", profile.graduation_year);
  setText("job-title", profile.job_title);
  setText("company-name", profile.company_name);
  setText("experience-years", profile.experience_years);
  document.getElementById("created-at").textContent = formatDate(data.created_at);
}

if (isLoggedIn()) {
  apiGetDashboard()
    .then(function (data) {
      renderDashboard(data);
      loading.hidden = true;
      dashboard.hidden = false;
    })
    .catch(function (error) {
      loading.hidden = true;
      if (!isLoggedIn()) {
        return;
      }
      showError(error && error.message ? error.message : "Something went wrong");
    });
}
