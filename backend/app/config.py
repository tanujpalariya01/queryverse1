import os
from dotenv import load_dotenv

load_dotenv()

# Database configuration
DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", "hello"),
    "database": os.getenv("DB_NAME", "queryverse"),
    "port": int(os.getenv("DB_PORT", 3306))
}

# OpenAI API key
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")