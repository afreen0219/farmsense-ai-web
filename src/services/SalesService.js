import apiClient from "./apiClient";

export default class SalesService {
  // ✅ Get all sales for a batch
  async getBatchSales(batchId) {
    const res = await apiClient.get(`/api/sales/batch/${batchId}`);
    return res.data;
  }

  // ✅ Add sale entry for a batch
  async addSale(batchId, payload) {
    // backend endpoint (as per your latest)
    // POST /api/sales/batch/{batchId}
    const res = await apiClient.post(`/api/sales/batch/${batchId}`, payload);
    return res.data;
  }

  // ✅ Optional: delete sale (if backend adds later)
  async deleteSale(saleId) {
    const res = await apiClient.delete(`/api/sales/${saleId}`);
    return res.data;
  }
}
