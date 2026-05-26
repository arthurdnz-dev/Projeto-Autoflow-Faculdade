# 🏗️ Arquitetura - AutoFlow SaaS

## Visão Geral

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENTE (Browser)                         │
├─────────────────────────────────────────────────────────────────┤
│                      React + Tailwind CSS                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Frontend                                                  │   │
│  │ - Showcase.jsx (Vitrine de automações)                  │   │
│  │ - Configurator.jsx (Personalização)                     │   │
│  │ - Checkout.jsx (Carrinho)                               │   │
│  │ - FloatingWhatsApp.jsx (Suporte)                        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                           ↕ HTTP/REST
                      (JSON over HTTPS)
┌─────────────────────────────────────────────────────────────────┐
│                    SERVIDOR (Cloud)                              │
├─────────────────────────────────────────────────────────────────┤
│                         FastAPI                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Backend Routes                                            │   │
│  │ - GET  /health                                           │   │
│  │ - GET  /automations                                      │   │
│  │ - POST /calculate-price                                 │   │
│  │ - POST /create-preference                               │   │
│  │ - POST /webhook                                         │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Mercado Pago SDK Integration                            │   │
│  │ - Criar preferências de pagamento                       │   │
│  │ - Receber webhooks de confirmação                       │   │
│  │ - Consultar status de pagamentos                        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                           ↕ HTTPS
                   (SDK Mercado Pago)
┌─────────────────────────────────────────────────────────────────┐
│                   MERCADO PAGO API                               │
├─────────────────────────────────────────────────────────────────┤
│ - Processa preferências de pagamento                            │
│ - Valida cartões                                                │
│ - Executa transações                                            │
│ - Envia webhooks de confirmação                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 Fluxo de Dados Completo

### 1️⃣ Vitrine de Automações (Showcase)

```
Frontend                           Backend
┌──────────────────────────┐      ┌──────────────────────┐
│ Usuário acessa           │      │                      │
│ http://localhost:5173    │ ───→ │ GET /automations     │
│                          │      │                      │
│ React carrega Showcase   │ ←─── │ JSON: pessoal &      │
│                          │      │ empresarial          │
└──────────────────────────┘      └──────────────────────┘
         ↓
    Usuário vê:
    - 4 automações pessoais
    - 4 automações empresariais
    - Cada uma com icon e descrição
```

### 2️⃣ Configuração Personalizada (Configurator)

```
Frontend                           Backend
┌──────────────────────────┐      ┌──────────────────────┐
│ Usuário seleciona:       │      │                      │
│ - Complexidade (rápido)  │ ───→ │ POST /calculate-     │
│ - SO (Linux)             │      │ price                │
│ - Linguagem (Python)     │      │                      │
│ - BD (Não)               │ ←─── │ Retorna preço:       │
│                          │      │ $99.99               │
│ Preenche e-mail          │      │                      │
└──────────────────────────┘      └──────────────────────┘
         ↓
    Configurator atualiza
    preço em tempo real
```

### 3️⃣ Checkout e Pagamento

```
Frontend                           Backend                   Mercado Pago
┌──────────────────────┐    ┌───────────────────┐    ┌──────────────────┐
│ Clica: "Pagar com    │    │                   │    │                  │
│ Mercado Pago"        │ ──→│ POST /create-     │ ──→│ POST /v1/        │
│                      │    │ preference        │    │ checkout/        │
│ (config + email)     │    │                   │    │ preferences      │
│                      │    │ Calcula preço     │    │                  │
│                      │    │ dinâmico          │ ←──│ Retorna:         │
│                      │ ←──│                   │    │ - preference_id  │
│                      │    │ Retorna:          │    │ - init_point     │
│                      │    │ - init_point      │    │ (URL de checkout)│
│                      │    └───────────────────┘    └──────────────────┘
└──────────────────────┘
         ↓
    window.location.href =
    "https://www.mercadopago.com.br/..."
         ↓
    Usuário preenche dados do cartão
    em ambiente seguro MP
         ↓
    MP retorna para:
    - /success (pagamento aprovado)
    - /failure (pagamento recusado)
    - /pending (aguardando confirmação)
```

### 4️⃣ Confirmação de Pagamento

