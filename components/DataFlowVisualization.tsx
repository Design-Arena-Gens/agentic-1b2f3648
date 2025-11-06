'use client'

import { useEffect, useRef } from 'react'

interface DataFlowVisualizationProps {
  mousePosition: { x: number; y: number }
}

export default function DataFlowVisualization({ mousePosition }: DataFlowVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    class DataPacket {
      x: number
      y: number
      vx: number
      vy: number
      size: number
      opacity: number
      color: string
      trail: { x: number; y: number; opacity: number }[]

      constructor(x: number, y: number) {
        this.x = x
        this.y = y
        this.vx = (Math.random() - 0.5) * 2
        this.vy = (Math.random() - 0.5) * 2
        this.size = Math.random() * 3 + 1
        this.opacity = Math.random() * 0.5 + 0.5
        this.color = ['rgba(59, 130, 246,', 'rgba(96, 165, 250,', 'rgba(37, 99, 235,'][
          Math.floor(Math.random() * 3)
        ]
        this.trail = []
      }

      update(width: number, height: number) {
        // Store trail
        if (Math.random() > 0.3) {
          this.trail.push({ x: this.x, y: this.y, opacity: this.opacity })
          if (this.trail.length > 15) {
            this.trail.shift()
          }
        }

        this.x += this.vx
        this.y += this.vy

        // Wrap around edges
        if (this.x < 0) this.x = width
        if (this.x > width) this.x = 0
        if (this.y < 0) this.y = height
        if (this.y > height) this.y = 0

        // Update trail opacity
        this.trail.forEach((point, index) => {
          point.opacity *= 0.95
        })
        this.trail = this.trail.filter((point) => point.opacity > 0.01)
      }

      draw(ctx: CanvasRenderingContext2D) {
        // Draw trail
        this.trail.forEach((point, index) => {
          const trailSize = this.size * (index / this.trail.length)
          ctx.fillStyle = `${this.color} ${point.opacity * 0.3})`
          ctx.beginPath()
          ctx.arc(point.x, point.y, trailSize, 0, Math.PI * 2)
          ctx.fill()
        })

        // Draw packet
        ctx.fillStyle = `${this.color} ${this.opacity})`
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fill()

        // Draw glow
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 3)
        gradient.addColorStop(0, `${this.color} ${this.opacity * 0.4})`)
        gradient.addColorStop(1, `${this.color} 0)`)
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const packets: DataPacket[] = []
    const packetCount = 80

    // Initialize packets
    for (let i = 0; i < packetCount; i++) {
      packets.push(new DataPacket(Math.random() * canvas.width, Math.random() * canvas.height))
    }

    let animationFrameId: number

    const animate = () => {
      ctx.fillStyle = 'rgba(10, 10, 10, 0.1)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      packets.forEach((packet) => {
        packet.update(canvas.width, canvas.height)
        packet.draw(ctx)

        // Connect nearby packets
        packets.forEach((otherPacket) => {
          const dx = packet.x - otherPacket.x
          const dy = packet.y - otherPacket.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < 150 && distance > 0) {
            const opacity = (1 - distance / 150) * 0.2
            ctx.strokeStyle = `rgba(59, 130, 246, ${opacity})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(packet.x, packet.y)
            ctx.lineTo(otherPacket.x, otherPacket.y)
            ctx.stroke()
          }
        })
      })

      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute left-0 top-0 h-full w-full opacity-20"
      style={{ pointerEvents: 'none', mixBlendMode: 'screen' }}
    />
  )
}
