import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'ProPlayer - Music, in its element',
  description: 'A calmer place for the tracks you love. HiFi streaming + local files.',
  openGraph: {
    title: 'ProPlayer',
    description: 'Pro audio player with lyrics, comments, and video',
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#0A0C10] text-[#F5F5F7] antialiased">{children}</body>
    </html>
  )
}
