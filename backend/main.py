from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import engine, Base
import app.models  # this imports all models so SQLAlchemy sees them
from app.routers import auth, listings, users, messages, payments, media

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(
    title="AutoMarket API",
    description="Global car marketplace API",
    version="1.0.0",
    lifespan=lifespan,
    redirect_slashes=False,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

app.include_router(auth.router,     prefix="/api/auth",     tags=["auth"])
app.include_router(users.router,    prefix="/api/users",    tags=["users"])
app.include_router(listings.router, prefix="/api/listings", tags=["listings"])
app.include_router(messages.router, prefix="/api/messages", tags=["messages"])
app.include_router(payments.router, prefix="/api/payments", tags=["payments"])
app.include_router(media.router, prefix="/api/media", tags=["media"])

@app.get("/")
def root():
    return {"status": "AutoMarket API is running"}