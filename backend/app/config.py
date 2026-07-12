from pydantic_settings import BaseSettings
from pydantic import ConfigDict

class Settings(BaseSettings):
    model_config = ConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    DATABASE_URL: str = "postgresql://postgres.esrwcxwzzapdqinvwccn:AutoMarket2024@aws-1-us-west-2.pooler.supabase.com:6543/postgres"
    SECRET_KEY: str = "automarket-super-secret-key-change-in-production-32chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080

    CLOUDFLARE_R2_ACCESS_KEY: str = "e03ab1802e01b5bea29c1cc7e3042309"
    CLOUDFLARE_R2_SECRET_KEY: str = "f293fa90801fbc4fa75d77ad547bc1a00edc5f4426ce9c3f79e50acdeac4fd0f"
    CLOUDFLARE_R2_BUCKET: str = "automarket-photos"
    CLOUDFLARE_R2_ENDPOINT: str = "https://e8b3e983380a9d28df041416a829f0f1.r2.cloudflarestorage.com"
    CLOUDFLARE_R2_PUBLIC_URL: str = "https://pub-a750df0fe9ab4c2bb240dd8f633dc429.r2.dev"

    STRIPE_SECRET_KEY: str = "sk_test_placeholder"
    STRIPE_WEBHOOK_SECRET: str = "whsec_placeholder"
    COMMISSION_PERCENT: float = 3.0
    RESEND_API_KEY: str = ""
    FRONTEND_URL: str = "http://localhost:5173"

settings = Settings()