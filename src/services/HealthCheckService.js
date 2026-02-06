import apiClient from "./apiClient";

export default class HealthCheckService {
  // File -> base64 (without data:image/... prefix)
  async fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result || "";
        const base64 = String(result).split(",")[1]; // remove prefix
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // POST /api/health-check/{batchId}
  async checkHealth(batchId, files) {
    const imagesBase64 = await Promise.all(
      (files || []).map((f) => this.fileToBase64(f))
    );

    const payload = {"imageUrlsOrBase64": imagesBase64 };

    const res = await apiClient.post(`/api/health-check/${batchId}`, payload, {
      headers: { "Content-Type": "application/json" },
    });

    return res.data;
  }
}
