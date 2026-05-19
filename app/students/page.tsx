'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp, type Student } from '@/app/context'
import { LayoutWrapper } from '@/components/layout-wrapper'
import { StudentDialog } from '@/components/student-dialog'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Plus, Search, MoreHorizontal, Edit2, Trash2 } from 'lucide-react'

export default function StudentsPage() {
  const router = useRouter()
  const { isLoggedIn, students, addStudent, updateStudent, deleteStudent } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)

  // Redirect if not logged in
  React.useEffect(() => {
    if (!isLoggedIn) {
      router.push('/')
    }
  }, [isLoggedIn, router])

  if (!isLoggedIn) return null

  // Filter students based on search term
  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleAddStudent = (data: Omit<Student, 'id'>) => {
    addStudent(data)
  }

  const handleEditStudent = (student: Student) => {
    setEditingStudent(student)
    setDialogOpen(true)
  }

  const handleUpdateStudent = (data: Omit<Student, 'id'> | Partial<Student>) => {
    if (editingStudent) {
      updateStudent(editingStudent.id, data as Partial<Student>)
      setEditingStudent(null)
    }
  }

  const handleDeleteStudent = (id: string) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      deleteStudent(id)
    }
  }

  const handleDialogSubmit = (data: Omit<Student, 'id'> | Partial<Student>) => {
    if (editingStudent) {
      handleUpdateStudent(data)
    } else {
      handleAddStudent(data as Omit<Student, 'id'>)
    }
  }

  return (
    <LayoutWrapper>
      <div className="space-y-8 p-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Students</h1>
            <p className="text-sm text-muted-foreground">
              Manage student information and attendance records
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingStudent(null)
              setDialogOpen(true)
            }}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus size={18} />
            Add Student
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, roll number, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-input bg-background pl-10 text-foreground placeholder:text-muted-foreground"
          />
        </div>

        {/* Students Table */}
        <Card className="border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-b border-border hover:bg-transparent">
                <TableHead className="text-foreground">Name</TableHead>
                <TableHead className="text-foreground">Roll Number</TableHead>
                <TableHead className="text-foreground">Email</TableHead>
                <TableHead className="text-foreground">Department</TableHead>
                <TableHead className="text-foreground">Join Date</TableHead>
                <TableHead className="text-right text-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <TableRow
                    key={student.id}
                    className="border-b border-border hover:bg-secondary/20"
                  >
                    <TableCell className="font-medium text-foreground">{student.name}</TableCell>
                    <TableCell className="text-foreground">{student.rollNumber}</TableCell>
                    <TableCell className="text-foreground">{student.email}</TableCell>
                    <TableCell className="text-foreground">{student.department}</TableCell>
                    <TableCell className="text-foreground">{student.joinDate}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal size={16} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="border border-border bg-card">
                          <DropdownMenuItem
                            onClick={() => handleEditStudent(student)}
                            className="flex gap-2 cursor-pointer text-foreground"
                          >
                            <Edit2 size={14} />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteStudent(student.id)}
                            className="flex gap-2 cursor-pointer text-destructive"
                          >
                            <Trash2 size={14} />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    No students found. Try adjusting your search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        {/* Dialog */}
        <StudentDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          student={editingStudent || undefined}
          isEditing={!!editingStudent}
          onSubmit={handleDialogSubmit}
        />
      </div>
    </LayoutWrapper>
  )
}
