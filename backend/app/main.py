from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.middleware.csrf_middleware import CSRFMiddleware
from app.middleware.rate_limit_middleware import RateLimitMiddleware
from app.routes import auth, registration, login, logout, verification, password_recovery, profile, terms
from app.database import close_database
from app.config import settings

app = FastAPI(title="Authentication API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# app.add_middleware(CSRFMiddleware)  # disabled for testing

app.add_middleware(
    RateLimitMiddleware,
    max_requests=settings.RATE_LIMIT_MAX_REQUESTS,
    window_seconds=settings.RATE_LIMIT_WINDOW_SECONDS
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(registration.router, prefix="/api/auth", tags=["registration"])
app.include_router(login.router, prefix="/api/auth", tags=["login"])
app.include_router(logout.router, prefix="/api/auth", tags=["logout"])
app.include_router(verification.router, prefix="/api/auth", tags=["verification"])
app.include_router(password_recovery.router, prefix="/api/auth", tags=["password_recovery"])
app.include_router(profile.router, prefix="/api/auth", tags=["profile"])
app.include_router(terms.router, prefix="/api/auth", tags=["terms"])

@app.on_event("shutdown")
async def shutdown():
    await close_database()

@app.get("/")
async def root():
    return {"message": "Authentication API is running"}
