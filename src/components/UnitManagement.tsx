'use client'

import { useState, useEffect } from 'react'
import { Home, Plus, Edit, Trash2, Building2, Users, DollarSign, Ruler } from 'lucide-react'
import { Unit, Property } from '@/types'
import { getUnitsByProperty, getProperties, createUnit, updateUnit, deleteUnit } from '@/lib/database'

interface UnitManagementProps {
  userRole: string
  userId: string
}

export default function UnitManagement({ userRole, userId }: UnitManagementProps) {
  const [units, setUnits] = useState<Unit[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null)
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('')
  const [formData, setFormData] = useState({
    property_id: '',
    unit_number: '',
    bedrooms: '',
    bathrooms: '',
    square_feet: '',
    rent_amount: ''
  })

  useEffect(() => {
    loadProperties()
  }, [])

  useEffect(() => {
    if (selectedPropertyId) {
      loadUnits()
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
      setLoading(true)
      const data = await getUnitsByProperty(selectedPropertyId)
      setUnits(data)
    } catch (error) {
      console.error('Error loading units:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      if (editingUnit) {
        await updateUnit(editingUnit.id, {
          ...formData,
          bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : undefined,
          bathrooms: formData.bathrooms ? parseFloat(formData.bathrooms) : undefined,
          square_feet: formData.square_feet ? parseInt(formData.square_feet) : undefined,
          rent_amount: formData.rent_amount ? parseFloat(formData.rent_amount) : undefined
        })
      } else {
        await createUnit({
          ...formData,
          bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : undefined,
          bathrooms: formData.bathrooms ? parseFloat(formData.bathrooms) : undefined,
          square_feet: formData.square_feet ? parseInt(formData.square_feet) : undefined,
          rent_amount: formData.rent_amount ? parseFloat(formData.rent_amount) : undefined
        })
      }
      
      setShowForm(false)
      setEditingUnit(null)
      resetForm()
      await loadUnits()
    } catch (error) {
      console.error('Error saving unit:', error)
    }
  }

  const handleEdit = (unit: Unit) => {
    setEditingUnit(unit)
    setFormData({
      property_id: unit.property_id,
      unit_number: unit.unit_number,
      bedrooms: unit.bedrooms?.toString() || '',
      bathrooms: unit.bathrooms?.toString() || '',
      square_feet: unit.square_feet?.toString() || '',
      rent_amount: unit.rent_amount?.toString() || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (unitId: string) => {
    if (confirm('Are you sure you want to delete this unit? This action cannot be undone.')) {
      try {
        await deleteUnit(unitId)
        await loadUnits()
      } catch (error) {
        console.error('Error deleting unit:', error)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      property_id: selectedPropertyId,
      unit_number: '',
      bedrooms: '',
      bathrooms: '',
      square_feet: '',
      rent_amount: ''
    })
  }

  const cancelForm = () => {
    setShowForm(false)
    setEditingUnit(null)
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
          <p className="text-sm">Create a property first to manage units</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Home className="h-6 w-6 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-900">Unit Management</h2>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Unit
          </button>
        </div>
      </div>

      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">Property:</label>
          <select
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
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
                  Property *
                </label>
                <select
                  required
                  value={formData.property_id}
                  onChange={(e) => setFormData({ ...formData, property_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Select a property</option>
                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Unit Number *
                </label>
                <input
                  type="text"
                  required
                  value={formData.unit_number}
                  onChange={(e) => setFormData({ ...formData, unit_number: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="e.g., 101, A1, etc."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bedrooms
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Number of bedrooms"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Number of bathrooms"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Square Feet
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.square_feet}
                  onChange={(e) => setFormData({ ...formData, square_feet: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Unit size in sq ft"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rent Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.rent_amount}
                    onChange={(e) => setFormData({ ...formData, rent_amount: e.target.value })}
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Monthly rent amount"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                {editingUnit ? 'Update Unit' : 'Create Unit'}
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
        ) : units.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            <Home className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No units found</p>
            <p className="text-sm">Create your first unit to get started</p>
          </div>
        ) : (
          units.map((unit) => (
            <div key={unit.id} className="px-6 py-4 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Home className="h-5 w-5 text-green-600" />
                    <h3 className="text-lg font-medium text-gray-900">Unit {unit.unit_number}</h3>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    {unit.bedrooms && (
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{unit.bedrooms} bed{unit.bedrooms !== 1 ? 's' : ''}</span>
                      </div>
                    )}
                    {unit.bathrooms && (
                      <div className="flex items-center gap-1">
                        <span>•</span>
                        <span>{unit.bathrooms} bath{unit.bathrooms !== 1 ? 's' : ''}</span>
                      </div>
                    )}
                    {unit.square_feet && (
                      <div className="flex items-center gap-1">
                        <span>•</span>
                        <Ruler className="h-4 w-4" />
                        <span>{unit.square_feet} sq ft</span>
                      </div>
                    )}
                    {unit.rent_amount && (
                      <div className="flex items-center gap-1">
                        <span>•</span>
                        <DollarSign className="h-4 w-4" />
                        <span>${unit.rent_amount}/month</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(unit)}
                    className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg"
                    title="Edit unit"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(unit.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete unit"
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
