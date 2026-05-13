from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.services.query_executor import execute_sql, get_connection
from app.utils.security import get_current_user
import json

router = APIRouter()

class ExecuteRequest(BaseModel):
    sql_query: str

class ExplainRequest(BaseModel):
    sql_query: str

@router.post("/execute")
def execute_query(req: ExecuteRequest, user=Depends(get_current_user)):
    """
    Execute a SELECT query and return results.
    """
    result = execute_sql(req.sql_query)
    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@router.post("/explain")
def get_explain_plan(req: ExplainRequest, user=Depends(get_current_user)):
    """
    Return the MySQL execution plan in JSON format.
    """
    conn = get_connection()
    cursor = conn.cursor()
    try:
        explain_sql = f"EXPLAIN FORMAT=JSON {req.sql_query}"
        cursor.execute(explain_sql)
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=400, detail="No explain plan generated")
        # MySQL returns a single column containing the JSON string
        plan_json = row[0]
        return json.loads(plan_json)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"EXPLAIN failed: {str(e)}")
    finally:
        cursor.close()
        conn.close()