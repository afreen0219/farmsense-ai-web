import apiClient from "./apiClient";

class DashboardService {
  async getDashboard() {
    const res = await apiClient.get("/api/dashboard");
    return res.data;
  }
}

export default new DashboardService();
