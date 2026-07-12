from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from uuid import UUID
from datetime import datetime
from app.models.listing import ListingStatus, FuelType, Transmission, BodyType

class ListingCreate(BaseModel):
    title: str
    description: Optional[str] = None
    make: str
    model: str
    year: int
    mileage: int
    price: float
    body_type: Optional[BodyType] = None
    fuel_type: Optional[FuelType] = None
    transmission: Optional[Transmission] = None
    color: Optional[str] = None
    engine_size: Optional[float] = None
    doors: Optional[int] = None
    city: Optional[str] = None
    country: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    photo_urls: Optional[List[str]] = []
    
class ListingUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    make: Optional[str] = None
    model: Optional[str] = None
    year: Optional[int] = None
    mileage: Optional[int] = None
    price: Optional[float] = None
    body_type: Optional[BodyType] = None
    fuel_type: Optional[FuelType] = None
    transmission: Optional[Transmission] = None
    color: Optional[str] = None
    engine_size: Optional[float] = None
    doors: Optional[int] = None
    city: Optional[str] = None
    country: Optional[str] = None

class ListingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    seller_id: UUID
    title: str
    slug: str
    description: Optional[str] = None
    make: str
    model: str
    year: int
    mileage: int
    price: float
    body_type: Optional[BodyType] = None
    fuel_type: Optional[FuelType] = None
    transmission: Optional[Transmission] = None
    color: Optional[str] = None
    engine_size: Optional[float] = None
    doors: Optional[int] = None
    city: Optional[str] = None
    country: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    photo_urls: Optional[List[str]] = []
    is_featured: bool
    views: int
    status: ListingStatus
    created_at: datetime