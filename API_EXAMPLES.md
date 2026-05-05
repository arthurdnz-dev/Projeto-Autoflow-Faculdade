# API Examples - AutoFlow SaaS

## 📡 Usando cURL

### 1. Health Check
```bash
curl -X GET http://localhost:8000/health
```

**Response:**
```json
{
  "status": "ok",
  "message": "AutoFlow SaaS API is running"
}
```

---

### 2. Listar Automações
```bash
curl -X GET http://localhost:8000/automations
```

---

### 3. Calcular Preço - Exemplo 1 (Pessoal, Rápido, Sem BD)
```bash
curl -X POST http://localhost:8000/calculate-price \
  -H "Content-Type: application/json" \
  -d '{
    "type": "pessoal",
    "complexity": "rapido",
    "os": "linux",
    "language": "python",
    "database": false,
    "email": "user@example.com"
  }'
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

---

### 4. Calcular Preço - Exemplo 2 (Empresarial, Complexo, Com BD)
```bash
curl -X POST http://localhost:8000/calculate-price \
  -H "Content-Type: application/json" \
  -d '{
    "type": "empresarial",
    "complexity": "complexo",
    "os": "windows",
    "language": "node",
    "database": true,
    "email": "empresa@example.com"
  }'
```

**Response:**
```json
{
  "basePrice": 99.99,
  "complexityMultiplier": 1.2,
  "typeMultiplier": 1.5,
  "databasePrice": 29.99,
  "totalPrice": 269.97
}
```

---

### 5. Criar Preferência de Pagamento
```bash
curl -X POST http://localhost:8000/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "config": {
      "type": "pessoal",
      "complexity": "complexo",
      "os": "linux",
      "language": "python",
      "database": true,
      "email": "customer@example.com"
    },
    "basePrice": 99.99
  }'
```

**Response:**
```json
{
  "success": true,
  "preference_id": "1234567890",
  "init_point": "https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=...",
  "total_price": 179.98,
  "config": {
    "type": "pessoal",
    "complexity": "complexo",
    "os": "linux",
    "language": "python",
    "database": true,
    "email": "customer@example.com"
  }
}
```

---

## 🐍 Usando Python

### Instalação de dependências
```bash
pip install requests
```

### 1. Health Check
```python
import requests

response = requests.get('http://localhost:8000/health')
print(response.json())
```

---

### 2. Listar Automações
```python
import requests

response = requests.get('http://localhost:8000/automations')
automations = response.json()

print("Automações Pessoais:")
for auto in automations['pessoal']:
    print(f"- {auto['title']}: {auto['description']}")

print("\nAutomações Empresariais:")
for auto in automations['empresarial']:
    print(f"- {auto['title']}: {auto['description']}")
```

---

### 3. Calcular Preço
```python
import requests

url = 'http://localhost:8000/calculate-price'
payload = {
    'type': 'empresarial',
    'complexity': 'complexo',
    'os': 'windows',
    'language': 'node',
    'database': True,
    'email': 'user@example.com'
}

response = requests.post(url, json=payload)
pricing = response.json()

print(f"Preço Base: R$ {pricing['basePrice']}")
print(f"Multiplicador de Complexidade: {pricing['complexityMultiplier']}x")
print(f"Multiplicador de Tipo: {pricing['typeMultiplier']}x")
print(f"Preço de BD: R$ {pricing['databasePrice']}")
print(f"Preço Total: R$ {pricing['totalPrice']}")
```

---

### 4. Criar Preferência e Redirecionar
```python
import requests
import webbrowser

url = 'http://localhost:8000/create-preference'
payload = {
    'config': {
        'type': 'pessoal',
        'complexity': 'rapido',
        'os': 'linux',
        'language': 'python',
        'database': False,
        'email': 'customer@example.com'
    },
    'basePrice': 99.99
}

response = requests.post(url, json=payload)
data = response.json()

if data['success']:
    print(f"Preferência criada: {data['preference_id']}")
    print(f"Preço Total: R$ {data['total_price']}")
    
    # Abrir o checkout do Mercado Pago
    webbrowser.open(data['init_point'])
else:
    print("Erro ao criar preferência")
```

---

### 5. Script Completo de Teste
```python
import requests

