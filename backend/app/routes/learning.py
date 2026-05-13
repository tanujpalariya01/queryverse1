from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date, timedelta
from app.database import get_db
from app.models import User, Challenge, UserProgress
from app.services.query_executor import execute_sql
from app.utils.security import get_current_user
from pydantic import BaseModel

print("🔁 learning.py module is being imported")

router = APIRouter()
print("✅ Learning router loaded with /challenges endpoint")

class SubmitSolution(BaseModel):
    sql_query: str


@router.get("/challenges")
def get_challenges(db: Session = Depends(get_db)):
    return db.query(Challenge).all()


@router.post("/complete-challenge/{challenge_id}")
def complete_challenge(
    challenge_id: int,
    req: SubmitSolution,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    challenge = db.query(Challenge).filter(Challenge.id == challenge_id).first()
    if not challenge:
        raise HTTPException(404, "Challenge not found")

    # Execute user's SQL
    result = execute_sql(req.sql_query)
    if not result["success"]:
        raise HTTPException(400, f"SQL Error: {result['error']}")

    if len(result["data"]) == 0:
        raise HTTPException(400, "Your query returned no rows. Try again!")

    # Award XP & update streak
    user = current_user
    user.xp += challenge.xp_reward

    today = date.today()
    if user.last_activity_date == today - timedelta(days=1):
        user.streak += 1
    elif user.last_activity_date != today:
        user.streak = 1
    user.last_activity_date = today

    # Mark progress
    progress = db.query(UserProgress).filter(
        UserProgress.user_id == user.id,
        UserProgress.challenge_id == challenge_id
    ).first()
    if not progress:
        progress = UserProgress(user_id=user.id, challenge_id=challenge_id)
        db.add(progress)
    if not progress.completed:
        progress.completed = True
        progress.completed_at = today

    # Badges
    new_badges = []
    if user.xp >= 500 and "Rookie" not in (user.badges or ""):
        user.badges = (user.badges or "") + ",Rookie"
        new_badges.append("Rookie")
    if user.xp >= 2000 and "SQL Hero" not in (user.badges or ""):
        user.badges = (user.badges or "") + ",SQL Hero"
        new_badges.append("SQL Hero")

    db.commit()
    return {
        "success": True,
        "xp_gained": challenge.xp_reward,
        "total_xp": user.xp,
        "streak": user.streak,
        "new_badges": new_badges
    }


@router.get("/stats")
def get_user_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Get total challenges completed
    completed_count = db.query(UserProgress).filter(
        UserProgress.user_id == current_user.id,
        UserProgress.completed == True
    ).count()
    
    total_challenges = db.query(Challenge).count()
    
    # For now return mock XP history; we'll improve later
    xp_history = [
        {"date": "2025-05-06", "xp": 50},
        {"date": "2025-05-07", "xp": 75},
        {"date": "2025-05-08", "xp": 120},
        {"date": "2025-05-09", "xp": 60},
        {"date": "2025-05-10", "xp": 200},
        {"date": "2025-05-11", "xp": 130},
        {"date": "2025-05-12", "xp": 100},
    ]
    
    badges_list = (current_user.badges or "").strip(",").split(",") if current_user.badges else []
    badges_list = [b.strip() for b in badges_list if b.strip()]
    
    return {
        "id": current_user.id,
        "username": current_user.username,
        "xp": current_user.xp,
        "streak": current_user.streak,
        "badges": badges_list,
        "completed_challenges": completed_count,
        "total_challenges": total_challenges,
        "xp_history": xp_history
    }