from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr
from sqlalchemy import create_engine, Column, String, Float, Boolean, DateTime, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import mercadopago
import os
from dotenv import load_dotenv

load_dotenv()

# ==================== DATABASE SETUP ====================

DATABASE_URL = "sqlite:///./autoflow.db"
# Para PostgreSQL, use: DATABASE_URL = "postgresql://user:password@localhost/autoflowdb"

engine = create_engine(
    DATABASE_URL, 
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# ==================== DATABASE MODELS ====================

class UserDB(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    name = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class AutomationDB(Base):
    __tablename__ = "automations"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)
    title = Column(String)
    automation_type = Column(String)  # pessoal/empresarial
    complexity = Column(String)  # rapido/complexo
    os = Column(String)  # linux/windows
    language = Column(String)  # python/node/go/rust/java
    external_apis = Column(Boolean)  # tem APIs externas
    ai_feature = Column(String)  # none/basic/advanced/ml
    security_level = Column(String)  # basic/intermediate/advanced
    has_login = Column(Boolean)  # tem sistema de login
    database = Column(Boolean)
    price = Column(Float)
    preference_id = Column(String)  # Mercado Pago
    status = Column(String, default="pending")  # pending/completed/failed
    created_at = Column(DateTime, default=datetime.utcnow)

class SubscriptionDB(Base):
    __tablename__ = "subscriptions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)
    automation_id = Column(Integer)
    status = Column(String)  # active/inactive/expired
    payment_id = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime)

# Criar tabelas
Base.metadata.create_all(bind=engine)

# ==================== SECURITY ====================

SECRET_KEY = os.getenv("SECRET_KEY", "sua-chave-secreta-muito-segura-aqui-mudar-em-producao")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

class TokenData(BaseModel):
    email: str = "teste@teste.com"

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

async def get_current_user(token: str = None, db: Session = Depends(get_db)):
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token ausente")
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Token inválido")
    except JWTError:
        raise HTTPException(status_code=401, detail="Token expirado ou inválido")
    
    user = db.query(UserDB).filter(UserDB.email == email).first()
    if user is None:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    return user

# ==================== PYDANTIC MODELS ====================

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    created_at: datetime
    class Config:
        from_attributes = True

class AutomationConfig(BaseModel):
    automation_type: str  # pessoal/empresarial
    complexity: str  # rapido/complexo
    os: str  # linux/windows
    language: str  # python/node/go/rust/java
    external_apis: bool = False
    ai_feature: str = "none"  # none/basic/advanced/ml
    security_level: str = "basic"  # basic/intermediate/advanced
    has_login: bool = False
    database: bool = False
    email: EmailStr = None

class PreferenceRequest(BaseModel):
    config: AutomationConfig
    basePrice: float = 99.99

# ==================== FASTAPI APP ====================

