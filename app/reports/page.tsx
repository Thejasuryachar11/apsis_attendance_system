'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/app/context'
import { LayoutWrapper } from '@/components/layout-wrapper'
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
  ScatterChart,
  Scatter,
} from 'recharts'

export default function ReportsPage() {
  const router = useRouter()
  const { isLoggedIn, students, attendance } = useApp()
  const [reportType, setReportType] = useState('overview')

  // Redirect if not logged in
  React.useEffect(() => {
    if (!isLoggedIn) {
      router.push('/')
    }
  }, [isLoggedIn, router])

  if (!isLoggedIn) return null

  // Calculate student-wise attendance percentages
  const studentAttendanceData = students.map((student) => {
    const studentRecords = attendance.filter((a) => a.studentId === student.id)
    const presentRecords = studentRecords.filter((a) => a.status === 'present')
    const attendancePercentage =
      studentRecords.length > 0
        ? Math.round((presentRecords.length / studentRecords.length) * 100)
        : 0

    return {
      name: student.name.split(' ')[0],
      attendance: attendancePercentage,
      total: studentRecords.length,
      present: presentRecords.length,
      rollNumber: student.rollNumber,
    }
  })

  // Monthly trend data (simplified - using weeks)
  const monthlyTrendData = Array.from({ length: 4 }, (_, weekIndex) => {
    const weekStart = weekIndex * 7
    const weekEnd = weekStart + 7
    const weekRecords = attendance.filter((a) => {
      const dateNum = parseInt(a.date.split('-')[2])
      return dateNum >= weekStart + 1 && dateNum <= weekEnd
    })
    const presentCount = weekRecords.filter((a) => a.status === 'present').length
    const percentage =
      weekRecords.length > 0
        ? Math.round((presentCount / weekRecords.length) * 100)
        : 0

    return {
      week: `Week ${weekIndex + 1}`,
      attendance: percentage,
      present: presentCount,
      total: weekRecords.length,
    }
  })

  // Department-wise attendance
  const departmentWiseData = Array.from(
    new Set(students.map((s) => s.department))
  ).map((dept) => {
    const deptStudents = students.filter((s) => s.department === dept)
    const deptAttendance = attendance.filter((a) =>
      deptStudents.some((s) => s.id === a.studentId)
    )
    const presentCount = deptAttendance.filter(
      (a) => a.status === 'present'
    ).length
    const percentage =
      deptAttendance.length > 0
        ? Math.round((presentCount / deptAttendance.length) * 100)
        : 0

    return {
      name: dept,
      attendance: percentage,
      students: deptStudents.length,
    }
  })

  // Status distribution
  const statusDistribution = [
    {
      name: 'Present',
      count: attendance.filter((a) => a.status === 'present').length,
    },
    { name: 'Absent', count: attendance.filter((a) => a.status === 'absent').length },
    { name: 'Late', count: attendance.filter((a) => a.status === 'late').length },
  ]

  return (
    <LayoutWrapper>
      <div className="space-y-8 p-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground">
            Detailed attendance analytics and insights
          </p>
        </div>

        {/* Report Type Selector */}
        <div className="flex gap-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'student', label: 'Student-wise' },
            { id: 'department', label: 'Department-wise' },
            { id: 'trends', label: 'Trends' },
          ].map((type) => (
            <Button
              key={type.id}
              onClick={() => setReportType(type.id)}
              className={
                reportType === type.id
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-background text-foreground hover:bg-secondary'
              }
            >
              {type.label}
            </Button>
          ))}
        </div>

        {/* Reports Content */}
        {reportType === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Status Distribution Bar Chart */}
            <Card className="border border-border bg-card p-6">
              <h2 className="mb-6 text-lg font-semibold text-foreground">
                Status Distribution
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statusDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis
                    dataKey="name"
                    stroke="var(--color-muted-foreground)"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis
                    stroke="var(--color-muted-foreground)"
                    style={{ fontSize: '12px' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      border: '1px solid var(--color-border)',
                    }}
                  />
                  <Bar dataKey="count" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Department Attendance */}
            <Card className="border border-border bg-card p-6">
              <h2 className="mb-6 text-lg font-semibold text-foreground">
                Department Attendance Rate
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentWiseData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis
                    type="number"
                    stroke="var(--color-muted-foreground)"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="var(--color-muted-foreground)"
                    style={{ fontSize: '12px' }}
                    width={120}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      border: '1px solid var(--color-border)',
                    }}
                  />
                  <Bar dataKey="attendance" fill="var(--color-chart-2)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}

        {reportType === 'student' && (
          <Card className="border border-border bg-card p-6">
            <h2 className="mb-6 text-lg font-semibold text-foreground">
              Student Attendance Summary
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                      Roll Number
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-foreground">
                      Present
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-foreground">
                      Total
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-foreground">
                      Attendance %
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {studentAttendanceData.map((student) => (
                    <tr
                      key={student.rollNumber}
                      className="border-b border-border hover:bg-secondary/20"
                    >
                      <td className="px-4 py-3 text-foreground">{student.name}</td>
                      <td className="px-4 py-3 text-foreground">{student.rollNumber}</td>
                      <td className="px-4 py-3 text-center text-foreground">
                        {student.present}
                      </td>
                      <td className="px-4 py-3 text-center text-foreground">{student.total}</td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-lg px-3 py-1 text-sm font-semibold ${
                            student.attendance >= 75
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : student.attendance >= 50
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                          }`}
                        >
                          {student.attendance}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {reportType === 'department' && (
          <Card className="border border-border bg-card p-6">
            <h2 className="mb-6 text-lg font-semibold text-foreground">
              Department Performance
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  type="number"
                  dataKey="students"
                  stroke="var(--color-muted-foreground)"
                  name="Number of Students"
                  style={{ fontSize: '12px' }}
                />
                <YAxis
                  type="number"
                  dataKey="attendance"
                  stroke="var(--color-muted-foreground)"
                  name="Attendance %"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                  }}
                  formatter={(value) => `${value}%`}
                />
                <Scatter
                  name="Departments"
                  data={departmentWiseData}
                  fill="var(--color-chart-1)"
                />
              </ScatterChart>
            </ResponsiveContainer>
          </Card>
        )}

        {reportType === 'trends' && (
          <Card className="border border-border bg-card p-6">
            <h2 className="mb-6 text-lg font-semibold text-foreground">
              Monthly Attendance Trend
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="week"
                  stroke="var(--color-muted-foreground)"
                  style={{ fontSize: '12px' }}
                />
                <YAxis stroke="var(--color-muted-foreground)" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="attendance"
                  stroke="var(--color-chart-1)"
                  strokeWidth={2}
                  dot={{ fill: 'var(--color-chart-1)', r: 5 }}
                  name="Attendance %"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>
    </LayoutWrapper>
  )
}
