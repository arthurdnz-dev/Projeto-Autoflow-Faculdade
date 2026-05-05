import React from 'react'
import { Github, Linkedin, Twitter } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="relative border-t border-purple-500/20 bg-slate-950/50 backdrop-blur-xl mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mb-4">
              AutoFlow
            </h3>
            <p className="text-purple-300/60 text-sm">
              Automatize seus fluxos e aumente sua produtividade
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-purple-200 mb-4">Produto</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">Features</a></li>
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">Preços</a></li>
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">Documentação</a></li>
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">API</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold text-purple-200 mb-4">Empresa</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">Sobre</a></li>
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">Blog</a></li>
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">Carreiras</a></li>
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">Contato</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-purple-200 mb-4">Legal</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">Privacidade</a></li>
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">Termos</a></li>
              <li><a href="#" className="text-purple-300/60 hover:text-purple-300 text-sm transition">Cookies</a></li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-purple-500/20 py-8"></div>

        {/* Bottom */}
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-purple-300/60 text-sm text-center md:text-left mb-4 md:mb-0">
            © 2024 AutoFlow SaaS. Todos os direitos reservados.
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            <a href="#" className="text-purple-300/60 hover:text-purple-300 transition">
              <Github className="w-5 h-5" />
            </a>
            <a href="#" className="text-purple-300/60 hover:text-purple-300 transition">
              <Linkedin className="w-5 h-5" />
            </a>
            <a href="#" className="text-purple-300/60 hover:text-purple-300 transition">
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
