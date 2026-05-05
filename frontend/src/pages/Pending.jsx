import React, { useEffect, useState } from 'react'
import { Clock, Check, AlertCircle } from 'lucide-react'

export default function Pending() {
  const [timeLeft, setTimeLeft] = useState(3600) // 1 hora

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => prev > 0 ? prev - 1 : 0)
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 text-white flex items-center justify-center px-4">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-yellow-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-yellow-600/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto w-full">
        {/* Pending Card */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-yellow-500/50 blur-2xl rounded-full animate-pulse"></div>
              <div className="relative">
                <Clock className="w-24 h-24 text-yellow-400 animate-spin" />
              </div>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Pagamento Pendente ⏳
          </h1>

          <p className="text-xl text-purple-300/70 mb-2">
            Estamos processando seu pagamento
          </p>

          <p className="text-purple-300/50">
            Isso pode levar alguns minutos. Você será notificado por e-mail quando confirmado.
          </p>
        </div>

        {/* Status Card */}
        <div className="p-8 rounded-2xl border border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 backdrop-blur-sm mb-8">
          <h2 className="text-lg font-bold text-yellow-300 mb-6 flex items-center gap-2">
            <Clock className="w-5 h-5 animate-spin" />
            Status do Pagamento
          </h2>

          {/* Timeline */}
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-yellow-600 flex items-center justify-center">
                <Check className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-white">Pagamento Recebido</p>
                <p className="text-sm text-yellow-300/70">Sua transação foi iniciada</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full border-2 border-yellow-500 flex items-center justify-center animate-pulse">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="font-semibold text-white">Processando com Mercado Pago</p>
                <p className="text-sm text-yellow-300/70">Aguardando confirmação da instituição financeira</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full border-2 border-purple-500/30 flex items-center justify-center">
                <div className="w-2 h-2 bg-purple-500/30 rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="font-semibold text-purple-300/70">Chave de Acesso Entregue</p>
                <p className="text-sm text-purple-300/50">Você receberá via e-mail</p>
              </div>
            </div>
          </div>
        </div>

        {/* Countdown */}
        <div className="p-8 rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 backdrop-blur-sm mb-8">
          <h3 className="text-lg font-bold text-purple-200 mb-6 text-center">
            Verifique Sua Caixa de E-mail
          </h3>

          <div className="text-center mb-6">
            <p className="text-sm text-purple-300/70 mb-4">
              Tempo para confirmar manualmente:
            </p>
            <div className="text-5xl font-black bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
          </div>

          <div className="space-y-3 text-sm text-purple-300/70">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-yellow-400 mt-0.5" />
              <p>Se o pagamento for confirmado antes do tempo expirar, você receberá um e-mail de confirmação</p>
            </div>
            <div className="flex gap-3">
              <Check className="w-5 h-5 flex-shrink-0 text-green-400 mt-0.5" />
              <p>Sua chave de acesso será entregue automaticamente</p>
            </div>
          </div>
        </div>

        {/* What to do */}
        <div className="p-6 rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 backdrop-blur-sm mb-8">
          <h3 className="font-bold text-purple-200 mb-4">Recomendações</h3>

          <ul className="space-y-3 text-sm text-purple-300/70">
            <li className="flex gap-3">
              <span className="text-purple-400">✓</span>
              <span>Verifique sua caixa de e-mail e a pasta de spam</span>
            </li>
            <li className="flex gap-3">
              <span className="text-purple-400">✓</span>
              <span>Não feche esta página até a confirmação</span>
            </li>
            <li className="flex gap-3">
              <span className="text-purple-400">✓</span>
              <span>Se passar 1 hora, contate nosso suporte</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => window.location.href = '/'}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-bold transition-all duration-300 shadow-lg shadow-purple-500/50"
          >
            Voltar ao Início
          </button>

          <button
            onClick={() => window.open('https://wa.me/5585999999999', '_blank')}
            className="flex-1 py-3 rounded-xl border border-purple-500/50 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 hover:text-purple-200 font-bold transition-all duration-300"
          >
            Contatar Suporte
          </button>
        </div>

        {/* Refresh button */}
        <div className="mt-4">
          <button
            onClick={() => window.location.reload()}
            className="w-full py-2 rounded-xl border border-purple-500/30 bg-purple-500/5 hover:bg-purple-500/10 text-purple-300 hover:text-purple-200 text-sm font-semibold transition-all duration-300"
          >
            🔄 Atualizar Status
          </button>
        </div>
      </div>
    </div>
  )
}
