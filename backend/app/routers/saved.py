from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from app.database import get_db
from app.models.saved import SavedListing
from app.models.listing import Listing
from app.models.user import User
from app.schemas.listing import ListingOut
from app.utils.auth import get_current_user

router = APIRouter()

@router.get("", response_model=List[str])
def get_saved(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    saved = db.query(SavedListing).filter(
        SavedListing.user_id == current_user.id
    ).all()
    return [str(s.listing_id) for s in saved]

@router.post("/{listing_id}")
def save_listing(
    listing_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing = db.query(SavedListing).filter(
        SavedListing.user_id == current_user.id,
        SavedListing.listing_id == listing_id
    ).first()

    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False}

    saved = SavedListing(user_id=current_user.id, listing_id=listing_id)
    db.add(saved)
    db.commit()
    return {"saved": True}

@router.get("/listings", response_model=List[ListingOut])
def get_saved_listings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    saved = db.query(SavedListing).filter(
        SavedListing.user_id == current_user.id
    ).all()
    listing_ids = [s.listing_id for s in saved]
    return db.query(Listing).filter(Listing.id.in_(listing_ids)).all()