```
Mercado Pago                       Frontend
┌──────────────────────┐    ┌──────────────────────────┐
│ Pagamento Aprovado   │    │ Mostra página de sucesso │
│                      │ ──→│ com chave de acesso      │
│ Envia Webhook        │    │                          │
│                      │ ──→│ POST /webhook (opcional) │
│                      │    │                          │
│                      │    │ Usuário recebe e-mail    │
│                      │    │ com instruções           │
└──────────────────────┘    └──────────────────────────┘
```

---

## 💰 Lógica de Preço Dinâmico

```
┌─────────────────────────────────────────┐
│ Preço Base: R$ 99.99                   │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ Aplicar Multiplicador de Complexidade   │
│                                         │
│ IF complexidade == "rapido"   → 1.0x   │
│ IF complexidade == "complexo" → 1.2x   │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ Aplicar Multiplicador de Tipo            │
│                                         │
│ IF type == "pessoal"      → 1.0x       │
│ IF type == "empresarial"  → 1.5x       │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ Adicionar Banco de Dados                 │
│                                         │
│ IF database == true  → +R$ 29.99       │
│ IF database == false → +R$ 0           │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ PREÇO FINAL                             │
└─────────────────────────────────────────┘

Exemplo:
99.99 × 1.2 (complexo) × 1.5 (empresarial) + 29.99 (BD)
= 99.99 × 1.8 + 29.99
= 179.98 + 29.99
= R$ 209.97
```

---

## 🔐 Segurança e Validação

### Frontend
```
Validação Client-Side (Instantânea)
├─ E-mail: EmailStr (Pydantic)
├─ Tipo: enum ["pessoal", "empresarial"]
├─ Complexidade: enum ["rapido", "complexo"]
├─ SO: enum ["linux", "windows"]
├─ Linguagem: enum ["python", "node"]
└─ Database: boolean

⚠️ IMPORTANTE: Nunca confie APENAS em validação client-side!
```

### Backend
```
Validação Server-Side (Segura)
├─ Pydantic valida automaticamente
├─ Rejeita dados inválidos (400 Bad Request)
├─ Rate limiting (proteção DDoS)
├─ CORS verificado
├─ SSL/TLS obrigatório em produção
└─ Logs de segurança

✓ CORS Configurado:
  allow_origins=["http://localhost:5173"]
  (Produção: especificar domínio real)
```

### Mercado Pago
```
Segurança MP
├─ Access Token não exposto no frontend
├─ Public Key usada apenas para inicializar
├─ Webhooks verificados com assinatura
├─ SSL/TLS obrigatório
└─ Validação de IPN (Instant Payment Notification)
```

---

## 📁 Estrutura de Dados

### Request: Criar Preferência
```json
{
  "config": {
    "type": "empresarial",           // enum
    "complexity": "complexo",        // enum
    "os": "windows",                 // enum
    "language": "node",              // enum
    "database": true,                // boolean
    "email": "user@example.com"      // EmailStr
  },
  "basePrice": 99.99                 // float
}
```

### Response: Preferência Criada
```json
{
  "success": true,                   // boolean
  "preference_id": "123456789",      // string (MP)
  "init_point": "https://...",       // URL para MP
  "total_price": 209.97,             // float (calculado)
  "config": { /* echo da config */ } // object
}
```

### Request: Webhook (Optional)
```json
{
  "type": "payment",
  "action": "payment.created",
  "data": {
    "id": 12345678,
    "status": "approved",
    "external_reference": "autoflow_pessoal_user@example.com"
  }
}
```

---

## 🔄 Estados de Pagamento

```
┌─────────────────────────────────────┐
│ PENDENTE (pending)                  │
│ - Usuário preenchendo formulário MP │
│ - Aguardando processamento          │
└─────────────────────────────────────┘
         ↓ (pode ir para qualquer um)
     ┌───┴────────────────────────┐
     ↓                            ↓
┌─────────────────────┐  ┌──────────────────────┐
│ APROVADO (success)  │  │ RECUSADO (failure)   │
│ - Pagamento OK      │  │ - Dados incorretos   │
│ - Envia chave       │  │ - Saldo insuficiente │
│ - E-mail confirmação│  │ - Restrição do banco │
└─────────────────────┘  └──────────────────────┘
     ↓                            ↓
  Ativo                   Permitir novo
  (fluxo finalizado)      pagamento
```

---

## 🎯 Componentes e Responsabilidades

### Frontend (React)

