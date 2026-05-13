from fastapi import APIRouter, Depends
from app.database import get_db
from sqlalchemy.orm import Session
from sqlalchemy import inspect, text

router = APIRouter()

@router.get("/schema")
def get_schema(db: Session = Depends(get_db)):
    inspector = inspect(db.get_bind())
    tables = inspector.get_table_names()
    
    # Build a list of tables with columns
    result = []
    for table in tables:
        columns = inspector.get_columns(table)
        result.append({
            "name": table,
            "columns": [{"name": col["name"], "type": str(col["type"])} for col in columns]
        })
    
    # Extract foreign key relationships
    relationships = []
    for table in tables:
        fks = inspector.get_foreign_keys(table)
        for fk in fks:
            relationships.append({
                "from_table": table,
                "from_column": fk["constrained_columns"][0],
                "to_table": fk["referred_table"],
                "to_column": fk["referred_columns"][0]
            })
    
    return {"tables": result, "relationships": relationships}