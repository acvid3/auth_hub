import re

def validate_email(email: str) -> bool:
    if not email or not isinstance(email, str):
        return False
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(email_pattern, email.strip()))

def validate_object_id(obj_id: str) -> bool:
    if not obj_id or not isinstance(obj_id, str):
        return False
    return bool(re.match(r'^[a-fA-F0-9]{24}$', obj_id))
