from sqlalchemy import Column, Integer, Text, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import uuid

class Review(Base):
    __tablename__ = "reviews"

    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    author_id  = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    listing_id = Column(UUID(as_uuid=True), ForeignKey("listings.id"), nullable=False)
    rating     = Column(Integer, nullable=False)
    comment    = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    author     = relationship("User",    back_populates="reviews")
    listing    = relationship("Listing", back_populates="reviews")