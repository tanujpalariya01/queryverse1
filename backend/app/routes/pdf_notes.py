import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import UserPDF, User
from app.utils.security import get_current_user
from typing import List
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

UPLOAD_DIR = "uploads/pdfs"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class PDFResponse(BaseModel):
    id: int
    title: str
    filename: str
    uploaded_at: datetime

@router.post("/upload")
async def upload_pdf(
    title: str = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(400, "Only PDF files are allowed")
    
    # Create safe filename
    safe_filename = f"{current_user.id}_{int(datetime.now().timestamp())}_{file.filename.replace(' ', '_')}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    pdf = UserPDF(
        user_id=current_user.id,
        title=title,
        filename=file.filename,
        file_path=file_path
    )
    db.add(pdf)
    db.commit()
    db.refresh(pdf)
    return {"id": pdf.id, "title": pdf.title, "filename": pdf.filename, "uploaded_at": pdf.uploaded_at}

@router.get("/", response_model=List[PDFResponse])
def get_pdfs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pdfs = db.query(UserPDF).filter(UserPDF.user_id == current_user.id).order_by(UserPDF.uploaded_at.desc()).all()
    return pdfs

@router.get("/view/{pdf_id}")
async def view_pdf(pdf_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pdf = db.query(UserPDF).filter(UserPDF.id == pdf_id, UserPDF.user_id == current_user.id).first()
    if not pdf:
        raise HTTPException(404, "PDF not found")
    if not os.path.exists(pdf.file_path):
        raise HTTPException(404, "File missing on server")
    return FileResponse(pdf.file_path, media_type="application/pdf", filename=pdf.filename)

@router.delete("/{pdf_id}")
def delete_pdf(pdf_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pdf = db.query(UserPDF).filter(UserPDF.id == pdf_id, UserPDF.user_id == current_user.id).first()
    if not pdf:
        raise HTTPException(404, "PDF not found")
    if os.path.exists(pdf.file_path):
        os.remove(pdf.file_path)
    db.delete(pdf)
    db.commit()
    return {"message": "Deleted"}