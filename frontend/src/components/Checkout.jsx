import React, { useState, useEffect } from 'react'
import { Lock, Loader } from 'lucide-react'

export default function Checkout({ config, onBack }) {
  const [pricing, setPricing] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    calculatePrice()
  }, [config])

  const calculatePrice = async () => {
    try {
      const response = await fetch('http://localhost:8000/calculate-price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })
      const data = await response.json()
      setPricing(data)
    } catch (error) {
      console.error('Erro ao calcular preço:', error)
    }
  }

  const handlePayment = async () => {
    if (!config.email) {
      setError('Por favor, preencha seu e-mail')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const response = await fetch('http://localhost:8000/create-preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: config,
          basePrice: 99.99
        })
      })

      const data = await response.json()

      // A MÁGICA ESTÁ AQUI: Removemos o data.success
      if (data.init_point) {
        // Redirect to Mercado Pago
        window.location.href = data.init_point
      } else {
        console.error("Faltou o init_point:", data)
        setError('Erro ao processar pagamento. Tente novamente.')
      }
    } catch (err) {
      console.error('Erro:', err)
      setError('Erro ao processar pagamento. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="relative py-12 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="mb-8 text-purple-300 hover:text-purple-200 flex items-center gap-2 transition"
        >
          ← Voltar
        </button>

        {/* Title */}
        <h2 className="text-3xl sm:text-4xl font-black text-white mb-12 text-center">
          Finalizar Compra
        </h2>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="sticky top-24 p-6 rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-600/20 to-cyan-500/10 backdrop-blur-sm">
              <h3 className="text-lg font-bold text-purple-200 mb-6">Resumo da Compra</h3>

              <div className="space-y-4 mb-6 pb-6 border-b border-purple-500/20">
                <div>
                  <p className="text-sm text-purple-400">Tipo</p>
                  <p className="text-white font-semibold capitalize">{config.type}</p>
                </div>
                <div>
                  <p className="text-sm text-purple-400">Complexidade</p>
                  <p className="text-white font-semibold capitalize">{config.complexity}</p>
                </div>
                <div>
                  <p className="text-sm text-purple-400">Sistema Operacional</p>
                  <p className="text-white font-semibold capitalize">{config.os}</p>
                </div>
                <div>
                  <p className="text-sm text-purple-400">Linguagem</p>
                  <p className="text-white font-semibold capitalize">
                    {config.language === 'python' ? 'Python' : 'Node.js'}
                  </p>
                </div>
                {config.database && (
                  <div>
                    <p className="text-sm text-purple-400">Banco de Dados</p>
                    <p className="text-white font-semibold">✓ Incluído</p>
                  </div>
                )}
              </div>

              {pricing && (
                <>
                  <div className="mb-6">
                    <div className="text-sm text-purple-400 mb-2">Preço Total</div>
                    <div className="text-4xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                      ${pricing.totalPrice.toFixed(2)}
                    </div>
                  </div>

                  <p className="text-xs text-purple-400/60 text-center">
                    Uma única taxa de configuração
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Payment Form */}
          <div className="lg:col-span-2 order-1 lg:order-2">
            <div className="p-8 rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 backdrop-blur-sm">
              {/* Email Input */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-purple-200 mb-3">
                  E-mail para Recebimento da Chave
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={config.email}
                    disabled
                    className="w-full px-4 py-3 rounded-xl border border-purple-500/30 bg-purple-500/5 text-purple-300 focus:outline-none"
                  />
                </div>
                <p className="text-xs text-purple-400/60 mt-2">
                  Você receberá a chave de acesso e instruções de instalação neste e-mail
                </p>
              </div>

              {/* Payment Security */}
              <div className="mb-8 p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10">
                <div className="flex items-center gap-3 text-cyan-300">
                  <Lock className="w-5 h-5" />
                  <div>
                    <p className="font-semibold">Pagamento Seguro</p>
                    <p className="text-xs">Processado por Mercado Pago com criptografia SSL</p>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-purple-200 mb-4">
                  Método de Pagamento
                </label>
                <div className="p-4 rounded-xl border-2 border-purple-500 bg-purple-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded flex items-center justify-center text-white text-xs font-bold">
                      MP
                    </div>
                    <div>
                      <p className="font-semibold text-white">Mercado Pago</p>
                      <p className="text-xs text-purple-300">Cartão de crédito, débito e mais</p>
                    </div>
                  </div>
                  <div className="w-5 h-5 rounded-full border-2 border-purple-400 bg-purple-500 flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                </div>
              </div>

              {/* Terms */}
              <div className="mb-8 p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="mt-1 w-4 h-4 rounded border-purple-400 bg-purple-500/20" />
                  <span className="text-xs text-purple-300">
                    Concordo com os <a href="#" className="text-purple-400 hover:text-purple-300 underline">Termos de Serviço</a> e <a href="#" className="text-purple-400 hover:text-purple-300 underline">Política de Privacidade</a>
                  </span>
                </label>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm">
                  {error}
                </div>
              )}

              {/* Payment Button */}
              <button
                onClick={handlePayment}
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-lg transition-all duration-300 shadow-lg shadow-purple-500/50 hover:shadow-purple-500/70 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    🛒 Pagar com Mercado Pago
                  </>
                )}
              </button>

              <p className="text-xs text-purple-400/60 text-center mt-4">
                Você será redirecionado para a página segura do Mercado Pago
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
