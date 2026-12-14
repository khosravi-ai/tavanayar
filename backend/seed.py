import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.core.security import hash_password
from app.db.database import Base, SessionLocal, engine
from app.db.models import (
    Branch,
    Car,
    CarStatus,
    Deal,
    DealStatus,
    DealType,
    Inspection,
    InventoryType,
    OwnershipType,
    SaleType,
    User,
    UserRole,
)

DEFAULT_PASSWORD = hash_password("123456")

BRANCHES_SEED = [
    {"name": "شعبه MVM", "city": "شیراز", "phone": "07136280001"},
    {"name": "شعبه آفتاب خودرو", "city": "شیراز", "phone": "07136280002"},
    {"name": "شعبه پرشیا خودرو", "city": "تهران", "phone": "02188770003"},
    {"name": "شعبه تیگارد", "city": "تهران", "phone": "02188770004"},
    {"name": "شعبه مولتی برند", "city": "بندرعباس", "phone": "07633660005"},
    {"name": "شعبه لاماری", "city": "شیراز", "phone": "07136280006"},
]

USERS_SEED = [
    # شعبه MVM
    ("e.baneshi", "الهام بانشی", "09171000001", UserRole.BRANCH_MANAGER, "شعبه MVM"),
    ("a.zahraei", "عباس زهرائی", "09171000002", UserRole.SALES_AGENT, "شعبه MVM"),
    # شعبه آفتاب خودرو
    ("h.keymanesh", "حمیدرضا کی منش", "09171000003", UserRole.BRANCH_MANAGER, "شعبه آفتاب خودرو"),
    ("z.ghazali", "زهرا غزالی", "09171000004", UserRole.SALES_AGENT, "شعبه آفتاب خودرو"),
    ("a.bahalouei", "علی بهالوئی", "09171000005", UserRole.SALES_AGENT, "شعبه آفتاب خودرو"),
    # شعبه پرشیا خودرو
    ("m.yaghouti", "مریم یاقوتی", "09121000006", UserRole.BRANCH_MANAGER, "شعبه پرشیا خودرو"),
    ("s.safikhani", "سحر صفی خانی", "09121000007", UserRole.SALES_AGENT, "شعبه پرشیا خودرو"),
    # شعبه تیگارد
    ("f.ayoubi", "فرزاد ایوبی", "09121000008", UserRole.BRANCH_MANAGER, "شعبه تیگارد"),
    ("a.raeisi", "احمد رئیسی", "09121000009", UserRole.SALES_AGENT, "شعبه تیگارد"),
    # شعبه مولتی برند
    ("g.aliani", "گلنوش علیانی", "09171000010", UserRole.BRANCH_MANAGER, "شعبه مولتی برند"),
    ("m.movahednia", "ملیکا موحد نیا", "09171000011", UserRole.SALES_AGENT, "شعبه مولتی برند"),
    # شعبه لاماری
    ("a.masoudi", "آرش مسعودی", "09171000012", UserRole.BRANCH_MANAGER, "شعبه لاماری"),
    ("z.mousavinejad", "سیده زهرا موسوی نژاد", "09171000013", UserRole.SALES_AGENT, "شعبه لاماری"),
    # نقش‌های ستادی (دفتر مرکزی)
    ("accountant", "حسابدار فروش مرکزی", "09170000014", UserRole.SALES_ACCOUNTANT, None),
    ("admin", "مدیریت ارشد مجموعه", "09170000015", UserRole.EXECUTIVE_ADMIN, None),
]

