from fastapi import FastAPI, HTTPException, Depends, status
from sqlalchemy import text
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
from fastapi.security import OAuth2PasswordBearer
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

load_dotenv()
app = FastAPI()

sdk = mercadopago.SDK("TEST-2383745520285943-041408-2e7ffbcedbc51d6b5d19a96d2e65d2ca-3334965683")

class PaymentConfig(BaseModel):
    title: str
    price: float
    email: str

@app.post("/create-preference")
async def create_preference(payment_data: PaymentConfig):
    try:
        preference_data = {
            "items": [
                {
                    "title": payment_data.title,
                    "quantity": 1,
                    "unit_price": float(payment_data.price),
                    "currency_id": "BRL"
                }
            ],
            "payer": {
                "email": payment_data.email
            },
            "back_urls": {
                "success": "http://localhost:5173/success",
                "failure": "http://localhost:5173/failure",
                "pending": "http://localhost:5173/pending"
            },
            "auto_return": "approved",
        }
        preference_response = sdk.preference().create(preference_data)
        preference = preference_response["response"]
        return {
            "id": preference["id"],
            "init_point": preference["init_point"] # Link para redirecionar
        }
    except Exception as e:
        print(f"Erro ao criar preferência: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro interno ao processar pagamento")

import os
from urllib.parse import quote_plus

_password = quote_plus(os.getenv('DB_PASSWORD', ''))

DATABASE_URL = (
    f"mysql+pymysql://{os.getenv('DB_USER')}:{_password}"
    f"@{os.getenv('DB_HOST')}:{os.getenv('DB_PORT')}/{os.getenv('DB_NAME')}"
)

engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
class UserDB(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    name = Column(String)
    role = Column(String, default="cliente")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
class AutomationDB(Base):
    __tablename__ = "automations"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)
    title = Column(String)
    automation_type = Column(String) 
    complexity = Column(String) 
    os = Column(String)
    language = Column(String) 
    external_apis = Column(Boolean) 
    ai_feature = Column(String) 
    security_level = Column(String)
    has_login = Column(Boolean)
    database = Column(Boolean)
    price = Column(Float)
    preference_id = Column(String)
    status = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.utcnow)

class SubscriptionDB(Base):
    __tablename__ = "subscriptions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)
    automation_id = Column(Integer)
    status = Column(String) 
    payment_id = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime)

Base.metadata.create_all(bind=engine)

SECRET_KEY = os.getenv("SECRET_KEY", "TEST-2383745520285943-041408-2e7ffbcedbc51d6b5d19a96d2e65d2ca-3334965683")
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



from typing import Optional # Adicione isso no topo com os outros imports

class AutomationConfig(BaseModel):
    automation_type: str
    complexity: str
    os: Optional[str] = "windows"  # Torna opcional com valor padrão
    language: str
    external_apis: Optional[bool] = False
    ai_feature: Optional[str] = "none"
    security_level: Optional[str] = "basic"
    has_login: Optional[bool] = False
    database: Optional[bool] = False
    email: Optional[EmailStr] = None # Evita erro se o email não chegar na hora do cálculo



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



