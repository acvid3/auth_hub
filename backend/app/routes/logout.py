from fastapi import APIRouter, Depends, HTTPException, status, Response
from app.services.auth_service import AuthService
from app.dependencies import get_auth_service, get_current_user

router = APIRouter()

@router.post("/logout")
async def logout(
    response: Response,
    current_user: dict = Depends(get_current_user),
    auth_service: AuthService = Depends(get_auth_service)
):
    try:
        await auth_service.logout(current_user["id"])
        response.delete_cookie("refresh_token", path="/")
        return {"message": "Logged out successfully"}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
