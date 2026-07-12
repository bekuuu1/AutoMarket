from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from uuid import UUID
from app.database import get_db
from app.models.listing import Listing, ListingStatus
from app.models.user import User
from app.schemas.listing import ListingCreate, ListingUpdate, ListingOut
from app.utils.auth import get_current_user
from app.utils.slugify import slugify

router = APIRouter()

@router.get("", response_model=List[ListingOut])
def search_listings(
    q: Optional[str] = None,
    make: Optional[str] = None,
    model: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    min_year: Optional[int] = None,
    max_year: Optional[int] = None,
    country: Optional[str] = None,
    city: Optional[str] = None,
    fuel_type: Optional[str] = None,
    transmission: Optional[str] = None,
    body_type: Optional[str] = None,
    seller_id: Optional[str] = None,
    sort_by: Optional[str] = None,
    sort_order: Optional[str] = "desc",
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(Listing).filter(Listing.status == ListingStatus.active)

    if q:
        query = query.filter(or_(
            Listing.title.ilike(f"%{q}%"),
            Listing.make.ilike(f"%{q}%"),
            Listing.model.ilike(f"%{q}%"),
        ))
    if make:         query = query.filter(Listing.make.ilike(f"%{make}%"))
    if model:        query = query.filter(Listing.model.ilike(f"%{model}%"))
    if min_price:    query = query.filter(Listing.price >= min_price)
    if max_price:    query = query.filter(Listing.price <= max_price)
    if min_year:     query = query.filter(Listing.year >= min_year)
    if max_year:     query = query.filter(Listing.year <= max_year)
    if country:      query = query.filter(Listing.country.ilike(f"%{country}%"))
    if city:         query = query.filter(Listing.city.ilike(f"%{city}%"))
    if fuel_type:    query = query.filter(Listing.fuel_type == fuel_type)
    if transmission: query = query.filter(Listing.transmission == transmission)
    if body_type:    query = query.filter(Listing.body_type == body_type)
    if seller_id:    query = query.filter(Listing.seller_id == seller_id)

    if sort_by == 'price' and sort_order == 'asc':
        query = query.order_by(Listing.price.asc())
    elif sort_by == 'price' and sort_order == 'desc':
        query = query.order_by(Listing.price.desc())
    else:
        query = query.order_by(Listing.created_at.desc())

    offset = (page - 1) * limit
    return query.offset(offset).limit(limit).all()

@router.get("/my", response_model=List[ListingOut])
def my_listings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(Listing).filter(
        Listing.seller_id == current_user.id
    ).order_by(Listing.created_at.desc()).all()

@router.get("/id/{listing_id}", response_model=ListingOut)
def get_listing_by_id(listing_id: UUID, db: Session = Depends(get_db)):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return listing

@router.get("/{slug}", response_model=ListingOut)
def get_listing(slug: str, db: Session = Depends(get_db)):
    listing = db.query(Listing).filter(Listing.slug == slug).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    listing.views += 1
    db.commit()
    return listing

@router.post("", response_model=ListingOut)
def create_listing(
    data: ListingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    data_dict = data.dict()
    for key, value in data_dict.items():
        if value == "":
            data_dict[key] = None

    listing = Listing(
        **data_dict,
        seller_id=current_user.id,
        slug=slugify(f"{data_dict.get('year')}-{data_dict.get('make')}-{data_dict.get('model')}"),
    )
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return listing

@router.patch("/{listing_id}", response_model=ListingOut)
def update_listing(
    listing_id: UUID,
    data: ListingUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Not found")
    if str(listing.seller_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not your listing")

    data_dict = data.dict(exclude_unset=True)
    for key, value in data_dict.items():
        if value == "":
            data_dict[key] = None
        setattr(listing, key, data_dict[key])

    db.commit()
    db.refresh(listing)
    return listing

@router.delete("/{listing_id}")
def delete_listing(
    listing_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Not found")
    if str(listing.seller_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not your listing")
    listing.status = ListingStatus.expired
    db.commit()
    return {"detail": "Listing removed"}