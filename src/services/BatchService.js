import apiClient from "./apiClient";
import AuthService from "./AuthService";

class BatchService {
  async fetchBatchDetails(batchId) {
    try {
      const res = await apiClient.get(`/api/batches/${batchId}/details`);
      return res.data;
    } catch (err) {
      console.error("Batch details API error", err);
      throw err;
    }
    
  }

  async createBatch(batchData) {
    try {
      console.log(AuthService.getUser());
      batchData.farmId = AuthService.getUser().farm.farmId;
      const res = await apiClient.post("/api/batches", batchData);
      return res.data;
    } catch (err) {
      console.error("Create batch API error", err);
      throw err;
    }
  }

  async fetchBatches(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await apiClient.get(`/api/batches?${query}`);
      return res.data;
    } catch (err) {
      console.error("Fetch batches API error", err);
      throw err;
    }
  }
}

export default BatchService;
