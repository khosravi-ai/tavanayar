from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api.deps import require_roles
from app.db.database import get_db
from app.db.models import (
    Branch,
    Car,
    CarStatus,
    Deal,
    DealStatus,
    User,
    UserRole,
)

router = APIRouter(prefix="/dashboard", tags=["داشبورد مدیریت ارشد"])


@router.get("/executive")
def get_executive_dashboard(
    _: User = Depends(require_roles(UserRole.EXECUTIVE_ADMIN)),
    db: Session = Depends(get_db),
):
    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)

    total_available_cars = (
        db.query(Car).filter(Car.status == CarStatus.AVAILABLE).count()
    )
    total_in_negotiation = (
        db.query(Car).filter(Car.status == CarStatus.IN_NEGOTIATION).count()
    )
    monthly_sales_count = (
        db.query(Deal).filter(Deal.created_at >= thirty_days_ago).count()
    )
    defective_deals_count = (
        db.query(Deal).filter(Deal.status == DealStatus.DEFECTIVE).count()
    )
    pending_deals_count = (
        db.query(Deal).filter(Deal.status == DealStatus.PENDING).count()
    )
    approved_deals_count = (
        db.query(Deal).filter(Deal.status == DealStatus.APPROVED).count()
    )

    branches = db.query(Branch).order_by(Branch.id.asc()).all()
    branch_stats = []
    for b in branches:
        b_available = (
            db.query(Car)
            .filter(Car.branch_id == b.id, Car.status == CarStatus.AVAILABLE)
            .count()
        )
        b_negotiation = (
            db.query(Car)
            .filter(Car.branch_id == b.id, Car.status == CarStatus.IN_NEGOTIATION)
            .count()
        )
        b_sold = (
            db.query(Car)
            .filter(Car.branch_id == b.id, Car.status == CarStatus.SOLD)
            .count()
        )
        b_deals_total = db.query(Deal).filter(Deal.branch_id == b.id).count()
        b_deals_approved = (
            db.query(Deal)
            .filter(Deal.branch_id == b.id, Deal.status == DealStatus.APPROVED)
            .count()
        )
        b_deals_defective = (
            db.query(Deal)
            .filter(Deal.branch_id == b.id, Deal.status == DealStatus.DEFECTIVE)
            .count()
        )

        branch_stats.append(
            {
                "branch_id": b.id,
                "branch_name": b.name,
                "city": b.city,
                "available_cars": b_available,
                "in_negotiation_cars": b_negotiation,
                "sold_cars": b_sold,
                "total_deals": b_deals_total,
                "approved_deals": b_deals_approved,
                "defective_deals": b_deals_defective,
            }
        )

    return {
        "kpis": {
            "total_available_cars": total_available_cars,
            "total_in_negotiation": total_in_negotiation,
            "monthly_sales_count": monthly_sales_count,
            "defective_deals_count": defective_deals_count,
            "pending_deals_count": pending_deals_count,
            "approved_deals_count": approved_deals_count,
        },
        "branches": branch_stats,
    }
