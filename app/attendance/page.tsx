'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/app/context'
import { LayoutWrapper } from '@/components/layout-wrapper'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CheckCircle2, XCircle, Clock } from 'lucide-react'

export default function AttendancePage() {
  const router = useRouter()
  const { isLoggedIn, students, attendance, markAttendance } = useApp()
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [attendanceStatus, setAttendanceStatus] = useState<Record<string, 'present' | 'absent' | 'late'>>(
    {}
  )

  // Redirect if not logged in
  React.useEffect(() => {
    if (!isLoggedIn) {
      router.push('/')
    }
  }, [isLoggedIn, router])

  if (!isLoggedIn) return null

  // Get or initialize attendance for selected date
  const getTodayAttendance = (studentId: string) => {
    return attendance.find(
      (a) => a.studentId === studentId && a.date === selectedDate
    )
  }

  // Initialize attendance status for the selected date
  React.useEffect(() => {
    const newStatus: Record<string, 'present' | 'absent' | 'late'> = {}
    students.forEach((student) => {
      const record = getTodayAttendance(student.id)
      newStatus[student.id] = record?.status || 'present'
    })
    setAttendanceStatus(newStatus)
  }, [selectedDate, students, attendance])

  const handleStatusChange = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setAttendanceStatus({
      ...attendanceStatus,
      [studentId]: status,
    })
  }

  const handleSaveAttendance = () => {
    // Save attendance for all students
    students.forEach((student) => {
      const status = attendanceStatus[student.id]
      const existingRecord = getTodayAttendance(student.id)

      if (!existingRecord) {
        markAttendance({
          studentId: student.id,
          date: selectedDate,
          status,
        })
      }
    })

    alert('Attendance saved successfully!')
  }

  const presentCount = Object.values(attendanceStatus).filter(
    (s) => s === 'present'
  ).length
  const absentCount = Object.values(attendanceStatus).filter(
    (s) => s === 'absent'
  ).length
  const lateCount = Object.values(attendanceStatus).filter(
    (s) => s === 'late'
  ).length

  return (
    <LayoutWrapper>
      <div className="space-y-8 p-8">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Attendance</h1>
            <p className="text-sm text-muted-foreground">
              Mark and manage student attendance
            </p>
          </div>
          <div className="flex gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-foreground">
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-lg border border-input bg-background px-3 py-2 text-foreground"
              />
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-3 dark:bg-green-900/30">
                <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Present</p>
                <p className="text-2xl font-bold text-foreground">{presentCount}</p>
              </div>
            </div>
          </Card>

          <Card className="border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-red-100 p-3 dark:bg-red-900/30">
                <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Absent</p>
                <p className="text-2xl font-bold text-foreground">{absentCount}</p>
              </div>
            </div>
          </Card>

          <Card className="border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-yellow-100 p-3 dark:bg-yellow-900/30">
                <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Late</p>
                <p className="text-2xl font-bold text-foreground">{lateCount}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Attendance Table */}
        <Card className="border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-b border-border hover:bg-transparent">
                <TableHead className="text-foreground">Student Name</TableHead>
                <TableHead className="text-foreground">Roll Number</TableHead>
                <TableHead className="text-foreground">Department</TableHead>
                <TableHead className="text-center text-foreground">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow
                  key={student.id}
                  className="border-b border-border hover:bg-secondary/20"
                >
                  <TableCell className="font-medium text-foreground">
                    {student.name}
                  </TableCell>
                  <TableCell className="text-foreground">{student.rollNumber}</TableCell>
                  <TableCell className="text-foreground">{student.department}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleStatusChange(student.id, 'present')}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                          attendanceStatus[student.id] === 'present'
                            ? 'bg-green-600 text-white'
                            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                        }`}
                      >
                        Present
                      </button>
                      <button
                        onClick={() => handleStatusChange(student.id, 'absent')}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                          attendanceStatus[student.id] === 'absent'
                            ? 'bg-red-600 text-white'
                            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                        }`}
                      >
                        Absent
                      </button>
                      <button
                        onClick={() => handleStatusChange(student.id, 'late')}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                          attendanceStatus[student.id] === 'late'
                            ? 'bg-yellow-600 text-white'
                            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                        }`}
                      >
                        Late
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end gap-4">
          <Button
            variant="outline"
            className="border border-input text-foreground hover:bg-secondary"
          >
            Clear All
          </Button>
          <Button
            onClick={handleSaveAttendance}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Save Attendance
          </Button>
        </div>
      </div>
    </LayoutWrapper>
  )
}
