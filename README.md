# AutoFlow SaaS 🚀

Uma aplicação fullstack moderna para automatização de fluxos pessoais e empresariais com preço dinâmico e integração com Mercado Pago.

## 📋 Características

- ✨ **Interface Modern Dark Mode** com detalhes em roxo neon
- 🎯 **Automações Personalizadas** - Pessoais e Empresariais
- 💰 **Preço Dinâmico** - Baseado em configurações do usuário
- 💳 **Integração Mercado Pago** - Pagamento seguro
- 💬 **Botão WhatsApp Flutuante** - Para orçamentos manuais
- 📱 **Responsive Design** - Mobile-first
- 🔐 **Segurança** - CORS, validação de dados

## 🏗️ Stack Tecnológico

### Backend
- **FastAPI** - Framework web Python assíncrono
- **Mercado Pago SDK** - Integração de pagamentos
- **Pydantic** - Validação de dados
- **CORS** - Comunicação entre frontend/backend

### Frontend
- **React 18** - UI library
- **Tailwind CSS** - Estilização
- **Vite** - Build tool
- **Lucide React** - Ícones

## 📦 Estrutura do Projeto

```
autoflow-saas/
├── backend/
│   ├── main.py              # API principal
│   ├── requirements.txt      # Dependências Python
│   └── .env                  # Variáveis de ambiente
│
└── frontend/
    ├── src/
    │   ├── components/       # Componentes React
    │   ├── pages/            # Páginas (Success, Failure, Pending)
    │   ├── App.jsx           # Componente raiz
    │   ├── main.jsx          # Entry point
    │   └── index.css         # Estilos globais
    ├── index.html            # HTML template
    ├── vite.config.js        # Configuração Vite
    ├── tailwind.config.js    # Configuração Tailwind
    ├── postcss.config.js     # Configuração PostCSS
    └── package.json          # Dependências Node
```

## 🚀 Instalação e Setup

### Pré-requisitos
- Python 3.8+
- Node.js 16+
- npm ou yarn

### Backend Setup

1. **Instale as dependências:**
```bash
cd backend
pip install -r requirements.txt
```

2. **Configure as variáveis de ambiente:**
```bash
# .env já está configurado com credenciais de teste
cat .env
```

3. **Execute o servidor:**
```bash
python main.py
# ou
uvicorn main:app --reload --port 8000
```

O backend estará disponível em `http://localhost:8000`

### Frontend Setup

1. **Instale as dependências:**
```bash
cd frontend
npm install
```

2. **Inicie o servidor de desenvolvimento:**
```bash
npm run dev
```

O frontend estará disponível em `http://localhost:5173`

## 🌐 Arquitetura da API

### Endpoints

#### GET `/health`
Verifica se a API está funcionando.

**Response:**
```json
{
  "status": "ok",
  "message": "AutoFlow SaaS API is running"
}
```

#### GET `/automations`
Retorna lista de automações disponíveis (pessoais e empresariais).

**Response:**
```json
{
  "pessoal": [
    {
      "id": 1,
      "title": "Backup Automático",
      "description": "Automatize backups de seus arquivos pessoais",
      "icon": "💾"
    }
  ],
  "empresarial": [...]
}
```

#### POST `/calculate-price`
Calcula o preço dinâmico baseado na configuração.

**Request Body:**
```json
{
  "type": "pessoal",
  "complexity": "rapido",
  "os": "linux",
  "language": "python",
  "database": false,
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "basePrice": 99.99,
  "complexityMultiplier": 1.0,
  "typeMultiplier": 1.0,
  "databasePrice": 0,
  "totalPrice": 99.99
}
```

#### POST `/create-preference`
Cria uma preferência de pagamento no Mercado Pago.

**Request Body:**
```json
{
  "config": {
    "type": "pessoal",
    "complexity": "rapido",
    "os": "linux",
    "language": "python",
    "database": false,
    "email": "user@example.com"
  },
  "basePrice": 99.99
}
```

**Response:**
```json
{
  "success": true,
  "preference_id": "123456789",
  "init_point": "https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=...",
  "total_price": 99.99,
  "config": {...}
}
```

## 💰 Modelo de Preços

### Preço Base
- **R$ 99.99** - Preço base para qualquer automação

### Multiplicadores
- **Complexidade Rápida**: 1.0x (sem aumento)
- **Complexidade Complexa**: 1.2x (+20%)
- **Tipo Pessoal**: 1.0x (sem aumento)
- **Tipo Empresarial**: 1.5x (+50%)

