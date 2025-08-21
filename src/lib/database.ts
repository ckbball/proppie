import { supabase } from './supabase'
import { validateAuth, canAccessProperty, canAccessUnit, canAccessTicket, validateInput, validateEmail, validatePhone } from './auth'
import type { User, Property, Unit, Ticket, TicketCategory } from '@/types'

// User profile management
export async function getUserProfile(userId: string) {
  const { user, error: authError } = await validateAuth()
  if (authError || !user) throw new Error('Unauthorized')
  
  // Users can only access their own profile
  if (user.id !== userId) throw new Error('Access denied')

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}

export async function createUserProfile(userId: string, profileData: {
  first_name: string
  last_name: string
  role: string
  phone?: string
  email: string
}) {
  // Validate inputs
  const firstNameValidation = validateInput(profileData.first_name, 100)
  if (!firstNameValidation.isValid) throw new Error(firstNameValidation.error)
  
  const lastNameValidation = validateInput(profileData.last_name, 100)
  if (!lastNameValidation.isValid) throw new Error(lastNameValidation.error)
  
  const emailValidation = validateEmail(profileData.email)
  if (!emailValidation.isValid) throw new Error(emailValidation.error)
  
  if (profileData.phone) {
    const phoneValidation = validatePhone(profileData.phone)
    if (!phoneValidation.isValid) throw new Error(phoneValidation.error)
  }
  
  // Validate role
  if (!['tenant', 'property_manager'].includes(profileData.role)) {
    throw new Error('Invalid role')
  }

  const { data, error } = await supabase
    .from('users')
    .insert({
      id: userId,
      email: profileData.email.trim(),
      first_name: profileData.first_name.trim(),
      last_name: profileData.last_name.trim(),
      role: profileData.role,
      phone: profileData.phone?.trim(),
      password_hash: 'supabase_auth' // Supabase handles auth separately
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateUserProfile(userId: string, updates: Partial<User>) {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

// Property management
export async function getProperties() {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .order('name')

  if (error) throw error
  return data
}

export async function getPropertyById(propertyId: string) {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('id', propertyId)
    .single()

  if (error) throw error
  return data
}

export async function createProperty(propertyData: {
  name: string
  address: string
  city: string
  state: string
  zip_code: string
  manager_id?: string
}) {
  const { data, error } = await supabase
    .from('properties')
    .insert(propertyData)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateProperty(propertyId: string, updates: Partial<Property>) {
  const { data, error } = await supabase
    .from('properties')
    .update(updates)
    .eq('id', propertyId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteProperty(propertyId: string) {
  const { error } = await supabase
    .from('properties')
    .delete()
    .eq('id', propertyId)

  if (error) throw error
  return true
}

// Unit management
export async function getUnitsByProperty(propertyId: string) {
  const { data, error } = await supabase
    .from('units')
    .select('*')
    .eq('property_id', propertyId)
    .order('unit_number')

  if (error) throw error
  return data
}

export async function getUnitById(unitId: string) {
  const { data, error } = await supabase
    .from('units')
    .select('*')
    .eq('id', unitId)
    .single()

  if (error) throw error
  return data
}

export async function createUnit(unitData: {
  property_id: string
  unit_number: string
  bedrooms?: number
  bathrooms?: number
  square_feet?: number
  rent_amount?: number
}) {
  const { data, error } = await supabase
    .from('units')
    .insert(unitData)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateUnit(unitId: string, updates: Partial<Unit>) {
  const { data, error } = await supabase
    .from('units')
    .update(updates)
    .eq('id', unitId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteUnit(unitId: string) {
  const { error } = await supabase
    .from('units')
    .delete()
    .eq('id', unitId)

  if (error) throw error
  return true
}

// Ticket management
export async function getTickets(filters?: {
  resident_id?: string
  assigned_to?: string
  status?: string
  priority?: string
}) {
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

  if (filters?.resident_id) {
    query = query.eq('resident_id', filters.resident_id)
  }
  if (filters?.assigned_to) {
    query = query.eq('assigned_to', filters.assigned_to)
  }
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  if (filters?.priority) {
    query = query.eq('priority', filters.priority)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getTicketById(ticketId: string) {
  const { data, error } = await supabase
    .from('maintenance_tickets')
    .select(`
      *,
      resident:users!maintenance_tickets_resident_id_fkey(first_name, last_name, email),
      unit:units!maintenance_tickets_unit_id_fkey(unit_number, property:properties(name)),
      category:ticket_categories(name),
      assigned_to_user:users!maintenance_tickets_assigned_to_fkey(first_name, last_name)
    `)
    .eq('id', ticketId)
    .single()

  if (error) throw error
  return data
}

export async function createTicket(ticketData: {
  title: string
  description: string
  category_id?: string
  priority: string
  resident_id: string
  unit_id: string
}) {
  const { data, error } = await supabase
    .from('maintenance_tickets')
    .insert(ticketData)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateTicket(ticketId: string, updates: Partial<Ticket>) {
  const { data, error } = await supabase
    .from('maintenance_tickets')
    .update(updates)
    .eq('id', ticketId)
    .select()
    .single()

  if (error) throw error
  return data
}

// Ticket categories
export async function getTicketCategories() {
  const { data, error } = await supabase
    .from('ticket_categories')
    .select('*')
    .eq('is_active', true)
    .order('name')

  if (error) throw error
  return data
}

// Tenant unit assignments
export async function getTenantUnits(tenantId: string) {
  const { data, error } = await supabase
    .from('resident_units')
    .select(`
      *,
      unit:units(
        unit_number,
        property:properties(name, address)
      )
    `)
    .eq('resident_id', tenantId)
    .eq('is_active', true)

  if (error) throw error
  return data
}

export async function getAssignmentsByProperty(propertyId: string) {
  const { data, error } = await supabase
    .from('resident_units')
    .select(`
      *,
      unit:units(
        unit_number,
        property:properties(name)
      ),
      resident:users!resident_units_resident_id_fkey(
        first_name,
        last_name,
        email
      )
    `)
    .eq('unit.property_id', propertyId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function createTenantAssignment(assignmentData: {
  resident_id: string
  unit_id: string
  lease_start_date?: string
  lease_end_date?: string
  is_active: boolean
}) {
  const { data, error } = await supabase
    .from('resident_units')
    .insert(assignmentData)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateTenantAssignment(assignmentId: string, updates: Partial<{
  resident_id: string
  unit_id: string
  lease_start_date?: string
  lease_end_date?: string
  is_active: boolean
}>) {
  const { data, error } = await supabase
    .from('resident_units')
    .update(updates)
    .eq('id', assignmentId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteTenantAssignment(assignmentId: string) {
  const { error } = await supabase
    .from('resident_units')
    .delete()
    .eq('id', assignmentId)

  if (error) throw error
  return true
}

// Helper function to get user's assigned property
export async function getUserProperty(userId: string) {
  const { data, error } = await supabase
    .from('resident_units')
    .select(`
      unit:units(
        unit_number,
        property:properties(*)
      )
    `)
    .eq('resident_id', userId)
    .eq('is_active', true)
    .single()

  if (error) throw error
  // The data structure is nested, so we need to access it correctly
  return (data as any)?.unit?.property
}
