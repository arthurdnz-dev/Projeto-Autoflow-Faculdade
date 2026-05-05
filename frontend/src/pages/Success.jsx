import React, { useEffect, useState } from 'react'
import { CheckCircle, Download, Copy, Mail } from 'lucide-react'

export default function Success() {
  const [copied, setCopied] = useState(false)
  const [email] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('email') || 'seu@email.com'
  })

  const license_key = 'AUTOFLOW-2024-' + Math.random().toString(36).substr(2, 12).toUpperCase()

  const handleCopyKey = () => {
    navigator.clipboard.writeText(license_key)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 text-white flex items-center justify-center px-4">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-green-600/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-green-600/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto w-full">
        {/* Success Card */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-green-500/50 blur-2xl rounded-full"></div>
              <CheckCircle className="w-24 h-24 text-green-400 relative" />
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Pagamento Recebido! 🎉
          </h1>

          <p className="text-xl text-purple-300/70 mb-2">
            Sua automação foi configurada com sucesso
          </p>

          <p className="text-purple-300/50">
            Um e-mail com as instruções foi enviado para <span className="text-purple-300 font-semibold">{email}</span>
          </p>
        </div>

        {/* License Key Card */}
        <div className="p-8 rounded-2xl border border-green-500/30 bg-gradient-to-br from-green-500/10 to-emerald-500/5 backdrop-blur-sm mb-8">
          <h2 className="text-lg font-bold text-green-300 mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Sua Chave de Acesso
          </h2>

          <div className="p-4 rounded-xl border border-green-500/50 bg-green-500/5 mb-4">
            <p className="text-sm text-green-300/70 mb-2">Chave de Licença</p>
            <div className="flex items-center justify-between gap-4">
              <code className="text-white font-mono text-lg break-all">
                {license_key}
              </code>
              <button
                onClick={handleCopyKey}
                className="flex-shrink-0 p-2 rounded-lg bg-green-600/30 hover:bg-green-600/50 border border-green-500/50 text-green-300 transition"
                title="Copiar"
              >
                <Copy className="w-5 h-5" />
              </button>
            </div>
            {copied && (
              <p className="text-xs text-green-400 mt-2">✓ Copiado para a área de transferência!</p>
            )}
          </div>

          <p className="text-sm text-green-300/70">
            Guarde esta chave com segurança. Você precisará dela para acessar sua automação.
          </p>
        </div>

        {/* Next Steps */}
        <div className="p-8 rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 backdrop-blur-sm mb-8">
          <h3 className="text-lg font-bold text-purple-200 mb-6">Próximos Passos</h3>

          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center font-bold text-sm">
                1
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Confirme seu E-mail</p>
                <p className="text-sm text-purple-300/70">Clique no link de confirmação enviado para {email}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Baixe a Automação</p>
                <p className="text-sm text-purple-300/70">Acesse o painel de controle e baixe os arquivos configurados</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center font-bold text-sm">
                3
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Execute no Seu Sistema</p>
                <p className="text-sm text-purple-300/70">Siga as instruções de instalação incluídas no pacote</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center font-bold text-sm">
                4
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Comece a Automatizar</p>
                <p className="text-sm text-purple-300/70">Sua automação estará ativa em minutos</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => window.open(`mailto:${email}?subject=Minha%20Chave%20AutoFlow`, '_blank')}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-bold transition-all duration-300 shadow-lg shadow-purple-500/50 flex items-center justify-center gap-2"
          >
            <Mail className="w-5 h-5" />
            Abrir E-mail
          </button>

          <button
            onClick={() => window.location.href = '/'}
            className="flex-1 py-3 rounded-xl border border-purple-500/50 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 hover:text-purple-200 font-bold transition-all duration-300"
          >
            Voltar ao Início
          </button>
        </div>

        {/* Support */}
        <div className="mt-8 p-4 rounded-xl bg-purple-500/5 border border-purple-500/20 text-center">
          <p className="text-sm text-purple-300/70">
            Dúvidas? Entre em contato via{' '}
            <a href="https://wa.me/5585999999999" className="text-purple-400 hover:text-purple-300 font-semibold">
              WhatsApp
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