DEMO_CARS = [
    ("شعبه MVM", "e.baneshi", "ام‌وی‌ام (MVM)", "X55", 1404, "سفید", 0, 1620000000, OwnershipType.TAVANA_KHODRO, SaleType.NON_CORPORATE, InventoryType.PHYSICAL, CarStatus.AVAILABLE, "صفر کیلومتر، تحویل فوری از نمایشگاه", "سند آزاد، آماده انتقال"),
    ("شعبه MVM", "e.baneshi", "فونیکس (Fownix)", "FX", 1404, "مشکی", 1200, 2380000000, OwnershipType.TAVANA_KHODRO, SaleType.LEASING, InventoryType.PHYSICAL, CarStatus.AVAILABLE, "فول آپشن پریمیوم، بدون خط و خش", "امکان فروش لیزینگی تا ۵۰ درصد"),
    ("شعبه آفتاب خودرو", "h.keymanesh", "تویوتا (Toyota)", "کرولا کراس", 2024, "سفید صدفی", 0, 4650000000, OwnershipType.GHASEMPOUR, SaleType.NON_CORPORATE, InventoryType.PHYSICAL, CarStatus.AVAILABLE, "هیبرید وارداتی، گارانتی فعال", "کف قیمت نهایی ۴.۵۸۰ میلیارد"),
    ("شعبه آفتاب خودرو", "h.keymanesh", "هیوندای (Hyundai)", "توسان", 2024, "نوک‌مدادی", 3500, 5200000000, OwnershipType.TAVANA_KHODRO, SaleType.CORPORATE, InventoryType.PHYSICAL, CarStatus.IN_NEGOTIATION, "سقف پانوراما، رادار کامل", "در حال مذاکره با خریدار سازمانی"),
    ("شعبه پرشیا خودرو", "m.yaghouti", "بی‌ام‌و (BMW)", "iX1", 2024, "سفید", 0, 7900000000, OwnershipType.TAVANA_KHODRO, SaleType.NON_CORPORATE, InventoryType.PHYSICAL, CarStatus.AVAILABLE, "تمام برقی، پلاک شده آماده تحویل", "موجود در پارکینگ VIP تهران"),
    ("شعبه پرشیا خودرو", "m.yaghouti", "آئودی (Audi)", "Q4", 2024, "آبی متالیک", 0, 8400000000, OwnershipType.GHASEMPOUR, SaleType.VOUCHER, InventoryType.PRESALE, CarStatus.AVAILABLE, "پیش‌فروش با موعد تحویل ۴۵ روزه", "حواله قطعی شرکتی"),
    ("شعبه تیگارد", "f.ayoubi", "لوکانو (Lucano)", "لوکانو L7", 1404, "سبز زیتونی", 0, 2950000000, OwnershipType.TAVANA_KHODRO, SaleType.NON_CORPORATE, InventoryType.PHYSICAL, CarStatus.AVAILABLE, "دو دیفرانسیل، صفر کیلومتر", None),
    ("شعبه تیگارد", "f.ayoubi", "بی‌وای‌دی (BYD)", "سانگ پلاس", 2024, "خاکستری", 2100, 4850000000, OwnershipType.TAVANA_KHODRO, SaleType.NON_CORPORATE, InventoryType.CONSIGNMENT, CarStatus.AVAILABLE, "پلاگین هیبرید، بسیار تمیز", "کمیسیون توافقی ۱.۵ درصد"),
    ("شعبه مولتی برند", "g.aliani", "کیا (Kia)", "اسپورتیج", 2024, "سفید", 0, 5400000000, OwnershipType.GHASEMPOUR, SaleType.NON_CORPORATE, InventoryType.PHYSICAL, CarStatus.SOLD, "فول وارداتی بندرعباس", "فروخته شده در هفته جاری"),
    ("شعبه مولتی برند", "g.aliani", "نیسان (Nissan)", "سیلفی", 2024, "نقره‌ای", 4000, 3950000000, OwnershipType.TAVANA_KHODRO, SaleType.LEASING, InventoryType.PHYSICAL, CarStatus.AVAILABLE, "کم‌مصرف هیبرید، سرویس اولیه انجام شده", None),
    ("شعبه لاماری", "a.masoudi", "لاماری (Lamari)", "لاماری ایما", 1404, "مشکی", 0, 2120000000, OwnershipType.TAVANA_KHODRO, SaleType.NON_CORPORATE, InventoryType.PHYSICAL, CarStatus.AVAILABLE, "تحویل روز، بیمه بدنه یکساله", None),
    ("شعبه لاماری", "a.masoudi", "لاماری (Lamari)", "لاماری هیبرید", 1404, "سفید", 500, 2680000000, OwnershipType.TAVANA_KHODRO, SaleType.CORPORATE, InventoryType.INFORMATIONAL, CarStatus.AVAILABLE, "ثبت اطلاعاتی جهت سفارش سازمانی", "موجودی در انبار مرکزی"),
]


