from fastapi import APIRouter
from pydantic import BaseModel
from app.ai.ai_pipeline import ai_pipeline

router = APIRouter(prefix="/ai", tags=["Clinical AI"])

class AIRequest(BaseModel):
    patient_context: str
    question: str

@router.post("/assistant")
def assistant(request: AIRequest):
    answer = ai_pipeline.ask_clinical_assistant(
        request.patient_context,
        request.question
    )

    return {
        "answer": answer
    }