| Componente | Responsabilidade |
|-----------|------------------|
| App.jsx | Gerencia estado global e roteamento |
| Header.jsx | Navegação e branding |
| Showcase.jsx | Lista automações disponíveis |
| Configurator.jsx | UI para personalização |
| Checkout.jsx | Formulário + integração MP |
| FloatingWhatsApp.jsx | Botão de suporte |
| Footer.jsx | Informações e links |

### Backend (FastAPI)

| Endpoint | Método | Responsabilidade |
|----------|--------|------------------|
| /health | GET | Verificar status |
| /automations | GET | Listar automações |
| /calculate-price | POST | Calcular preço dinâmico |
| /create-preference | POST | Criar preferência MP |
| /webhook | POST | Receber confirmações |
| /payment-status | GET | Consultar status |

---

## 📈 Fluxo de Requisições HTTP

```
1. Cliente inicia aplicação
   └─ GET / (carrega index.html)

2. React monta componentes
   └─ GET /automations (busca lista)

3. Usuário seleciona automação
   └─ (estado local, sem requisição)

4. Usuário modifica configurações
   └─ POST /calculate-price (a cada mudança)

5. Usuário clica em "Pagar"
   └─ POST /create-preference
      └─ FastAPI calcula preço
      └─ FastAPI chama MP API
      └─ MP retorna init_point
      └─ Frontend redireciona para MP

6. Usuário completa pagamento em MP
   └─ MP redireciona para /success (ou /failure)

7. (Optional) MP envia webhook
   └─ POST /webhook (confirmação)
```

---

## 🚀 Performance e Otimizações

### Frontend
```
✓ Lazy loading de componentes
✓ Code splitting automático (Vite)
✓ Minificação de CSS/JS
✓ Cache do browser
✓ Debounce em requisições de preço
```

### Backend
```
✓ Caching de automações
✓ Validação rápida com Pydantic
✓ Async/await para I/O
✓ Connection pooling MP
```

---

## 📊 Exemplo de Fluxo Completo

```
TEMPO  | EVENTO
-------|------------------------------------------
T0     | Usuário acessa autoflow.saas
       | └─ Frontend carrega, faz GET /automations
       |
T1     | Usuário vê automações pessoais
       |
T2     | Usuário clica "Backup Automático"
       | └─ Vai para Configurator
       |
T3     | Usuário marca:
       | - Complexidade: Complexo (+20%)
       | - SO: Windows
       | - Linguagem: Python
       | - BD: Sim (+$29.99)
       | └─ Frontend faz POST /calculate-price
       |    └─ Backend retorna: R$ 149.98
       |
T4     | Usuário preenche e-mail: "user@email.com"
       |
T5     | Usuário clica "Pagar com Mercado Pago"
       | └─ Frontend POST /create-preference
       |    └─ Backend cria preferência MP
       |    └─ MP retorna init_point
       |    └─ Frontend redireciona
       |
T6     | Usuário em mercadopago.com.br
       | └─ Preenche dados do cartão
       | └─ Clica "Pagar"
       |
T7     | MP processa pagamento
       | └─ Se aprovado: redireciona /success
       | └─ Se falho: redireciona /failure
       |
T8     | Frontend exibe página de resultado
       | └─ Se sucesso: mostra chave de acesso
       | └─ Se falha: opção de tentar novamente
       |
T9     | (Optional) MP envia webhook confirmando
       |
T10    | Backend processa webhook
       |    └─ Log em database
       |    └─ Envia e-mail confirmação
```

---

## 🔗 Integrações Externas

### Mercado Pago
```
- SDK Python: mercadopago
- Endpoints: https://api.mercadopago.com/v1/
- Autenticação: Access Token (Bearer)
- Webhooks: IPN e webhooks de status
```

### E-mail (Futuro)
```
- Será necessário para enviar:
  - Confirmação de pagamento
  - Chave de acesso
  - Instruções de instalação
- Opções: SendGrid, Mailgun, AWS SES
```

---

## 🛠️ Melhorias Futuras

```
Curto Prazo:
├─ Autenticação de usuários
├─ Dashboard de pedidos
├─ Histórico de transações
└─ Integração de e-mail real

Médio Prazo:
├─ Banco de dados (PostgreSQL)
├─ API de confirmação de pagamento
├─ Sistema de cupons/desconto
└─ Analytics e relatórios

Longo Prazo:
├─ Suporte a múltiplas moedas
├─ Mobile app nativo
├─ AI para recomendações
└─ Marketplace de automações
```

---

Este documento descreve a arquitetura atual. Será atualizado conforme novas features forem adicionadas. 📚
