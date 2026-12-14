from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload
from app.api.deps import get_current_user, require_roles
from app.core.constants import CAR_BRANDS_MODELS
from app.db.database import get_db
from app.db.models import (
    Branch,
    Car,
    CarImage,
    CarStatus,
    Inspection,
    InventoryType,
    OwnershipType,
    SaleType,
    User,
    UserRole,
)
from app.schemas.car import (
    CarCreate,
    CarImageOut,
    CarOut,
    CarStatusUpdate,
    InspectionOut,
)
from app.utils.image_processor import save_compressed_webp

router = APIRouter(prefix="/cars", tags=["مدیریت خودرو و کاتالوگ"])


def _serialize_car(car: Car) -> CarOut:
    return CarOut(
        id=car.id,
        branch_id=car.branch_id,
        branch_name=car.branch.name if car.branch else "-",
        branch_city=car.branch.city if car.branch else None,
        branch_phone=car.branch.phone if car.branch else None,
        responsible_user_name=(
            car.responsible_user.full_name if car.responsible_user else "-"
        ),
        responsible_user_phone=(
            car.responsible_user.phone if car.responsible_user else None
        ),
        brand=car.brand,
        model=car.model,
        year=car.year,
        color=car.color,
        mileage=car.mileage,
        price=car.price,
        ownership=car.ownership,
        sale_type=car.sale_type,
        inventory_type=car.inventory_type,
        status=car.status,
        consignment_owner_phone=car.consignment_owner_phone,
        internal_notes=car.internal_notes,
        public_description=car.public_description,
        images=[CarImageOut.model_validate(img) for img in car.images],
        inspection=(
            InspectionOut.model_validate(car.inspection) if car.inspection else None
        ),
        created_at=car.created_at,
    )


def _get_car_for_branch_write(car_id: int, current_user: User, db: Session) -> Car:
    car = (
        db.query(Car)
        .options(
            joinedload(Car.images),
            joinedload(Car.inspection),
            joinedload(Car.branch),
            joinedload(Car.responsible_user),
        )
        .filter(Car.id == car_id)
        .first()
    )
    if not car:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="خودرو یافت نشد."
        )
    if (
        current_user.role != UserRole.EXECUTIVE_ADMIN
        and car.branch_id != current_user.branch_id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="شما فقط مجاز به ویرایش خودروهای شعبه خود هستید.",
        )
    return car


@router.get("/meta")
def get_car_metadata(_: User = Depends(get_current_user), db: Session = Depends(get_db)):
    branches = db.query(Branch).order_by(Branch.id.asc()).all()
    return {
        "brands_models": CAR_BRANDS_MODELS,
        "branches": [{"id": b.id, "name": b.name, "city": b.city} for b in branches],
        "ownership_options": [
            {"value": "tavana_khodro", "label": "توانا خودرو (حقوقی)"},
            {"value": "ghasempour", "label": "آقای قاسم‌پور (حقیقی)"},
        ],
        "sale_type_options": [
            {"value": "non_corporate", "label": "غیرسازمانی"},
            {"value": "corporate", "label": "سازمانی"},
            {"value": "leasing", "label": "لیزینگ"},
            {"value": "voucher", "label": "حواله"},
        ],
        "inventory_type_options": [
            {"value": "physical", "label": "فیزیکی در نمایشگاه"},
            {"value": "consignment", "label": "امانی"},
            {"value": "presale", "label": "حواله‌ای / پیش‌فروش"},
            {"value": "informational", "label": "صرفاً اطلاعاتی"},
        ],
        "status_options": [
            {"value": "available", "label": "موجود"},
            {"value": "in_negotiation", "label": "در حال معامله"},
            {"value": "sold", "label": "فروخته شد"},
        ],
    }


@router.get("/my-branch", response_model=list[CarOut])
def list_branch_cars(
    current_user: User = Depends(
        require_roles(UserRole.BRANCH_MANAGER, UserRole.EXECUTIVE_ADMIN)
    ),
    db: Session = Depends(get_db),
):
    query = db.query(Car).options(
        joinedload(Car.images),
        joinedload(Car.inspection),
        joinedload(Car.branch),
        joinedload(Car.responsible_user),
    )
    if current_user.role != UserRole.EXECUTIVE_ADMIN:
        query = query.filter(Car.branch_id == current_user.branch_id)

    cars = query.order_by(Car.created_at.desc()).all()
    return [_serialize_car(car) for car in cars]


@router.get("/catalog", response_model=list[CarOut])
def get_cars_catalog(
    q: str | None = None,
    brand: str | None = None,
    model: str | None = None,
    min_price: int | None = None,
    max_price: int | None = None,
    min_year: int | None = None,
    max_year: int | None = None,
    sale_type: SaleType | None = None,
    inventory_type: InventoryType | None = None,
    ownership: OwnershipType | None = None,
    car_status: CarStatus | None = Query(default=None, alias="status"),
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Car).options(
        joinedload(Car.images),
        joinedload(Car.inspection),
        joinedload(Car.branch),
        joinedload(Car.responsible_user),
    )

    if q and q.strip():
        term = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Car.brand.ilike(term),
                Car.model.ilike(term),
                Car.color.ilike(term),
                Car.public_description.ilike(term),
            )
        )
    if brand:
        query = query.filter(Car.brand == brand)
    if model:
        query = query.filter(Car.model == model)
    if min_price is not None:
        query = query.filter(Car.price >= min_price)
    if max_price is not None:
        query = query.filter(Car.price <= max_price)
    if min_year is not None:
        query = query.filter(Car.year >= min_year)
    if max_year is not None:
        query = query.filter(Car.year <= max_year)
    if sale_type:
        query = query.filter(Car.sale_type == sale_type)
    if inventory_type:
        query = query.filter(Car.inventory_type == inventory_type)
    if ownership:
        query = query.filter(Car.ownership == ownership)
    if car_status:
        query = query.filter(Car.status == car_status)

    cars = query.order_by(Car.created_at.desc()).all()
    return [_serialize_car(car) for car in cars]


