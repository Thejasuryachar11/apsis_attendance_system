'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/app/context'
import { LayoutWrapper } from '@/components/layout-wrapper'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Bell, Lock, User, Shield, Eye, EyeOff } from 'lucide-react'

export default function SettingsPage() {
  const router = useRouter()
  const { isLoggedIn, user, logout } = useApp()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    fullName: user?.name || 'Admin User',
    email: user?.email || 'admin@college.edu',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [savedMessage, setSavedMessage] = useState('')
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    attendanceReminder: true,
    weeklyReports: true,
    systemAlerts: true,
  })

  // Redirect if not logged in
  React.useEffect(() => {
    if (!isLoggedIn) {
      router.push('/')
    }
  }, [isLoggedIn, router])

  if (!isLoggedIn) return null

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    setSavedMessage('Profile updated successfully!')
    setTimeout(() => setSavedMessage(''), 3000)
  }

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.newPassword !== formData.confirmPassword) {
      setSavedMessage('Passwords do not match!')
      return
    }
    setSavedMessage('Password changed successfully!')
    setFormData({
      ...formData,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
    setTimeout(() => setSavedMessage(''), 3000)
  }

  const handleNotificationChange = (key: string) => {
    setNotificationSettings({
      ...notificationSettings,
      [key]: !notificationSettings[key as keyof typeof notificationSettings],
    })
  }

  return (
    <LayoutWrapper>
      <div className="space-y-8 p-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage your profile and preferences
          </p>
        </div>

        {/* Success Message */}
        {savedMessage && (
          <div className="rounded-lg border border-green-300 bg-green-50 p-4 text-green-800 dark:border-green-900 dark:bg-green-900/20 dark:text-green-400">
            {savedMessage}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Sidebar Settings Menu */}
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase text-muted-foreground">
              Settings
            </div>
            {[
              { id: 'profile', label: 'Profile', icon: User },
              { id: 'security', label: 'Security', icon: Lock },
              { id: 'notifications', label: 'Notifications', icon: Bell },
              { id: 'privacy', label: 'Privacy & Security', icon: Shield },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.id} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground">
                  <Icon size={16} />
                  {item.label}
                </div>
              )
            })}
          </div>

          {/* Main Settings Content */}
          <div className="space-y-6 lg:col-span-2">
            {/* Profile Settings */}
            <Card className="border border-border bg-card p-6">
              <h2 className="mb-6 text-lg font-semibold text-foreground">
                Profile Information
              </h2>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground">
                      Full Name
                    </label>
                    <Input
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                      className="border border-input bg-background text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="border border-input bg-background text-foreground"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Save Profile
                </Button>
              </form>
            </Card>

            {/* Security Settings */}
            <Card className="border border-border bg-card p-6">
              <h2 className="mb-6 text-lg font-semibold text-foreground">
                Change Password
              </h2>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">
                    Current Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter current password"
                      value={formData.currentPassword}
                      onChange={(e) =>
                        setFormData({ ...formData, currentPassword: e.target.value })
                      }
                      className="border border-input bg-background pr-10 text-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground">
                      New Password
                    </label>
                    <Input
                      type="password"
                      placeholder="Enter new password"
                      value={formData.newPassword}
                      onChange={(e) =>
                        setFormData({ ...formData, newPassword: e.target.value })
                      }
                      className="border border-input bg-background text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground">
                      Confirm Password
                    </label>
                    <Input
                      type="password"
                      placeholder="Confirm new password"
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({ ...formData, confirmPassword: e.target.value })
                      }
                      className="border border-input bg-background text-foreground"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Change Password
                </Button>
              </form>
            </Card>

            {/* Notification Settings */}
            <Card className="border border-border bg-card p-6">
              <h2 className="mb-6 text-lg font-semibold text-foreground">
                Notification Preferences
              </h2>
              <div className="space-y-4">
                {[
                  {
                    key: 'emailNotifications',
                    label: 'Email Notifications',
                    description: 'Receive important updates via email',
                  },
                  {
                    key: 'attendanceReminder',
                    label: 'Attendance Reminders',
                    description: 'Get reminded about daily attendance marking',
                  },
                  {
                    key: 'weeklyReports',
                    label: 'Weekly Reports',
                    description: 'Receive weekly attendance reports',
                  },
                  {
                    key: 'systemAlerts',
                    label: 'System Alerts',
                    description: 'Get notified about system updates and alerts',
                  },
                ].map((notification) => (
                  <div
                    key={notification.key}
                    className="flex items-center justify-between border-b border-border pb-4 last:border-b-0"
                  >
                    <div>
                      <p className="font-medium text-foreground">{notification.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {notification.description}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        handleNotificationChange(notification.key)
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        notificationSettings[
                          notification.key as keyof typeof notificationSettings
                        ]
                          ? 'bg-primary'
                          : 'bg-muted'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          notificationSettings[
                            notification.key as keyof typeof notificationSettings
                          ]
                            ? 'translate-x-5'
                            : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </Card>

            {/* Danger Zone */}
            <Card className="border border-destructive/30 bg-card p-6">
              <h2 className="mb-6 text-lg font-semibold text-destructive">
                Danger Zone
              </h2>
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="font-medium text-foreground">Logout</p>
                  <p className="text-xs text-muted-foreground">
                    Sign out from this device
                  </p>
                </div>
                <Button
                  onClick={logout}
                  className="border border-destructive text-destructive hover:bg-destructive/10"
                  variant="outline"
                >
                  Logout
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </LayoutWrapper>
  )
}
