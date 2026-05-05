import React from 'react'
import { AlertCircle, RotateCcw, MessageCircle } from 'lucide-react'

export default function Failure() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 text-white flex items-center justify-center px-4">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-red-600/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-red-600/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto w-full">
        {/* Error Card */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-red-500/50 blur-2xl rounded-full"></div>
              <AlertCircle className="w-24 h-24 text-red-400 relative" />
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Pagamento Recusado 😕
          </h1>

          <p className="text-xl text-purple-300/70 mb-2">
            Desculpe, o pagamento não foi processado
          </p>

          <p className="text-purple-300/50">
            Verifique os dados do seu cartão e tente novamente
          </p>
        </div>

        {/* Error Details */}
        <div className="p-8 rounded-2xl border border-red-500/30 bg-gradient-to-br from-red-500/10 to-red-500/5 backdrop-blur-sm mb-8">
          <h2 className="text-lg font-bold text-red-300 mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Possíveis Causas
          </h2>

          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="text-red-400 mt-1">•</span>
              <span className="text-red-300/80">Dados do cartão incorretos ou expirados</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-red-400 mt-1">•</span>
              <span className="text-red-300/80">Saldo insuficiente</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-red-400 mt-1">•</span>
              <span className="text-red-300/80">Restrições do banco ou operadora</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-red-400 mt-1">•</span>
              <span className="text-red-300/80">Falha na conexão com o servidor</span>
            </li>
          </ul>
        </div>

        {/* What to do next */}
        <div className="p-8 rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 backdrop-blur-sm mb-8">
          <h3 className="text-lg font-bold text-purple-200 mb-6">O Que Fazer Agora?</h3>

          <div className="space-y-4">
            <div className="flex gap-4 p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
              <span className="text-2xl">🔄</span>
              <div>
                <p className="font-semibold text-white mb-1">Tentar Novamente</p>
                <p className="text-sm text-purple-300/70">Clique no botão abaixo para voltar ao checkout e tentar com outro cartão</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
              <span className="text-2xl">💬</span>
              <div>
                <p className="font-semibold text-white mb-1">Contatar Suporte</p>
                <p className="text-sm text-purple-300/70">Nosso time pode ajudá-lo a resolver o problema via WhatsApp</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
              <span className="text-2xl">⏱️</span>
              <div>
                <p className="font-semibold text-white mb-1">Esperar um Pouco</p>
                <p className="text-sm text-purple-300/70">Às vezes, uma falha temporária do banco. Aguarde 5 minutos e tente novamente</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => window.history.back()}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-bold transition-all duration-300 shadow-lg shadow-purple-500/50 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Tentar Novamente
          </button>

          <button
            onClick={() => window.open('https://wa.me/5585999999999', '_blank')}
            className="flex-1 py-3 rounded-xl border border-green-500/50 bg-green-500/10 hover:bg-green-500/20 text-green-300 hover:text-green-200 font-bold transition-all duration-300 flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-5 h-5" />
            Suporte WhatsApp
          </button>
        </div>

        {/* Back to home */}
        <div className="mt-4">
          <button
            onClick={() => window.location.href = '/'}
            className="w-full py-3 rounded-xl border border-purple-500/30 bg-purple-500/5 hover:bg-purple-500/10 text-purple-300 hover:text-purple-200 font-semibold transition-all duration-300"
          >
            Voltar ao Início
          </button>
        </div>

        {/* Help Text */}
        <div className="mt-8 p-4 rounded-xl bg-purple-500/5 border border-purple-500/20 text-center">
          <p className="text-sm text-purple-300/70">
            Código de Erro: <span className="font-mono text-purple-300">{Math.random().toString(36).substr(2, 8).toUpperCase()}</span>
          </p>
          <p className="text-xs text-purple-300/50 mt-2">
            Se o problema persistir, compartilhe este código com nosso suporte
          </p>
        </div>
      </div>
    </div>
  )
}
