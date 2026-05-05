# 🚀 AutoFlow SaaS - Quick Start Guide

## Opção 1: Instalação Local Rápida (Recomendado para Desenvolvimento)

### Passo 1: Backend

```bash
# Entre na pasta do backend
cd backend

# Crie um ambiente virtual Python
python -m venv venv

# Ative o ambiente virtual
# No Windows:
venv\Scripts\activate
# No Linux/Mac:
source venv/bin/activate

# Instale as dependências
pip install -r requirements.txt

# Inicie o servidor
python main.py
```

🎉 Backend rodando em: `http://localhost:8000`

Verifique: http://localhost:8000/health

### Passo 2: Frontend (em outro terminal)

```bash
# Entre na pasta do frontend
cd frontend

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

🎉 Frontend rodando em: `http://localhost:5173`

---

## Opção 2: Docker (Recomendado para Produção)

```bash
# Certifique-se de estar na raiz do projeto
cd autoflow-saas

# Inicie os containers
docker-compose up

# Em outro terminal, para parar:
docker-compose down
```

Acesse:
- Backend: http://localhost:8000
- Frontend: http://localhost:5173

---

## 🧪 Testando a Aplicação

### 1. Abra o Frontend
```
http://localhost:5173
```

### 2. Clique em uma automação (Pessoal ou Empresarial)

### 3. Customize a automação:
- Nível: Rápido ou Complexo
- SO: Linux ou Windows
- Linguagem: Python ou Node.js
- Banco de Dados: Sim/Não

### 4. Preencha seu e-mail

### 5. Veja o preço dinâmico atualizar em tempo real

### 6. Clique em "Ir para Checkout"

### 7. Clique em "Pagar com Mercado Pago"

### 8. Você será redirecionado para Mercado Pago (modo teste)

---

## 💰 Testando o Pagamento (Mercado Pago)

Use os dados de teste fornecidos pelo Mercado Pago:

**Cartão de Teste Aprovado:**
- Número: 4111 1111 1111 1111
- Data: 11/25
- CVV: 123
- Nome: APRO

**Cartão de Teste Recusado:**
- Número: 4002 7923 3440 0000
- Data: 11/25
- CVV: 123
- Nome: OTHE

---

## 🛠️ Troubleshooting

### Backend não conecta com Frontend
```bash
# Verifique se o backend está rodando
curl http://localhost:8000/health

# Verifique a porta 8000
lsof -i :8000  # Linux/Mac
netstat -ano | findstr :8000  # Windows
```

### Frontend não carrega
```bash
# Limpe node_modules e cache
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Erro de CORS
- Verifique se backend está em `http://localhost:8000`
- Verifique se frontend está em `http://localhost:5173`
- Reinicie ambos os servidores

### Mercado Pago não redireciona
- Confirme que usou credenciais de TESTE
- Verifique que o `init_point` foi retornado corretamente
- Abra console (F12) para ver erros

---

## 📊 Testando Endpoints da API

### Health Check
```bash
curl http://localhost:8000/health
```

### Listar Automações
```bash
curl http://localhost:8000/automations
```

### Calcular Preço
```bash
curl -X POST http://localhost:8000/calculate-price \
  -H "Content-Type: application/json" \
  -d '{
    "type": "pessoal",
    "complexity": "complexo",
    "os": "linux",
    "language": "python",
    "database": true,
    "email": "teste@example.com"
  }'
```

### Criar Preferência de Pagamento
```bash
curl -X POST http://localhost:8000/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "config": {
      "type": "empresarial",
      "complexity": "complexo",
      "os": "windows",
      "language": "node",
      "database": true,
      "email": "user@example.com"
    },
    "basePrice": 99.99
  }'
```

---

## 📁 Estrutura de Pastas Criadas

```
autoflow-saas/
├── README.md                 # Documentação completa
├── .gitignore               # Arquivos ignorados pelo git
├── docker-compose.yml       # Configuração Docker
│
├── backend/
│   ├── main.py              # API FastAPI
│   ├── requirements.txt      # Dependências Python
│   ├── .env                  # Variáveis de ambiente (TESTE)
│   ├── .env.example          # Exemplo de variáveis
│   ├── Dockerfile            # Container backend
│
└── frontend/
    ├── src/
    │   ├── App.jsx           # Componente principal
    │   ├── main.jsx          # Entry point React
    │   ├── index.css         # Estilos globais
    │   ├── components/
    │   │   ├── Header.jsx    # Cabeçalho
    │   │   ├── Showcase.jsx  # Vitrine de automações
    │   │   ├── Configurator.jsx # Configurador
    │   │   ├── Checkout.jsx  # Checkout
    │   │   ├── Footer.jsx    # Rodapé
    │   │   └── FloatingWhatsApp.jsx # Botão WhatsApp
    │   └── pages/
    │       ├── Success.jsx   # Página de sucesso
    │       ├── Failure.jsx   # Página de falha
    │       └── Pending.jsx   # Página de pendência
    ├── index.html            # HTML template
    ├── vite.config.js        # Configuração Vite
    ├── tailwind.config.js    # Configuração Tailwind
    ├── postcss.config.js     # Configuração PostCSS
    ├── package.json          # Dependências Node
    └── Dockerfile            # Container frontend
```

---

## 🔐 Variáveis de Ambiente (Teste)

Já estão configuradas em `backend/.env`:

```
MP_ACCESS_TOKEN=TEST-2383745520285943-041408-2e7ffbcedbc51d6b5d19a96d2e65d2ca-3334965683
MP_PUBLIC_KEY=TEST-30a73a74-5628-4759-af38-c6ae7f059d98
```

> ⚠️ **Para produção**, substitua pelas suas credenciais reais!

---

## 🎨 Customizando a Aplicação

### Mudar Cores
Edite `frontend/tailwind.config.js`:
```javascript
colors: {
  purple: { /* ... */ }
}
```

### Mudar Preços
Edite `backend/main.py`:
```python
COMPLEXITY_MULTIPLIER = {
    "rapido": 1.0,
    "complexo": 1.2  # Altere aqui
}
```

### Adicionar Automações
Edite `backend/main.py` função `get_automations()`.

---

## 📚 Próximos Passos

1. ✅ Explore a interface
2. ✅ Teste o fluxo de checkout
3. ✅ Customize conforme necessário
4. ✅ Deploy em produção
5. ✅ Configure domínios

---

## 💬 Suporte

Dúvidas? Abra uma issue ou contate via WhatsApp!

**Aproveite! 🚀**
