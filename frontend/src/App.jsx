import React, { useState, useEffect } from 'react'
import Header from './components/Header'
import Showcase from './components/Showcase'
import AuthModal from './components/AuthModal'
import ConfiguratorV2 from './components/ConfiguratorV2'
import Checkout from './components/Checkout'
import Footer from './components/Footer'
import FloatingWhatsApp from './components/FloatingWhatsApp'

export default function App() {
  const [currentPage, setCurrentPage] = useState('showcase')
  const [selectedAutomation, setSelectedAutomation] = useState(null)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (e) {
        console.error("Erro ao carregar usuário:", e)
      }
    }
  }, [])

  // Estado inicial atualizado com os novos campos do ConfiguratorV2
  const [config, setConfig] = useState({
    type: 'pessoal',
    complexity: 'rapido',
    os: 'linux',
    language: 'python',
    database: false,
    email: '',
    ai_feature: 'nenhuma',
    security_level: 'basico',
    external_apis: false,
    has_login: false
  })

  const handleSelectAutomation = (automation, type) => {
    setSelectedAutomation(automation)
    setConfig(prev => ({ ...prev, type }))
    setCurrentPage('configurator')
  }

  const handleConfigChange = (newConfig) => {
    setConfig(newConfig)
  }

  const handleProceedToCheckout = () => {
    if (!config.email) {
      alert('Por favor, preencha o e-mail antes de prosseguir')
      return
    }
    setCurrentPage('checkout')
  }

  const handleBackToShowcase = () => {
    setCurrentPage('showcase')
    setSelectedAutomation(null)
  }

  const handleBackToConfigurator = () => {
    setCurrentPage('configurator')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 text-white overflow-x-hidden">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10">
        <Header 
          currentPage={currentPage} 
          onBackToShowcase={handleBackToShowcase}
        />

        <main className="min-h-screen">
          {currentPage === 'showcase' && (
            <Showcase onSelectAutomation={handleSelectAutomation} />
          )}
          
          {currentPage === 'configurator' && selectedAutomation && (
            <ConfiguratorV2
              automation={selectedAutomation}
              config={config}
              onConfigChange={handleConfigChange}
              onProceedToCheckout={handleProceedToCheckout}
              onBack={handleBackToShowcase}
            />
          )}
          
          {currentPage === 'checkout' && (
            <Checkout
              config={config}
              onBack={handleBackToConfigurator}
            />
          )}
        </main>

        <Footer />
        <FloatingWhatsApp email={config.email} />

        {/* Modal de Autenticação condicional (opcional, dependendo da sua lógica de Header) */}
        {showAuthModal && (
          <AuthModal 
            onClose={() => setShowAuthModal(false)} 
            onAuthSuccess={(userData) => {
              setUser(userData)
              localStorage.setItem('user', JSON.stringify(userData))
              setShowAuthModal(false)
            }}
          />
        )}
      </div>
    </div>
  )
}