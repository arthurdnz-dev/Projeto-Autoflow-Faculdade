import React, { useState, useEffect } from 'react'
import { Check, Zap } from 'lucide-react'

export default function Configurator({ automation, config, onConfigChange, onProceedToCheckout, onBack }) {
  const [pricing, setPricing] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    calculatePrice()
  }, [config])

  const calculatePrice = async () => {
  try {
    setLoading(true)
    const response = await fetch('http://localhost:8000/calculate-price', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    })
    
    if (!response.ok) {
        throw new Error('Falha na resposta do servidor');
    }

    const data = await response.json()
    setPricing(data)
  } catch (error) {
    console.error('Erro ao calcular preço:', error)
    // Opcional: setPricing(null) para mostrar o loading em caso de erro
  } finally {
    setLoading(false)
  }
}

  const handleConfigChange = (field, value) => {
    const newConfig = { ...config, [field]: value }
    onConfigChange(newConfig)
  }

  const ConfigOption = ({ label, options, value, onChange, icon }) => (
    <div className="mb-8">
      <label className="flex items-center gap-2 text-lg font-semibold text-purple-200 mb-4">
        <span className="text-2xl">{icon}</span>
        {label}
      </label>
      <div className="grid grid-cols-2 gap-4">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`p-4 rounded-xl border-2 transition-all duration-300 flex items-center justify-center gap-3 font-semibold ${
              value === option.value
                ? 'border-purple-500 bg-purple-500/20 text-purple-100'
                : 'border-purple-500/30 bg-purple-500/5 text-purple-300 hover:border-purple-400/50'
            }`}
          >
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
              value === option.value
                ? 'border-purple-400 bg-purple-500'
                : 'border-purple-500/50'
            }`}>
              {value === option.value && <Check className="w-3 h-3 text-white" />}
            </div>
            <span className="text-sm sm:text-base">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  )

  const CheckboxOption = ({ label, checked, onChange, icon }) => (
    <button
      onClick={() => onChange(!checked)}
      className={`w-full p-4 rounded-xl border-2 transition-all duration-300 flex items-center justify-between font-semibold ${
        checked
          ? 'border-purple-500 bg-purple-500/20 text-purple-100'
          : 'border-purple-500/30 bg-purple-500/5 text-purple-300 hover:border-purple-400/50'
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <span className="text-sm sm:text-base">{label}</span>
      </div>
      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
        checked
          ? 'border-purple-400 bg-purple-500'
          : 'border-purple-500/50'
      }`}>
        {checked && <Check className="w-4 h-4 text-white" />}
      </div>
    </button>
  )

  return (
    <section className="relative py-12 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="mb-8 text-purple-300 hover:text-purple-200 flex items-center gap-2 transition"
        >
          ← Voltar
        </button>

        {/* Title */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <span className="text-5xl">{automation.icon}</span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Configurar {automation.title}
            </h2>
          </div>
          <p className="text-purple-300/70 text-lg">
            Personalize sua automação de acordo com suas necessidades
          </p>
        </div>

        {/* Configuration Container */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Options */}
          <div className="lg:col-span-2">
            <div className="p-8 rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 backdrop-blur-sm">
              {/* Complexity */}
              <ConfigOption
                label="Nível de Complexidade"
                icon="⚡"
                value={config.complexity}
                onChange={(value) => handleConfigChange('complexity', value)}
                options={[
                  { value: 'rapido', label: 'Rápido' },
                  { value: 'complexo', label: 'Complexo' }
                ]}
              />

              {/* Operating System */}
              <ConfigOption
                label="Sistema Operacional"
                icon="🖥️"
                value={config.os}
                onChange={(value) => handleConfigChange('os', value)}
                options={[
                  { value: 'linux', label: 'Linux' },
                  { value: 'windows', label: 'Windows' }
                ]}
              />

              {/* Programming Language */}
              <ConfigOption
                label="Linguagem de Programação"
                icon="💻"
                value={config.language}
                onChange={(value) => handleConfigChange('language', value)}
                options={[
                  { value: 'python', label: 'Python' },
                  { value: 'node', label: 'Node.js' }
                ]}
              />

              {/* Database */}
              <div className="mb-8">
                <label className="flex items-center gap-2 text-lg font-semibold text-purple-200 mb-4">
                  <span className="text-2xl">🗄️</span>
                  Opções Adicionais
                </label>
                <CheckboxOption
                  label="Incluir Banco de Dados (+$29.99)"
                  checked={config.database}
                  onChange={(value) => handleConfigChange('database', value)}
                  icon="📊"
                />
              </div>

              {/* Email */}
              <div className="mb-8">
                <label className="flex items-center gap-2 text-lg font-semibold text-purple-200 mb-4">
                  <span className="text-2xl">📧</span>
                  E-mail para Contato
                </label>
                <input
                  type="email"
                  placeholder="seu@email.com"
                  value={config.email}
                  onChange={(e) => handleConfigChange('email', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-purple-500/30 bg-purple-500/5 text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20 transition"
                />
              </div>
            </div>
          </div>

          {/* Right Column - Pricing */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-600/20 to-cyan-500/10 backdrop-blur-sm">
              <h3 className="text-lg font-bold text-purple-200 mb-6 flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-400" />
                Resumo de Preços
              </h3>

              {pricing && pricing.basePrice !== undefined ? (
  <>
    <div className="space-y-3 mb-6 pb-6 border-b border-purple-500/20">
      <div className="flex justify-between text-sm text-purple-300">
        <span>Preço Base</span>
        <span>${pricing?.basePrice?.toFixed(2) || "0.00"}</span>
      </div>
      
      {pricing?.complexityMultiplier !== 1 && (
        <div className="flex justify-between text-sm text-purple-300">
          <span>Complexidade ({config.complexity === 'complexo' ? '+20%' : '0%'})</span>
          <span>×{pricing?.complexityMultiplier?.toFixed(1) || "1.0"}</span>
        </div>
      )}
      
      {pricing?.typeMultiplier !== 1 && (
        <div className="flex justify-between text-sm text-purple-300">
          <span>Tipo ({config.type === 'empresarial' ? '+50%' : '0%'})</span>
          <span>×{pricing?.typeMultiplier?.toFixed(1) || "1.0"}</span>
        </div>
      )}
      
      {pricing?.databasePrice > 0 && (
        <div className="flex justify-between text-sm text-purple-300">
          <span>Banco de Dados</span>
          <span>+${pricing?.databasePrice?.toFixed(2) || "0.00"}</span>
        </div>
      )}
    </div>

    <div className="mb-6">
      <div className="text-sm text-purple-400 mb-2">Preço Total</div>
      <div className="text-4xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
        ${pricing?.totalPrice?.toFixed(2) || "0.00"}
      </div>
    </div>
                  <button
                    onClick={onProceedToCheckout}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-bold transition-all duration-300 shadow-lg shadow-purple-500/50 hover:shadow-purple-500/70"
                  >
                    Ir para Checkout
                  </button>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin">
                    <Zap className="w-6 h-6 text-purple-400" />
                  </div>
                </div>
              )}

              <p className="text-xs text-purple-400/60 text-center mt-4">
                Pagamento seguro via Mercado Pago
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