sdk = mercadopago.SDK(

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
            "name": user.name,
            "role": user.role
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
async def calculate_total(data: dict): # Mudamos de AutomationConfig para dict
    """Endpoint ultra-flexível para evitar erro 422 e tela branca no React"""
    try:
        # Tenta pegar os dados de 'config' (se o front enviar aninhado) ou da raiz
        config_data = data.get("config", data)
        
        # Criamos um objeto temporário para usar sua função de cálculo original
        # sem disparar o erro de validação do FastAPI
        temp_config = AutomationConfig(**{
            "automation_type": config_data.get("automation_type", "pessoal"),
            "complexity": config_data.get("complexity", "rapido"),
            "os": config_data.get("os", "windows"),
            "language": config_data.get("language", "python"),
            "external_apis": config_data.get("external_apis", False),
            "ai_feature": config_data.get("ai_feature", "none"),
            "security_level": config_data.get("security_level", "basic"),
            "has_login": config_data.get("has_login", False),
            "database": config_data.get("database", False)
        })

        total = calculate_price(temp_config)
        
        return {
            "totalPrice": total,
            "basePrice": 99.99,
            "status": "success"
        }
    except Exception as e:
        print(f"Erro ao calcular: {e}")
        # Retorno de emergência para o React não dar Uncaught TypeError
        return {"totalPrice": 99.99, "basePrice": 99.99, "error": str(e)}



@app.post("/create-preference")
async def create_preference(data: dict):
    try:
        config_data = data.get("config", {})
        base_price = float(data.get("basePrice", 99.99))
        
        # Cálculo do preço seguro
        try:
            total_price = calculate_price(AutomationConfig(**config_data), base_price)
        except:
            total_price = base_price

        # Estrutura Simplificada e Segura
        preference_data = {
            "items": [
                {
                    "title": "Configuracao de Automacao AutoFlow",
                    "quantity": 1,
                    "unit_price": float(total_price),
                    "currency_id": "BRL",
                }
            ],
            "payer": {
                "email": "test_user_1234@testuser.com"
            },
            "back_urls": {
                "success": "http://localhost:5173/success",
                "failure": "http://localhost:5173/failure",
                "pending": "http://localhost:5173/pending"
            },
            # Removemos o auto_return para evitar o erro de validação do MP
            # O usuário ainda terá os botões de retorno na tela do Mercado Pago
        }

        # Chamada ao SDK
        result = sdk.preference().create(preference_data)
        
        # Log preventivo no terminal para você acompanhar
        if result["status"] >= 400:
            print(f"--- FALHA NO MERCADO PAGO ---")
            print(f"Status: {result['status']}")
            print(f"Resposta: {result['response']}")
            raise HTTPException(status_code=400, detail="Erro ao gerar link de pagamento")

        return {
            "preference_id": result["response"]["id"],
            "init_point": result["response"]["init_point"]
        }

    except Exception as e:
        print(f"--- ERRO INTERNO NO SERVIDOR ---")
        print(f"Detalhe: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/webhook")
async def mercado_pago_webhook(data: dict, db: Session = Depends(get_db)):
    """Webhook para receber notificações do Mercado Pago"""
    try:
        # Verificar se é notificação de pagamento
        if data.get("type") != "payment":
            return {"status": "received"}
        
        payment_id = data.get("data", {}).get("id")
        
        # 1️⃣  Consultar detalhes do pagamento no MP
        payment = mp.payment().get(payment_id)
        payment_data = payment["response"]
        
        # 2️⃣  Extrair informações
        status = payment_data.get("status")  # approved/rejected/pending
        amount = payment_data.get("transaction_amount")
        payer_email = payment_data.get("payer", {}).get("email")
        preference_id = payment_data.get("preference_id")
        external_ref = payment_data.get("external_reference")
        
        # 3️⃣  Atualizar banco de dados
        automation = db.query(AutomationDB).filter(
            AutomationDB.preference_id == preference_id
        ).first()
        
        if automation:
            # Status: approved ✅
            if status == "approved":
                automation.status = "completed"
                
                # Criar subscrição
                subscription = SubscriptionDB(
                    user_id=automation.user_id,
                    automation_id=automation.id,
                    status="active",
                    payment_id=payment_id,
                    expires_at=datetime.utcnow() + timedelta(days=365)
                )
                db.add(subscription)
                
            # Status: rejected ❌
            elif status == "rejected":
                automation.status = "failed"
            
            # Status: pending ⏳
            elif status == "pending":
                automation.status = "pending"
        
        db.commit()
        
        # 4️⃣  Enviar e-mail de confirmação
        await send_confirmation_email(
            email=payer_email,
            status=status,
            automation=automation
        )
        
        # 5️⃣  Log para auditoria
        print(f"Webhook processado:")
        print(f"  - Payment ID: {payment_id}")
        print(f"  - Status: {status}")
        print(f"  - Amount: {amount}")
        print(f"  - Email: {payer_email}")
        
        return {"status": "received"}
        
    except Exception as e:
        print(f"Erro no webhook: {str(e)}")
        return {"status": "error", "message": str(e)}

    except Exception as e:

        print(f"Erro no webhook: {str(e)}")

        raise HTTPException(status_code=500, detail="Erro ao processar webhook")

# =============================================================
#  COLE ESSE BLOCO INTEIRO NO FINAL DO SEU main.py
#  (antes da linha: if __name__ == "__main__":)
# =============================================================

# ---------- helper: verifica se o usuário é admin ------------
def get_admin_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        if not email:
            raise HTTPException(status_code=401, detail="Token inválido")
    except JWTError:
        raise HTTPException(status_code=401, detail="Token inválido")

    user = db.query(UserDB).filter(UserDB.email == email).first()
    if not user:
        raise HTTPException(status_code=401, detail="Usuário não encontrado")
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Acesso restrito a administradores")
    return user


# ---------- GET /admin/dashboard -----------------------------
@app.get("/admin/dashboard")
def admin_dashboard(admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    rows = db.execute(text("SELECT * FROM vw_admin_dashboard")).fetchall()
    return [dict(r._mapping) for r in rows]


# ---------- GET /admin/orders --------------------------------
@app.get("/admin/orders")
def admin_orders(admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    rows = db.execute(text("SELECT * FROM vw_admin_orders")).fetchall()
    return [dict(r._mapping) for r in rows]


# ---------- GET /admin/invoices ------------------------------
@app.get("/admin/invoices")
def admin_invoices(admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    rows = db.execute(text("SELECT * FROM vw_admin_invoices")).fetchall()
    return [dict(r._mapping) for r in rows]


# ---------- GET /admin/clients -------------------------------
@app.get("/admin/clients")
def admin_clients(admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    users = db.query(UserDB).filter(UserDB.role == "cliente").order_by(UserDB.created_at.desc()).all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "created_at": str(u.created_at),
        }
        for u in users
    ]

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)