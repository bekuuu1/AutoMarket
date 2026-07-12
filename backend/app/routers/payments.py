from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
import stripe
from app.database import get_db
from app.models.user import User
from app.config import settings
from app.utils.auth import get_current_user

router = APIRouter()
stripe.api_key = settings.STRIPE_SECRET_KEY

@router.post("/create-checkout")
def create_checkout(
    listing_id: str,
    amount: float,
    current_user: User = Depends(get_current_user)
):
    commission = round(amount * (settings.COMMISSION_PERCENT / 100) * 100)
    try:
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[{
                "price_data": {
                    "currency": "usd",
                    "product_data": {"name": f"AutoMarket fee for listing {listing_id}"},
                    "unit_amount": commission,
                },
                "quantity": 1,
            }],
            mode="payment",
            success_url=f"{settings.FRONTEND_URL}/payment/success",
            cancel_url=f"{settings.FRONTEND_URL}/payment/cancel",
            metadata={"listing_id": listing_id, "buyer_id": str(current_user.id)},
        )
        return {"checkout_url": session.url}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig = request.headers.get("stripe-signature")
    try:
        event = stripe.Webhook.construct_event(payload, sig, settings.STRIPE_WEBHOOK_SECRET)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid webhook")

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        listing_id = session["metadata"]["listing_id"]
        # TODO: mark listing as sold, notify seller
        pass

    return {"received": True}