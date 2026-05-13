from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, query, ai, learning, leaderboard, tables_meta
from app.database import init_db
from app.routes import interview
from app.routes import pdf_notes


app = FastAPI(title="QueryVerse API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(query.router, prefix="/api/query", tags=["query"])
app.include_router(ai.router, prefix="/api/ai", tags=["ai"])
app.include_router(learning.router, prefix="/api/learning", tags=["learning"])
app.include_router(leaderboard.router, prefix="/api/leaderboard", tags=["leaderboard"])
app.include_router(tables_meta.router, prefix="/api/tables", tags=["tables"])
app.include_router(interview.router, prefix="/api/interview", tags=["interview"])
app.include_router(pdf_notes.router, prefix="/api/pdf-notes", tags=["pdf-notes"])

print("\n📋 Registered routes:")
for route in app.routes:
    print(route.path, getattr(route, "methods", None))

@app.on_event("startup")
def startup():
    init_db()