import React, { useState, useEffect } from 'react'
import {
  LayoutDashboard, ShoppingBag, DollarSign,
  FileText, Users, LogOut, RefreshCw,
  TrendingUp, AlertCircle, CheckCircle, Clock
} from 'lucide-react'

const API = 'http://localhost:8000'

function getToken() {
  return localStorage.getItem('access_token')
}

async function apiFetch(path) {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${getToken()}` }
  })
  if (!res.ok) throw new Error(`Erro ${res.status}`)
  return res.json()
}

// ── Painel Resumo ──────────────────────────────────────────
function PainelResumo() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    apiFetch('/admin/dashboard')
      .then(setData)
      .catch(() => setError('Não foi possível carregar o resumo.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />
  if (error) return <ErroCard msg={error} />

  const totalReceita = data?.reduce((acc, c) => acc + (c.total_pago || 0), 0) ?? 0
  const totalClientes = data?.length ?? 0
  const totalPedidos = data?.reduce((acc, c) => acc + (c.total_pedidos || 0), 0) ?? 0
  const totalNFs = data?.reduce((acc, c) => acc + (c.total_notas_fiscais || 0), 0) ?? 0

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-6">Visão geral</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard icon={<Users className="w-5 h-5" />} label="Clientes" value={totalClientes} color="purple" />
        <MetricCard icon={<ShoppingBag className="w-5 h-5" />} label="Pedidos" value={totalPedidos} color="cyan" />
        <MetricCard icon={<DollarSign className="w-5 h-5" />} label="Receita Total" value={`R$ ${totalReceita.toFixed(2)}`} color="green" />
        <MetricCard icon={<FileText className="w-5 h-5" />} label="Notas Fiscais" value={totalNFs} color="amber" />
      </div>

      <h3 className="text-base font-semibold text-purple-200 mb-3">Clientes cadastrados</h3>
      <div className="overflow-x-auto rounded-xl border border-purple-500/20">
        <table className="w-full text-sm text-left">
          <thead className="bg-purple-900/30 text-purple-300 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">E-mail</th>
              <th className="px-4 py-3 text-right">Pedidos</th>
              <th className="px-4 py-3 text-right">Total Pago</th>
              <th className="px-4 py-3 text-right">NFs</th>
            </tr>
          </thead>
          <tbody>
            {data.map((c, i) => (
              <tr key={i} className="border-t border-purple-500/10 hover:bg-purple-900/20 transition">
                <td className="px-4 py-3 text-white font-medium">{c.cliente_nome}</td>
                <td className="px-4 py-3 text-purple-300">{c.cliente_email}</td>
                <td className="px-4 py-3 text-right text-purple-200">{c.total_pedidos}</td>
                <td className="px-4 py-3 text-right text-green-400 font-medium">R$ {(c.total_pago || 0).toFixed(2)}</td>
                <td className="px-4 py-3 text-right text-purple-200">{c.total_notas_fiscais}</td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-purple-400">Nenhum cliente ainda.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Pedidos ────────────────────────────────────────────────
function Pedidos() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    apiFetch('/admin/orders')
      .then(setData)
      .catch(() => setError('Não foi possível carregar os pedidos.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />
  if (error) return <ErroCard msg={error} />

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-6">Pedidos dos clientes</h2>
      <div className="overflow-x-auto rounded-xl border border-purple-500/20">
        <table className="w-full text-sm text-left">
          <thead className="bg-purple-900/30 text-purple-300 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Automação</th>
              <th className="px-4 py-3">Linguagem</th>
              <th className="px-4 py-3 text-right">Valor</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3">Data</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((p, i) => (
              <tr key={i} className="border-t border-purple-500/10 hover:bg-purple-900/20 transition">
                <td className="px-4 py-3 text-purple-400 font-mono">{p.pedido_id}</td>
                <td className="px-4 py-3">
                  <p className="text-white font-medium">{p.cliente_nome}</p>
                  <p className="text-purple-400 text-xs">{p.cliente_email}</p>
                </td>
                <td className="px-4 py-3 text-purple-200">{p.automacao}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-md bg-purple-800/40 text-purple-300 text-xs font-mono">{p.language}</span>
                </td>
                <td className="px-4 py-3 text-right text-green-400 font-medium">R$ {(p.valor_cobrado || 0).toFixed(2)}</td>
                <td className="px-4 py-3 text-center">
                  <StatusBadge status={p.status_pedido} />
                </td>
                <td className="px-4 py-3 text-purple-400 text-xs">{p.data_pedido?.slice(0, 10)}</td>
              </tr>
            ))}
            {(!data || data.length === 0) && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-purple-400">Nenhum pedido ainda.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Valores Pagos ──────────────────────────────────────────
function ValoresPagos() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    apiFetch('/admin/orders')
      .then(setData)
      .catch(() => setError('Não foi possível carregar os valores.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />
  if (error) return <ErroCard msg={error} />

  const totalPago = (data || []).reduce((acc, p) => acc + (p.valor_pago || 0), 0)

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-2">Valores pagos</h2>
      <p className="text-purple-400 text-sm mb-6">Receita total: <span className="text-green-400 font-semibold text-base">R$ {totalPago.toFixed(2)}</span></p>

      <div className="overflow-x-auto rounded-xl border border-purple-500/20">
        <table className="w-full text-sm text-left">
          <thead className="bg-purple-900/30 text-purple-300 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Automação</th>
              <th className="px-4 py-3 text-right">Valor cobrado</th>
              <th className="px-4 py-3 text-right">Valor pago</th>
              <th className="px-4 py-3 text-center">Pagamento</th>
              <th className="px-4 py-3">Validade</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((p, i) => (
              <tr key={i} className="border-t border-purple-500/10 hover:bg-purple-900/20 transition">
                <td className="px-4 py-3">
                  <p className="text-white font-medium">{p.cliente_nome}</p>
                  <p className="text-purple-400 text-xs">{p.cliente_email}</p>
                </td>
                <td className="px-4 py-3 text-purple-200">{p.automacao}</td>
                <td className="px-4 py-3 text-right text-purple-300">R$ {(p.valor_cobrado || 0).toFixed(2)}</td>
                <td className="px-4 py-3 text-right text-green-400 font-semibold">R$ {(p.valor_pago || 0).toFixed(2)}</td>
                <td className="px-4 py-3 text-center">
                  <StatusBadge status={p.status_pagamento} />
                </td>
                <td className="px-4 py-3 text-purple-400 text-xs">{p.validade_assinatura?.slice(0, 10) || '—'}</td>
              </tr>
            ))}
            {(!data || data.length === 0) && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-purple-400">Nenhum pagamento ainda.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Notas Fiscais ──────────────────────────────────────────
function NotasFiscais() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    apiFetch('/admin/invoices')
      .then(setData)
      .catch(() => setError('Não foi possível carregar as notas fiscais.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />
  if (error) return <ErroCard msg={error} />

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-6">Notas fiscais</h2>
      <div className="overflow-x-auto rounded-xl border border-purple-500/20">
        <table className="w-full text-sm text-left">
          <thead className="bg-purple-900/30 text-purple-300 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Número NF</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Automação</th>
              <th className="px-4 py-3 text-right">Valor</th>
              <th className="px-4 py-3">Emitida em</th>
              <th className="px-4 py-3 text-center">PDF</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((nf, i) => (
              <tr key={i} className="border-t border-purple-500/10 hover:bg-purple-900/20 transition">
                <td className="px-4 py-3 font-mono text-cyan-400">{nf.numero_nf}</td>
                <td className="px-4 py-3">
                  <p className="text-white font-medium">{nf.cliente_nome}</p>
                  <p className="text-purple-400 text-xs">{nf.cliente_email}</p>
                </td>
                <td className="px-4 py-3 text-purple-200">{nf.automacao}</td>
                <td className="px-4 py-3 text-right text-green-400 font-medium">R$ {(nf.valor || 0).toFixed(2)}</td>
                <td className="px-4 py-3 text-purple-400 text-xs">{nf.emitida_em?.slice(0, 10)}</td>
                <td className="px-4 py-3 text-center">
                  {nf.pdf_url
                    ? <a href={nf.pdf_url} target="_blank" rel="noreferrer" className="text-cyan-400 hover:text-cyan-300 underline text-xs">Baixar</a>
                    : <span className="text-purple-500 text-xs">—</span>
                  }
                </td>
              </tr>
            ))}
            {(!data || data.length === 0) && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-purple-400">Nenhuma nota fiscal emitida ainda.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Contatos ───────────────────────────────────────────────
function Contatos() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busca, setBusca] = useState('')

  useEffect(() => {
    apiFetch('/admin/clients')
      .then(setData)
      .catch(() => setError('Não foi possível carregar os contatos.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />
  if (error) return <ErroCard msg={error} />

  const filtrado = (data || []).filter(c =>
    c.name?.toLowerCase().includes(busca.toLowerCase()) ||
    c.email?.toLowerCase().includes(busca.toLowerCase())
  )

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-4">Contatos dos clientes</h2>
      <input
        type="text"
        placeholder="Buscar por nome ou e-mail..."
        value={busca}
        onChange={e => setBusca(e.target.value)}
        className="w-full mb-6 px-4 py-2 rounded-lg border border-purple-500/30 bg-purple-500/10 text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-400/50 text-sm"
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtrado.map((c, i) => (
          <div key={i} className="bg-purple-900/20 border border-purple-500/20 rounded-xl p-4 hover:border-purple-400/40 transition">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-cyan-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {c.name?.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-white font-medium text-sm truncate">{c.name}</p>
                <p className="text-purple-400 text-xs truncate">{c.email}</p>
              </div>
            </div>
            <div className="text-xs text-purple-400 border-t border-purple-500/20 pt-2 mt-1">
              Cliente desde {c.created_at?.slice(0, 10)}
            </div>
          </div>
        ))}
        {filtrado.length === 0 && (
          <p className="col-span-3 text-center text-purple-400 py-8">Nenhum cliente encontrado.</p>
        )}
      </div>
    </div>
  )
}

// ── Componentes auxiliares ─────────────────────────────────
function MetricCard({ icon, label, value, color }) {
  const colors = {
    purple: 'bg-purple-600/20 border-purple-500/30 text-purple-300',
    cyan:   'bg-cyan-600/20 border-cyan-500/30 text-cyan-300',
    green:  'bg-green-600/20 border-green-500/30 text-green-300',
    amber:  'bg-amber-600/20 border-amber-500/30 text-amber-300',
  }
  return (
    <div className={`rounded-xl border p-4 ${colors[color]}`}>
      <div className="flex items-center gap-2 mb-2 opacity-70">{icon}<span className="text-xs uppercase tracking-wide">{label}</span></div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  )
}

function StatusBadge({ status }) {
  const map = {
    completed: { label: 'Concluído', cls: 'bg-green-500/20 text-green-300', icon: <CheckCircle className="w-3 h-3" /> },
    active:    { label: 'Ativo',     cls: 'bg-cyan-500/20 text-cyan-300',   icon: <CheckCircle className="w-3 h-3" /> },
    pending:   { label: 'Pendente',  cls: 'bg-amber-500/20 text-amber-300', icon: <Clock className="w-3 h-3" /> },
    failed:    { label: 'Falhou',    cls: 'bg-red-500/20 text-red-300',     icon: <AlertCircle className="w-3 h-3" /> },
    expired:   { label: 'Expirado',  cls: 'bg-slate-500/20 text-slate-300', icon: <AlertCircle className="w-3 h-3" /> },
  }
  const s = map[status] || { label: status || '—', cls: 'bg-slate-500/20 text-slate-300', icon: null }
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${s.cls}`}>
      {s.icon}{s.label}
    </span>
  )
}

function Spinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <RefreshCw className="w-6 h-6 text-purple-400 animate-spin" />
    </div>
  )
}

function ErroCard({ msg }) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
      <AlertCircle className="w-5 h-5 flex-shrink-0" />
      <p className="text-sm">{msg}</p>
    </div>
  )
}

// ── Componente principal ───────────────────────────────────
const ABAS = [
  { id: 'painel',   label: 'Painel',        icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'pedidos',  label: 'Pedidos',        icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'valores',  label: 'Valores Pagos',  icon: <DollarSign className="w-4 h-4" /> },
  { id: 'notas',    label: 'Notas Fiscais',  icon: <FileText className="w-4 h-4" /> },
  { id: 'contatos', label: 'Contatos',       icon: <Users className="w-4 h-4" /> },
]

export default function AdminDashboard({ user, onLogout }) {
  const [abaAtiva, setAbaAtiva] = useState('painel')

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 text-white">

      {/* Sidebar */}
      <div className="flex">
        <aside className="w-16 sm:w-56 min-h-screen bg-slate-950/70 border-r border-purple-500/20 flex flex-col pt-6 pb-4 flex-shrink-0">
          {/* Logo */}
          <div className="px-4 mb-8 hidden sm:block">
            <h1 className="text-xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">AutoFlow</h1>
            <p className="text-xs text-purple-400 mt-0.5">Painel Admin</p>
          </div>

          {/* Abas */}
          <nav className="flex-1 px-2 space-y-1">
            {ABAS.map(aba => (
              <button
                key={aba.id}
                onClick={() => setAbaAtiva(aba.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  abaAtiva === aba.id
                    ? 'bg-purple-600/30 text-purple-200 border border-purple-500/30'
                    : 'text-purple-400 hover:text-purple-200 hover:bg-purple-900/30'
                }`}
              >
                {aba.icon}
                <span className="hidden sm:inline">{aba.label}</span>
              </button>
            ))}
          </nav>

          {/* Usuário + Sair */}
          <div className="px-2 mt-4 border-t border-purple-500/20 pt-4 space-y-2">
            <div className="px-3 hidden sm:block">
              <p className="text-xs text-purple-300 font-medium truncate">{user?.name}</p>
              <p className="text-xs text-purple-500 truncate">{user?.email}</p>
            </div>
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20 transition"
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </aside>

        {/* Conteúdo principal */}
        <main className="flex-1 p-6 lg:p-8 overflow-auto">
          {abaAtiva === 'painel'   && <PainelResumo />}
          {abaAtiva === 'pedidos'  && <Pedidos />}
          {abaAtiva === 'valores'  && <ValoresPagos />}
          {abaAtiva === 'notas'    && <NotasFiscais />}
          {abaAtiva === 'contatos' && <Contatos />}
        </main>
      </div>
    </div>
  )
}