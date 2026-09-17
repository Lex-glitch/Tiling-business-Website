from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import logging
import uuid
import asyncio
import bcrypt
import jwt
import resend
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Annotated

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, BackgroundTasks
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict

# Mongo
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Resend
resend.api_key = os.environ.get("RESEND_API_KEY", "")
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
NOTIFY_EMAIL = os.environ.get("NOTIFY_EMAIL", "")


def _esc(v: Optional[str]) -> str:
    return (v or "").replace("<", "&lt;").replace(">", "&gt;")


def _send_inquiry_email(inq: dict) -> None:
    """Synchronous send — invoked via asyncio.to_thread."""
    if not resend.api_key or not NOTIFY_EMAIL:
        logging.info("Resend not configured; skipping email notification")
        return
    services_html = ", ".join(inq.get("services") or []) or "—"
    phone = inq.get("phone") or "—"
    html = f"""
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-family: Arial, Helvetica, sans-serif; background:#F8F9FA; padding:24px;">
      <tr><td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="background:#FFFFFF; border:1px solid #E2E8F0;">
          <tr><td style="background:#0F2A5C; padding:24px; color:#FFFFFF;">
            <div style="font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#E25A1C;">Groove &amp; Grout · New Enquiry</div>
            <div style="font-size:22px; font-weight:600; margin-top:6px;">{_esc(inq.get('name'))}</div>
          </td></tr>
          <tr><td style="padding:24px; color:#0F2A5C;">
            <p style="margin:0 0 8px 0;"><strong>Email:</strong> <a href="mailto:{_esc(inq.get('email'))}">{_esc(inq.get('email'))}</a></p>
            <p style="margin:0 0 8px 0;"><strong>Phone:</strong> {_esc(phone)}</p>
            <p style="margin:0 0 8px 0;"><strong>Services:</strong> {_esc(services_html)}</p>
            <p style="margin:16px 0 8px 0;"><strong>Message:</strong></p>
            <p style="margin:0; white-space:pre-wrap; color:#334155;">{_esc(inq.get('message'))}</p>
          </td></tr>
          <tr><td style="padding:16px 24px; background:#F8F9FA; color:#64748B; font-size:12px;">
            Received {inq.get('created_at', '')}
          </td></tr>
        </table>
      </td></tr>
    </table>
    """
    try:
        resend.Emails.send({
            "from": f"Groove & Grout <{SENDER_EMAIL}>",
            "to": [NOTIFY_EMAIL],
            "reply_to": inq.get("email"),
            "subject": f"New enquiry — {inq.get('name')}",
            "html": html,
        })
        logging.info(f"Inquiry email sent to {NOTIFY_EMAIL}")
    except Exception as e:
        logging.error(f"Failed to send inquiry email: {e}")


async def send_inquiry_email_async(inq: dict) -> None:
    await asyncio.to_thread(_send_inquiry_email, inq)

# JWT
JWT_ALGORITHM = "HS256"
JWT_EXP_DAYS = 7

def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

def create_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=JWT_EXP_DAYS),
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


# App
app = FastAPI()
api_router = APIRouter(prefix="/api")


# -------- Models --------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LoginResponse(BaseModel):
    token: str
    email: str
    name: str

class GalleryImage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    category: str
    image_url: str  # data URL (base64) or external URL
    media_type: str = "image"  # "image" or "video"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class GalleryCreate(BaseModel):
    title: str
    category: str
    image_url: str
    media_type: Optional[str] = "image"

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    rating: int = Field(ge=1, le=5)
    comment: str
    location: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ReviewCreate(BaseModel):
    name: str
    rating: int = Field(ge=1, le=5)
    comment: str
    location: Optional[str] = None

class ContactInquiry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: Optional[str] = None
    services: List[str] = Field(default_factory=list)
    message: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    read: bool = False

class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    services: List[str] = Field(default_factory=list)
    message: str


# -------- Auth dependency --------
async def get_current_admin(request: Request) -> dict:
    auth_header = request.headers.get("Authorization", "")
    token = None
    if auth_header.startswith("Bearer "):
        token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"email": payload.get("email")}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# -------- Auth routes --------
@api_router.post("/auth/login", response_model=LoginResponse)
async def login(body: LoginRequest):
    email = body.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(str(user.get("id", email)), email)
    return LoginResponse(token=token, email=email, name=user.get("name", "Admin"))

@api_router.get("/auth/me")
async def me(current=Depends(get_current_admin)):
    return current


# -------- Gallery --------
@api_router.get("/gallery", response_model=List[GalleryImage])
async def list_gallery():
    docs = await db.gallery.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs

@api_router.post("/gallery", response_model=GalleryImage)
async def create_gallery(body: GalleryCreate, _=Depends(get_current_admin)):
    img = GalleryImage(**body.model_dump())
    await db.gallery.insert_one(img.model_dump())
    return img

@api_router.delete("/gallery/{image_id}")
async def delete_gallery(image_id: str, _=Depends(get_current_admin)):
    res = await db.gallery.delete_one({"id": image_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"ok": True}


# -------- Reviews --------
@api_router.get("/reviews", response_model=List[Review])
async def list_reviews():
    docs = await db.reviews.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs

@api_router.post("/reviews", response_model=Review)
async def create_review(body: ReviewCreate):
    rv = Review(**body.model_dump())
    await db.reviews.insert_one(rv.model_dump())
    return rv

@api_router.delete("/reviews/{review_id}")
async def delete_review(review_id: str, _=Depends(get_current_admin)):
    res = await db.reviews.delete_one({"id": review_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"ok": True}


# -------- Contact --------
@api_router.post("/contact", response_model=ContactInquiry)
async def create_contact(body: ContactCreate, background: BackgroundTasks):
    inq = ContactInquiry(**body.model_dump())
    await db.contacts.insert_one(inq.model_dump())
    background.add_task(send_inquiry_email_async, inq.model_dump())
    return inq

@api_router.get("/contact", response_model=List[ContactInquiry])
async def list_contact(_=Depends(get_current_admin)):
    docs = await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs

@api_router.patch("/contact/{inq_id}/read")
async def mark_read(inq_id: str, _=Depends(get_current_admin)):
    await db.contacts.update_one({"id": inq_id}, {"$set": {"read": True}})
    return {"ok": True}

@api_router.delete("/contact/{inq_id}")
async def delete_contact(inq_id: str, _=Depends(get_current_admin)):
    res = await db.contacts.delete_one({"id": inq_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"ok": True}


@api_router.get("/")
async def root():
    return {"app": "Groove & Grout API", "status": "ok"}


# -------- Startup --------
@app.on_event("startup")
async def startup_event():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@example.com").lower().strip()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    # Wipe any stale admin rows first so config in .env is the single source of truth
    await db.users.delete_many({"role": "admin"})
    await db.users.insert_one({
        "id": str(uuid.uuid4()),
        "email": admin_email,
        "password_hash": hash_password(admin_password),
        "name": "Groove & Grout Admin",
        "role": "admin",
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    logging.info(f"Admin user seeded/refreshed: {admin_email}")
    await db.users.create_index("email", unique=True)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
