'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { User, CheckCircle, XCircle } from 'lucide-react'

interface TicketAssignmentProps {
  ticketId: string
  currentAssignee?: string
  onClose: () => void
  onAssignmentUpdate?: () => void
}

interface PropertyManager {
  id: string
  first_name: string
  last_name: string
  email: string
}

export default function TicketAssignment({ 
  ticketId, 
  currentAssignee, 
  onClose, 
  onAssignmentUpdate 
}: TicketAssignmentProps) {
  const [managers, setManagers] = useState<PropertyManager[]>([])
  const [loading, setLoading] = useState(true)
  const [assigning, setAssigning] = useState(false)
  const [selectedManager, setSelectedManager] = useState<string>('')
  const { user } = useAuth()

  useEffect(() => {
    fetchPropertyManagers()
  }, [])

  const fetchPropertyManagers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, first_name, last_name, email')
        .eq('role', 'property_manager')
        .eq('is_active', true)
        .order('first_name')

      if (error) throw error
      setManagers(data || [])
      
      // Set current user as default selection if they're a property manager
      if (user && user.user_metadata?.role === 'property_manager') {
        setSelectedManager(user.id)
      } else if (data && data.length > 0) {
        setSelectedManager(data[0].id)
      }
    } catch (error) {
      console.error('Error fetching property managers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAssignment = async () => {
    if (!selectedManager) return

    setAssigning(true)
    try {
      const { error } = await supabase
        .from('maintenance_tickets')
        .update({ 
          assigned_to: selectedManager,
          status: 'assigned',
          updated_at: new Date().toISOString()
        })
        .eq('id', ticketId)

      if (error) throw error

      // Add a comment about the assignment
      const assignedManager = managers.find(m => m.id === selectedManager)
      if (assignedManager) {
        await supabase
          .from('ticket_comments')
          .insert({
            ticket_id: ticketId,
            user_id: user?.id || '',
            comment: `Ticket assigned to ${assignedManager.first_name} ${assignedManager.last_name}`,
            is_internal: false
          })
      }

      onAssignmentUpdate?.()
      onClose()
    } catch (error) {
      console.error('Error assigning ticket:', error)
      alert('Failed to assign ticket. Please try again.')
    } finally {
      setAssigning(false)
    }
  }

  const handleUnassign = async () => {
    setAssigning(true)
    try {
      const { error } = await supabase
        .from('maintenance_tickets')
        .update({ 
          assigned_to: null,
          status: 'open',
          updated_at: new Date().toISOString()
        })
        .eq('id', ticketId)

      if (error) throw error

      // Add a comment about the unassignment
      await supabase
        .from('ticket_comments')
        .insert({
          ticket_id: ticketId,
          user_id: user?.id || '',
          comment: 'Ticket unassigned and reopened',
          is_internal: false
        })

      onAssignmentUpdate?.()
      onClose()
    } catch (error) {
      console.error('Error unassigning ticket:', error)
      alert('Failed to unassign ticket. Please try again.')
    } finally {
      setAssigning(false)
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading property managers...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Assign Ticket</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Current Assignment Status */}
        {currentAssignee && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-blue-900">Currently Assigned</span>
            </div>
            <p className="text-blue-700">
              {managers.find(m => m.id === currentAssignee)?.first_name} {managers.find(m => m.id === currentAssignee)?.last_name}
            </p>
          </div>
        )}

        {/* Assignment Form */}
        <div className="space-y-4">
          <div>
            <label htmlFor="manager" className="block text-sm font-medium text-gray-700 mb-2">
              Assign to Property Manager
            </label>
            <select
              id="manager"
              value={selectedManager}
              onChange={(e) => setSelectedManager(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.first_name} {manager.last_name} ({manager.email})
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            {currentAssignee ? (
              <button
                onClick={handleUnassign}
                disabled={assigning}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <XCircle className="h-4 w-4" />
                {assigning ? 'Unassigning...' : 'Unassign'}
              </button>
            ) : (
              <button
                onClick={handleAssignment}
                disabled={assigning || !selectedManager}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <User className="h-4 w-4" />
                {assigning ? 'Assigning...' : 'Assign Ticket'}
              </button>
            )}
            
            <button
              onClick={onClose}
              disabled={assigning}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Info Text */}
        <div className="mt-6 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            <strong>Note:</strong> Assigning a ticket will change its status to "Assigned" and notify the selected property manager.
          </p>
        </div>
      </div>
    </div>
  )
}
