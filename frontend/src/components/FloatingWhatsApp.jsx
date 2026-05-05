import React from 'react'

export default function FloatingWhatsApp({ email }) {
  const handleWhatsAppClick = () => {
    const message = encodeURIComponent(
      `Olá! Gostaria de um orçamento personalizado para a automação AutoFlow SaaS. E-mail para contato: ${email || 'não informado'}`
    )
    const whatsappUrl = `https://wa.me/5585999999999?text=${message}`
    window.open(whatsappUrl, '_blank')
  }

  return (
    <button
      onClick={handleWhatsAppClick}
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg hover:shadow-2xl transition-all duration-300 flex items-center justify-center group hover:scale-110"
      title="Conversar no WhatsApp"
    >
      <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-4.95 1.175c-1.488.674-2.863 1.688-3.97 2.91a9.9 9.9 0 00-1.996 3.783c-.474 1.298-.703 2.683-.703 4.088 0 1.405.229 2.79.703 4.088.36.98.876 1.916 1.528 2.77a9.898 9.898 0 003.97 2.91c1.488.674 2.979 1.01 4.471 1.01 1.492 0 2.983-.336 4.471-1.01a9.898 9.898 0 003.97-2.91c.652-.853 1.168-1.79 1.528-2.77.474-1.298.703-2.683.703-4.088 0-1.405-.229-2.79-.703-4.088a9.898 9.898 0 00-1.528-2.77 9.898 9.898 0 00-3.97-2.91c-1.488-.674-2.979-1.01-4.471-1.01z"/>
      </svg>
      
      {/* Tooltip */}
      <div className="absolute bottom-full right-0 mb-2 bg-slate-950 border border-purple-500/50 rounded-lg px-3 py-2 text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <p className="text-white font-semibold">Orçamento Manual</p>
        <div className="absolute bottom-0 right-3 translate-y-2 border-4 border-transparent border-t-slate-950"></div>
      </div>
    </button>
  )
}
