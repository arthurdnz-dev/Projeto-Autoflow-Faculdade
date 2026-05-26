# 🚀 Guia de Deploy em Produção - AutoFlow SaaS

## Pre-requisitos

- VPS ou servidor dedicado (AWS, DigitalOcean, Heroku, Vercel, etc)
- Domínio próprio (ex: autoflow.com)
- SSL/TLS certificado
- Git instalado
- Docker (recomendado)

---

## 📋 Opção 1: Deploy em DigitalOcean (Recomendado)

### 1. Criar Droplet
```bash
# Crie um novo Droplet com:
# - Ubuntu 20.04 LTS
# - 2GB RAM mínimo
# - 50GB SSD
# - SSH key configurada
```

### 2. Conectar via SSH
```bash
ssh root@seu_ip_do_servidor
```

### 3. Instalar dependências
```bash
# Atualizar sistema
apt update && apt upgrade -y

# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Instalar Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Instalar Nginx
apt install -y nginx

# Instalar Certbot (SSL)
apt install -y certbot python3-certbot-nginx
```

### 4. Clonar repositório
```bash
cd /opt
git clone https://github.com/seu_usuario/autoflow-saas.git
cd autoflow-saas
```

### 5. Configurar variáveis de ambiente
```bash
# Edite o .env com credenciais reais
nano backend/.env
```

Preencha com:
```
MP_ACCESS_TOKEN=sua_chave_real
MP_PUBLIC_KEY=sua_public_key_real
API_URL=https://api.seu_dominio.com
FRONTEND_URL=https://seu_dominio.com
ENVIRONMENT=production
DEBUG=False
```

### 6. Iniciar containers
```bash
docker-compose up -d
```

### 7. Configurar Nginx como Proxy Reverso

Crie `/etc/nginx/sites-available/autoflow`:

```nginx
# Frontend
server {
    listen 80;
    server_name seu_dominio.com www.seu_dominio.com;

    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Backend
server {
    listen 80;
    server_name api.seu_dominio.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Ative o site:
```bash
ln -s /etc/nginx/sites-available/autoflow /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### 8. Configurar SSL com Certbot
```bash
certbot --nginx -d seu_dominio.com -d www.seu_dominio.com -d api.seu_dominio.com
```

### 9. Setup automático de renovação
```bash
systemctl enable certbot.timer
systemctl start certbot.timer
```

---

## 📋 Opção 2: Deploy em Heroku

### 1. Instalar Heroku CLI
```bash
# No seu computador local
curl https://cli.heroku.com/install.sh | sh
heroku login
```

### 2. Criar aplicações
```bash
# Backend
heroku create autoflow-saas-backend
heroku buildpacks:add heroku/python -a autoflow-saas-backend

# Frontend
heroku create autoflow-saas-frontend
heroku buildpacks:add heroku/nodejs -a autoflow-saas-frontend
```

### 3. Configurar variáveis de ambiente
```bash
# Backend
heroku config:set MP_ACCESS_TOKEN=sua_chave -a autoflow-saas-backend
heroku config:set MP_PUBLIC_KEY=sua_public_key -a autoflow-saas-backend
heroku config:set API_URL=https://autoflow-saas-backend.herokuapp.com -a autoflow-saas-backend

# Frontend
heroku config:set REACT_APP_API_URL=https://autoflow-saas-backend.herokuapp.com -a autoflow-saas-frontend
```

### 4. Criar Procfile (Backend)

`backend/Procfile`:
```
web: gunicorn main:app
```

Instale Gunicorn:
```bash
echo "gunicorn" >> backend/requirements.txt
```

### 5. Deploy
```bash
# Backend
cd backend
heroku git:remote -a autoflow-saas-backend
git push heroku main

# Frontend
cd ../frontend
heroku git:remote -a autoflow-saas-frontend
git push heroku main
```

---

## 📋 Opção 3: Deploy em Vercel (Frontend) + Railway (Backend)

### Frontend em Vercel

1. Conecte seu GitHub ao Vercel
2. Importe o projeto
3. Configure variáveis de ambiente:
   ```
   VITE_API_URL=https://seu-backend.railway.app
   ```

### Backend em Railway

1. Acesse railway.app
2. Crie novo projeto
3. Conecte seu GitHub
4. Configure:
   - Buildpack: Python
   - Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

---

## 🔒 Segurança em Produção

### 1. HTTPS Obrigatório
```python
# backend/main.py
from fastapi.middleware.trustedhost import TrustedHostMiddleware

app.add_middleware(
    TrustedHostMiddleware, 
    allowed_hosts=["seu_dominio.com", "www.seu_dominio.com"]
)
```

### 2. CORS Seguro
```python
# backend/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://seu_dominio.com"],  # Não use "*"
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 3. Rate Limiting
```bash
pip install slowapi
```

```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.post("/create-preference")
@limiter.limit("5/minute")
async def create_preference(request: Request, ...):
    # ...
```

### 4. Variáveis Seguras
```bash
# NUNCA cometa .env
# Use secrets em produção (AWS Secrets Manager, etc)
```

---

## 📊 Monitoramento

### Logs
```bash
# DigitalOcean
docker-compose logs -f backend
docker-compose logs -f frontend

# Heroku
heroku logs -f -a autoflow-saas-backend
```

### Health Checks
```bash
curl https://seu_dominio.com/health
```

### Uptime Monitoring
- Pingdom
- UptimeRobot
- New Relic

---

## 🔄 CI/CD com GitHub Actions

Crie `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy Backend
        run: |
          # Deploy backend
          heroku git:remote -a autoflow-saas-backend
          git push heroku main
      
      - name: Deploy Frontend
        run: |
          # Deploy frontend
          heroku git:remote -a autoflow-saas-frontend
          git push heroku main
```

---

## 📈 Performance

### Otimizações Frontend
```javascript
// vite.config.js
export default {
  build: {
    minify: 'terser',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom']
        }
      }
    }
  }
}
```

### Otimizações Backend
```python
# main.py
from fastapi_cache2 import FastAPICache2
from fastapi_cache2.backends.redis import RedisBackend
from redis import asyncio as aioredis

@app.on_event("startup")
async def startup():
    redis = aioredis.from_url("redis://localhost")
    FastAPICache2.init(RedisBackend(redis), prefix="fastapi-cache")
```

---

## 🚨 Troubleshooting

### API não conecta com Frontend
```bash
# Verifique CORS
curl -i https://seu_backend.com/health

# Verifique firewall
ufw allow 8000/tcp
ufw allow 5173/tcp
```

### Certificado SSL expirou
```bash
# Renovar manualmente
certbot renew --force-renewal
```

### Mercado Pago retorna erro
```
✓ Verifique credenciais em produção
✓ Verifique URLs de callback (back_urls)
✓ Verifique money_in/money_out no dashboard
```

---

## ✅ Checklist de Deploy

- [ ] Credenciais Mercado Pago em produção
- [ ] CORS configurado corretamente
- [ ] HTTPS/SSL ativo
- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados (se usando)
- [ ] Backups automatizados
- [ ] Logs configurados
- [ ] Monitoring ativo
- [ ] Teste fluxo de pagamento completo
- [ ] Email de confirmação funcionando

---

## 📞 Suporte

Dúvidas durante o deploy? Contate via WhatsApp!

**Boa sorte! 🚀**
