import React, { useState } from 'react'
import { ChevronLeft, LogOut, LayoutDashboard } from 'lucide-react'
import AuthModal from './AuthModal'

export default function Header({ currentPage, onBackToShowcase, user, onLogin, onLogout }) {
  const [showAuthModal, setShowAuthModal] = useState(false)

  return (
    <>
      {/* Header fixo no topo */}
      <header className="fixed top-0 left-0 right-0 z-20 border-b border-purple-500/20 backdrop-blur-xl bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">

            {/* Logo e Botão Voltar */}
            <div
              className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition"
              onClick={currentPage !== 'showcase' ? onBackToShowcase : null}
            >
              {currentPage !== 'showcase' && (
                <ChevronLeft className="w-5 h-5 text-purple-400" />
              )}
              <div>
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-purple-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">
                  AutoFlow
                </h1>
                <p className="text-xs text-purple-300/60">SaaS</p>
              </div>
            </div>

            {/* Navegação */}
            <nav className="flex items-center gap-2 sm:gap-4">
              <a href="#features" className="text-sm text-purple-300 hover:text-purple-200 transition hidden sm:block">
                Features
              </a>
              <a href="#pricing" className="text-sm text-purple-300 hover:text-purple-200 transition hidden sm:block">
                Preços
              </a>

              {user ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-purple-300 hidden sm:block">
                    Olá, {user.name?.split(' ')[0]}
                  </span>

                  {user.role === 'admin' && (
                    <button
                      onClick={() => onLogin(user, true)}
                      className="flex items-center gap-1 px-3 py-2 rounded-lg bg-cyan-600/20 border border-cyan-500/30 hover:border-cyan-400/50 text-xs sm:text-sm text-cyan-300 hover:text-cyan-200 transition"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span className="hidden sm:inline">Painel Admin</span>
                    </button>
                  )}

                  <button
                    onClick={onLogout}
                    className="flex items-center gap-1 px-3 py-2 rounded-lg bg-red-600/20 border border-red-500/30 hover:border-red-400/50 text-xs sm:text-sm text-red-300 hover:text-red-200 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Sair</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="px-3 sm:px-4 py-2 rounded-lg bg-purple-600/20 border border-purple-500/30 hover:border-purple-400/50 text-xs sm:text-sm text-purple-300 hover:text-purple-200 transition"
                >
                  Login
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Espaçador — empurra o conteúdo da página para baixo do header fixo */}
      <div className="h-16 sm:h-20" />

      {/* Modal de autenticação */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={(userData) => {
            setShowAuthModal(false)
            onLogin(userData)
          }}
        />
      )}
    </>
  )
}