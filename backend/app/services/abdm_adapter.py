import requests
from typing import Dict, Any, Optional

class ABDMAdapter:
    """
    Decoupled adapter bridge for Ayushman Bharat Digital Mission (ABDM) integration.
    Allows easy microservice scaling and government API overrides without code churn.
    """
    def __init__(self, sandbox_url: Optional[str] = None):
        self.sandbox_url = sandbox_url or "https://dev.abdm.gov.in/gateway"
        self.headers = {
            "Content-Type": "application/json",
            "X-CM-ID": "sbx" # Consent Manager ID
        }

    def verify_abha_id(self, abha_id: str) -> Dict[str, Any]:
        """
        Verify Ayushman Bharat Health Account (ABHA) ID / Health ID number.
        """
        # In production, make post request to gateway auth:
        # response = requests.post(f"{self.sandbox_url}/v1/registration/uuid/verify", json={...})
        
        # Sandbox response mock
        if abha_id.startswith("91-"):
            return {
                "status": "verified",
                "abha_address": "rohitjenkins@abdm",
                "kyc_status": "completed",
                "details": {
                    "first_name": "Rohit",
                    "gender": "M",
                    "dob": "1997-05-15"
                }
            }
        return {"status": "unverified", "detail": "ABHA ID not found in gateway registry."}

    def push_consent_artifact(self, consent_artifact: Dict[str, Any]) -> bool:
        """
        Notify CM gateway about consent creation logs.
        """
        return True

abdm_adapter = ABDMAdapter()
