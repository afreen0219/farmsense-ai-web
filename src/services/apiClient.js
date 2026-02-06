import axios from "axios";
import { API_BASE_URL } from "../config/config";
import AuthService from "./AuthService";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

const getUserIdFromToken = (token) => {
  try {
    if (!token) return null;
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload));
    return decoded?.userId || null;
  } catch (e) {
    return null;
  }
};

apiClient.interceptors.request.use(
  (config) => {
    const token = AuthService.getToken();
    const tokenType = localStorage.getItem("tokenType") || "Bearer";
    
    console.log("Attaching token to request:", token);
    if (token) {
      config.headers.Authorization = `${tokenType} ${token}`;
    }

    const userId = getUserIdFromToken(token);
    if (userId) {
      config.headers["X-USER-ID"] = userId;
    }

    return config; // ✅ MUST RETURN
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      AuthService.logout();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default apiClient;
