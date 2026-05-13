import openai
from app.config import OPENAI_API_KEY

openai.api_key = OPENAI_API_KEY

def nl_to_sql(natural_language: str, schema_info: str = None):
    prompt = f"""
You are an expert SQL assistant. Given the following database schema:
{schema_info or "Assume a typical employee database with employees, departments, salaries tables."}

Convert this request into SQL (MySQL syntax). Also provide a short plain‑English explanation.

Request: {natural_language}

Respond in JSON format: {{"sql": "...", "explanation": "..."}}
"""
    response = openai.ChatCompletion.create(
        model="gpt-3.5-turbo",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )
    return eval(response.choices[0].message.content)   # careful – use json.loads in production