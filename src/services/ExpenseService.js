import apiClient from "./apiClient";

export default class ExpenseService {
  // ✅ Add new expense entry (NEW API)
  async addExpense(batchId, payload) {
    const res = await apiClient.post(
      `/api/cost-entries/batches/${batchId}/cost-entries`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "*/*",
        },
      }
    );
    return res.data;
  }

  // ✅ Batch summary
  async getBatchExpenseSummary(batchId) {
    const res = await apiClient.get(
      `/api/cost-entries/batch/${batchId}/summary`
    );
    return res.data;
  }

  // ✅ Optional: Get all expenses of batch (if backend provides)
  async getBatchExpenses(batchId) {
    const res = await apiClient.get(`/api/cost-entries/batch/${batchId}`);
    return res.data;
  }

  // ✅ Optional: Delete expense by id (if backend provides)
  async deleteExpense(expenseId) {
    const res = await apiClient.delete(`/api/cost-entries/${expenseId}`);
    return res.data;
  }
}
