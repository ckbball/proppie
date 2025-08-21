export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  phone?: string
  role: 'tenant' | 'property_manager'
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Property {
  id: string
  name: string
  address: string
  city: string
  state: string
  zip_code: string
  manager_id?: string
  created_at: string
  updated_at: string
}

export interface Unit {
  id: string
  property_id: string
  unit_number: string
  bedrooms?: number
  bathrooms?: number
  square_feet?: number
  rent_amount?: number
  created_at: string
}

export interface ResidentUnit {
  id: string
  resident_id: string
  unit_id: string
  lease_start_date?: string
  lease_end_date?: string
  is_active: boolean
  created_at: string
}

export interface TicketCategory {
  id: string
  name: string
  description?: string
  is_active: boolean
}

export interface Ticket {
  id: string
  title: string
  description: string
  category_id?: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'open' | 'assigned' | 'in_progress' | 'completed' | 'closed'
  resident_id: string
  unit_id: string
  assigned_to?: string
  created_at: string
  updated_at: string
  completed_at?: string
}

export interface TicketComment {
  id: string
  ticket_id: string
  user_id: string
  comment: string
  is_internal: boolean
  created_at: string
}

export interface TicketWithDetails extends Ticket {
  resident: {
    first_name: string
    last_name: string
    email: string
  }
  unit: {
    unit_number: string
    property: {
      name: string
    }
  }
  category?: {
    name: string
  }
  assigned_to_user?: {
    first_name: string
    last_name: string
  }
}

// Legacy apartment areas for backward compatibility
export const APARTMENT_AREAS = [
  'Kitchen',
  'Bathroom',
  'Living Room',
  'Bedroom',
  'Balcony/Patio',
  'Hallway',
  'Other'
] as const

export type ApartmentArea = typeof APARTMENT_AREAS[number]

// Priority levels
export const PRIORITY_LEVELS = [
  'low',
  'medium', 
  'high',
  'urgent'
] as const

export type Priority = typeof PRIORITY_LEVELS[number]

// Ticket statuses
export const TICKET_STATUSES = [
  'open',
  'assigned',
  'in_progress',
  'completed',
  'closed'
] as const

export type TicketStatus = typeof TICKET_STATUSES[number]

// User roles (simplified to two roles)
export const USER_ROLES = [
  'tenant',
  'property_manager'
] as const

export type UserRole = typeof USER_ROLES[number]