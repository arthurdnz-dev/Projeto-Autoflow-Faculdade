import React, { useState, useEffect } from 'react'
import { Check, Zap, ChevronDown } from 'lucide-react'

export default function ConfiguratorV2({ automation, config, onConfigChange, onProceedToCheckout, onBack }) {
  const [pricing, setPricing] = useState(null)
  const [loading, setLoading] = useState(false)
  const [languages, setLanguages] = useState([])
  const [aiFeatures, setAiFeatures] = useState([])
  const [securityLevels, setSecurityLevels] = useState([])
  const [expandedSection, setExpandedSection] = useState('Configuração Básica')

  useEffect(() => {
    calculatePrice()
    fetchOptions()
  }, [config])

  const fetchOptions = async () => {
    try {
      const [langRes, aiRes, secRes] = await Promise.all([
        fetch('http://localhost:8000/languages'),
        fetch('http://localhost:8000/ai-features'),
        fetch('http://localhost:8000/security-levels')
      ])
      
      const langData = await langRes.json()
      const aiData = await aiRes.json()
      const secData = await secRes.json()
      
      setLanguages(langData.languages || [])
      setAiFeatures(aiData.features || [])
      setSecurityLevels(secData.levels || [])
    } catch (error) {
      console.error('Erro ao buscar opções:', error)
    }
  }

  const calculatePrice = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:8000/calculate-price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })
      const data = await response.json()
      setPricing(data)
    } catch (error) {
      console.error('Erro ao calcular preço:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleConfigChange = (field, value) => {
    const newConfig = { ...config, [field]: value }
    onConfigChange(newConfig)
  }

  const ToggleOption = ({ label, checked, onChange, icon, description }) => (
    <button
      onClick={() => onChange(!checked)}
      className={`w-full p-4 rounded-xl border-2 transition-all duration-300 flex items-center justify-between font-semibold text-left ${
        checked
          ? 'border-purple-500 bg-purple-500/20 text-purple-100'
          : 'border-purple-500/30 bg-purple-500/5 text-purple-300 hover:border-purple-400/50'
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="text-sm sm:text-base">{label}</p>
          {description && <p className="text-xs text-purple-400">{description}</p>}
        </div>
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

  const SelectOption = ({ label, value, options, onChange, icon }) => (
    <div className="mb-6">
      <label className="flex items-center gap-2 text-lg font-semibold text-purple-200 mb-4">
        <span className="text-2xl">{icon}</span>
        {label}
      </label>
      <div className="grid grid-cols-2 gap-3">
        {options?.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`p-3 rounded-xl border-2 transition-all duration-300 flex items-center justify-center gap-2 font-semibold text-center ${
              value === option.value
                ? 'border-purple-500 bg-purple-500/20 text-purple-100'
                : 'border-purple-500/30 bg-purple-500/5 text-purple-300 hover:border-purple-400/50'
            }`}
          >
            <span className="text-sm">{option.name}</span>
            {option.price > 0 && <span className="text-xs text-cyan-400">+${option.price}</span>}
          </button>
        ))}
      </div>
    </div>
  )

  const CollapsibleSection = ({ title, icon, children }) => (
    <div className="mb-4 rounded-xl border border-purple-500/20 bg-purple-500/5 overflow-hidden">
      <button
        onClick={() => setExpandedSection(expandedSection === title ? null : title)}
        className="w-full p-4 flex items-center justify-between hover:bg-purple-500/10 transition"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{icon}</span>
          <span className="font-semibold text-purple-200">{title}</span>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-purple-400 transition-transform ${
            expandedSection === title ? 'rotate-180' : ''
          }`}
        />
      </button>
      {expandedSection === title && (
        <div className="p-4 border-t border-purple-500/20 space-y-4">
          {children}
        </div>
      )}
    </div>
  )

  return (
    <section className="relative py-12 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={onBack}
          className="mb-8 text-purple-300 hover:text-purple-200 flex items-center gap-2 transition"
        >
          ← Voltar
        </button>

        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <span className="text-5xl">{automation?.icon}</span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Configurar {automation?.title}
            </h2>
          </div>
          <p className="text-purple-300/70 text-lg">
            Personalize sua automação com as opções que mais se adequam ao seu projeto
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="p-8 rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 backdrop-blur-sm">
              
              <CollapsibleSection title="Configuração Básica" icon="⚙️">
                <SelectOption
                  label="Nível de Complexidade"
                  icon="⚡"
                  value={config.complexity}
                  onChange={(value) => handleConfigChange('complexity', value)}
                  options={[
                    { name: 'Rápido', value: 'rapido' },
                    { name: 'Complexo', value: 'complexo' }
                  ]}
                />

                <SelectOption
                  label="Sistema Operacional"
                  icon="🖥️"
                  value={config.os}
                  onChange={(value) => handleConfigChange('os', value)}
                  options={[
                    { name: 'Linux', value: 'linux' },
                    { name: 'Windows', value: 'windows' }
                  ]}
                />
              </CollapsibleSection>

              <CollapsibleSection title="Linguagem de Programação" icon="💻">
                <div className="grid grid-cols-2 gap-3">
                  {languages?.map((lang) => (
                    <button
                      key={lang.value}
                      onClick={() => handleConfigChange('language', lang.value)}
                      className={`p-3 rounded-xl border-2 transition-all duration-300 text-center ${
                        config.language === lang.value
                          ? 'border-purple-500 bg-purple-500/20 text-purple-100'
                          : 'border-purple-500/30 bg-purple-500/5 text-purple-300 hover:border-purple-400/50'
                      }`}
                    >
                      <p className="font-semibold text-sm">{lang.name}</p>
                      <p className="text-xs text-cyan-400">×{lang.multiplier}</p>
                    </button>
                  ))}
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Inteligência Artificial" icon="🤖">
                <div className="grid grid-cols-2 gap-3">
                  {aiFeatures?.map((ai) => (
                    <button
                      key={ai.value}
                      onClick={() => handleConfigChange('ai_feature', ai.value)}
                      className={`p-3 rounded-xl border-2 transition-all duration-300 text-center ${
                        config.ai_feature === ai.value
                          ? 'border-purple-500 bg-purple-500/20 text-purple-100'
                          : 'border-purple-500/30 bg-purple-500/5 text-purple-300 hover:border-purple-400/50'
                      }`}
                    >
                      <p className="font-semibold text-sm">{ai.name}</p>
                      {ai.price > 0 && <p className="text-xs text-cyan-400">+${ai.price}</p>}
                    </button>
                  ))}
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Nível de Segurança" icon="🔒">
                <div className="space-y-3">
                  {securityLevels?.map((sec) => (
                    <button
                      key={sec.value}
                      onClick={() => handleConfigChange('security_level', sec.value)}
                      className={`w-full p-3 rounded-xl border-2 transition-all duration-300 text-left ${
                        config.security_level === sec.value
                          ? 'border-purple-500 bg-purple-500/20'
                          : 'border-purple-500/30 bg-purple-500/5 hover:border-purple-400/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-purple-200">{sec.name}</p>
                        {sec.price > 0 && <p className="text-xs text-cyan-400">+${sec.price}</p>}
                      </div>
                      <p className="text-xs text-purple-300/60 mt-1">
                        {sec.features?.join(', ')}
                      </p>
                    </button>
                  ))}
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Recursos Adicionais" icon="✨">
                <ToggleOption
                  label="APIs Externas"
                  icon="🔗"
                  description="Integração com APIs externas (+$19.99)"
                  checked={config.external_apis}
                  onChange={(value) => handleConfigChange('external_apis', value)}
                />
                <ToggleOption
                  label="Sistema de Login"
                  icon="🔐"
                  description="Autenticação e gerenciamento de usuários (+$49.99)"
                  checked={config.has_login}
                  onChange={(value) => handleConfigChange('has_login', value)}
                />
                <ToggleOption
                  label="Banco de Dados"
                  icon="🗄️"
                  description="Armazenamento de dados persistente (+$29.99)"
                  checked={config.database}
                  onChange={(value) => handleConfigChange('database', value)}
                />
              </CollapsibleSection>

              <div className="mt-8">
                <label className="flex items-center gap-2 text-lg font-semibold text-purple-200 mb-4">
                  <span className="text-2xl">📧</span>
                  E-mail para Contato
                </label>
                <input
                  type="email"
                  placeholder="seu@email.com"
                  value={config.email || ''}
                  onChange={(e) => handleConfigChange('email', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-purple-500/30 bg-purple-500/5 text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20 transition"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-600/20 to-cyan-500/10 backdrop-blur-sm">
              <h3 className="text-lg font-bold text-purple-200 mb-6 flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-400" />
                Resumo de Preços
              </h3>

              {pricing ? (
                <>
                  <div className="space-y-2 mb-6 pb-6 border-b border-purple-500/20 text-xs">
                    <div className="flex justify-between text-purple-300">
                      <span>Preço Base</span>
                      <span>${(pricing.basePrice || 0).toFixed(2)}</span>
                    </div>
                    {pricing.complexityMultiplier !== 1 && (
                      <div className="flex justify-between text-purple-300">
                        <span>Complexidade</span>
                        <span>×{(pricing.complexityMultiplier || 1).toFixed(1)}</span>
                      </div>
                    )}
                    {pricing.languageMultiplier !== 1 && (
                      <div className="flex justify-between text-purple-300">
                        <span>Linguagem</span>
                        <span>×{(pricing.languageMultiplier || 1).toFixed(1)}</span>
                      </div>
                    )}
                    {pricing.databasePrice > 0 && (
                      <div className="flex justify-between text-purple-300">
                        <span>Banco de Dados</span>
                        <span>+${(pricing.databasePrice || 0).toFixed(2)}</span>
                      </div>
                    )}
                    {pricing.externalApiPrice > 0 && (
                      <div className="flex justify-between text-purple-300">
                        <span>APIs Externas</span>
                        <span>+${(pricing.externalApiPrice || 0).toFixed(2)}</span>
                      </div>
                    )}
                    {pricing.aiFeaturePrice > 0 && (
                      <div className="flex justify-between text-purple-300">
                        <span>IA</span>
                        <span>+${(pricing.aiFeaturePrice || 0).toFixed(2)}</span>
                      </div>
                    )}
                    {pricing.securityLevelPrice > 0 && (
                      <div className="flex justify-between text-purple-300">
                        <span>Segurança</span>
                        <span>+${(pricing.securityLevelPrice || 0).toFixed(2)}</span>
                      </div>
                    )}
                    {pricing.loginSystemPrice > 0 && (
                      <div className="flex justify-between text-purple-300">
                        <span>Sistema Login</span>
                        <span>+${(pricing.loginSystemPrice || 0).toFixed(2)}</span>
                      </div>
                    )}
                  </div>

                  <div className="mb-6">
                    <div className="text-sm text-purple-400 mb-2">Preço Total</div>
                    <div className="text-4xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                      ${(pricing.totalPrice || 0).toFixed(2)}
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