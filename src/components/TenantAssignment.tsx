'use client'

import { useState, useEffect } from 'react'
import { Users, Plus, Edit, Trash2, Calendar, Home, User, Building2 } from 'lucide-react'
import { ResidentUnit, Unit, Property, User as UserType } from '@/types'
import { getTenantUnits, getUnitsByProperty, getProperties, getAssignmentsByProperty, createTenantAssignment, updateTenantAssignment, deleteTenantAssignment } from '@/lib/database'

interface TenantAssignmentProps {
  userRole: string
  userId: string
}

export default function TenantAssignment({ userRole, userId }: TenantAssignmentProps) {
  const [assignments, setAssignments] = useState<ResidentUnit[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingAssignment, setEditingAssignment] = useState<ResidentUnit | null>(null)
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('')
  const [formData, setFormData] = useState({
    resident_id: '',
    unit_id: '',
    lease_start_date: '',
    lease_end_date: '',
    is_active: true
  })

  useEffect(() => {
    loadProperties()
  }, [])

  useEffect(() => {
    if (selectedPropertyId) {
      loadUnits()
      loadAssignments()
    }
  }, [selectedPropertyId])

  const loadProperties = async () => {
    try {
      const data = await getProperties()
      setProperties(data)
      if (data.length > 0) {
        setSelectedPropertyId(data[0].id)
      }
    } catch (error) {
      console.error('Error loading properties:', error)
    }
  }

  const loadUnits = async () => {
    if (!selectedPropertyId) return
    
    try {
      const data = await getUnitsByProperty(selectedPropertyId)
      setUnits(data)
    } catch (error) {
      console.error('Error loading units:', error)
    }
  }

  const loadAssignments = async () => {
    if (!selectedPropertyId) return
    
    try {
      setLoading(true)
      const data = await getAssignmentsByProperty(selectedPropertyId)
      setAssignments(data)
    } catch (error) {
      console.error('Error loading assignments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      if (editingAssignment) {
        await updateTenantAssignment(editingAssignment.id, formData)
      } else {
        await createTenantAssignment(formData)
      }
      
      setShowForm(false)
      setEditingAssignment(null)
      resetForm()
      await loadAssignments()
    } catch (error) {
      console.error('Error saving assignment:', error)
    }
  }

  const handleEdit = (assignment: ResidentUnit) => {
    setEditingAssignment(assignment)
    setFormData({
      resident_id: assignment.resident_id,
      unit_id: assignment.unit_id,
      lease_start_date: assignment.lease_start_date || '',
      lease_end_date: assignment.lease_end_date || '',
      is_active: assignment.is_active
    })
    setShowForm(true)
  }

  const handleDelete = async (assignmentId: string) => {
    if (confirm('Are you sure you want to remove this tenant assignment? This action cannot be undone.')) {
      try {
        await deleteTenantAssignment(assignmentId)
        await loadAssignments()
      } catch (error) {
        console.error('Error deleting assignment:', error)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      resident_id: '',
      unit_id: '',
      lease_start_date: '',
      lease_end_date: '',
      is_active: true
    })
  }

  const cancelForm = () => {
    setShowForm(false)
    setEditingAssignment(null)
    resetForm()
  }

  if (userRole !== 'property_manager') {
    return null
  }

  if (properties.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center text-gray-500">
          <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">No properties found</p>
          <p className="text-sm">Create a property first to manage tenant assignments</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="h-6 w-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Tenant Assignment</h2>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Assign Tenant
          </button>
        </div>
      </div>

      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">Property:</label>
          <select
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            {properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showForm && (
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tenant ID *
                </label>
                <input
                  type="text"
                  required
                  value={formData.resident_id}
                  onChange={(e) => setFormData({ ...formData, resident_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter tenant user ID"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Unit *
                </label>
                <select
                  required
                  value={formData.unit_id}
                  onChange={(e) => setFormData({ ...formData, unit_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select a unit</option>
                  {units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      Unit {unit.unit_number}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lease Start Date
                </label>
                <input
                  type="date"
                  value={formData.lease_start_date}
                  onChange={(e) => setFormData({ ...formData, lease_start_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lease End Date
                </label>
                <input
                  type="date"
                  value={formData.lease_end_date}
                  onChange={(e) => setFormData({ ...formData, lease_end_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
              />
              <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                Active Assignment
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                {editingAssignment ? 'Update Assignment' : 'Create Assignment'}
              </button>
              <button
                type="button"
                onClick={cancelForm}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="divide-y divide-gray-200">
        {loading ? (
          <div className="px-6 py-8">
            <div className="animate-pulse space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        ) : assignments.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No tenant assignments found</p>
            <p className="text-sm">Assign tenants to units to get started</p>
          </div>
        ) : (
          assignments.map((assignment) => (
            <div key={assignment.id} className="px-6 py-4 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Users className="h-5 w-5 text-purple-600" />
                    <h3 className="text-lg font-medium text-gray-900">
                      Tenant Assignment
                    </h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      assignment.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {assignment.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span>Tenant: {assignment.resident_id}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Home className="h-4 w-4" />
                      <span>Unit: {assignment.unit_id}</span>
                    </div>
                    {assignment.lease_start_date && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>Start: {new Date(assignment.lease_start_date).toLocaleDateString()}</span>
                      </div>
                    )}
                    {assignment.lease_end_date && (
                      <div className="flex items-center gap-1">
                        <span>•</span>
                        <span>End: {new Date(assignment.lease_end_date).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(assignment)}
                    className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg"
                    title="Edit assignment"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(assignment.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    title="Remove assignment"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
