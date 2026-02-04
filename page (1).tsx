"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Download, LogOut, ListChecks } from "lucide-react" // Added ListChecks icon
import { generateInvoicePDF } from "@/lib/pdf-generator"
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

export default function Dashboard() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const router = useRouter()

  useEffect(() => {
    // Check authentication
    const isLoggedIn = localStorage.getItem("darkmc-auth")
    if (isLoggedIn !== "true") {
      router.push("/")
      return
    }

    // Load invoices from localStorage
    const savedInvoices = localStorage.getItem("darkmc-invoices")
    if (savedInvoices) {
      const parsedInvoices: Invoice[] = JSON.parse(savedInvoices)
      // Map over invoices to ensure 'status' field exists, defaulting to 'pending'
      const invoicesWithStatus = parsedInvoices.map((invoice) => ({
        ...invoice,
        status: invoice.status || "pending", // Provide default status if missing
        backups: invoice.backups !== undefined ? invoice.backups : 0, // Ensure backups is a number, default to 0
      }))
      setInvoices(invoicesWithStatus)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("darkmc-auth")
    addActivity("Logged Out", "User logged out from the dashboard.") // Log logout
    router.push("/")
  }

  const handleDelete = (id: string) => {
    const updatedInvoices = invoices.filter((invoice) => invoice.id !== id)
    setInvoices(updatedInvoices)
    localStorage.setItem("darkmc-invoices", JSON.stringify(updatedInvoices))
    addActivity("Deleted Invoice", `Invoice ID: ${id.slice(-6)} deleted.`) // Log deletion
  }

  const handleDownloadPDF = async (invoice: Invoice) => {
    await generateInvoicePDF(invoice)
    addActivity("Downloaded PDF", `PDF for Invoice ID: ${invoice.id.slice(-6)} downloaded.`) // Log download
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return "bg-green-500 text-white"
      case "cancelled":
        return "bg-red-500 text-white"
      case "refunded":
        return "bg-gray-500 text-white"
      case "pending":
      default:
        return "bg-gold-crown-yellow text-midnight-blue" // Adjusted for better contrast
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-midnight-blue via-royal-gradient-start to-midnight-blue">
      <div className="container mx-auto p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold flex items-center gap-3 bg-gradient-to-r from-royal-gradient-start to-royal-gradient-end bg-clip-text text-transparent">
              <img src="/images/darkmc-logo.png" alt="DarkMc Logo" className="h-10 w-10 sm:h-12 sm:w-12" />
              DarkMc
            </h1>
            <p className="text-light-pixel-white/80 mt-2">Invoice Management Dashboard</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
            <Button
              onClick={() => router.push("/invoice/new")}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-royal-gradient-start to-royal-gradient-end text-light-pixel-white hover:from-royal-gradient-start/90 hover:to-royal-gradient-end/90"
            >
              <Plus className="h-4 w-4" />
              New Invoice
            </Button>
            <Button
              onClick={() => router.push("/activity")}
              className="flex items-center justify-center gap-2 bg-primary-blue hover:bg-primary-blue/90 text-light-pixel-white"
            >
              <ListChecks className="h-4 w-4" />
              Activity Log
            </Button>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 bg-transparent border-light-pixel-white/20 hover:bg-light-pixel-white/10 text-light-pixel-white"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        {invoices.length === 0 ? (
          <Card className="text-center py-12 bg-midnight-blue/50 backdrop-blur-md border-royal-gradient-start/30 shadow-lg text-light-pixel-white">
            <CardContent>
              <p className="text-light-pixel-white/70 mb-4">No invoices created yet</p>
              <Button
                onClick={() => router.push("/invoice/new")}
                className="bg-gradient-to-r from-royal-gradient-start to-royal-gradient-end text-light-pixel-white hover:from-royal-gradient-start/90 hover:to-royal-gradient-end/90"
              >
                Create Your First Invoice
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {invoices.map((invoice) => (
              <Card
                key={invoice.id}
                className="hover:shadow-lg transition-shadow bg-midnight-blue/50 backdrop-blur-md border-royal-gradient-start/30 text-light-pixel-white"
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">Invoice #{invoice.id.slice(-6)}</CardTitle>
                    <Badge className={getStatusColor(invoice.status)}>{invoice.status.toUpperCase()}</Badge>
                  </div>
                  <CardDescription className="text-light-pixel-white/80">
                    Created: {new Date(invoice.createdAt).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-light-pixel-white/90">
                    {invoice.serverId && (
                      <div className="flex justify-between">
                        <span className="text-light-pixel-white/70">Server ID:</span>
                        <span>{invoice.serverId}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-light-pixel-white/70">RAM:</span>
                      <span>{invoice.ram} GB</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-light-pixel-white/70">Disk:</span>
                      <span>{invoice.disk} GB</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-light-pixel-white/70">CPU:</span>
                      <span>{isNaN(Number(invoice.cpu)) ? invoice.cpu : `${invoice.cpu}%`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-light-pixel-white/70">Payment Date:</span>
                      <span>{invoice.paymentDate}</span>
                    </div>
                    {invoice.repaymentDate && ( // Conditionally display repayment date
                      <div className="flex justify-between">
                        <span className="text-light-pixel-white/70">Repayment Date:</span>
                        <span>{invoice.repaymentDate}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-light-pixel-white/70">Backups:</span>
                      <span>{invoice.backups > 0 ? `${invoice.backups} Enabled` : "Disabled"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-light-pixel-white/70">Allocation:</span>
                      <span>{invoice.allocation}</span>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => router.push(`/invoice/edit/${invoice.id}`)}
                      className="flex items-center justify-center gap-1 bg-transparent border-royal-gradient-start/50 text-light-pixel-white hover:bg-royal-gradient-start/20"
                    >
                      <Edit className="h-3 w-3" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownloadPDF(invoice)}
                      className="flex items-center justify-center gap-1 bg-transparent border-royal-gradient-start/50 text-light-pixel-white hover:bg-royal-gradient-start/20"
                    >
                      <Download className="h-3 w-3" />
                      PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(invoice.id)}
                      className="flex items-center justify-center gap-1"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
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
