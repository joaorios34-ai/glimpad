// Leitor de QR code do app Android. A câmera e a leitura ficam no próprio aparelho (jsQR, sem serviço do Google):
// nenhuma imagem nem diagnóstico sai do celular.
import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import { Button } from '@/components/ui/button'

export function LeitorQR({ aoLer, aoFechar }: { aoLer: (texto: string) => void; aoFechar: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let fluxo: MediaStream | null = null
    let quadro = 0
    let lido = false
    let fechado = false
    const tela = document.createElement('canvas')
    const ctx = tela.getContext('2d', { willReadFrequently: true })

    const ler = () => {
      const v = video.current
      if (!lido && v && ctx && v.readyState >= 2 && v.videoWidth > 0) {
        // Lê numa versão menor da imagem: mais rápido e suficiente para o QR da tela do PC.
        const escala = Math.min(1, 640 / v.videoWidth)
        tela.width = Math.round(v.videoWidth * escala)
        tela.height = Math.round(v.videoHeight * escala)
        ctx.drawImage(v, 0, 0, tela.width, tela.height)
        const r = jsQR(ctx.getImageData(0, 0, tela.width, tela.height).data, tela.width, tela.height)
        if (r?.data) {
          lido = true
          aoLer(r.data)
          return
        }
      }
      quadro = requestAnimationFrame(ler)
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((f) => {
        // Fechou o leitor antes de a câmera abrir (por ex. com o pedido de permissão na tela): desliga já.
        if (fechado) return f.getTracks().forEach((t) => t.stop())
        fluxo = f
        if (video.current) {
          video.current.srcObject = f
          video.current.play().catch(() => {})
        }
        quadro = requestAnimationFrame(ler)
      })
      .catch(() => setErro('Sem acesso à câmera. Permita a câmera nas configurações do Android, ou digite o endereço.'))

    return () => {
      fechado = true
      cancelAnimationFrame(quadro)
      fluxo?.getTracks().forEach((t) => t.stop())
    }
  }, [aoLer])

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background p-6">
      <p className="text-sm text-muted-foreground">Aponte para o QR code da página Parear celular no PC.</p>
      <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-2xl border bg-black">
        <video ref={video} muted playsInline className="h-full w-full object-cover" />
      </div>
      {erro && <p role="alert" className="max-w-xs text-center text-sm text-rose-400">{erro}</p>}
      <Button variant="secondary" onClick={aoFechar}>Cancelar</Button>
    </div>
  )
}
