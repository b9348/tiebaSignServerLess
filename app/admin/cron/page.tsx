"use client"

import { useEffect, useState } from "react"
import { CronJobCard } from "@/components/cron-job-card"
import { Loader2 } from "lucide-react"
import { AuthLayout } from "@/components/auth-layout"

interface CronJob {
  name: string
  description: string | null
  disabled: boolean
  frequency: number
  lastRun: number
  log: string | null
  order: number
}

export default function CronJobsPage() {
  const [jobs, setJobs] = useState<CronJob[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchJobs = async () => {
    try {
      const response = await fetch("/api/admin/cron")
      const data = await response.json()
      setJobs(data.jobs)
    } catch (error) {
      console.error("[v0] Failed to fetch cron jobs:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  if (isLoading) {
    return (
      <AuthLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div className="container mx-auto py-8 px-4 max-w-7xl">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">计划任务管理</h1>
            <p className="text-muted-foreground mt-2">管理系统的定时任务，查看执行日志</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <CronJobCard key={job.name} job={job} onUpdate={fetchJobs} />
            ))}
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}
