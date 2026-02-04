"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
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

export default function EditInvoice() {
  const [formData, setFormData] = useState({
    serverId: "",
    ram: "",
    disk: "",
    cpu: "",
    pricing: "",
    paymentDate: "",
    repaymentDate: "", // Initialize as empty string
    paymentProof: "",
    backups: 0, // Initialize backups
    allocation: "",
    status: "pending", // Initialize status
  })
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const params = useParams()
  const invoiceId = params.id as string

  useEffect(() => {
    // Check authentication
    const isLoggedIn = localStorage.getItem("darkmc-auth")
    if (isLoggedIn !== "true") {
      router.push("/")
      return
    }

    // Load invoice data
    const savedInvoices = localStorage.getItem("darkmc-invoices")
    if (savedInvoices) {
      const invoices: Invoice[] = JSON.parse(savedInvoices)
      const invoice = invoices.find((inv) => inv.id === invoiceId)
      if (invoice) {
        setFormData({
          serverId: invoice.serverId || "",
          ram: invoice.ram.toString(),
          disk: invoice.disk.toString(),
          cpu: invoice.cpu,
          pricing: invoice.pricing.toString(),
          paymentDate: invoice.paymentDate,
          repaymentDate: invoice.repaymentDate || "", // Load existing or empty string
          paymentProof: invoice.paymentProof || "",
          backups: invoice.backups, // Load backups
          allocation: invoice.allocation, // Load allocation
          status: invoice.status, // Load status
        })
        if (invoice.paymentProof) {
          setPaymentProofFile(new File([], "existing-file"))
        }
      } else {
        router.push("/dashboard")
      }
    }
    setLoading(false)
  }, [router, invoiceId])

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

    const savedInvoices = localStorage.getItem("darkmc-invoices")
    if (savedInvoices) {
      const invoices: Invoice[] = JSON.parse(savedInvoices)
      const invoiceIndex = invoices.findIndex((inv) => inv.id === invoiceId)

      if (invoiceIndex !== -1) {
        invoices[invoiceIndex] = {
          ...invoices[invoiceIndex],
          serverId: formData.serverId,
          ram: Number.parseFloat(formData.ram),
          disk: Number.parseFloat(formData.disk),
          cpu: formData.cpu,
          pricing: Number.parseFloat(formData.pricing),
          paymentDate: formData.paymentDate,
          repaymentDate: formData.repaymentDate || undefined, // Set to undefined if empty
          paymentProof: formData.paymentProof,
          backups: Number(formData.backups), // Update backups
          allocation: formData.allocation, // Update allocation
          status: formData.status, // Update status
        }

        localStorage.setItem("darkmc-invoices", JSON.stringify(invoices))
        addActivity("Edited Invoice", `Invoice ID: ${invoiceId.slice(-6)} updated with status: ${formData.status}.`) // Log edit
      }
    }

    router.push("/dashboard")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-midnight-blue via-royal-gradient-start to-midnight-blue flex items-center justify-center">
        <div className="text-light-pixel-white">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-midnight-blue via-royal-gradient-start to-midnight-blue">
      <div className="container mx-auto p-6 md:px-12 lg:px-24">
        <div className="flex items-center gap-4 mb-8">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard")}
            className="bg-midnight-blue/50 border-royal-gradient-start/20 hover:bg-royal-gradient-start/20 text-light-pixel-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2 bg-gradient-to-r from-royal-gradient-start to-royal-gradient-end bg-clip-text text-transparent">
              <img src="/images/darkmc-logo.png" alt="DarkMc Logo" className="h-10 w-10" />
              Edit Invoice
            </h1>
            <p className="text-light-pixel-white/80 mt-1">Update your invoice details</p>
          </div>
        </div>

        <Card className="max-w-3xl mx-auto bg-midnight-blue/50 backdrop-blur-md border-royal-gradient-start/30 shadow-2xl text-light-pixel-white">
          <CardHeader className="bg-gradient-to-r from-royal-gradient-start/20 to-royal-gradient-end/20 rounded-t-lg">
            <CardTitle className="text-light-pixel-white">Invoice Details</CardTitle>
            <CardDescription className="text-light-pixel-white/80">
              Update the server specifications and pricing information
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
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
                    placeholder="e.g., 2024-01-15 or 15/01/2024"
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
                {!formData.paymentProof ? (
                  <div className="border-2 border-dashed border-royal-gradient-start/30 rounded-lg p-4 sm:p-6 text-center bg-midnight-blue/30 hover:bg-royal-gradient-start/10 transition-colors">
                    <Upload className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-diamond-sword-blue" />
                    <div className="mt-2 sm:mt-4">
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
                      className="w-full h-32 sm:h-48 object-cover rounded-lg border-2 border-royal-gradient-start/30"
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

              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard")}
                  className="flex-1 bg-transparent border-royal-gradient-start/50 text-light-pixel-white hover:bg-royal-gradient-start/20"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-royal-gradient-start to-royal-gradient-end hover:from-royal-gradient-start/90 hover:to-royal-gradient-end/90 text-light-pixel-white"
                >
                  Update Invoice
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
