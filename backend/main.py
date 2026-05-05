from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr
import mercadopago
from typing import List, Dict
from decimal import Decimal
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AutoFlow SaaS API", version="1.0.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mercado Pago Configuration
mp = mercadopago.SDK(
    os.getenv("MP_ACCESS_TOKEN", "TEST-2383745520285943-041408-2e7ffbcedbc51d6b5d19a96d2e65d2ca-3334965683")
)

# ==================== MODELS ====================

class AutomationConfig(BaseModel):
    type: str  # "pessoal" | "empresarial"
    complexity: str  # "rapido" | "complexo"
    os: str  # "linux" | "windows"
    language: str  # "python" | "node"
    database: bool
    email: EmailStr

class PreferenceRequest(BaseModel):
    config: AutomationConfig
    basePrice: float = 99.99

# ==================== PRICING LOGIC ====================

COMPLEXITY_MULTIPLIER = {
    "rapido": 1.0,
    "complexo": 1.2
}

TYPE_MULTIPLIER = {
    "pessoal": 1.0,
    "empresarial": 1.5
}

DATABASE_PRICE = 29.99

def calculate_price(config: AutomationConfig, base_price: float = 99.99) -> float:
    """Calculate dynamic price based on configuration"""
    price = base_price
    
    # Apply complexity multiplier
    price *= COMPLEXITY_MULTIPLIER.get(config.complexity, 1.0)
    
    # Apply type multiplier
    price *= TYPE_MULTIPLIER.get(config.type, 1.0)
    
    # Add database cost if selected
    if config.database:
        price += DATABASE_PRICE
    
    return round(price, 2)

# ==================== ENDPOINTS ====================

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok", "message": "AutoFlow SaaS API is running"}

@app.get("/automations")
async def get_automations():
    """Get available automations"""
    automations = {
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
    return automations

@app.post("/calculate-price")
async def calculate_total(config: AutomationConfig):
    """Calculate total price based on configuration"""
    total = calculate_price(config)
    return {
        "basePrice": 99.99,
        "complexityMultiplier": COMPLEXITY_MULTIPLIER.get(config.complexity, 1.0),
        "typeMultiplier": TYPE_MULTIPLIER.get(config.type, 1.0),
        "databasePrice": DATABASE_PRICE if config.database else 0,
        "totalPrice": total
    }

@app.post("/create-preference")
async def create_preference(preference_req: PreferenceRequest):
    """Create Mercado Pago preference for payment"""
    try:
        # Calculate final price
        total_price = calculate_price(preference_req.config, preference_req.basePrice)
        
        # Build item description
        complexity_label = "Complexo" if preference_req.config.complexity == "complexo" else "Rápido"
        type_label = "Empresarial" if preference_req.config.type == "empresarial" else "Pessoal"
        os_label = preference_req.config.os.capitalize()
        lang_label = "Python" if preference_req.config.language == "python" else "Node.js"
        
        description = f"AutoFlow SaaS - Automação {type_label} ({complexity_label}, {os_label}, {lang_label})"
        if preference_req.config.database:
            description += " + Banco de Dados"
        
        # Create preference
        preference_data = {
            "items": [
                {
                    "title": "AutoFlow SaaS - Automação Configurada",
                    "quantity": 1,
                    "unit_price": total_price,
                    "description": description,
                    "picture_url": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400"
                }
            ],
            "payer": {
                "email": preference_req.config.email
            },
            "back_urls": {
                "success": "http://localhost:5173/success",
                "failure": "http://localhost:5173/failure",
                "pending": "http://localhost:5173/pending"
            },
            "auto_return": "approved",
            "external_reference": f"autoflow_{preference_req.config.type}_{preference_req.config.email}"
        }
        
        # Send request to Mercado Pago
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
            raise HTTPException(status_code=400, detail="Erro ao criar preferência no Mercado Pago")
            
    except Exception as e:
        print(f"Erro: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao processar pagamento: {str(e)}")

@app.post("/webhook")
async def mercado_pago_webhook(data: Dict):
    """Webhook para receber notificações do Mercado Pago"""
    try:
        if data.get("type") == "payment":
            payment_id = data.get("data", {}).get("id")
            # Process payment confirmation
            print(f"Pagamento {payment_id} recebido")
        
        return {"status": "received"}
    except Exception as e:
        print(f"Erro no webhook: {str(e)}")
        raise HTTPException(status_code=500, detail="Erro ao processar webhook")

@app.get("/payment-status/{preference_id}")
async def get_payment_status(preference_id: str):
    """Get payment status from preference ID"""
    try:
        # This would typically query your payment records
        return {
            "preference_id": preference_id,
            "status": "pending"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
