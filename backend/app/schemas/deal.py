from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, model_validator
from app.db.models import DealStatus, DealType, OwnershipType, SaleType


class DealCreate(BaseModel):
    car_id: int | None = None
    manual_car_title: str | None = None
    customer_name: str = Field(..., min_length=2, max_length=120)
    customer_national_id: str | None = Field(default=None, max_length=20)
    customer_phone: str = Field(..., min_length=8, max_length=20)
    ownership: OwnershipType = OwnershipType.TAVANA_KHODRO
    sale_type: SaleType = SaleType.NON_CORPORATE
    deal_type: DealType = DealType.NORMAL
    total_amount: int = Field(..., gt=0)
    manufacturer_deposit_amount: int | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def validate_car_and_solh(self):
        if not self.car_id and not (
            self.manual_car_title and self.manual_car_title.strip()
        ):
            raise ValueError(
                "باید خودرو را از لیست انتخاب کنید یا عنوان خودرو را به صورت دستی وارد نمایید."
            )
        if self.deal_type == DealType.SOLH and self.manufacturer_deposit_amount is None:
            raise ValueError(
                "در معامله صلح، وارد کردن مبلغ واریزی به شرکت مادر/خودروساز الزامی است."
            )
        return self


class DealReviewUpdate(BaseModel):
    status: DealStatus
    defect_reason: str | None = None

    @model_validator(mode="after")
    def validate_defect_reason(self):
        if self.status == DealStatus.DEFECTIVE and not (
            self.defect_reason and self.defect_reason.strip()
        ):
            raise ValueError("در صورت اعلام نقص مدرک، نوشتن علت نقص الزامی است.")
        return self


class DealDocumentOut(BaseModel):
    id: int
    doc_type: str
    file_path: str
    uploaded_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DealOut(BaseModel):
    id: int
    car_id: int | None = None
    car_title: str
    branch_id: int
    branch_name: str
    sales_agent_name: str
    customer_name: str
    customer_national_id: str | None = None
    customer_phone: str
    ownership: OwnershipType
    sale_type: SaleType
    deal_type: DealType
    total_amount: int
    manufacturer_deposit_amount: int | None = None
    status: DealStatus
    defect_reason: str | None = None
    documents: list[DealDocumentOut] = []
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
