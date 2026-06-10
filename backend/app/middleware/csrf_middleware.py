import secrets
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response
from starlette.types import ASGIApp

class CSRFMiddleware(BaseHTTPMiddleware):
    def __init__(
        self,
        app: ASGIApp,
        cookie_name: str = "csrf_token",
        header_name: str = "X-CSRF-Token",
        secure: bool = True,
        samesite: str = "lax"
    ):
        super().__init__(app)
        self.cookie_name = cookie_name
        self.header_name = header_name
        self.secure = secure
        self.samesite = samesite

    async def dispatch(self, request: Request, call_next) -> Response:
        if request.method in ("GET", "HEAD", "OPTIONS", "TRACE"):
            response = await call_next(request)
            if not request.cookies.get(self.cookie_name):
                token = secrets.token_hex(32)
                response.set_cookie(
                    key=self.cookie_name,
                    value=token,
                    httponly=True,
                    secure=self.secure,
                    samesite=self.samesite,
                    max_age=3600
                )
            return response

        csrf_cookie = request.cookies.get(self.cookie_name)
        csrf_header = request.headers.get(self.header_name)

        if not csrf_cookie or not csrf_header:
            return Response(
                content='{"detail": "CSRF token missing"}',
                status_code=403,
                media_type="application/json"
            )

        if not secrets.compare_digest(csrf_cookie, csrf_header):
            return Response(
                content='{"detail": "CSRF token mismatch"}',
                status_code=403,
                media_type="application/json"
            )

        response = await call_next(request)
        return response
