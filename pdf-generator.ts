import jsPDF from "jspdf"

interface Invoice {
  id: string
  ram: number
  disk: number
  cpu: string
  pricing: number
  paymentDate: string
  repaymentDate?: string
  paymentProof?: string
  createdAt: string
  serverId?: string
  backups: number // Changed to number for backup count
  allocation: string
  status: string // Added status field
}

async function loadImageDataURL(path: string): Promise<string> {
  const res = await fetch(path, { cache: "force-cache" })
  if (!res.ok) throw new Error(`Failed to load image: ${path}`)
  const blob = await res.blob()
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export async function generateInvoicePDF(invoice: Invoice) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" })

  // --- COLORS ---
  const primaryBlue = [41, 121, 255] // #2979FF
  const midnightBlue = [13, 27, 42] // #0D1B2A
  const royalGradientStart = [30, 58, 138] // #1E3A8A
  const royalGradientEnd = [59, 130, 246] // #3B82F6
  const diamondSwordBlue = [0, 224, 255] // #00E0FF
  const goldCrownYellow = [255, 215, 0] // #FFD700
  const shadowBlack = [0, 0, 0] // #000000
  const lightPixelWhite = [248, 248, 248] // #F8F8F8
  const grayishPixel = [166, 166, 166] // #A6A6A6

  // --- HEADER ---
  pdf.setFillColor(...royalGradientStart)
  pdf.rect(0, 0, 210, 60, "F")

  pdf.setFillColor(...royalGradientEnd)
  pdf.rect(140, 0, 70, 60, "F")

  let logoLoaded = false
  const logoWidth = 25
  const logoHeight = 25

  try {
    const logoDataUrl = await loadImageDataURL("/images/darkmc-logo.png")
    pdf.addImage(logoDataUrl, "PNG", 25, 15, logoWidth, logoHeight)
    logoLoaded = true
  } catch (err) {
    console.error("Logo failed to load:", err)
  }

  pdf.setTextColor(...lightPixelWhite)
  pdf.setFont("helvetica", "bold")
  pdf.setFontSize(42)
  const brandX = logoLoaded ? 25 + logoWidth + 5 : 25
  pdf.text("DarkMc", brandX, 35)

  pdf.setFontSize(12)
  pdf.setFont("helvetica", "normal")
  pdf.text("Premium Server Solutions", brandX, 45)

  // INVOICE TITLE
  pdf.setFont("helvetica", "bold")
  pdf.setFontSize(24)
  pdf.text("INVOICE", 150, 30)

  pdf.setFont("helvetica", "normal")
  pdf.setFontSize(14)
  pdf.text(`#${invoice.id.slice(-8).toUpperCase()}`, 150, 42)

  // --- COMPANY INFO ---
  let yPos = 75
  pdf.setFillColor(...lightPixelWhite)
  pdf.rect(20, yPos, 170, 35, "F")
  pdf
    .setDrawColor(...primaryBlue)
    .setLineWidth(0.8)
    .rect(20, yPos, 170, 35, "S")

  pdf.setTextColor(...primaryBlue)
  pdf.setFont("helvetica", "bold")
  pdf.setFontSize(14)
  pdf.text("DarkMc Technologies", 25, yPos + 10)

  pdf.setTextColor(...shadowBlack)
  pdf.setFont("helvetica", "normal")
  pdf.setFontSize(11)
  pdf.text("Email: noreply@darkmc.fun", 25, yPos + 18)
  pdf.text("Phone: +91 XXXX XXXX XX", 25, yPos + 24)
  pdf.text("Panel: panel.shubhmc.fun", 25, yPos + 30) // Changed from Website to Panel

  yPos += 45

  // --- INVOICE INFO ---
  pdf.setFillColor(...lightPixelWhite)
  pdf.rect(20, yPos, 170, 38, "F")
  pdf.setDrawColor(...primaryBlue).rect(20, yPos, 170, 38, "S")

  pdf.setFont("helvetica", "bold")
  pdf.setFontSize(11)
  pdf.setTextColor(...shadowBlack)

  let statusColor: number[]
  switch (invoice.status.toLowerCase()) {
    case "paid":
      statusColor = [0, 200, 83] // Green
      break
    case "cancelled":
      statusColor = [255, 77, 77] // Red
      break
    case "refunded":
      statusColor = [166, 166, 166] // Grayish Pixel
      break
    case "pending":
    default:
      statusColor = goldCrownYellow
      break
  }

  pdf.text("INVOICE DATE:", 25, yPos + 8)
  pdf.text("PAYMENT DATE:", 25, yPos + 16)
  pdf.text("DUE DATE:", 25, yPos + 24)
  pdf.text("SERVER ID:", 25, yPos + 32)

  pdf.setFont("helvetica", "normal")
  pdf.text(new Date(invoice.createdAt).toLocaleDateString(), 65, yPos + 8)
  pdf.text(invoice.paymentDate, 65, yPos + 16)
  pdf.text(invoice.repaymentDate || "N/A", 65, yPos + 24)
  pdf.text(invoice.serverId || "N/A", 65, yPos + 32)

  pdf.setFont("helvetica", "bold")
  pdf.text("INVOICE ID:", 120, yPos + 8)
  pdf.text("AMOUNT:", 120, yPos + 16)
  pdf.text("STATUS:", 120, yPos + 24)

  pdf.setFont("helvetica", "normal")
  pdf.text(`#${invoice.id.slice(-8).toUpperCase()}`, 160, yPos + 8)
  pdf.text(`INR ${invoice.pricing.toFixed(2)}`, 160, yPos + 16)

  pdf.setTextColor(...statusColor)
  pdf.setFont("helvetica", "bold") // Make status bold
  pdf.text(invoice.status.toUpperCase(), 160, yPos + 24)
  pdf.setFont("helvetica", "normal") // Reset font
  pdf.setTextColor(...shadowBlack) // Reset color

  yPos += 50

  // --- SERVER DETAILS TABLE ---
  pdf.setFillColor(...primaryBlue)
  pdf.rect(20, yPos, 170, 12, "F")
  pdf.setTextColor(...lightPixelWhite)
  pdf.setFont("helvetica", "bold")
  pdf.setFontSize(12)
  pdf.text("DESCRIPTION", 25, yPos + 8)
  pdf.text("SPECIFICATION", 90, yPos + 8)
  pdf.text("VALUE", 190, yPos + 8, { align: "right" }) // Adjusted X for VALUE header

  yPos += 12

  const items = [
    { description: "Server RAM", spec: "High-Performance Memory", value: `${invoice.ram} GB` },
    { description: "Storage Disk", spec: "SSD Storage Solution", value: `${invoice.disk} GB` },
    {
      description: "CPU Allocation",
      spec: "Processing Power",
      value: isNaN(Number(invoice.cpu)) ? invoice.cpu : `${invoice.cpu}%`,
    },
    { description: "Backups", spec: "Number of Automated Backups", value: `${invoice.backups} Backups` }, // New field
    { description: "Allocation Type", spec: "Server Resource Model", value: invoice.allocation }, // New field
  ]

  items.forEach((item, i) => {
    const rowY = yPos + i * 12
    // Using more distinct alternating colors for rows
    pdf.setFillColor(i % 2 === 0 ? 255 : 245, 255, 255) // Light white and slightly off-white
    pdf.rect(20, rowY, 170, 12, "F")

    pdf.setTextColor(...shadowBlack)
    pdf.setFont("helvetica", "bold")
    pdf.text(item.description, 25, rowY + 8)

    pdf.setFont("helvetica", "normal")
    pdf.setTextColor(...grayishPixel)
    pdf.text(item.spec, 90, rowY + 8)

    pdf.setTextColor(...shadowBlack)
    pdf.setFont("helvetica", "bold")
    pdf.text(item.value, 190, rowY + 8, { align: "right" }) // Adjusted X for VALUE
  })

  yPos += items.length * 12 // Adjust yPos based on number of items

  // --- TOTAL ---
  pdf.setFillColor(...primaryBlue)
  pdf.rect(20, yPos, 170, 20, "F")
  pdf.setFont("helvetica", "bold")
  pdf.setTextColor(...lightPixelWhite)
  pdf.setFontSize(16)
  pdf.text("TOTAL AMOUNT", 105, yPos + 8, { align: "center" })

  const formattedPrice = `INR ${invoice.pricing.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

  pdf.setFontSize(24)
  pdf.text(formattedPrice, 105, yPos + 17, { align: "center" })

  yPos += 35

  // --- CUSTOM FOOTER CONTENT (Replaced Terms & Conditions) ---
  pdf.setTextColor(...primaryBlue)
  pdf.setFontSize(14)
  pdf.setFont("helvetica", "bold")
  pdf.text("Important Information", 20, yPos) // Changed title

  pdf.setTextColor(...shadowBlack)
  pdf.setFontSize(10)
  pdf.setFont("helvetica", "normal")
  pdf.text("Made By DarkMc Team", 20, yPos + 10) // New footer text

  yPos += 45 // Adjust yPos for the new content

  // --- THANK YOU MESSAGE ---
  pdf.setFillColor(...lightPixelWhite)
  pdf.rect(20, yPos, 170, 25, "F")
  pdf.setDrawColor(...royalGradientEnd)
  pdf.setLineWidth(0.5)
  pdf.rect(20, yPos, 170, 25, "S")

  pdf.setTextColor(...primaryBlue)
  pdf.setFontSize(14)
  pdf.setFont("helvetica", "bold")
  pdf.text("Thank you for choosing DarkMc!", 105, yPos + 10, { align: "center" })

  pdf.setTextColor(...grayishPixel)
  pdf.setFontSize(11)
  pdf.setFont("helvetica", "normal")
  pdf.text("We appreciate your business and look forward to serving you again.", 105, yPos + 18, { align: "center" })

  // --- OPTIONAL: PAYMENT PROOF PAGE ---
  if (invoice.paymentProof) {
    pdf.addPage()
    pdf.setFillColor(...primaryBlue)
    pdf.rect(0, 0, 210, 50, "F")

    pdf.setTextColor(...lightPixelWhite)
    pdf.setFontSize(24)
    pdf.text("Payment Proof", 105, 30, { align: "center" })

    try {
      const imgData = invoice.paymentProof
      const imgProps = pdf.getImageProperties(imgData)
      let imgWidth = 160
      let imgHeight = imgWidth / (imgProps.width / imgProps.height)
      if (imgHeight > 180) {
        imgHeight = 180
        imgWidth = imgHeight * (imgProps.width / imgProps.height)
      }
      const x = (210 - imgWidth) / 2
      const y = 60

      pdf.setDrawColor(...primaryBlue)
      pdf.setLineWidth(2)
      pdf.rect(x - 2, y - 2, imgWidth + 4, imgHeight + 4, "S")
      pdf.addImage(imgData, "JPEG", x, y, imgWidth, imgHeight)

      pdf.setTextColor(...shadowBlack)
      pdf.setFontSize(14)
      pdf.text("Payment Confirmation Screenshot", 105, y + imgHeight + 12, { align: "center" })
    } catch (e) {
      pdf.setTextColor(...grayishPixel)
      pdf.setFontSize(12)
      pdf.text("Payment proof could not be loaded.", 105, 100, { align: "center" })
    }
  }

  // --- CUSTOM FOOTER (Page Numbers) ---
  const pageCount = pdf.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i)
    pdf.setTextColor(...grayishPixel)
    pdf.setFontSize(9)
    pdf.setFont("helvetica", "normal")
    pdf.text("DarkMc Technologies • Premium Server Solutions", 20, 292)
    // Removed the "Made by Prince" line
    pdf.text(`Page ${i} of ${pageCount}`, 190, 292, { align: "right" })
  }

  // --- SAVE PDF ---
  pdf.save(`DarkMc-Premium-Invoice-${invoice.id.slice(-6)}.pdf`)
}
