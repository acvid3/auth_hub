TEMPLATES = {
    "verification": {
        "header_color": "#4F46E5",
        "code_color": "#4F46E5",
        "title": "Email Verification",
        "body": [
            "Thank you for registering. Please use the following verification code to complete your registration:",
            "This code will expire in 10 minutes.",
            'If you did not request this verification, please ignore this email.',
        ],
        "show_code": True,
    },
    "password_reset": {
        "header_color": "#DC2626",
        "code_color": "#DC2626",
        "title": "Password Reset",
        "body": [
            "We received a request to reset your password. Use the following code to proceed:",
            "This code will expire in 10 minutes.",
            'If you did not request a password reset, please ignore this email.',
        ],
        "show_code": True,
    },
    "welcome": {
        "header_color": "#059669",
        "code_color": "#059669",
        "title": "Welcome to Our Application!",
        "body": [
            "Your account has been successfully created and verified.",
            "You can now log in and start using all the features of our application.",
            "If you have any questions, please don't hesitate to contact our support team.",
        ],
        "show_code": False,
    },
}


def _build_body_lines(template: dict, context: dict) -> str:
    lines = []
    for line in template["body"]:
        lines.append(f'                <p>{line}</p>')
    return "\n".join(lines)


def _build_code_block(show_code: bool, context: dict) -> str:
    if not show_code:
        return ""
    code = context.get("code", "")
    return f'                <div class="code">{code}</div>'


def generate_email_template(template_type: str, context: dict) -> str:
    template = TEMPLATES.get(template_type)
    if not template:
        return ""

    username = context.get("username", "User")
    header_color = template["header_color"]
    code_color = template["code_color"]
    title = template["title"]
    body_lines = _build_body_lines(template, context)
    code_block = _build_code_block(template["show_code"], context)

    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background-color: {header_color}; color: white; padding: 20px; text-align: center; }}
            .content {{ padding: 20px; background-color: #f9f9f9; }}
            .code {{ font-size: 32px; font-weight: bold; text-align: center; color: {code_color}; padding: 20px; }}
            .footer {{ text-align: center; padding: 20px; color: #666; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>{title}</h1>
            </div>
            <div class="content">
                <p>Hello {username},</p>
{body_lines}
{code_block}
            </div>
            <div class="footer">
                <p>&copy; 2024 Your Application. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """
