import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


# Find .env in backend directory or current working directory
BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BACKEND_DIR / ".env"


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables and backend/.env file.
    """

    model_config = SettingsConfigDict(
        env_file=str(ENV_PATH) if ENV_PATH.exists() else ".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # --- LLM Engine: Groq ---
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    # --- Optional: Voice Narration (ElevenLabs) ---
    ELEVENLABS_API_KEY: str | None = None

    # --- Server & CORS ---
    FRONTEND_URL: str = "http://localhost:3000"
    HOST: str = "0.0.0.0"
    PORT: int = 8000


settings = Settings()
