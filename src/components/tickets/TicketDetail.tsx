'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { type TicketWithDetails, type TicketStatus, type Priority } from '@/types'
import { Calendar, Clock, User, Building, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

interface TicketDetailProps {
  ticketId: string
  onClose: () => void
  onStatusUpdate?: () => void
}

export default function TicketDetail({ ticketId, onClose, onStatusUpdate }: TicketDetailProps) {
  const [ticket, setTicket] = useState<TicketWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    fetchTicket()
  }, [ticketId])

  const fetchTicket = async () => {
    try {
      const { data, error } = await supabase
        .from('maintenance_tickets')
        .select(`
          *,
          resident:users!maintenance_tickets_resident_id_fkey(first_name, last_name, email),
          unit:units!maintenance_tickets_unit_id_fkey(unit_number, property:properties!units_property_id_fkey(name)),
          category:ticket_categories(name),
          assigned_to_user:users!maintenance_tickets_assigned_to_fkey(first_name, last_name)
        `)
        .eq('id', ticketId)
        .single()

      if (error) throw error
      setTicket(data)
    } catch (error) {
      console.error('Error fetching ticket:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (newStatus: TicketStatus) => {
    if (!ticket) return

    setUpdating(true)
    try {
      const { error } = await supabase
        .from('maintenance_tickets')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString(),
          ...(newStatus === 'completed' && { completed_at: new Date().toISOString() })
        })
        .eq('id', ticketId)

      if (error) throw error

      // Refresh ticket data
      await fetchTicket()
      onStatusUpdate?.()
    } catch (error) {
      console.error('Error updating ticket status:', error)
      alert('Failed to update ticket status')
    } finally {
      setUpdating(false)
    }
  }

  const getPriorityIcon = (priority: Priority) => {
    switch (priority) {
      case 'urgent':
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case 'high':
        return <AlertTriangle className="h-5 w-5 text-orange-500" />
      case 'medium':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      case 'low':
        return <AlertTriangle className="h-5 w-5 text-blue-500" />
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusColor = (status: TicketStatus) => {
    switch (status) {
      case 'open':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'assigned':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'closed':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const formatStatus = (status: TicketStatus) => {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading ticket details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!ticket) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
          <div className="text-center py-8">
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Ticket Not Found</h3>
            <p className="text-gray-600 mb-4">The requested ticket could not be found.</p>
            <button
              onClick={onClose}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{ticket.title}</h2>
            <p className="text-gray-600 mt-1">Ticket #{ticket.id.slice(0, 8)}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Status and Priority */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Status:</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(ticket.status)}`}>
              {formatStatus(ticket.status)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Priority:</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium border flex items-center gap-1 ${getPriorityColor(ticket.priority)}`}>
              {getPriorityIcon(ticket.priority)}
              {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
            </span>
          </div>
        </div>

        {/* Ticket Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-700">Submitted by</p>
                <p className="text-gray-900">{ticket.resident.first_name} {ticket.resident.last_name}</p>
                <p className="text-sm text-gray-600">{ticket.resident.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-700">Location</p>
                <p className="text-gray-900">Unit {ticket.unit.unit_number}</p>
                <p className="text-sm text-gray-600">{ticket.unit.property.name}</p>
              </div>
            </div>

            {ticket.category && (
              <div>
                <p className="text-sm font-medium text-gray-700">Category</p>
                <p className="text-gray-900">{ticket.category.name}</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-700">Created</p>
                <p className="text-gray-900">{new Date(ticket.created_at).toLocaleDateString()}</p>
                <p className="text-sm text-gray-600">{new Date(ticket.created_at).toLocaleTimeString()}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-700">Last Updated</p>
                <p className="text-gray-900">{new Date(ticket.updated_at).toLocaleDateString()}</p>
                <p className="text-sm text-gray-600">{new Date(ticket.updated_at).toLocaleTimeString()}</p>
              </div>
            </div>

            {ticket.completed_at && (
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Completed</p>
                  <p className="text-gray-900">{new Date(ticket.completed_at).toLocaleDateString()}</p>
                  <p className="text-sm text-gray-600">{new Date(ticket.completed_at).toLocaleTimeString()}</p>
                </div>
              </div>
            )}

            {ticket.assigned_to_user && (
              <div>
                <p className="text-sm font-medium text-gray-700">Assigned to</p>
                <p className="text-gray-900">{ticket.assigned_to_user.first_name} {ticket.assigned_to_user.last_name}</p>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
          </div>
        </div>

        {/* Status Update Actions */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Update Status</h3>
          <div className="flex flex-wrap gap-2">
            {ticket.status === 'open' && (
              <button
                onClick={() => updateStatus('assigned')}
                disabled={updating}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Mark as Assigned'}
              </button>
            )}
            {ticket.status === 'assigned' && (
              <button
                onClick={() => updateStatus('in_progress')}
                disabled={updating}
                className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Start Work'}
              </button>
            )}
            {ticket.status === 'in_progress' && (
              <button
                onClick={() => updateStatus('completed')}
                disabled={updating}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Mark Complete'}
              </button>
            )}
            {ticket.status === 'completed' && (
              <button
                onClick={() => updateStatus('closed')}
                disabled={updating}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Close Ticket'}
              </button>
            )}
            {(ticket.status === 'assigned' || ticket.status === 'in_progress') && (
              <button
                onClick={() => updateStatus('open')}
                disabled={updating}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Reopen'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