### Adicionais
- **Banco de Dados**: +R$ 29.99

### Exemplos de Preços

| Tipo | Complexidade | BD | Preço |
|------|-------------|----|----|
| Pessoal | Rápido | Não | R$ 99.99 |
| Pessoal | Complexo | Não | R$ 119.99 |
| Pessoal | Complexo | Sim | R$ 149.98 |
| Empresarial | Rápido | Não | R$ 149.99 |
| Empresarial | Complexo | Sim | R$ 269.97 |

## 🔐 Credenciais Mercado Pago (Teste)

```
Access Token: TEST-2383745520285943-041408-2e7ffbcedbc51d6b5d19a96d2e65d2ca-3334965683
Public Key: TEST-30a73a74-5628-4759-af38-c6ae7f059d98
```

> ⚠️ **Essas são credenciais de TESTE. Para produção, use as credenciais reais.**

## 🎨 Design e UX

### Paleta de Cores
- **Fundo**: Gradient `from-slate-950 via-purple-950 to-slate-900`
- **Destaque**: Roxo neon (`#a855f7`) e Ciano (`#06b6d4`)
- **Modo**: Dark mode por padrão

### Componentes Principais

#### Header
- Logo com gradient
- Navegação responsive
- Botão de login

#### Showcase
- Cards de automações com ícones
- Tabs para Pessoal/Empresarial
- Efeito hover com glow

#### Configurator
- Checkboxes de personalização
- Cálculo de preço em tempo real
- Resumo lateral sticky

#### Checkout
- Resumo do pedido
- Integração Mercado Pago
- Termos e condições

#### FloatingWhatsApp
- Botão flutuante em verde
- Mensagem pré-formatada
- Tooltip ao hover

## 📱 Fluxo do Usuário

1. **Vitrine** - Usuário vê automações disponíveis
2. **Seleção** - Escolhe automação pessoal ou empresarial
3. **Configuração** - Personaliza com checkboxes
4. **Preço Dinâmico** - Vê preço atualizado em tempo real
5. **Checkout** - Preenche e-mail
6. **Pagamento Mercado Pago** - Redirecionamento seguro
7. **Confirmação** - Página de sucesso/failure/pending
8. **Entrega** - Chave de acesso por e-mail

## 🛠️ Desenvolvimento

### Adicionar Nova Automação

1. Edite `/backend/main.py` - função `get_automations()`
2. Adicione nova entrada em `pessoal` ou `empresarial`

```python
{
    "id": 9,
    "title": "Seu Título",
    "description": "Sua Descrição",
    "icon": "🎯"
}
```

### Customizar Preços

Edite os multiplicadores em `/backend/main.py`:

```python
COMPLEXITY_MULTIPLIER = {
    "rapido": 1.0,
    "complexo": 1.2  # Altere aqui
}

TYPE_MULTIPLIER = {
    "pessoal": 1.0,
    "empresarial": 1.5  # Altere aqui
}

DATABASE_PRICE = 29.99  # Altere aqui
```

### Customizar Estilos

Edite `/frontend/tailwind.config.js` para alterar cores, fontes, etc.

## 🔗 Links Importantes

- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [Mercado Pago SDK Python](https://github.com/mercadopago/sdk-python)
- [Tailwind CSS](https://tailwindcss.com/)
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)

## 📊 Monitoramento

### Backend
- Endpoint `/health` para verificar status
- Logs de erro em console
- Webhook de Mercado Pago em `/webhook`

### Frontend
- Console do navegador para erros
- Network tab para requisições API
- React DevTools para debug

## 🚨 Tratamento de Erros

### Backend
- Validação Pydantic automática
- Tratamento de exceções com HTTPException
- Status codes apropriados (201, 400, 500)

### Frontend
- Try-catch em requisições
- Mensagens de erro ao usuário
- Fallbacks visuais

## 📝 Licença

Este projeto é fornecido como exemplo educacional.

## 🤝 Suporte

Para dúvidas e suporte:
- 💬 WhatsApp: [Clique aqui](https://wa.me/5585999999999)
- 📧 E-mail: support@autoflow.saas

## 🎯 Roadmap

- [ ] Autenticação de usuários
- [ ] Dashboard do cliente
- [ ] Histórico de pedidos
- [ ] Sistema de reembolso
- [ ] Suporte a múltiplas moedas
- [ ] Mobile app nativo
- [ ] Analytics e relatórios
- [ ] API publica para integrações

---

**Desenvolvido com ❤️ usando FastAPI + React**