def seed_demo_data(db):
    if db.query(Car).count() > 0:
        return

    branches = {b.name: b for b in db.query(Branch).all()}
    users = {u.username: u for u in db.query(User).all()}

    created_cars = []
    for row in DEMO_CARS:
        (
            b_name, uname, brand, model, year, color, mileage, price,
            ownership, sale_type, inv_type, car_status, desc, internal_note,
        ) = row
        car = Car(
            branch_id=branches[b_name].id,
            responsible_user_id=users[uname].id,
            brand=brand,
            model=model,
            year=year,
            color=color,
            mileage=mileage,
            price=price,
            ownership=ownership,
            sale_type=sale_type,
            inventory_type=inv_type,
            status=car_status,
            consignment_owner_phone=(
                "09123456789" if inv_type == InventoryType.CONSIGNMENT else None
            ),
            internal_notes=internal_note,
            public_description=desc,
        )
        db.add(car)
        db.flush()

        db.add(
            Inspection(
                car_id=car.id,
                body_status="کاملاً بی‌رنگ و بدون لیسه‌گیری",
                chassis_status="سالم و پلمپ کارخانه",
                engine_gearbox_status="سالم بدون ارور دیاگ",
                notes="تأیید شده توسط کارشناس فنی شعبه",
            )
        )
        created_cars.append(car)

    demo_deals = [
        Deal(
            car_id=created_cars[8].id,
            branch_id=branches["شعبه مولتی برند"].id,
            sales_agent_id=users["m.movahednia"].id,
            customer_name="رضا کریمی",
            customer_national_id="2291234567",
            customer_phone="09171112233",
            ownership=OwnershipType.GHASEMPOUR,
            sale_type=SaleType.NON_CORPORATE,
            deal_type=DealType.NORMAL,
            total_amount=5400000000,
            status=DealStatus.APPROVED,
        ),
        Deal(
            car_id=created_cars[0].id,
            branch_id=branches["شعبه MVM"].id,
            sales_agent_id=users["a.zahraei"].id,
            customer_name="مهدی رضایی",
            customer_national_id="2289876543",
            customer_phone="09172223344",
            ownership=OwnershipType.TAVANA_KHODRO,
            sale_type=SaleType.NON_CORPORATE,
            deal_type=DealType.NORMAL,
            total_amount=1620000000,
            status=DealStatus.PENDING,
        ),
        Deal(
            car_id=created_cars[5].id,
            branch_id=branches["شعبه پرشیا خودرو"].id,
            sales_agent_id=users["s.safikhani"].id,
            customer_name="سارا محمدی",
            customer_national_id="0071239876",
            customer_phone="09123334455",
            ownership=OwnershipType.GHASEMPOUR,
            sale_type=SaleType.VOUCHER,
            deal_type=DealType.SOLH,
            total_amount=8400000000,
            manufacturer_deposit_amount=6200000000,
            status=DealStatus.DEFECTIVE,
            defect_reason="تصویر فیش واریزی مرحله دوم ناخوانا است و کپی صفحه اول شناسنامه پیوست نشده.",
        ),
        Deal(
            car_id=created_cars[10].id,
            branch_id=branches["شعبه لاماری"].id,
            sales_agent_id=users["z.mousavinejad"].id,
            customer_name="امیرحسین نادری",
            customer_national_id="2295556677",
            customer_phone="09174445566",
            ownership=OwnershipType.TAVANA_KHODRO,
            sale_type=SaleType.LEASING,
            deal_type=DealType.NORMAL,
            total_amount=2120000000,
            status=DealStatus.DEFECTIVE,
            defect_reason="امضای خریدار در ذیل صفحه دوم مبایعه‌نامه ثبت نشده است.",
        ),
        Deal(
            manual_car_title="هیوندای النترا 2024 سفید (سفارش ویژه)",
            branch_id=branches["شعبه آفتاب خودرو"].id,
            sales_agent_id=users["z.ghazali"].id,
            customer_name="شرکت توسعه صنعت پارس",
            customer_national_id="10530123456",
            customer_phone="09175556677",
            ownership=OwnershipType.TAVANA_KHODRO,
            sale_type=SaleType.CORPORATE,
            deal_type=DealType.SOLH,
            total_amount=4300000000,
            manufacturer_deposit_amount=3100000000,
            status=DealStatus.APPROVED,
        ),
    ]
    db.add_all(demo_deals)
    db.commit()
    print("✅ ۱۲ خودروی دمو و ۵ پرونده فروش با موفقیت ایجاد شدند.")


def run_seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        branch_map: dict[str, Branch] = {}
        for item in BRANCHES_SEED:
            branch = db.query(Branch).filter(Branch.name == item["name"]).first()
            if not branch:
                branch = Branch(**item)
                db.add(branch)
                db.flush()
            branch_map[branch.name] = branch

        for username, full_name, phone, role, branch_name in USERS_SEED:
            exists = db.query(User).filter(User.username == username).first()
            if not exists:
                user = User(
                    username=username,
                    full_name=full_name,
                    phone=phone,
                    password_hash=DEFAULT_PASSWORD,
                    role=role,
                    branch_id=branch_map[branch_name].id if branch_name else None,
                )
                db.add(user)

        db.commit()
        print("✅ شعب و پرسنل اولیه با موفقیت ثبت شدند.")
        seed_demo_data(db)
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
