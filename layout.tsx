import type React from "react"
import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "DarkMc Invoice App",
  description: "DarkMc - Premium Server Solutions Invoice Management",
  generator: "v0.dev",
  icons: {
    icon: "https://sjc.microlink.io/59fxuPB4zc8FOoW-ek4YT-an7loLJNViaGWZ_FHDHW0ASN7H5F4B6KgsKenqtB-xLWJbY-vclXB5qz19wKLfsA.jpeg", // Favicon from provided image
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        {/* Developer Console Branding */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              console.log("%cDarkMc Invoice App", "color: #00E0FF; font-size: 24px; font-weight: bold;");
              console.log("%cLicense: MIT", "color: #F8F8F8; font-size: 14px;");
              console.log("%cMade By Prince (darkbyte 2024-2025)", "color: #A6A6A6; font-size: 12px;");
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
