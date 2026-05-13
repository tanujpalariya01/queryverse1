from fastapi import APIRouter
from pydantic import BaseModel
import re

router = APIRouter()

class NLRequest(BaseModel):
    prompt: str

@router.post("/translate")
async def translate_nl(request: NLRequest):
    prompt_lower = request.prompt.lower()
    
    # Simple keyword-based SQL generation
    if "top" in prompt_lower and "salary" in prompt_lower:
        limit = re.search(r'top\s+(\d+)', prompt_lower)
        limit_num = int(limit.group(1)) if limit else 5
        sql = f"SELECT name, salary FROM employees ORDER BY salary DESC LIMIT {limit_num};"
        explanation = f"Shows the top {limit_num} employees with highest salaries."
    elif "average salary" in prompt_lower:
        sql = "SELECT department, AVG(salary) as avg_salary FROM employees GROUP BY department;"
        explanation = "Calculates the average salary for each department."
    elif "count" in prompt_lower and "employees" in prompt_lower:
        sql = "SELECT department, COUNT(*) as employee_count FROM employees GROUP BY department;"
        explanation = "Counts the number of employees in each department."
    else:
        sql = "SELECT * FROM employees LIMIT 10;"
        explanation = "Default query showing all employees (limited to 10 rows)."
    
    return {"sql": sql, "explanation": explanation}