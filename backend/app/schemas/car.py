from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field
from app.db.models import CarStatus, InventoryType, OwnershipType, SaleType


class CarCreate(BaseModel):
    brand: str = Field(..., min_length=1, max_length=80)
    model: str = Field(..., min_length=1, max_length=80)
    year: int = Field(..., ge=1380, le=2030)
    color: str | None = None
    mileage: int = Field(default=0, ge=0)
    price: int = Field(..., gt=0)
    ownership: OwnershipType = OwnershipType.TAVANA_KHODRO
    sale_type: SaleType = SaleType.NON_CORPORATE
    inventory_type: InventoryType = InventoryType.PHYSICAL
    consignment_owner_phone: str | None = None
    internal_notes: str | None = None
    public_description: str | None = None
    branch_id: int | None = None


class CarStatusUpdate(BaseModel):
    status: CarStatus


class CarImageOut(BaseModel):
    id: int
    file_path: str
    is_cover: bool

    model_config = ConfigDict(from_attributes=True)


class InspectionOut(BaseModel):
    id: int
    body_status: str
    chassis_status: str
    engine_gearbox_status: str
    notes: str | None = None
    report_image_path: str | None = None
    inspected_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CarOut(BaseModel):
    id: int
    branch_id: int
    branch_name: str
    branch_city: str | None = None
    branch_phone: str | None = None
    responsible_user_name: str
    responsible_user_phone: str | None = None
    brand: str
    model: str
    year: int
    color: str | None = None
    mileage: int
    price: int
    ownership: OwnershipType
    sale_type: SaleType
    inventory_type: InventoryType
    status: CarStatus
    consignment_owner_phone: str | None = None
    internal_notes: str | None = None
    public_description: str | None = None
    images: list[CarImageOut] = []
    inspection: InspectionOut | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
