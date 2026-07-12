from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, Text, Enum as SAEnum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import uuid
import enum

class ListingStatus(str, enum.Enum):
    active   = "active"
    sold     = "sold"
    expired  = "expired"
    draft    = "draft"
    pending  = "pending"

class FuelType(str, enum.Enum):
    petrol   = "petrol"
    diesel   = "diesel"
    electric = "electric"
    hybrid   = "hybrid"
    other    = "other"

class Transmission(str, enum.Enum):
    automatic = "automatic"
    manual    = "manual"

class BodyType(str, enum.Enum):
    sedan       = "sedan"
    suv         = "suv"
    coupe       = "coupe"
    convertible = "convertible"
    wagon       = "wagon"
    hatchback   = "hatchback"
    truck       = "truck"
    van         = "van"

class Listing(Base):
    __tablename__ = "listings"

    id           = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    seller_id    = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title        = Column(String, nullable=False)
    slug         = Column(String, unique=True, index=True)
    description  = Column(Text, nullable=True)

    make         = Column(String, nullable=False, index=True)
    model        = Column(String, nullable=False, index=True)
    year         = Column(Integer, nullable=False)
    mileage      = Column(Integer, nullable=False)
    price        = Column(Float, nullable=False)
    body_type    = Column(SAEnum(BodyType))
    fuel_type    = Column(SAEnum(FuelType))
    transmission = Column(SAEnum(Transmission))
    color        = Column(String, nullable=True)
    engine_size  = Column(Float, nullable=True)
    doors        = Column(Integer, nullable=True)

    city         = Column(String, nullable=True)
    country      = Column(String, nullable=True)
    latitude     = Column(Float, nullable=True)
    longitude    = Column(Float, nullable=True)

    photo_urls   = Column(ARRAY(String), default=[])
    is_featured  = Column(Boolean, default=False)
    views        = Column(Integer, default=0)
    status       = Column(SAEnum(ListingStatus), default=ListingStatus.active)
    expires_at   = Column(DateTime(timezone=True), nullable=True)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())
    updated_at   = Column(DateTime(timezone=True), onupdate=func.now())

    seller       = relationship("User",    back_populates="listings")
    messages     = relationship("Message", back_populates="listing")
    reviews      = relationship("Review",  back_populates="listing")