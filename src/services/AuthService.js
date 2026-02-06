import { API_BASE_URL } from "../config/config";
import apiClient from "./apiClient";

class AuthService {
  async login(email, password) {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      return { success: false, message: data.message || "Login failed" };
    }

    localStorage.setItem("token", data.token?.accessToken || data.token);
    localStorage.setItem("tokenType", data.token?.tokenType || "Bearer");
    localStorage.setItem("user", JSON.stringify(data || null));

    return {
      success: true,
      user: data.user,
      redirect: data.redirect || "/dashboard",
    };
  }

  async signup(payload) {
    try {
      const res = await apiClient.post("/api/auth/signup", payload, {
        headers: { "Content-Type": "application/json" },
      });

      const data = res.data; // ✅ axios response

      if (!data?.success) {
        return { success: false, message: data?.message || "Signup failed" };
      }
      console.log("Signup successful:", data);
      // ✅ store token properly (your response structure)
      localStorage.setItem("token", data.token?.accessToken || data.token);
      localStorage.setItem("tokenType", data.token?.tokenType || "Bearer");
      localStorage.setItem("user", JSON.stringify(data || null));
      console.log("Signup successful:", data?.token);

      return {
        success: true,
        user: data.user,
        redirect: "/dashboard",
      };
    } catch (err) {
      console.error("Signup API error:", err);
      return {
        success: false,
        message: err?.response?.data?.message || "Signup failed",
      };
    }
  }

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("user");
  }

  getToken() {
    return localStorage.getItem("token");
  }

  getUser() {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }

  isLoggedIn() {
    return !!localStorage.getItem("token");
  }
}

export default new AuthService();
