const API_ORIGIN = "http://localhost:8000";
const API_BASE_URL = API_ORIGIN + "/api";

function detailToMessage(detail) {
  if (typeof detail === "string") {
    return detail;
  }

  if (detail && typeof detail === "object" && Array.isArray(detail.errors)) {
    const lines = detail.errors.map(function (item) {
      const field = item && item.field ? item.field : "error";
      const message = item && item.message ? item.message : "Invalid value";
      return field + ": " + message;
    });
    if (lines.length > 0) {
      return lines.join("\n");
    }
  }

  return "Something went wrong";
}

async function request(path, options) {
  const settings = options || {};
  const isProtected = Boolean(settings.protectedRequest);
  const fetchOptions = {
    method: settings.method || "GET",
  };

  if (settings.headers) {
    fetchOptions.headers = settings.headers;
  }

  if (settings.body !== undefined) {
    fetchOptions.body = settings.body;
  }

  const response = await fetch(API_BASE_URL + path, fetchOptions);
  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (error) {
      data = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && isProtected) {
      clearToken();
      window.location.href = "login.html";
    }

    const detail = data && Object.prototype.hasOwnProperty.call(data, "detail")
      ? data.detail
      : undefined;
    throw new Error(detailToMessage(detail));
  }

  return data;
}

function apiRegister(formData) {
  return request("/register", {
    method: "POST",
    body: formData,
  });
}

function apiLogin(username_or_email, password) {
  return request("/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username_or_email: username_or_email,
      password: password,
    }),
  });
}

function bearerHeaders(extra) {
  const headers = {
    Authorization: "Bearer " + getToken(),
  };
  if (extra) {
    Object.keys(extra).forEach(function (key) {
      headers[key] = extra[key];
    });
  }
  return headers;
}

function apiGetDashboard() {
  return request("/dashboard", {
    headers: bearerHeaders(),
    protectedRequest: true,
  });
}

function apiGetProfile() {
  return request("/profile", {
    headers: bearerHeaders(),
    protectedRequest: true,
  });
}

function apiUpdateProfile(profileData) {
  return request("/profile", {
    method: "PUT",
    headers: bearerHeaders({
      "Content-Type": "application/json",
    }),
    body: JSON.stringify(profileData),
    protectedRequest: true,
  });
}

function photoUrl(path) {
  if (!path) {
    return null;
  }
  return API_ORIGIN + "/" + path;
}
