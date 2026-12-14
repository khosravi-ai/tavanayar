import enum
from datetime import datetime, timezone
from sqlalchemy import (
    BigInteger,
    Boolean,
    Column,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from app.db.database import Base


class UserRole(str, enum.Enum):
    BRANCH_MANAGER = "branch_manager"
    SALES_AGENT = "sales_agent"
    SALES_ACCOUNTANT = "sales_accountant"
    EXECUTIVE_ADMIN = "executive_admin"


class OwnershipType(str, enum.Enum):
    TAVANA_KHODRO = "tavana_khodro"  # پیش‌فرض (حقوقی)
    GHASEMPOUR = "ghasempour"        # آقای قاسم‌پور (حقیقی)


class SaleType(str, enum.Enum):
    CORPORATE = "corporate"          # سازمانی
    NON_CORPORATE = "non_corporate"  # غیرسازمانی
    LEASING = "leasing"              # لیزینگ
    VOUCHER = "voucher"              # حواله


class DealType(str, enum.Enum):
    NORMAL = "normal"                # عادی
    SOLH = "solh"                    # صلح


class InventoryType(str, enum.Enum):
    PHYSICAL = "physical"            # فیزیکی در نمایشگاه
    CONSIGNMENT = "consignment"      # امانی
    PRESALE = "presale"              # حواله‌ای / پیش‌فروش
    INFORMATIONAL = "informational"  # صرفاً اطلاعاتی


class CarStatus(str, enum.Enum):
    AVAILABLE = "available"              # موجود
    IN_NEGOTIATION = "in_negotiation"    # در حال معامله
    SOLD = "sold"                        # فروخته شد


class DealStatus(str, enum.Enum):
    PENDING = "pending"              # در انتظار بررسی
    APPROVED = "approved"            # تأیید شده
    DEFECTIVE = "defective"          # نقص مدرک


class Branch(Base):
    __tablename__ = "branches"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)
    city = Column(String(60), nullable=False)
    phone = Column(String(20), nullable=True)
    address = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    users = relationship("User", back_populates="branch")
    cars = relationship("Car", back_populates="branch")
    deals = relationship("Deal", back_populates="branch")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(60), unique=True, index=True, nullable=False)
    full_name = Column(String(120), nullable=False)
    phone = Column(String(20), nullable=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    branch_id = Column(Integer, ForeignKey("branches.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    branch = relationship("Branch", back_populates="users")
    cars = relationship("Car", back_populates="responsible_user")
    deals = relationship("Deal", back_populates="sales_agent")


class Car(Base):
    __tablename__ = "cars"

    id = Column(Integer, primary_key=True, index=True)
    branch_id = Column(Integer, ForeignKey("branches.id"), nullable=False)
    responsible_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    brand = Column(String(80), nullable=False, index=True)
    model = Column(String(80), nullable=False, index=True)
    year = Column(Integer, nullable=False, index=True)
    color = Column(String(40), nullable=True)
    mileage = Column(Integer, default=0)
    price = Column(BigInteger, nullable=False)

    ownership = Column(
        Enum(OwnershipType),
        default=OwnershipType.TAVANA_KHODRO,
        nullable=False,
    )
    sale_type = Column(Enum(SaleType), default=SaleType.NON_CORPORATE, nullable=False)
    inventory_type = Column(
        Enum(InventoryType), default=InventoryType.PHYSICAL, nullable=False
    )
    status = Column(
        Enum(CarStatus), default=CarStatus.AVAILABLE, nullable=False, index=True
    )

    # فیلدهای محرمانه (در حالت Presentation Mode مخفی می‌شوند)
    consignment_owner_phone = Column(String(20), nullable=True)
    internal_notes = Column(Text, nullable=True)

    public_description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    branch = relationship("Branch", back_populates="cars")
    responsible_user = relationship("User", back_populates="cars")
    images = relationship(
        "CarImage", back_populates="car", cascade="all, delete-orphan"
    )
    inspection = relationship(
        "Inspection", back_populates="car", uselist=False, cascade="all, delete-orphan"
    )


class CarImage(Base):
    __tablename__ = "car_images"

    id = Column(Integer, primary_key=True, index=True)
    car_id = Column(Integer, ForeignKey("cars.id"), nullable=False)
    file_path = Column(String(255), nullable=False)
    is_cover = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    car = relationship("Car", back_populates="images")


class Inspection(Base):
    __tablename__ = "inspections"

    id = Column(Integer, primary_key=True, index=True)
    car_id = Column(Integer, ForeignKey("cars.id"), unique=True, nullable=False)
    body_status = Column(String(150), nullable=False)
    chassis_status = Column(String(150), nullable=False)
    engine_gearbox_status = Column(String(150), nullable=False)
    notes = Column(Text, nullable=True)
    report_image_path = Column(String(255), nullable=True)
    inspected_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    car = relationship("Car", back_populates="inspection")


class Deal(Base):
    __tablename__ = "deals"

    id = Column(Integer, primary_key=True, index=True)
    car_id = Column(Integer, ForeignKey("cars.id"), nullable=True)
    manual_car_title = Column(String(150), nullable=True)

    branch_id = Column(Integer, ForeignKey("branches.id"), nullable=False)
    sales_agent_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    customer_name = Column(String(120), nullable=False)
    customer_national_id = Column(String(20), nullable=True)
    customer_phone = Column(String(20), nullable=False)

    ownership = Column(
        Enum(OwnershipType),
        default=OwnershipType.TAVANA_KHODRO,
        nullable=False,
    )
    sale_type = Column(Enum(SaleType), nullable=False)
    deal_type = Column(Enum(DealType), default=DealType.NORMAL, nullable=False)

    total_amount = Column(BigInteger, nullable=False)
    manufacturer_deposit_amount = Column(BigInteger, nullable=True)

    status = Column(
        Enum(DealStatus), default=DealStatus.PENDING, nullable=False, index=True
    )
    defect_reason = Column(Text, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    branch = relationship("Branch", back_populates="deals")
    sales_agent = relationship("User", back_populates="deals")
    documents = relationship(
        "DealDocument", back_populates="deal", cascade="all, delete-orphan"
    )


class DealDocument(Base):
    __tablename__ = "deal_documents"

    id = Column(Integer, primary_key=True, index=True)
    deal_id = Column(Integer, ForeignKey("deals.id"), nullable=False)
    doc_type = Column(String(80), nullable=False)
    file_path = Column(String(255), nullable=False)
    uploaded_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    deal = relationship("Deal", back_populates="documents")
