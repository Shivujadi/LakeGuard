import os

class Settings:
    PROJECT_NAME: str = "LakeGuard API"
    PROJECT_VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./lakeguard.db")
    
    # Process CORS_ORIGINS from environment variable safely
    @property
    def CORS_ORIGINS(self) -> list:
        cors_env = os.getenv("CORS_ORIGINS", "*")
        if not cors_env or cors_env.strip() == "*":
            return ["*"]
        return [origin.strip() for origin in cors_env.split(",") if origin.strip()]

    STATIC_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "static"))

settings = Settings()