@router.post("", response_model=CarOut, status_code=status.HTTP_201_CREATED)
def create_car(
    payload: CarCreate,
    current_user: User = Depends(
        require_roles(UserRole.BRANCH_MANAGER, UserRole.EXECUTIVE_ADMIN)
    ),
    db: Session = Depends(get_db),
):
    target_branch_id = (
        payload.branch_id
        if current_user.role == UserRole.EXECUTIVE_ADMIN and payload.branch_id
        else current_user.branch_id
    )
    if not target_branch_id:
        first_branch = db.query(Branch).first()
        target_branch_id = first_branch.id if first_branch else None

    if not target_branch_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="شعبه خودرو مشخص نشده است.",
        )

    car = Car(
        branch_id=target_branch_id,
        responsible_user_id=current_user.id,
        brand=payload.brand.strip(),
        model=payload.model.strip(),
        year=payload.year,
        color=payload.color.strip() if payload.color else None,
        mileage=payload.mileage,
        price=payload.price,
        ownership=payload.ownership,
        sale_type=payload.sale_type,
        inventory_type=payload.inventory_type,
        consignment_owner_phone=payload.consignment_owner_phone,
        internal_notes=payload.internal_notes,
        public_description=payload.public_description,
    )
    db.add(car)
    db.commit()
    db.refresh(car)
    return _serialize_car(car)


@router.get("/{car_id}", response_model=CarOut)
def get_car_detail(
    car_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    car = (
        db.query(Car)
        .options(
            joinedload(Car.images),
            joinedload(Car.inspection),
            joinedload(Car.branch),
            joinedload(Car.responsible_user),
        )
        .filter(Car.id == car_id)
        .first()
    )
    if not car:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="خودرو یافت نشد."
        )
    return _serialize_car(car)


@router.post("/{car_id}/images", response_model=list[CarImageOut])
async def upload_car_images(
    car_id: int,
    files: list[UploadFile] = File(...),
    current_user: User = Depends(
        require_roles(UserRole.BRANCH_MANAGER, UserRole.EXECUTIVE_ADMIN)
    ),
    db: Session = Depends(get_db),
):
    car = _get_car_for_branch_write(car_id, current_user, db)
    if not files:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="حداقل یک تصویر انتخاب کنید.",
        )

    has_cover = any(img.is_cover for img in car.images)
    created_images = []

    for idx, file in enumerate(files):
        saved_path = await save_compressed_webp(file, subfolder="cars")
        img = CarImage(
            car_id=car.id,
            file_path=saved_path,
            is_cover=(not has_cover and idx == 0),
        )
        db.add(img)
        created_images.append(img)

    db.commit()
    for img in created_images:
        db.refresh(img)
    return [CarImageOut.model_validate(img) for img in created_images]


@router.put("/{car_id}/inspection", response_model=InspectionOut)
async def upsert_car_inspection(
    car_id: int,
    body_status: str = Form(...),
    chassis_status: str = Form(...),
    engine_gearbox_status: str = Form(...),
    notes: str | None = Form(None),
    report_image: UploadFile | None = File(None),
    current_user: User = Depends(
        require_roles(UserRole.BRANCH_MANAGER, UserRole.EXECUTIVE_ADMIN)
    ),
    db: Session = Depends(get_db),
):
    car = _get_car_for_branch_write(car_id, current_user, db)
    report_path = car.inspection.report_image_path if car.inspection else None

    if report_image and report_image.filename:
        report_path = await save_compressed_webp(report_image, subfolder="inspections")

    if car.inspection:
        car.inspection.body_status = body_status.strip()
        car.inspection.chassis_status = chassis_status.strip()
        car.inspection.engine_gearbox_status = engine_gearbox_status.strip()
        car.inspection.notes = notes.strip() if notes else None
        car.inspection.report_image_path = report_path
        inspection = car.inspection
    else:
        inspection = Inspection(
            car_id=car.id,
            body_status=body_status.strip(),
            chassis_status=chassis_status.strip(),
            engine_gearbox_status=engine_gearbox_status.strip(),
            notes=notes.strip() if notes else None,
            report_image_path=report_path,
        )
        db.add(inspection)

    db.commit()
    db.refresh(inspection)
    return InspectionOut.model_validate(inspection)


@router.patch("/{car_id}/status", response_model=CarOut)
def update_car_status(
    car_id: int,
    payload: CarStatusUpdate,
    current_user: User = Depends(
        require_roles(UserRole.BRANCH_MANAGER, UserRole.EXECUTIVE_ADMIN)
    ),
    db: Session = Depends(get_db),
):
    car = _get_car_for_branch_write(car_id, current_user, db)
    car.status = payload.status
    db.commit()
    db.refresh(car)
    return _serialize_car(car)
