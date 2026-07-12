from sqlalchemy import Column, String, Boolean, DateTime, Enum as SAEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import uuid
import enum

class UserRole(str, enum.Enum):
    buyer  = "buyer"
    seller = "seller"
    both   = "both"
    admin  = "admin"

class User(Base):
    __tablename__ = "users"

    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email         = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)
    full_name     = Column(String, nullable=False)
    phone         = Column(String, nullable=True)
    avatar_url    = Column(String, nullable=True)
    role          = Column(SAEnum(UserRole), default=UserRole.both)
    is_verified   = Column(Boolean, default=False)
    is_active     = Column(Boolean, default=True)
    oauth_provider = Column(String, nullable=True)
    oauth_id      = Column(String, nullable=True)
    created_at    = Column(DateTime(timezone=True), server_default=func.now())
    updated_at    = Column(DateTime(timezone=True), onupdate=func.now())

    listings  = relationship("Listing",     back_populates="seller")
    sent      = relationship("Message",     back_populates="sender",   foreign_keys="Message.sender_id")
    received  = relationship("Message",     back_populates="receiver", foreign_keys="Message.receiver_id")
    reviews   = relationship("Review",      back_populates="author")