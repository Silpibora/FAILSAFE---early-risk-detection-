import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
});

// ── Attach JWT token to every request ────────────────────────────────────────
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Auto-refresh on 401 ───────────────────────────────────────────────────────
let isRefreshing = false;
let refreshQueue = [];

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (
      error.response?.status === 401 &&
      !original._retry &&
      localStorage.getItem("refresh_token")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers["Authorization"] = `Bearer ${token}`;
          return API(original);
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const refresh = localStorage.getItem("refresh_token");
        const res = await axios.post(
          "http://127.0.0.1:8000/api/auth/refresh/",
          { refresh }
        );
        const newAccess = res.data.access;
        localStorage.setItem("access_token", newAccess);
        API.defaults.headers["Authorization"] = `Bearer ${newAccess}`;
        refreshQueue.forEach((p) => p.resolve(newAccess));
        refreshQueue = [];
        return API(original);
      } catch (refreshError) {
        refreshQueue.forEach((p) => p.reject(refreshError));
        refreshQueue = [];
        // Refresh failed — force logout
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ── Auth Endpoints ────────────────────────────────────────────────────────────
export const loginUser = (username, password) =>
  axios.post("http://127.0.0.1:8000/api/auth/login/", { username, password });

export const registerUser = (data) =>
  axios.post("http://127.0.0.1:8000/api/auth/register/", data);

export const getMe = () => API.get("auth/me/");

// ── Prediction Endpoint ───────────────────────────────────────────────────────
export const uploadFile = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return API.post("predict/", formData);
};

export default API;
