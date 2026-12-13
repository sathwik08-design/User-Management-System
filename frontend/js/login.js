if (isLoggedIn()) {
  window.location.href = "dashboard.html";
}

const form = document.getElementById("login-form");
const message = document.getElementById("message");
const submitButton = document.getElementById("submit-button");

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

form.addEventListener("submit", function (event) {
  event.preventDefault();
  clearMessage();

  const usernameOrEmail = form.elements.username_or_email.value.trim();
  const password = form.elements.password.value;

  submitButton.disabled = true;

  apiLogin(usernameOrEmail, password)
    .then(function (data) {
      setToken(data.access_token);
      window.location.href = "dashboard.html";
    })
    .catch(function (error) {
      const text = error && error.message ? error.message : "";
      showMessage(text === "Invalid credentials" ? "Invalid credentials" : (text || "Something went wrong"), "error");
      submitButton.disabled = false;
    });
});
