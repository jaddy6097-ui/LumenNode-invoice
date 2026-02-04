"use client"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useState } from "react"

interface DatePickerProps {
  date?: Date
  onDateChange?: (date: Date | undefined) => void
  placeholder?: string
  className?: string
}

export function DatePicker({ date, onDateChange, placeholder = "Pick a date", className }: DatePickerProps) {
  const [open, setOpen] = useState(false)

  const handleSelect = (selectedDate: Date | undefined) => {
    onDateChange?.(selectedDate)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal bg-midnight-blue/30 backdrop-blur-sm border-royal-gradient-start/30 hover:border-diamond-sword-blue hover:bg-royal-gradient-start/10 transition-all duration-200 text-light-pixel-white",
            !date && "text-light-pixel-white/70",
            className,
          )}
          onClick={() => setOpen(true)}
        >
          <CalendarIcon className="mr-2 h-4 w-4 text-diamond-sword-blue" />
          {date ? format(date, "PPP") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0 bg-midnight-blue/90 backdrop-blur-sm border-royal-gradient-start/50 shadow-xl"
        align="start"
      >
        <Calendar mode="single" selected={date} onSelect={handleSelect} initialFocus className="rounded-md" />
      </PopoverContent>
    </Popover>
  )
}
