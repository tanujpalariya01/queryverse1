from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.database import get_db
from app.models import InterviewQuestion  # we'll create model
from app.services.query_executor import execute_sql
from app.utils.security import get_current_user
import random

router = APIRouter()

class SubmitAnswer(BaseModel):
    question_id: int
    user_sql: str

@router.get("/question")
def get_random_question(difficulty: str = None, db: Session = Depends(get_db)):
    query = db.query(InterviewQuestion)
    if difficulty:
        query = query.filter(InterviewQuestion.difficulty == difficulty)
    questions = query.all()
    if not questions:
        raise HTTPException(404, "No questions found")
    question = random.choice(questions)
    return {
        "id": question.id,
        "title": question.title,
        "description": question.description,
        "difficulty": question.difficulty,
        "time_limit": question.time_limit_seconds,
        "hint": question.hint
    }

@router.post("/submit")
def submit_answer(req: SubmitAnswer, db: Session = Depends(get_db), user=Depends(get_current_user)):
    question = db.query(InterviewQuestion).filter(InterviewQuestion.id == req.question_id).first()
    if not question:
        raise HTTPException(404, "Question not found")
    
    # Execute user's SQL
    result = execute_sql(req.user_sql)
    if not result["success"]:
        return {"correct": False, "feedback": f"SQL Error: {result['error']}"}
    
    # Execute expected SQL for comparison (simplified: compare row count or first few rows)
    expected_result = execute_sql(question.expected_sql)
    if not expected_result["success"]:
        return {"correct": False, "feedback": "System error validating answer."}
    
    # Compare number of rows and first 3 rows (simple)
    user_rows = result["data"]
    expected_rows = expected_result["data"]
    if len(user_rows) != len(expected_rows):
        return {"correct": False, "feedback": f"Your query returned {len(user_rows)} rows, expected {len(expected_rows)}."}
    
    # Compare first 3 rows (you can enhance)
    match = True
    for i in range(min(3, len(user_rows))):
        if user_rows[i] != expected_rows[i]:
            match = False
            break
    if not match:
        return {"correct": False, "feedback": "Your results do not match the expected output. Check your logic."}
    
    # Award XP (optional)
    user.xp += 50  # interview bonus
    db.commit()
    
    # Generate AI feedback (simple rule-based)
    feedback = "✅ Correct! Great job. " + (question.hint or "")
    return {"correct": True, "feedback": feedback, "xp_gained": 50}