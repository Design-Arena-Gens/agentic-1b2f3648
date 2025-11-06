'use client'

import { useEffect, useRef } from 'react'

interface NetworkGridProps {
  mousePosition: { x: number; y: number }
}

export default function NetworkGrid({ mousePosition }: NetworkGridProps) {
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

    const gridSize = 60
    const nodes: { x: number; y: number; vx: number; vy: number; baseX: number; baseY: number }[] = []

    // Create grid nodes
    for (let x = 0; x < canvas.width + gridSize; x += gridSize) {
      for (let y = 0; y < canvas.height + gridSize; y += gridSize) {
        nodes.push({
          x,
          y,
          vx: 0,
          vy: 0,
          baseX: x,
          baseY: y,
        })
      }
    }

    let animationFrameId: number

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update nodes based on mouse position
      nodes.forEach((node) => {
        const dx = mousePosition.x * 100 - (node.x - canvas.width / 2)
        const dy = mousePosition.y * 100 - (node.y - canvas.height / 2)
        const distance = Math.sqrt(dx * dx + dy * dy)
        const maxDistance = 200

        if (distance < maxDistance) {
          const force = (maxDistance - distance) / maxDistance
          node.vx += (dx / distance) * force * 0.5
          node.vy += (dy / distance) * force * 0.5
        }

        // Return to base position
        node.vx += (node.baseX - node.x) * 0.05
        node.vy += (node.baseY - node.y) * 0.05

        // Apply velocity
        node.x += node.vx
        node.y += node.vy

        // Damping
        node.vx *= 0.85
        node.vy *= 0.85
      })

      // Draw connections
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.08)'
      ctx.lineWidth = 1

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i]

        // Connect to right neighbor
        const rightNeighbor = nodes.find(
          (n) => Math.abs(n.baseX - node.baseX - gridSize) < 1 && Math.abs(n.baseY - node.baseY) < 1
        )
        if (rightNeighbor) {
          const distance = Math.hypot(node.x - rightNeighbor.x, node.y - rightNeighbor.y)
          const opacity = Math.max(0, 1 - distance / (gridSize * 2))
          ctx.strokeStyle = `rgba(59, 130, 246, ${opacity * 0.15})`
          ctx.beginPath()
          ctx.moveTo(node.x, node.y)
          ctx.lineTo(rightNeighbor.x, rightNeighbor.y)
          ctx.stroke()
        }

        // Connect to bottom neighbor
        const bottomNeighbor = nodes.find(
          (n) => Math.abs(n.baseX - node.baseX) < 1 && Math.abs(n.baseY - node.baseY - gridSize) < 1
        )
        if (bottomNeighbor) {
          const distance = Math.hypot(node.x - bottomNeighbor.x, node.y - bottomNeighbor.y)
          const opacity = Math.max(0, 1 - distance / (gridSize * 2))
          ctx.strokeStyle = `rgba(59, 130, 246, ${opacity * 0.15})`
          ctx.beginPath()
          ctx.moveTo(node.x, node.y)
          ctx.lineTo(bottomNeighbor.x, bottomNeighbor.y)
          ctx.stroke()
        }
      }

      // Draw nodes
      nodes.forEach((node) => {
        const distanceFromMouse = Math.hypot(
          mousePosition.x * canvas.width - node.x,
          mousePosition.y * canvas.height - node.y
        )
        const maxDistance = 150
        const proximity = Math.max(0, 1 - distanceFromMouse / maxDistance)

        ctx.fillStyle = `rgba(96, 165, 250, ${0.2 + proximity * 0.6})`
        ctx.beginPath()
        ctx.arc(node.x, node.y, 1.5 + proximity * 2, 0, Math.PI * 2)
        ctx.fill()
      })

      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationFrameId)
    }
  }, [mousePosition])

  return (
    <canvas
      ref={canvasRef}
      className="absolute left-0 top-0 h-full w-full opacity-40"
      style={{ pointerEvents: 'none' }}
    />
  )
}
