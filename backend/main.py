from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import engine, Base
import app.models
from app.routers import auth, listings, users, messages, payments, media
from app.routers import saved

@asynccontextmanager
async def lifespan(application: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

application = FastAPI(
    title="AutoMarket API",
    description="Global car marketplace API",
    version="1.0.0",
    lifespan=lifespan,
    redirect_slashes=False,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://automarket-orpin.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

application.include_router(auth.router,     prefix="/api/auth",     tags=["auth"])
application.include_router(users.router,    prefix="/api/users",    tags=["users"])
application.include_router(listings.router, prefix="/api/listings", tags=["listings"])
application.include_router(messages.router, prefix="/api/messages", tags=["messages"])
application.include_router(payments.router, prefix="/api/payments", tags=["payments"])
application.include_router(media.router,    prefix="/api/media",    tags=["media"])
application.include_router(saved.router,    prefix="/api/saved",    tags=["saved"])

@application.get("/")
def root():
    return {"status": "AutoMarket API is running"}

app = application