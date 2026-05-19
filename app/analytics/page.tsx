'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/app/context'
import { LayoutWrapper } from '@/components/layout-wrapper'
import { Card } from '@/components/ui/card'
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { TrendingUp, Users, CheckCircle2, AlertCircle } from 'lucide-react'

export default function AnalyticsPage() {
  const router = useRouter()
  const { isLoggedIn, students, attendance } = useApp()

  // Redirect if not logged in
  React.useEffect(() => {
    if (!isLoggedIn) {
      router.push('/')
    }
  }, [isLoggedIn, router])

  if (!isLoggedIn) return null

  // Calculate key metrics
  const totalAttendanceRecords = attendance.length
  const presentCount = attendance.filter((a) => a.status === 'present').length
  const absentCount = attendance.filter((a) => a.status === 'absent').length
  const lateCount = attendance.filter((a) => a.status === 'late').length

  const overallAttendanceRate =
    totalAttendanceRecords > 0
      ? Math.round((presentCount / totalAttendanceRecords) * 100)
      : 0

  // Daily average attendance
  const daysWithRecords = new Set(attendance.map((a) => a.date)).size
  const averageDailyPresent =
    daysWithRecords > 0 ? Math.round(presentCount / daysWithRecords) : 0

  // Trend data (by day)
  const trendData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(2024, 4, i + 1)
    const dateStr = date.toISOString().split('T')[0]
    const dayRecords = attendance.filter((a) => a.date === dateStr)
    const dayPresent = dayRecords.filter((a) => a.status === 'present').length
    const percentage =
      dayRecords.length > 0 ? Math.round((dayPresent / dayRecords.length) * 100) : 0

    return {
      day: `Day ${i + 1}`,
      percentage,
      present: dayPresent,
    }
  })

  // Student participation distribution
  const participationData = students.map((student) => {
    const studentRecords = attendance.filter((a) => a.studentId === student.id)
    return {
      name: student.name.split(' ')[0],
      classes: studentRecords.length,
    }
  })

  // Attendance status breakdown
  const statusBreakdown = [
    { name: 'Present', value: presentCount, color: '#4f46e5' },
    { name: 'Absent', value: absentCount, color: '#ef4444' },
    { name: 'Late', value: lateCount, color: '#f59e0b' },
  ]

  return (
    <LayoutWrapper>
      <div className="space-y-8 p-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Deep insights into attendance patterns and trends
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border border-border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-3">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Overall Attendance
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {overallAttendanceRate}%
                </p>
              </div>
            </div>
          </Card>

          <Card className="border border-border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-3 dark:bg-green-900/30">
                <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Avg Daily Present
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {averageDailyPresent}
                </p>
              </div>
            </div>
          </Card>

          <Card className="border border-border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-red-100 p-3 dark:bg-red-900/30">
                <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Absent</p>
                <p className="text-2xl font-bold text-foreground">{absentCount}</p>
              </div>
            </div>
          </Card>

          <Card className="border border-border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-900/30">
                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Students
                </p>
                <p className="text-2xl font-bold text-foreground">{students.length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Attendance Trend */}
          <Card className="border border-border bg-card p-6 lg:col-span-2">
            <h2 className="mb-6 text-lg font-semibold text-foreground">
              Attendance Rate Trend
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorPercentage" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--color-chart-1)"
                      stopOpacity={0.8}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--color-chart-1)"
                      stopOpacity={0.1}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="day"
                  stroke="var(--color-muted-foreground)"
                  style={{ fontSize: '12px' }}
                  interval={4}
                />
                <YAxis stroke="var(--color-muted-foreground)" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="percentage"
                  stroke="var(--color-chart-1)"
                  fillOpacity={1}
                  fill="url(#colorPercentage)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Status Breakdown */}
          <Card className="border border-border bg-card p-6">
            <h2 className="mb-6 text-lg font-semibold text-foreground">Status Overview</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusBreakdown}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  label={(entry) => `${entry.name}`}
                  labelStyle={{ fontSize: '12px', color: 'var(--color-foreground)' }}
                >
                  {statusBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Class Participation */}
        <Card className="border border-border bg-card p-6">
          <h2 className="mb-6 text-lg font-semibold text-foreground">
            Class Participation by Student
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={participationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="name"
                stroke="var(--color-muted-foreground)"
                style={{ fontSize: '12px' }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis stroke="var(--color-muted-foreground)" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                }}
              />
              <Line
                type="monotone"
                dataKey="classes"
                stroke="var(--color-chart-2)"
                strokeWidth={2}
                dot={{ fill: 'var(--color-chart-2)', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </LayoutWrapper>
  )
}