class AutoFlowAPI:
    def __init__(self, base_url='http://localhost:8000'):
        self.base_url = base_url
    
    def health_check(self):
        """Verifica se a API está funcionando"""
        response = requests.get(f'{self.base_url}/health')
        return response.json()
    
    def get_automations(self):
        """Retorna lista de automações"""
        response = requests.get(f'{self.base_url}/automations')
        return response.json()
    
    def calculate_price(self, type, complexity, os, language, database, email):
        """Calcula preço dinâmico"""
        payload = {
            'type': type,
            'complexity': complexity,
            'os': os,
            'language': language,
            'database': database,
            'email': email
        }
        response = requests.post(f'{self.base_url}/calculate-price', json=payload)
        return response.json()
    
    def create_preference(self, config, base_price=99.99):
        """Cria preferência no Mercado Pago"""
        payload = {
            'config': config,
            'basePrice': base_price
        }
        response = requests.post(f'{self.base_url}/create-preference', json=payload)
        return response.json()


# Uso
if __name__ == '__main__':
    api = AutoFlowAPI()
    
    # 1. Verificar saúde da API
    print("1. Health Check:")
    print(api.health_check())
    print()
    
    # 2. Listar automações
    print("2. Automações Disponíveis:")
    autos = api.get_automations()
    print(f"   Pessoais: {len(autos['pessoal'])}")
    print(f"   Empresariais: {len(autos['empresarial'])}")
    print()
    
    # 3. Calcular preço
    print("3. Calculando Preço...")
    pricing = api.calculate_price(
        type='empresarial',
        complexity='complexo',
        os='linux',
        language='python',
        database=True,
        email='teste@example.com'
    )
    print(f"   Preço Total: R$ {pricing['totalPrice']}")
    print()
    
    # 4. Criar preferência
    print("4. Criando Preferência...")
    pref = api.create_preference(
        config={
            'type': 'pessoal',
            'complexity': 'rapido',
            'os': 'windows',
            'language': 'python',
            'database': False,
            'email': 'customer@example.com'
        }
    )
    if pref['success']:
        print(f"   ✓ Preferência criada!")
        print(f"   ID: {pref['preference_id']}")
        print(f"   Total: R$ {pref['total_price']}")
        print(f"   Link: {pref['init_point']}")
    else:
        print("   ✗ Erro ao criar preferência")
```

---

## 📊 Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK - Requisição bem-sucedida | Health check, GET |
| 201 | Created - Recurso criado | POST criar preferência |
| 400 | Bad Request - Dados inválidos | Email inválido |
| 500 | Server Error - Erro do servidor | Falha Mercado Pago |

---

## 🔍 Debug

### Ver todas as requisições
```bash
# Em um terminal, inicie tcpdump
tcpdump -i lo -A "tcp port 8000 or tcp port 5173"
```

### Logs do Backend
```bash
# Os logs aparecem no terminal onde você executou:
python main.py
```

### Logs do Frontend
```bash
# Abra o console do navegador (F12)
# Veja aba "Console" para logs
```

---

## 🚀 Integrando com Seu Sistema

### JavaScript/TypeScript
```javascript
const response = await fetch('http://localhost:8000/create-preference', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    config: { /* ... */ },
    basePrice: 99.99
  })
});
const data = await response.json();
window.location.href = data.init_point;
```

### PHP
```php
$curl = curl_init();
curl_setopt_array($curl, array(
  CURLOPT_URL => "http://localhost:8000/create-preference",
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
  CURLOPT_POSTFIELDS => json_encode([
    "config" => [ /* ... */ ],
    "basePrice" => 99.99
  ])
));
$response = curl_exec($curl);
$data = json_decode($response, true);
header("Location: " . $data['init_point']);
```

### Ruby
```ruby
require 'net/http'
require 'json'

uri = URI('http://localhost:8000/create-preference')
http = Net::HTTP.new(uri.host, uri.port)
request = Net::HTTP::Post.new(uri.path)
request['Content-Type'] = 'application/json'
request.body = JSON.generate({
  config: { /* ... */ },
  basePrice: 99.99
})

response = http.request(request)
data = JSON.parse(response.body)
redirect_to data['init_point']
```

---

Aproveite a API! 🚀
