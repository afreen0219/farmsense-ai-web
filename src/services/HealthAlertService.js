import apiClient from "./apiClient";

export default class HealthAlertService {
  // remove undefined/null params
  cleanParams(params = {}) {
    const cleaned = {};
    Object.keys(params).forEach((k) => {
      const v = params[k];
      if (v !== undefined && v !== null && v !== "") cleaned[k] = v;
    });
    return cleaned;
  }

  // ✅ GET: list alerts
  // Example: /api/health-alerts?batchId=...&riskLevel=HIGH&page=0&size=10
  async fetchAlerts(params = {}) {
    try {
      const res = await apiClient.get("/api/health-alerts", {
        params: this.cleanParams(params),
      });
      return res.data;
    } catch (err) {
      console.error("Fetch health alerts API error:", err);
      throw err;
    }
  }

  // ✅ GET: alerts by batch (optional helper)
  async fetchAlertsByBatch(batchId, params = {}) {
    try {
      const res = await apiClient.get(`/api/health-alerts/batch/${batchId}`, {
        params: this.cleanParams(params),
      });
      return res.data;
    } catch (err) {
      console.error("Fetch batch health alerts API error:", err);
      throw err;
    }
  }

  // ✅ PATCH: mark reviewed
  // Backend endpoint: /api/health-alerts/{alertId}/review
  async markReviewed(alertId) {
    try {
      const res = await apiClient.patch(
        `/api/health-alerts/${alertId}/review`,
        {} // ✅ safe empty body
      );
      return res.data;
    } catch (err) {
      console.error("Mark reviewed API error:", err);
      throw err;
    }
  }

  // ✅ Optional: Get single alert detail (if backend supports)
  async getAlertById(alertId) {
    try {
      const res = await apiClient.get(`/api/health-alerts/${alertId}`);
      return res.data;
    } catch (err) {
      console.error("Get alert by id API error:", err);
      throw err;
    }
  }
}
