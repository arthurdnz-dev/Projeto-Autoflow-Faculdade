import React, { useState, useEffect } from 'react'
import Header from './components/Header'
import Showcase from './components/Showcase'
import AuthModal from './components/AuthModal'
import ConfiguratorV2 from './components/ConfiguratorV2'
import Checkout from './components/Checkout'
import Footer from './components/Footer'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import AdminDashboard from './components/AdminDashboard'

export default function App() {
  const [currentPage, setCurrentPage] = useState('showcase')
  const [selectedAutomation, setSelectedAutomation] = useState(null)
  const [user, setUser] = useState(null)

  // Carrega usuário salvo no localStorage ao abrir o app
  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser)
        setUser(parsed)
        // Se era admin e reabriu o app, volta pro painel
        if (parsed.role === 'admin') setCurrentPage('admin')
      } catch (e) {
        console.error('Erro ao carregar usuário:', e)
      }
    }
  }, [])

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

  // Chamado pelo Header após login bem-sucedido
  const handleLogin = (userData, forceAdmin = false) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
    if (userData.role === 'admin' || forceAdmin) {
      setCurrentPage('admin')
    }
    // cliente fica na página atual (showcase/configurator)
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('user')
    localStorage.removeItem('access_token')
    setCurrentPage('showcase')
    setSelectedAutomation(null)
  }

  const handleSelectAutomation = (automation, type) => {
    setSelectedAutomation(automation)
    setConfig(prev => ({ ...prev, type }))
    setCurrentPage('configurator')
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

  // Painel admin ocupa a tela inteira, sem Header/Footer padrão
  if (currentPage === 'admin' && user?.role === 'admin') {
    return (
      <AdminDashboard
        user={user}
        onLogout={handleLogout}
      />
    )
  }

  // Tela normal para clientes
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 text-white overflow-x-hidden">
      {/* Background decorativo */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10">
        <Header
          currentPage={currentPage}
          onBackToShowcase={handleBackToShowcase}
          user={user}
          onLogin={handleLogin}
          onLogout={handleLogout}
        />

        <main className="min-h-screen">
          {currentPage === 'showcase' && (
            <Showcase onSelectAutomation={handleSelectAutomation} />
          )}

          {currentPage === 'configurator' && selectedAutomation && (
            <ConfiguratorV2
              automation={selectedAutomation}
              config={config}
              onConfigChange={setConfig}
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
      </div>
    </div>
  )
}