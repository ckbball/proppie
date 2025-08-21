'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import TicketForm from '@/components/TicketForm'
import TicketList from '@/components/TicketList'
import { LogOut, User } from 'lucide-react'

export default function Home() {
  const { user, signOut, loading } = useAuth()
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleTicketCreated = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  const handleSignOut = async () => {
    await signOut()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-xl text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Please log in to continue</div>
      </div>
    )
  }

  // Extract user role from metadata
  const userRole = user.user_metadata?.role || 'tenant'
  const firstName = user.user_metadata?.first_name || 'User'
  const lastName = user.user_metadata?.last_name || ''

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">PROPPIE</h1>
              <p className="text-sm text-gray-600">Property Maintenance Management</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{firstName} {lastName}</p>
                <p className="text-xs text-gray-600 capitalize">{userRole === 'property_manager' ? 'Property Manager' : 'Tenant'}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {userRole === 'property_manager' && (
          <div className="mb-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Property Manager Dashboard</h2>
              <p className="text-gray-600">Manage maintenance tickets and property operations</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {userRole === 'tenant' && (
            <div>
              <TicketForm
                onTicketCreated={handleTicketCreated}
                userId={user.id}
                propertyId="demo-property-1" // TODO: Get from user's assigned unit
              />
            </div>
          )}
          
          <div className={userRole === 'tenant' ? '' : 'lg:col-span-2'}>
            <TicketList
              userRole={userRole}
              userId={userRole === 'tenant' ? user.id : undefined}
              refreshTrigger={refreshTrigger}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
