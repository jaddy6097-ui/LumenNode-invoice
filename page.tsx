"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft } from "lucide-react"
import { getActivities, type ActivityLogEntry } from "@/lib/activity-logger"

export default function ActivityLogPage() {
  const [activities, setActivities] = useState<ActivityLogEntry[]>([])
  const router = useRouter()

  useEffect(() => {
    // Check authentication
    const isLoggedIn = localStorage.getItem("darkmc-auth")
    if (isLoggedIn !== "true") {
      router.push("/")
      return
    }
    setActivities(getActivities())
  }, [router])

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
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-royal-gradient-start to-royal-gradient-end bg-clip-text text-transparent">
              Activity Log
            </h1>
            <p className="text-light-pixel-white/80 mt-1">Track user actions within the application</p>
          </div>
        </div>

        <Card className="max-w-4xl mx-auto bg-midnight-blue/50 backdrop-blur-md border-royal-gradient-start/30 shadow-2xl text-light-pixel-white">
          <CardHeader className="bg-gradient-to-r from-royal-gradient-start/20 to-royal-gradient-end/20 rounded-t-lg flex-row justify-between items-center">
            <div>
              <CardTitle className="text-light-pixel-white">Recent Activities</CardTitle>
              <CardDescription className="text-light-pixel-white/80">
                A record of all significant user interactions.
              </CardDescription>
            </div>
            {/* Clear Log button removed as requested */}
          </CardHeader>
          <CardContent className="p-0">
            {activities.length === 0 ? (
              <div className="p-6 text-center text-light-pixel-white/70">No activities recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-royal-gradient-start/20">
                      <TableHead className="w-[150px] text-light-pixel-white">Timestamp</TableHead>
                      <TableHead className="w-[150px] text-light-pixel-white">IP Address</TableHead>
                      <TableHead className="w-[150px] text-light-pixel-white">Action</TableHead>
                      <TableHead className="text-light-pixel-white">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activities.map((activity) => (
                      <TableRow key={activity.id} className="even:bg-midnight-blue/10 odd:bg-midnight-blue/20">
                        <TableCell className="font-medium text-light-pixel-white">{activity.timestamp}</TableCell>
                        <TableCell className="text-light-pixel-white/80">{activity.ipAddress}</TableCell>
                        <TableCell className="text-light-pixel-white/80">{activity.action}</TableCell>
                        <TableCell className="text-light-pixel-white/80">{activity.details}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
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
