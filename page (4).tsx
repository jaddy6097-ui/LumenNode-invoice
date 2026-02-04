"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff } from "lucide-react"
import { addActivity } from "@/lib/activity-logger" // Import addActivity

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    // Check if already logged in
    const isLoggedIn = localStorage.getItem("darkmc-auth")
    if (isLoggedIn === "true") {
      router.push("/dashboard")
    }
  }, [router])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (email === "utkarsh@darkbyte.in" && password === "utkarsh#darkbyte7827") {
      localStorage.setItem("darkmc-auth", "true")
      addActivity("Logged In", `User ${email} successfully logged in.`) // Log login
      router.push("/dashboard")
    } else {
      setError("Invalid credentials. Please try again.")
      addActivity("Login Failed", `Attempted login with email: ${email}.`) // Log failed login
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-midnight-blue via-royal-gradient-start to-midnight-blue flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto bg-midnight-blue/50 backdrop-blur-md border-royal-gradient-start/30 shadow-lg text-light-pixel-white">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold flex items-center justify-center gap-2">
            <img src="/images/darkmc-logo.png" alt="DarkMc Logo" className="h-10 w-10" />
            <span className="bg-gradient-to-r from-royal-gradient-start to-royal-gradient-end bg-clip-text text-transparent">
              DarkMc
            </span>
          </CardTitle>
          <CardDescription className="text-light-pixel-white/80">
            Sign in to access your invoice dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-light-pixel-white">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-light-pixel-white">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-light-pixel-white/70 hover:text-light-pixel-white"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            {error && <p className="text-sm text-gold-crown-yellow">{error}</p>}
            <Button type="submit" className="w-full bg-primary-blue hover:bg-primary-blue/90 text-light-pixel-white">
              Sign In
            </Button>
          </form>
        </CardContent>
      </Card>
      <footer className="fixed bottom-4 left-1/2 transform -translate-x-1/2">
        <a
          href="https://discord.gg/pgk2Y33b"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-light-pixel-white/70 hover:text-light-pixel-white transition-colors"
        >
          Made by Prince
        </a>
      </footer>
    </div>
  )
}
