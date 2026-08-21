from typing import Dict, Any

from langchain.prompts import PromptTemplate
from langchain_ollama import OllamaLLM


class AIPipeline:

    def __init__(self, model_name: str = "llama3.2"):
        self.model_name = model_name

        # Connect to local Ollama
        self.llm = OllamaLLM(
            model=model_name,
            base_url="http://localhost:11434",
            temperature=0.2,
        )

        self.summary_prompt = PromptTemplate(
            input_variables=["text"],
            template="""
Analyze the following clinical medical report text extracted via OCR.

Extract:
1. A short summary
2. Key findings
3. Overall risk level (low, medium, high)

Medical Report:
{text}
"""
        )

    def extract_text_from_pdf(self, file_bytes: bytes) -> str:
        """
        Placeholder for OCR / PDF extraction.
        Replace with PyPDF2 or PaddleOCR later.
        """
        return (
            "Fasting blood sugar: 124 mg/dL. "
            "ECG reveals sinus rhythm at 72 bpm. "
            "Symptoms: Chest tightness."
        )

    def generate_ai_summary(self, ocr_text: str) -> Dict[str, Any]:

        prompt = self.summary_prompt.format(text=ocr_text)

        try:
            response = self.llm.invoke(prompt)

            return {
                "summary": response,
                "keyFindings": [],
                "riskLevel": "medium"
            }

        except Exception as e:
            print(f"[AI Pipeline Error] {e}")

            return {
                "summary": "Unable to generate AI summary.",
                "keyFindings": [],
                "riskLevel": "unknown"
            }

    def ask_clinical_assistant(self, patient_context: str, question: str):
        """
        Clinical AI Assistant using Ollama.
        """

        print("===== Clinical Assistant Started =====")

        prompt = f"""
You are an experienced clinical AI assistant.

Patient Records:
{patient_context}

Doctor Question:
{question}

Provide a concise medical answer including:

- Clinical interpretation
- Possible diagnosis
- Recommended next steps
- Warning signs (if any)

Do not mention that you are an AI.
"""

        print("Prompt created.")
        print("Calling Ollama...")

        try:
            response = self.llm.invoke(prompt)

            print("Ollama replied successfully.")

            return response

        except Exception as e:
            print(f"[Clinical Assistant Error] {e}")
            return f"Error: {e}"


ai_pipeline = AIPipeline()