app = FastAPI(title="AutoFlow SaaS API v2.0", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

mp = mercadopago.SDK(
    os.getenv("MP_ACCESS_TOKEN", "TEST-2383745520285943-041408-2e7ffbcedbc51d6b5d19a96d2e65d2ca-3334965683")
)

# ==================== PRICING LOGIC ====================

COMPLEXITY_MULTIPLIER = {"rapido": 1.0, "complexo": 1.2}
TYPE_MULTIPLIER = {"pessoal": 1.0, "empresarial": 1.5}
LANGUAGE_MULTIPLIER = {
    "python": 1.0,
    "node": 1.1,
    "go": 1.2,
    "rust": 1.3,
    "java": 1.15
}
DATABASE_PRICE = 29.99
EXTERNAL_API_PRICE = 19.99
AI_FEATURE_PRICE = {
    "none": 0,
    "basic": 49.99,
    "advanced": 99.99,
    "ml": 199.99
}
SECURITY_LEVEL_PRICE = {
    "basic": 0,
    "intermediate": 39.99,
    "advanced": 79.99
}
LOGIN_SYSTEM_PRICE = 49.99

def calculate_price(config: AutomationConfig, base_price: float = 99.99) -> float:
    """Calculate dynamic price based on configuration"""
    price = base_price
    
    # Apply complexity multiplier
    price *= COMPLEXITY_MULTIPLIER.get(config.complexity, 1.0)
    
    # Apply type multiplier
    price *= TYPE_MULTIPLIER.get(config.automation_type, 1.0)
    
    # Apply language multiplier
    price *= LANGUAGE_MULTIPLIER.get(config.language, 1.0)
    
    # Add database cost
    if config.database:
        price += DATABASE_PRICE
    
    # Add external APIs cost
    if config.external_apis:
        price += EXTERNAL_API_PRICE
    
    # Add AI feature cost
    price += AI_FEATURE_PRICE.get(config.ai_feature, 0)
    
    # Add security level cost
    price += SECURITY_LEVEL_PRICE.get(config.security_level, 0)
    
    # Add login system cost
    if config.has_login:
        price += LOGIN_SYSTEM_PRICE
    
    return round(price, 2)

# ==================== AUTH ENDPOINTS ====================

@app.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """Registrar novo usuário"""
    # Verificar se usuário já existe
    existing_user = db.query(UserDB).filter(UserDB.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email já registrado")
    
    # Criar novo usuário
    db_user = UserDB(
        email=user_data.email,
        password_hash=get_password_hash(user_data.password),
        name=user_data.name
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    return db_user

@app.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    """Fazer login"""
    # Buscar usuário
    user = db.query(UserDB).filter(UserDB.email == user_data.email).first()
    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email ou senha incorretos")
    
    # Criar token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "name": user.name
        }
    }

@app.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: UserDB = Depends(get_current_user)):
    """Obter dados do usuário autenticado"""
    return current_user

# ==================== PUBLIC ENDPOINTS ====================

@app.get("/health")
async def health_check():
    """Health check"""
    return {"status": "ok", "message": "AutoFlow SaaS API v2.0 is running"}

@app.get("/automations")
async def get_automations():
    """Get available automation templates"""
    return {
        "pessoal": [
            {
                "id": 1,
                "title": "Backup Automático",
                "description": "Automatize backups de seus arquivos pessoais",
                "icon": "💾"
            },
            {
                "id": 2,
                "title": "Organização de Arquivos",
                "description": "Organize automaticamente seus downloads e documentos",
                "icon": "📁"
            },
            {
                "id": 3,
                "title": "Monitor de Sistema",
                "description": "Monitore performance e receba alertas",
                "icon": "⚙️"
            },
            {
                "id": 4,
                "title": "Sincronização em Nuvem",
                "description": "Sync automático com Google Drive, Dropbox, OneDrive",
                "icon": "☁️"
            }
        ],
        "empresarial": [
            {
                "id": 5,
                "title": "Pipeline CI/CD",
                "description": "Deploy automático com testes integrados",
                "icon": "🔄"
            },
            {
                "id": 6,
                "title": "Relatórios de Dados",
                "description": "Gere relatórios automáticos diários/semanais",
                "icon": "📊"
            },
            {
                "id": 7,
                "title": "Integração de APIs",
                "description": "Conecte múltiplas APIs e automatiaze fluxos",
                "icon": "🔗"
            },
            {
                "id": 8,
                "title": "Gerenciamento de Usuários",
                "description": "Provisionamento e sincronização automática",
                "icon": "👥"
            }
        ]
    }

@app.get("/languages")
async def get_languages():
    """Get available programming languages"""
    return {
        "languages": [
            {"name": "Python", "value": "python", "multiplier": 1.0},
            {"name": "Node.js", "value": "node", "multiplier": 1.1},
            {"name": "Go", "value": "go", "multiplier": 1.2},
            {"name": "Rust", "value": "rust", "multiplier": 1.3},
            {"name": "Java", "value": "java", "multiplier": 1.15},
        ]
    }

@app.get("/ai-features")
async def get_ai_features():
    """Get available AI features"""
    return {
        "features": [
            {"name": "Nenhuma", "value": "none", "price": 0},
            {"name": "IA Básica", "value": "basic", "price": 49.99},
            {"name": "IA Avançada", "value": "advanced", "price": 99.99},
            {"name": "Machine Learning", "value": "ml", "price": 199.99},
        ]
    }

