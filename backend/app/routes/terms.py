from fastapi import APIRouter

router = APIRouter(prefix="/api", tags=["terms"])

@router.get("/terms")
async def get_terms():
    return {
        "title": "Terms of Service",
        "content": """
        Welcome to our platform. By using our services, you agree to the following terms and conditions.
        
        1. Acceptance of Terms
        By accessing and using this platform, you accept and agree to be bound by the terms and conditions of this agreement.
        
        2. User Responsibilities
        You are responsible for maintaining the confidentiality of your account and password.
        
        3. Privacy Policy
        We respect your privacy and are committed to protecting your personal data.
        
        4. Limitation of Liability
        We shall not be liable for any damages arising from the use of this platform.
        
        5. Changes to Terms
        We reserve the right to modify these terms at any time.
        """
    }
