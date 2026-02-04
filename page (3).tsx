"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select" // Import Select components
import { ArrowLeft, Upload, X } from "lucide-react"
import { addActivity } from "@/lib/activity-logger" // Import addActivity

interface Invoice {
  id: string
  ram: number
  disk: number
  cpu: string
  pricing: number
  paymentDate: string
  repaymentDate?: string // Made optional
  paymentProof?: string
  createdAt: string
  serverId?: string
  backups: number // Changed to number for backup count
  allocation: string
  status: string // Added status field
}

export default function NewInvoice() {
  const [formData, setFormData] = useState({
    serverId: "",
    ram: "",
    disk: "",
    cpu: "",
    pricing: "",
    paymentDate: "",
    repaymentDate: "", // Initialize as empty string
    paymentProof: "",
    backups: 0, // Initialize backups to 0
    allocation: "",
    status: "pending", // Initialize status
  })
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Check authentication
    const isLoggedIn = localStorage.getItem("darkmc-auth")
    if (isLoggedIn !== "true") {
      router.push("/")
    }
  }, [router])

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPaymentProofFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setFormData((prev) => ({
          ...prev,
          paymentProof: e.target?.result as string,
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const removeFile = () => {
    setPaymentProofFile(null)
    setFormData((prev) => ({
      ...prev,
      paymentProof: "",
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const invoice: Invoice = {
      id: Date.now().toString(),
      serverId: formData.serverId,
      ram: Number.parseFloat(formData.ram),
      disk: Number.parseFloat(formData.disk),
      cpu: formData.cpu,
      pricing: Number.parseFloat(formData.pricing),
      paymentDate: formData.paymentDate,
      repaymentDate: formData.repaymentDate || undefined, // Set to undefined if empty
      paymentProof: formData.paymentProof,
      createdAt: new Date().toISOString(),
      backups: Number(formData.backups), // Include backups as number
      allocation: formData.allocation,
      status: formData.status, // Include status
    }

    // Save to localStorage
    const existingInvoices = JSON.parse(localStorage.getItem("darkmc-invoices") || "[]")
    const updatedInvoices = [...existingInvoices, invoice]
    localStorage.setItem("darkmc-invoices", JSON.stringify(updatedInvoices))

    addActivity("Created Invoice", `New invoice ID: ${invoice.id.slice(-6)} created with status: ${invoice.status}.`) // Log creation
    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-midnight-blue via-royal-gradient-start to-midnight-blue">
      <div className="container mx-auto p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6 sm:mb-8">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard")}
            className="bg-midnight-blue/50 border-royal-gradient-start/20 hover:bg-royal-gradient-start/20 text-light-pixel-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 bg-gradient-to-r from-royal-gradient-start to-royal-gradient-end bg-clip-text text-transparent">
              <img src="/images/darkmc-logo.png" alt="DarkMc Logo" className="h-8 w-8 sm:h-10 sm:w-10" />
              Create New Invoice
            </h1>
            <p className="text-light-pixel-white/80 mt-1">Fill in the details to generate your invoice</p>
          </div>
        </div>

        <Card className="max-w-2xl mx-auto bg-midnight-blue/50 backdrop-blur-md border-royal-gradient-start/30 shadow-2xl text-light-pixel-white">
          <CardHeader className="bg-gradient-to-r from-royal-gradient-start/20 to-royal-gradient-end/20 rounded-t-lg">
            <CardTitle className="text-light-pixel-white">Invoice Details</CardTitle>
            <CardDescription className="text-light-pixel-white/80">
              Enter the server specifications and pricing information
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="serverId" className="text-light-pixel-white font-medium">
                  Server ID
                </Label>
                <Input
                  id="serverId"
                  type="text"
                  value={formData.serverId}
                  onChange={(e) => setFormData((prev) => ({ ...prev, serverId: e.target.value }))}
                  placeholder="e.g., SRV-001-XYZ"
                  className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ram" className="text-light-pixel-white font-medium">
                    RAM (GB)
                  </Label>
                  <Input
                    id="ram"
                    type="number"
                    value={formData.ram}
                    onChange={(e) => setFormData((prev) => ({ ...prev, ram: e.target.value }))}
                    placeholder="e.g., 16"
                    className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="disk" className="text-light-pixel-white font-medium">
                    Disk (GB)
                  </Label>
                  <Input
                    id="disk"
                    type="number"
                    value={formData.disk}
                    onChange={(e) => setFormData((prev) => ({ ...prev, disk: e.target.value }))}
                    placeholder="e.g., 500"
                    className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cpu" className="text-light-pixel-white font-medium">
                    CPU (e.g., 100% or Intel Xeon)
                  </Label>
                  <Input
                    id="cpu"
                    type="text"
                    value={formData.cpu}
                    onChange={(e) => setFormData((prev) => ({ ...prev, cpu: e.target.value }))}
                    placeholder="e.g., 100 or Intel Xeon E3-1505M v5"
                    className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pricing" className="text-light-pixel-white font-medium">
                    Pricing (INR)
                  </Label>
                  <Input
                    id="pricing"
                    type="number"
                    step="0.01"
                    value={formData.pricing}
                    onChange={(e) => setFormData((prev) => ({ ...prev, pricing: e.target.value }))}
                    placeholder="0.00"
                    className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="paymentDate" className="text-light-pixel-white font-medium">
                    Payment Date
                  </Label>
                  <Input
                    id="paymentDate"
                    type="text"
                    value={formData.paymentDate}
                    onChange={(e) => setFormData((prev) => ({ ...prev, paymentDate: e.target.value }))}
                    placeholder="e.g., 2024-01-15"
                    className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="repaymentDate" className="text-light-pixel-white font-medium">
                    Repayment Date (Optional)
                  </Label>
                  <Input
                    id="repaymentDate"
                    type="text"
                    value={formData.repaymentDate}
                    onChange={(e) => setFormData((prev) => ({ ...prev, repaymentDate: e.target.value }))}
                    placeholder="e.g., 2024-02-15"
                    className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                    // Removed 'required' attribute
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="backups" className="text-light-pixel-white font-medium">
                    Number of Backups
                  </Label>
                  <Input
                    id="backups"
                    type="number"
                    min="0"
                    value={formData.backups}
                    onChange={(e) => setFormData((prev) => ({ ...prev, backups: Number(e.target.value) }))}
                    placeholder="e.g., 3"
                    className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="allocation" className="text-light-pixel-white font-medium">
                    Allocation Type
                  </Label>
                  <Input
                    id="allocation"
                    type="text"
                    value={formData.allocation}
                    onChange={(e) => setFormData((prev) => ({ ...prev, allocation: e.target.value }))}
                    placeholder="e.g., Dedicated, Shared"
                    className="bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-light-pixel-white font-medium">
                  Invoice Status
                </Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, status: value }))}
                >
                  <SelectTrigger className="w-full bg-midnight-blue/30 border-royal-gradient-start/30 focus:border-diamond-sword-blue focus:ring-diamond-sword-blue text-light-pixel-white">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="bg-midnight-blue/90 border-royal-gradient-start/50 text-light-pixel-white">
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-light-pixel-white font-medium">Payment Proof (Optional)</Label>
                {!paymentProofFile ? (
                  <div className="border-2 border-dashed border-royal-gradient-start/30 rounded-lg p-6 text-center bg-midnight-blue/30 hover:bg-royal-gradient-start/10 transition-colors">
                    <Upload className="mx-auto h-12 w-12 text-diamond-sword-blue" />
                    <div className="mt-4">
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <span className="mt-2 block text-sm font-medium text-light-pixel-white">
                          Click to upload payment screenshot
                        </span>
                        <input
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          className="sr-only"
                          accept="image/*"
                          onChange={handleFileUpload}
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={formData.paymentProof || "/placeholder.svg"}
                      alt="Payment proof"
                      className="w-full h-48 object-cover rounded-lg border-2 border-royal-gradient-start/30"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={removeFile}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard")}
                  className="flex-1 border-royal-gradient-start/50 text-light-pixel-white hover:bg-royal-gradient-start/20"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-royal-gradient-start to-royal-gradient-end hover:from-royal-gradient-start/90 hover:to-royal-gradient-end/90 text-light-pixel-white"
                >
                  Create Invoice
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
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
