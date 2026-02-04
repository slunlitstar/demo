import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI学习星图 - Cyber Portfolio',
  description: 'An immersive AI learning showcase with 3D effects',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
