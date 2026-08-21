import { apiClient } from "./apiClient";

export const aiService = {
  generateSummary: (ocrText: string) => {
    return apiClient.post<any>("/ai/generate-summary", {
      text: ocrText,
    });
  },

  chat: (patientContext: string, question: string) => {
    return apiClient.post<any>("/ai/assistant", {
      patient_context: patientContext,
      question,
    });
  },
};