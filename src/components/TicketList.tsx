'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { type TicketWithDetails, type Priority, type TicketStatus } from '@/types'
import { MessageCircle, Eye, User, AlertTriangle, Clock } from 'lucide-react'
import TicketDetail from './tickets/TicketDetail'
import TicketComments from './tickets/TicketComments'
import TicketAssignment from './tickets/TicketAssignment'

interface TicketListProps {
  userRole: 'tenant' | 'property_manager'
  userId?: string
  refreshTrigger: number
}

export default function TicketList({ userRole, userId, refreshTrigger }: TicketListProps) {
  const [tickets, setTickets] = useState<TicketWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
  const [showComments, setShowComments] = useState<string | null>(null)
  const [showAssignment, setShowAssignment] = useState<string | null>(null)

  const fetchTickets = async () => {
    try {
      let query = supabase
        .from('maintenance_tickets')
        .select(`
          *,
          resident:users!maintenance_tickets_resident_id_fkey(first_name, last_name, email),
          unit:units!maintenance_tickets_unit_id_fkey(unit_number, property:properties(name)),
          category:ticket_categories(name),
          assigned_to_user:users!maintenance_tickets_assigned_to_fkey(first_name, last_name)
        `)
        .order('created_at', { ascending: false })

      // If tenant, only show their tickets
      if (userRole === 'tenant' && userId) {
        query = query.eq('resident_id', userId)
      }

      const { data, error } = await query

      if (error) throw error
      setTickets(data || [])
    } catch (error) {
      console.error('Error fetching tickets:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPriorityIcon = (priority: Priority) => {
    switch (priority) {
      case 'urgent':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case 'high':
        return <AlertTriangle className="h-4 w-4 text-orange-500" />
      case 'medium':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'low':
        return <AlertTriangle className="h-4 w-4 text-blue-500" />
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) {
      return 'Just now'
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [refreshTrigger, userRole, userId])

  if (loading) {
    return <div className="text-center py-4">Loading tickets...</div>
  }

  // Group tickets by status for property managers
  const groupTicketsByStatus = () => {
    if (userRole !== 'property_manager') return null;
    
    const newTickets = tickets.filter(t => t.status === 'open' || t.status === 'assigned');
    const inProgressTickets = tickets.filter(t => t.status === 'in_progress');
    const completedTickets = tickets.filter(t => t.status === 'completed' || t.status === 'closed');
    
    return { newTickets, inProgressTickets, completedTickets };
  };

  const ticketGroups = groupTicketsByStatus();

  const renderTicketCard = (ticket: TicketWithDetails) => (
    <div key={ticket.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      {/* Header with title, status, and priority */}
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-gray-900">{ticket.title}</h3>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(ticket.priority)} flex items-center gap-1`}>
            {getPriorityIcon(ticket.priority)}
            {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(ticket.status)}`}>
            {formatStatus(ticket.status)}
          </span>
        </div>
      </div>
      
      {/* Ticket details grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3 text-sm text-gray-600">
        <div className="space-y-2">
          {ticket.category && (
            <div>
              <span className="font-medium">Category:</span> {ticket.category.name}
            </div>
          )}
          <div>
            <span className="font-medium">Location:</span> Unit {ticket.unit.unit_number} - {ticket.unit.property.name}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span className="font-medium">Created:</span> {formatDate(ticket.created_at)}
          </div>
        </div>
        
        {userRole === 'property_manager' && (
          <div className="space-y-2">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span className="font-medium">Tenant:</span> {ticket.resident.first_name} {ticket.resident.last_name}
            </div>
            <div className="text-gray-500">{ticket.resident.email}</div>
            {ticket.assigned_to_user && (
              <div>
                <span className="font-medium">Assigned to:</span> {ticket.assigned_to_user.first_name} {ticket.assigned_to_user.last_name}
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Description preview */}
      <p className="text-gray-700 mb-4 line-clamp-2">{ticket.description}</p>
      
      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedTicketId(ticket.id)}
          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 flex items-center gap-1"
        >
          <Eye className="h-3 w-3" />
          View Details
        </button>
        
        <button
          onClick={() => setShowComments(ticket.id)}
          className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 flex items-center gap-1"
        >
          <MessageCircle className="h-3 w-3" />
          Comments
        </button>
        
        {userRole === 'property_manager' && ticket.status !== 'completed' && ticket.status !== 'closed' && (
          <button
            onClick={() => setShowAssignment(ticket.id)}
            className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700 flex items-center gap-1"
          >
            <User className="h-3 w-3" />
            {ticket.assigned_to ? 'Reassign' : 'Assign'}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {userRole === 'tenant' ? 'My Maintenance Requests' : 'Maintenance Dashboard'}
      </h2>
      
      {userRole === 'property_manager' && ticketGroups ? (
        <div className="space-y-8">
          {/* New Tickets Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-red-500 rounded-full"></span>
              New Tickets ({ticketGroups.newTickets.length})
            </h3>
            {ticketGroups.newTickets.length === 0 ? (
              <p className="text-gray-500 text-center py-4 bg-gray-50 rounded-lg">No new tickets</p>
            ) : (
              <div className="space-y-3">
                {ticketGroups.newTickets.map(renderTicketCard)}
              </div>
            )}
          </div>
          
          {/* In Progress Tickets Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
              In Progress ({ticketGroups.inProgressTickets.length})
            </h3>
            {ticketGroups.inProgressTickets.length === 0 ? (
              <p className="text-gray-500 text-center py-4 bg-gray-50 rounded-lg">No tickets in progress</p>
            ) : (
              <div className="space-y-3">
                {ticketGroups.inProgressTickets.map(renderTicketCard)}
              </div>
            )}
          </div>
          
          {/* Completed Tickets Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              Completed ({ticketGroups.completedTickets.length})
            </h3>
            {ticketGroups.completedTickets.length === 0 ? (
              <p className="text-gray-500 text-center py-4 bg-gray-50 rounded-lg">No completed tickets</p>
            ) : (
              <div className="space-y-3">
                {ticketGroups.completedTickets.map(renderTicketCard)}
              </div>
            )}
          </div>
        </div>
      ) : (
        // Regular ticket list for tenants
        <div className="space-y-4">
          {tickets.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No maintenance requests found.</p>
          ) : (
            tickets.map(renderTicketCard)
          )}
        </div>
      )}

      {/* Modals */}
      {selectedTicketId && (
        <TicketDetail
          ticketId={selectedTicketId}
          onClose={() => setSelectedTicketId(null)}
          onStatusUpdate={fetchTickets}
        />
      )}

      {showComments && (
        <TicketComments
          ticketId={showComments}
          onClose={() => setShowComments(null)}
        />
      )}

      {showAssignment && (
        <TicketAssignment
          ticketId={showAssignment}
          currentAssignee={tickets.find(t => t.id === showAssignment)?.assigned_to}
          onClose={() => setShowAssignment(null)}
          onAssignmentUpdate={fetchTickets}
        />
      )}
    </div>
  )
}