'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { validateInput } from '@/lib/auth'
import { PRIORITY_LEVELS, TICKET_STATUSES, type Priority, type TicketStatus } from '@/types'

interface TicketFormProps {
  onTicketCreated: () => void
  userId: string
  propertyId: string
}

export default function TicketForm({ onTicketCreated, userId, propertyId }: TicketFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [categoryId, setCategoryId] = useState<string>('')
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  // Fetch ticket categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase
          .from('ticket_categories')
          .select('id, name')
          .eq('is_active', true)
          .order('name')

        if (error) throw error
        setCategories(data || [])
        if (data && data.length > 0) {
          setCategoryId(data[0].id) // Set first category as default
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate inputs
    const titleValidation = validateInput(title, 255)
    if (!titleValidation.isValid) {
      alert(`Title error: ${titleValidation.error}`)
      return
    }
    
    const descriptionValidation = validateInput(description, 2000)
    if (!descriptionValidation.isValid) {
      alert(`Description error: ${descriptionValidation.error}`)
      return
    }
    
    if (!categoryId) {
      alert('Please select a category')
      return
    }
    
    if (!PRIORITY_LEVELS.includes(priority)) {
      alert('Invalid priority level')
      return
    }

    setIsSubmitting(true)
    
    try {
      // First, get the user's assigned unit
      const { data: residentUnits, error: unitError } = await supabase
        .from('resident_units')
        .select('unit_id')
        .eq('resident_id', userId)
        .eq('is_active', true)
        .single()

      if (unitError) throw unitError

      if (!residentUnits?.unit_id) {
        alert('You are not assigned to any unit. Please contact your property manager.')
        return
      }

      const { error } = await supabase
        .from('maintenance_tickets')
        .insert({
          title: title.trim(),
          description: description.trim(),
          category_id: categoryId,
          priority: priority,
          resident_id: userId,
          unit_id: residentUnits.unit_id,
          status: 'open'
        })

      if (error) throw error

      // Reset form
      setTitle('')
      setDescription('')
      setPriority('medium')
      if (categories.length > 0) {
        setCategoryId(categories[0].id)
      }
      
      alert('Maintenance request submitted successfully!')
      onTicketCreated()
      
    } catch (error) {
      console.error('Error creating ticket:', error)
      alert('Failed to submit maintenance request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading categories...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Submit Maintenance Request</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Issue Title *
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Brief description of the problem"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
            Category *
          </label>
          <select
            id="category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
            Priority Level
          </label>
          <select
            id="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {PRIORITY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Detailed Description *
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Please describe the issue in detail..."
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>
    </div>
  )
}