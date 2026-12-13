requireAuth();

const loading = document.getElementById("loading");
const profileSection = document.getElementById("profile");
const form = document.getElementById("profile-form");
const message = document.getElementById("message");
const submitButton = document.getElementById("submit-button");

document.getElementById("logout-button").addEventListener("click", function () {
  logout();
});

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;
  message.hidden = false;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
  message.hidden = true;
}

function fieldValue(value) {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

function dateValue(value) {
  if (!value) {
    return "";
  }
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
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

function showPhoto(profile) {
  const photo = document.getElementById("photo");
  const avatar = document.getElementById("avatar");
  const url = photoUrl(profile.profile_photo_path);
  if (url) {
    photo.src = url;
    photo.alt = profile.full_name ? String(profile.full_name) : "";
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
}

function fillForm(profile) {
  form.elements.full_name.value = fieldValue(profile.full_name);
  form.elements.phone.value = fieldValue(profile.phone);
  form.elements.address.value = fieldValue(profile.address);
  form.elements.date_of_birth.value = dateValue(profile.date_of_birth);
  form.elements.gender.value = fieldValue(profile.gender);
  form.elements.highest_qualification.value = fieldValue(profile.highest_qualification);
  form.elements.university.value = fieldValue(profile.university);
  form.elements.graduation_year.value = fieldValue(profile.graduation_year);
  form.elements.job_title.value = fieldValue(profile.job_title);
  form.elements.company_name.value = fieldValue(profile.company_name);
  form.elements.experience_years.value = fieldValue(profile.experience_years);
  showPhoto(profile);
}

function optionalText(name) {
  const value = form.elements[name].value.trim();
  return value === "" ? null : value;
}

function optionalInteger(name) {
  const value = form.elements[name].value.trim();
  if (value === "") {
    return null;
  }
  return Number(value);
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  clearMessage();

  const fullName = form.elements.full_name.value.trim();
  const phone = form.elements.phone.value.trim();
  if (fullName === "" || phone === "") {
    showMessage("Full name and phone are required.", "error");
    return;
  }

  const profileData = {
    full_name: fullName,
    phone: phone,
    address: optionalText("address"),
    date_of_birth: optionalText("date_of_birth"),
    gender: optionalText("gender"),
    highest_qualification: optionalText("highest_qualification"),
    university: optionalText("university"),
    job_title: optionalText("job_title"),
    company_name: optionalText("company_name"),
    graduation_year: optionalInteger("graduation_year"),
    experience_years: optionalInteger("experience_years"),
  };

  submitButton.disabled = true;

  apiUpdateProfile(profileData)
    .then(function (data) {
      showMessage("Profile updated", "success");
      fillForm(data);
      submitButton.disabled = false;
    })
    .catch(function (error) {
      if (!isLoggedIn()) {
        return;
      }
      showMessage(error && error.message ? error.message : "Something went wrong", "error");
      submitButton.disabled = false;
    });
});

if (isLoggedIn()) {
  apiGetProfile()
    .then(function (data) {
      fillForm(data);
      loading.hidden = true;
      profileSection.hidden = false;
    })
    .catch(function (error) {
      loading.hidden = true;
      if (!isLoggedIn()) {
        return;
      }
      showMessage(error && error.message ? error.message : "Something went wrong", "error");
    });
}
