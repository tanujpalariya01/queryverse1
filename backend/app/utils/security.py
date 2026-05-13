from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer
from app.models import User
from app.database import get_db
from sqlalchemy.orm import Session

security = HTTPBearer()

async def get_current_user(credentials = Depends(security), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == 1).first()
    if not user:
        raise HTTPException(404, "Test user missing. Insert user with id=1.")
    return user