@app.get("/security-levels")
async def get_security_levels():
    """Get available security levels"""
    return {
        "levels": [
            {"name": "Básica", "value": "basic", "price": 0, "features": ["HTTPS", "Rate Limiting"]},
            {"name": "Intermediária", "value": "intermediate", "price": 39.99, "features": ["HTTPS", "Rate Limiting", "JWT Auth", "CORS"]},
            {"name": "Avançada", "value": "advanced", "price": 79.99, "features": ["HTTPS", "Rate Limiting", "JWT Auth", "CORS", "Encryption", "Audit Logs"]},
        ]
    }

# ==================== PROTECTED ENDPOINTS ====================

@app.post("/calculate-price")
async def calculate_total(config: AutomationConfig):
    """Calculate total price based on configuration"""
    total = calculate_price(config)
    return {
        "basePrice": 99.99,
        "complexityMultiplier": COMPLEXITY_MULTIPLIER.get(config.complexity, 1.0),
        "typeMultiplier": TYPE_MULTIPLIER.get(config.automation_type, 1.0),
        "languageMultiplier": LANGUAGE_MULTIPLIER.get(config.language, 1.0),
        "databasePrice": DATABASE_PRICE if config.database else 0,
        "externalApiPrice": EXTERNAL_API_PRICE if config.external_apis else 0,
        "aiFeaturePrice": AI_FEATURE_PRICE.get(config.ai_feature, 0),
        "securityLevelPrice": SECURITY_LEVEL_PRICE.get(config.security_level, 0),
        "loginSystemPrice": LOGIN_SYSTEM_PRICE if config.has_login else 0,
        "totalPrice": total
    }

@app.post("/create-preference")
async def create_preference(preference_req: PreferenceRequest):
    """Create Mercado Pago preference for payment"""
    try:
        total_price = calculate_price(preference_req.config, preference_req.basePrice)
        
        # Build description
        complexity_label = "Complexo" if preference_req.config.complexity == "complexo" else "Rápido"
        type_label = "Empresarial" if preference_req.config.automation_type == "empresarial" else "Pessoal"
        
        description = f"AutoFlow SaaS - {type_label} ({complexity_label})"
        if preference_req.config.external_apis:
            description += " + APIs Externas"
        if preference_req.config.has_login:
            description += " + Login"
        if preference_req.config.ai_feature != "none":
            description += f" + IA ({preference_req.config.ai_feature})"
        
        preference_data = {
            "items": [{
                "title": "AutoFlow SaaS - Automação Personalizada",
                "quantity": 1,
                "unit_price": total_price,
                "description": description,
                "picture_url": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400"
            }],
            "payer": {"email": preference_req.config.email},
            "back_urls": {
                "success": "http://localhost:5173/success",
                "failure": "http://localhost:5173/failure",
                "pending": "http://localhost:5173/pending"
            },
            "auto_return": "approved",
            "external_reference": f"autoflow_{preference_req.config.automation_type}_{preference_req.config.email}"
        }
        
        preference_response = mp.preference().create(preference_data)
        
        if preference_response["status"] == 201:
            return {
                "success": True,
                "preference_id": preference_response["response"]["id"],
                "init_point": preference_response["response"]["init_point"],
                "total_price": total_price,
                "config": preference_req.config.dict()
            }
        else:
            raise HTTPException(status_code=400, detail="Erro ao criar preferência")
            
    except Exception as e:
        print(f"Erro: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao processar pagamento: {str(e)}")

@app.post("/webhook")
async def mercado_pago_webhook(data: dict):
    """Webhook para receber notificações do Mercado Pago"""
    try:
        if data.get("type") == "payment":
            payment_id = data.get("data", {}).get("id")
            print(f"Pagamento {payment_id} recebido")
        return {"status": "received"}
    except Exception as e:
        print(f"Erro no webhook: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro ao processar webhook")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)