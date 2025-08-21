import { supabase } from './supabase'
import type { User } from '@supabase/supabase-js'

export interface AuthUser extends User {
  role?: string
  property_id?: string
}

// Server-side auth validation
export async function validateAuth(): Promise<{ user: AuthUser | null; error: string | null }> {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error) {
      return { user: null, error: error.message }
    }
    
    if (!user) {
      return { user: null, error: 'User not authenticated' }
    }

    // Get user profile from database to verify role
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('role, property_id')
      .eq('id', user.id)
      .single()

    if (profileError) {
      return { user: null, error: 'User profile not found' }
    }

    return {
      user: {
        ...user,
        role: profile.role,
        property_id: profile.property_id
      },
      error: null
    }
  } catch (error) {
    return { user: null, error: 'Authentication validation failed' }
  }
}

// Check if user has required role
export function hasRole(user: AuthUser | null, requiredRole: string): boolean {
  return user?.role === requiredRole
}

// Check if user can access property
export function canAccessProperty(user: AuthUser | null, propertyId: string): boolean {
  if (!user) return false
  
  // Property managers can only access their assigned property
  if (user.role === 'property_manager') {
    return user.property_id === propertyId
  }
  
  // Tenants can only access their property
  if (user.role === 'tenant') {
    return user.property_id === propertyId
  }
  
  return false
}

// Check if user can access unit
export async function canAccessUnit(user: AuthUser | null, unitId: string): Promise<boolean> {
  if (!user) return false

  const { data: unit, error } = await supabase
    .from('units')
    .select('property_id')
    .eq('id', unitId)
    .single()

  if (error || !unit) return false

  return canAccessProperty(user, unit.property_id)
}

// Check if user can access ticket
export async function canAccessTicket(user: AuthUser | null, ticketId: string): Promise<boolean> {
  if (!user) return false

  const { data: ticket, error } = await supabase
    .from('maintenance_tickets')
    .select('resident_id, unit_id, units(property_id)')
    .eq('id', ticketId)
    .single()

  if (error || !ticket) return false

  // Tenant can access their own tickets
  if (user.role === 'tenant') {
    return ticket.resident_id === user.id
  }

  // Property manager can access tickets in their property
  if (user.role === 'property_manager') {
    return user.property_id === ticket.units?.property_id
  }

  return false
}

// Validate user input
export function validateInput(input: string, maxLength: number = 255): { isValid: boolean; error?: string } {
  if (!input || typeof input !== 'string') {
    return { isValid: false, error: 'Input is required' }
  }
  
  const trimmed = input.trim()
  if (trimmed.length === 0) {
    return { isValid: false, error: 'Input cannot be empty' }
  }
  
  if (trimmed.length > maxLength) {
    return { isValid: false, error: `Input must be ${maxLength} characters or less` }
  }
  
  return { isValid: true }
}

// Validate email format
export function validateEmail(email: string): { isValid: boolean; error?: string } {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  
  if (!email || typeof email !== 'string') {
    return { isValid: false, error: 'Email is required' }
  }
  
  if (!emailRegex.test(email.trim())) {
    return { isValid: false, error: 'Please enter a valid email address' }
  }
  
  return { isValid: true }
}

// Validate phone number
export function validatePhone(phone: string): { isValid: boolean; error?: string } {
  if (!phone) return { isValid: true } // Phone is optional
  
  const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/
  
  if (!phoneRegex.test(phone.trim())) {
    return { isValid: false, error: 'Please enter a valid phone number' }
  }
  
  return { isValid: true }
}