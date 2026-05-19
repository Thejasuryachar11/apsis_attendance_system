'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/app/context'
import { LayoutWrapper } from '@/components/layout-wrapper'
import { StatsCard } from '@/components/stats-card'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { Users, Calendar, TrendingUp, Clock, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const router = useRouter()
  const { isLoggedIn, students, attendance } = useApp()

  // Redirect if not logged in
  React.useEffect(() => {
    if (!isLoggedIn) {
      router.push('/')
    }
  }, [isLoggedIn, router])

  if (!isLoggedIn) return null

  // Calculate statistics
  const totalStudents = students.length
  const totalClasses = 30 // 30 days of classes
  const totalAttendanceRecords = attendance.length

  // Calculate attendance percentage
  const presentCount = attendance.filter(a => a.status === 'present').length
  const attendancePercentage = totalAttendanceRecords > 0
    ? Math.round((presentCount / totalAttendanceRecords) * 100)
    : 0

  // Calculate average attendance per student
  const studentAttendanceMap = new Map<string, { present: number; total: number }>()
  students.forEach(student => {
    const studentRecords = attendance.filter(a => a.studentId === student.id)
    const presentRecords = studentRecords.filter(a => a.status === 'present')
    studentAttendanceMap.set(student.id, {
      present: presentRecords.length,
      total: studentRecords.length,
    })
  })

  // Prepare data for charts
  const dailyAttendanceData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(2024, 4, i + 1)
    const dateStr = date.toISOString().split('T')[0]
    const dayRecords = attendance.filter(a => a.date === dateStr)
    return {
      date: `May ${i + 1}`,
      present: dayRecords.filter(a => a.status === 'present').length,
      absent: dayRecords.filter(a => a.status === 'absent').length,
      late: dayRecords.filter(a => a.status === 'late').length,
    }
  })

  const attendanceStatusData = [
    { name: 'Present', value: presentCount, color: '#4f46e5' },
    { name: 'Absent', value: attendance.filter(a => a.status === 'absent').length, color: '#ef4444' },
    { name: 'Late', value: attendance.filter(a => a.status === 'late').length, color: '#f59e0b' },
  ]

  // Get top 5 students with best attendance
  const topStudents = students
    .map(s => ({
      ...s,
      attendancePercentage: studentAttendanceMap.get(s.id)
        ? Math.round((studentAttendanceMap.get(s.id)!.present / studentAttendanceMap.get(s.id)!.total) * 100)
        : 0,
    }))
    .sort((a, b) => b.attendancePercentage - a.attendancePercentage)
    .slice(0, 5)

  return (
    <LayoutWrapper>
      <div className="space-y-8 p-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Welcome back! Here's your attendance overview.</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Students"
            value={totalStudents}
            description="Active students"
            icon={Users}
            trend={{ value: 0, isPositive: true }}
          />
          <StatsCard
            title="Overall Attendance"
            value={`${attendancePercentage}%`}
            description="Total attendance rate"
            icon={Calendar}
            trend={{ value: 5, isPositive: true }}
          />
          <StatsCard
            title="Classes Conducted"
            value={totalClasses}
            description="This month"
            icon={TrendingUp}
            trend={{ value: 0, isPositive: true }}
          />
          <StatsCard
            title="Avg Present Today"
            value={Math.ceil(totalStudents * (attendancePercentage / 100))}
            description="Out of {totalStudents} students"
            icon={Clock}
            trend={{ value: 3, isPositive: true }}
          />
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Daily Attendance Trend */}
          <Card className="border border-border bg-card p-6 lg:col-span-2">
            <h2 className="mb-6 text-lg font-semibold text-foreground">Daily Attendance Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyAttendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="date"
                  stroke="var(--color-muted-foreground)"
                  style={{ fontSize: '12px' }}
                  interval={4}
                />
                <YAxis stroke="var(--color-muted-foreground)" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: 'var(--color-foreground)' }}
                />
                <Legend />
                <Bar dataKey="present" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="late" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Attendance Status Pie Chart */}
          <Card className="border border-border bg-card p-6">
            <h2 className="mb-6 text-lg font-semibold text-foreground">Attendance Status</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={attendanceStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                  labelStyle={{ color: 'var(--color-foreground)', fontSize: '12px' }}
                >
                  {attendanceStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Top Students & Quick Actions */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Top Students */}
          <Card className="border border-border bg-card p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Top Performers</h2>
              <Link href="/students">
                <Button variant="ghost" size="sm">
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="space-y-4">
              {topStudents.map((student, index) => (
                <div key={student.id} className="flex items-center justify-between border-b border-border pb-4 last:border-b-0">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-muted-foreground">#{index + 1}</span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{student.name}</p>
                      <p className="text-xs text-muted-foreground">{student.rollNumber}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-primary">{student.attendancePercentage}%</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card className="border border-border bg-card p-6">
            <h2 className="mb-6 text-lg font-semibold text-foreground">Quick Actions</h2>
            <div className="space-y-3">
              <Link href="/attendance">
                <Button className="w-full justify-start bg-primary text-primary-foreground hover:bg-primary/90">
                  <Calendar className="mr-2 h-4 w-4" />
                  Mark Today's Attendance
                </Button>
              </Link>
              <Link href="/students">
                <Button className="w-full justify-start bg-secondary text-secondary-foreground hover:bg-secondary/90">
                  <Users className="mr-2 h-4 w-4" />
                  Add New Student
                </Button>
              </Link>
              <Link href="/reports">
                <Button className="w-full justify-start bg-accent text-accent-foreground hover:bg-accent/90">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View Reports
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </LayoutWrapper>
  )
}
