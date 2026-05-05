import React from 'react'
import { ChevronLeft } from 'lucide-react'

export default function Header({ currentPage, onBackToShowcase }) {
  return (
    <header className="relative z-20 border-b border-purple-500/20 backdrop-blur-xl bg-slate-950/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition" 
               onClick={currentPage !== 'showcase' ? onBackToShowcase : null}>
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

          <nav className="flex items-center gap-2 sm:gap-4">
            <a href="#features" className="text-sm text-purple-300 hover:text-purple-200 transition hidden sm:block">
              Features
            </a>
            <a href="#pricing" className="text-sm text-purple-300 hover:text-purple-200 transition hidden sm:block">
              Preços
            </a>
            <button className="px-3 sm:px-4 py-2 rounded-lg bg-purple-600/20 border border-purple-500/30 hover:border-purple-400/50 text-xs sm:text-sm text-purple-300 hover:text-purple-200 transition">
              Login
            </button>
          </nav>
        </div>
      </div>
    </header>
  )
}
