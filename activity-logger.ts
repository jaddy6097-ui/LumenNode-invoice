import { v4 as uuidv4 } from "uuid"
import { format } from "date-fns"

const ACTIVITY_STORAGE_KEY = "darkmc-activity-log"

export interface ActivityLogEntry {
  id: string
  timestamp: string
  ipAddress: string
  action: string
  details: string
}

export function getActivities(): ActivityLogEntry[] {
  if (typeof window === "undefined") return []
  const storedActivities = localStorage.getItem(ACTIVITY_STORAGE_KEY)
  return storedActivities ? JSON.parse(storedActivities) : []
}

export async function addActivity(action: string, details: string) {
  if (typeof window === "undefined") return

  try {
    const res = await fetch("https://ipapi.co/json") // You can use ipify or similar too
    const ipData = await res.json()

    const newActivity: ActivityLogEntry = {
      id: uuidv4(),
      timestamp: format(new Date(), "yyyy-MM-dd HH:mm:ss"),
      ipAddress: `${ipData.ip} (${ipData.city}, ${ipData.country_name})`,
      action,
      details,
    }

    const currentActivities = getActivities()
    const updatedActivities = [newActivity, ...currentActivities]
    localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(updatedActivities))
  } catch (error) {
    console.error("Failed to fetch IP address:", error)
  }
}
