import React, { useState, useEffect } from 'react'
import { Zap, Building2, User } from 'lucide-react'

export default function Showcase({ onSelectAutomation }) {
  const [automations, setAutomations] = useState({ pessoal: [], empresarial: [] })
  const [activeTab, setActiveTab] = useState('pessoal')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAutomations = async () => {
      try {
        const response = await fetch('http://localhost:8000/automations')
        const data = await response.json()
        setAutomations(data)
      } catch (error) {
        console.error('Erro ao carregar automações:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAutomations()
  }, [])

  const currentAutomations = automations[activeTab] || []

  return (
    <section className="relative py-12 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-block mb-4 px-4 py-2 rounded-full border border-purple-500/30 bg-purple-500/10">
            <span className="text-sm text-purple-300 flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Automações Inteligentes
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-4 bg-gradient-to-r from-purple-200 via-purple-100 to-cyan-300 bg-clip-text text-transparent">
            Automatize Seus Fluxos
          </h2>
          <p className="text-lg text-purple-200/70 max-w-2xl mx-auto">
            Escolha entre automações pessoais para produtividade ou empresariais para escalar seus negócios
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center gap-4 mb-12">
          <button
            onClick={() => setActiveTab('pessoal')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
              activeTab === 'pessoal'
                ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/50'
                : 'bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:border-purple-400/50'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="hidden sm:inline">Automações</span> Pessoais
          </button>
          <button
            onClick={() => setActiveTab('empresarial')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
              activeTab === 'empresarial'
                ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/50'
                : 'bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:border-purple-400/50'
            }`}
          >
            <Building2 className="w-5 h-5" />
            <span className="hidden sm:inline">Automações</span> Empresariais
          </button>
        </div>

        {/* Automations Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin">
              <Zap className="w-8 h-8 text-purple-400" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {currentAutomations.map((automation, index) => (
              <div
                key={automation.id}
                className="group relative cursor-pointer"
                onClick={() => onSelectAutomation(automation, activeTab)}
                style={{
                  animation: `slideIn 0.5s ease-out ${index * 0.1}s both`
                }}
              >
                {/* Card */}
                <div className="relative p-6 sm:p-8 rounded-2xl border border-purple-500/20 hover:border-purple-400/50 transition-all duration-300 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 hover:from-purple-500/10 hover:to-cyan-500/10">
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-purple-600/10 to-cyan-600/10"></div>

                  <div className="relative z-10">
                    {/* Icon */}
                    <div className="text-4xl sm:text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                      {automation.icon}
                    </div>

                    {/* Title and Description */}
                    <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 group-hover:text-purple-200 transition">
                      {automation.title}
                    </h3>
                    <p className="text-purple-300/80 text-sm sm:text-base mb-4">
                      {automation.description}
                    </p>

                    {/* CTA Button */}
                    <div className="inline-flex items-center gap-2 text-purple-400 group-hover:text-cyan-300 transition">
                      <span className="text-sm font-semibold">Configurar</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </div>
                </div>

                {/* Glow effect */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300 bg-gradient-to-r from-purple-600/20 to-cyan-600/20 -z-10"></div>
              </div>
            ))}
          </div>
        )}

        {/* CTA Section */}
        <div className="text-center py-8">
          <p className="text-purple-300/60 text-sm sm:text-base">
            Cada automação pode ser customizada de acordo com suas necessidades
          </p>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
      `}</style>
    </section>
  )
}
