'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'

// Types for our application
export interface Student {
  id: string
  name: string
  email: string
  rollNumber: string
  department: string
  joinDate: string
  avatar: string
}

export interface AttendanceRecord {
  id: string
  studentId: string
  date: string
  status: 'present' | 'absent' | 'late'
  remarks?: string
}

export interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'teacher'
}

interface AppContextType {
  isLoggedIn: boolean
  user: User | null
  login: (email: string, password: string) => boolean
  logout: () => void
  students: Student[]
  addStudent: (student: Omit<Student, 'id'>) => void
  updateStudent: (id: string, student: Partial<Student>) => void
  deleteStudent: (id: string) => void
  attendance: AttendanceRecord[]
  markAttendance: (record: Omit<AttendanceRecord, 'id'>) => void
  updateAttendance: (id: string, status: 'present' | 'absent' | 'late') => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

// Dummy data generators
const generateDummyStudents = (): Student[] => {
  const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil']
  const firstNames = ['Aarav', 'Vivaan', 'Arjun', 'Rohan', 'Aditya', 'Rahul', 'Nikhil', 'Harsh', 'Priya', 'Anaya']
  const lastNames = ['Singh', 'Kumar', 'Patel', 'Sharma', 'Gupta', 'Verma', 'Desai', 'Nair', 'Rao', 'Iyer']
  
  const students: Student[] = []
  for (let i = 0; i < 10; i++) {
    students.push({
      id: `STU${String(i + 1).padStart(3, '0')}`,
      name: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
      email: `student${i + 1}@college.edu`,
      rollNumber: `CS${2024}${String(i + 1).padStart(3, '0')}`,
      department: departments[i % departments.length],
      joinDate: '2024-01-15',
      avatar: `/api/placeholder/${100 + i}.jpg`,
    })
  }
  return students
}

const generateDummyAttendance = (students: Student[]): AttendanceRecord[] => {
  const records: AttendanceRecord[] = []
  const statuses: Array<'present' | 'absent' | 'late'> = ['present', 'absent', 'late']
  
  // Generate 30 days of attendance records
  for (let i = 0; i < 30; i++) {
    const date = new Date(2024, 4, i + 1) // May 2024
    const dateStr = date.toISOString().split('T')[0]
    
    students.forEach(student => {
      const status = statuses[Math.floor(Math.random() * 100) % statuses.length]
      records.push({
        id: `ATT${records.length + 1}`,
        studentId: student.id,
        date: dateStr,
        status,
        remarks: status === 'late' ? 'Delayed arrival' : undefined,
      })
    })
  }
  
  return records
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [students, setStudents] = useState<Student[]>(generateDummyStudents())
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(generateDummyAttendance(students))

  const login = (email: string, password: string): boolean => {
    // Simple demo authentication - password is always 'demo'
    if (email && password === 'demo') {
      setIsLoggedIn(true)
      setUser({
        id: 'ADM001',
        email,
        name: 'Admin User',
        role: 'admin',
      })
      return true
    }
    return false
  }

  const logout = () => {
    setIsLoggedIn(false)
    setUser(null)
  }

  const addStudent = (student: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...student,
      id: `STU${String(students.length + 1).padStart(3, '0')}`,
    }
    setStudents([...students, newStudent])
  }

  const updateStudent = (id: string, updatedData: Partial<Student>) => {
    setStudents(students.map(s => s.id === id ? { ...s, ...updatedData } : s))
  }

  const deleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id))
  }

  const markAttendance = (record: Omit<AttendanceRecord, 'id'>) => {
    const newRecord: AttendanceRecord = {
      ...record,
      id: `ATT${attendance.length + 1}`,
    }
    setAttendance([...attendance, newRecord])
  }

  const updateAttendance = (id: string, status: 'present' | 'absent' | 'late') => {
    setAttendance(attendance.map(a => a.id === id ? { ...a, status } : a))
  }

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        user,
        login,
        logout,
        students,
        addStudent,
        updateStudent,
        deleteStudent,
        attendance,
        markAttendance,
        updateAttendance,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}
