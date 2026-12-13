const form = document.getElementById("register-form");
const message = document.getElementById("message");
const submitButton = document.getElementById("submit-button");

const REQUIRED_FIELDS = ["email", "username", "password", "full_name", "phone"];
const OPTIONAL_FIELDS = [
  "address",
  "date_of_birth",
  "gender",
  "highest_qualification",
  "university",
  "graduation_year",
  "job_title",
  "company_name",
  "experience_years",
];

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

function photoProblem(file) {
  if (!file) {
    return "";
  }
  const parts = file.name.toLowerCase().split(".");
  const extension = parts.length > 1 ? parts[parts.length - 1] : "";
  if (extension !== "jpg" && extension !== "jpeg" && extension !== "png") {
    return "Photo must be a .jpg, .jpeg, or .png file.";
  }
  if (file.size > 2 * 1024 * 1024) {
    return "Photo must be 2 MB or smaller.";
  }
  return "";
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  clearMessage();

  const photoInput = form.elements.profile_photo;
  const file = photoInput.files && photoInput.files[0] ? photoInput.files[0] : null;
  const photoError = photoProblem(file);
  if (photoError) {
    showMessage(photoError, "error");
    return;
  }

  const formData = new FormData();
  REQUIRED_FIELDS.forEach(function (name) {
    formData.append(name, form.elements[name].value.trim());
  });
  OPTIONAL_FIELDS.forEach(function (name) {
    const value = form.elements[name].value.trim();
    if (value !== "") {
      formData.append(name, value);
    }
  });
  if (file) {
    formData.append("profile_photo", file);
  }

  submitButton.disabled = true;
  submitButton.textContent = "Registering...";

  apiRegister(formData)
    .then(function () {
      showMessage("Registration successful. Redirecting to login...", "success");
      window.setTimeout(function () {
        window.location.href = "login.html";
      }, 1500);
    })
    .catch(function (error) {
      showMessage(error && error.message ? error.message : "Something went wrong", "error");
      submitButton.disabled = false;
      submitButton.textContent = "Register";
    });
});
