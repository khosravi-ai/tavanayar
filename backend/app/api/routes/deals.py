from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session, joinedload
from app.api.deps import get_current_user, require_roles
from app.core.constants import REQUIRED_DOCUMENTS
from app.db.database import get_db
from app.db.models import (
    Branch,
    Car,
    Deal,
    DealDocument,
    DealStatus,
    OwnershipType,
    User,
    UserRole,
)
from app.schemas.deal import DealCreate, DealDocumentOut, DealOut, DealReviewUpdate
from app.utils.image_processor import save_compressed_webp

router = APIRouter(prefix="/deals", tags=["معاملات و کارتابل حسابداری"])


def _serialize_deal(deal: Deal, db: Session) -> DealOut:
    car_title = deal.manual_car_title or "خودروی ثبت‌شده"
    if deal.car_id:
        car = db.query(Car).filter(Car.id == deal.car_id).first()
        if car:
            car_title = f"{car.brand} {car.model} ({car.year})"

    return DealOut(
        id=deal.id,
        car_id=deal.car_id,
        car_title=car_title,
        branch_id=deal.branch_id,
        branch_name=deal.branch.name if deal.branch else "-",
        sales_agent_name=deal.sales_agent.full_name if deal.sales_agent else "-",
        customer_name=deal.customer_name,
        customer_national_id=deal.customer_national_id,
        customer_phone=deal.customer_phone,
        ownership=deal.ownership,
        sale_type=deal.sale_type,
        deal_type=deal.deal_type,
        total_amount=deal.total_amount,
        manufacturer_deposit_amount=deal.manufacturer_deposit_amount,
        status=deal.status,
        defect_reason=deal.defect_reason,
        documents=[DealDocumentOut.model_validate(d) for d in deal.documents],
        created_at=deal.created_at,
    )


@router.get("/doc-types")
def get_required_doc_types(_: User = Depends(get_current_user)):
    return {"doc_types": REQUIRED_DOCUMENTS + ["سند خودرو", "سایر مدارک"]}


@router.get("", response_model=list[DealOut])
def list_deals(
    ownership: OwnershipType | None = None,
    status_filter: DealStatus | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Deal).options(
        joinedload(Deal.documents),
        joinedload(Deal.branch),
        joinedload(Deal.sales_agent),
    )

    # خط قرمز امنیتی: شعب فقط پرونده‌های شعبه خودشان را می‌بینند
    if current_user.role in (UserRole.BRANCH_MANAGER, UserRole.SALES_AGENT):
        query = query.filter(Deal.branch_id == current_user.branch_id)

    if ownership:
        query = query.filter(Deal.ownership == ownership)
    if status_filter:
        query = query.filter(Deal.status == status_filter)

    deals = query.order_by(Deal.created_at.desc()).all()
    return [_serialize_deal(d, db) for d in deals]


@router.post("", response_model=DealOut, status_code=status.HTTP_201_CREATED)
def create_deal(
    payload: DealCreate,
    current_user: User = Depends(
        require_roles(
            UserRole.SALES_AGENT, UserRole.BRANCH_MANAGER, UserRole.EXECUTIVE_ADMIN
        )
    ),
    db: Session = Depends(get_db),
):
    branch_id = current_user.branch_id
    if payload.car_id:
        car = db.query(Car).filter(Car.id == payload.car_id).first()
        if not car:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="خودروی انتخاب‌شده یافت نشد.",
            )
        if not branch_id:
            branch_id = car.branch_id

    if not branch_id and current_user.role == UserRole.EXECUTIVE_ADMIN:
        first_branch = db.query(Branch).first()
        branch_id = first_branch.id if first_branch else None

    if not branch_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="شعبه پرونده مشخص نیست.",
        )

    deal = Deal(
        car_id=payload.car_id,
        manual_car_title=(
            payload.manual_car_title.strip() if payload.manual_car_title else None
        ),
        branch_id=branch_id,
        sales_agent_id=current_user.id,
        customer_name=payload.customer_name.strip(),
        customer_national_id=(
            payload.customer_national_id.strip()
            if payload.customer_national_id
            else None
        ),
        customer_phone=payload.customer_phone.strip(),
        ownership=payload.ownership,
        sale_type=payload.sale_type,
        deal_type=payload.deal_type,
        total_amount=payload.total_amount,
        manufacturer_deposit_amount=(
            payload.manufacturer_deposit_amount
            if payload.deal_type.value == "solh"
            else None
        ),
    )
    db.add(deal)
    db.commit()
    db.refresh(deal)
    return _serialize_deal(deal, db)


@router.post("/{deal_id}/documents", response_model=DealDocumentOut)
async def upload_deal_document(
    deal_id: int,
    doc_type: str = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(
        require_roles(
            UserRole.SALES_AGENT, UserRole.BRANCH_MANAGER, UserRole.EXECUTIVE_ADMIN
        )
    ),
    db: Session = Depends(get_db),
):
    deal = db.query(Deal).filter(Deal.id == deal_id).first()
    if not deal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="پرونده فروش یافت نشد."
        )

    if (
        current_user.role != UserRole.EXECUTIVE_ADMIN
        and deal.branch_id != current_user.branch_id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="شما فقط مجاز به بارگذاری مدرک برای پرونده‌های شعبه خود هستید.",
        )

    saved_path = await save_compressed_webp(file, subfolder=f"deals/{deal.id}")
    doc = DealDocument(
        deal_id=deal.id,
        doc_type=doc_type.strip(),
        file_path=saved_path,
    )
    db.add(doc)

    if deal.status == DealStatus.DEFECTIVE:
        deal.status = DealStatus.PENDING
        deal.defect_reason = None

    db.commit()
    db.refresh(doc)
    return DealDocumentOut.model_validate(doc)


@router.patch("/{deal_id}/review", response_model=DealOut)
def review_deal(
    deal_id: int,
    payload: DealReviewUpdate,
    _: User = Depends(
        require_roles(UserRole.SALES_ACCOUNTANT, UserRole.EXECUTIVE_ADMIN)
    ),
    db: Session = Depends(get_db),
):
    deal = (
        db.query(Deal)
        .options(
            joinedload(Deal.documents),
            joinedload(Deal.branch),
            joinedload(Deal.sales_agent),
        )
        .filter(Deal.id == deal_id)
        .first()
    )
    if not deal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="پرونده فروش یافت نشد."
        )

    deal.status = payload.status
    deal.defect_reason = (
        payload.defect_reason.strip() if payload.status == DealStatus.DEFECTIVE else None
    )
    db.commit()
    db.refresh(deal)
    return _serialize_deal(deal, db)
