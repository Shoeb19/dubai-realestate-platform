
import { useEffect, useState } from 'react'

import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Tooltip,
} from '@mui/material'

import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'

import api from '../api/client'


// Property information received from backend
interface Property {
  id: number
  title: string
  description: string | null
  property_type: string
  listing_type: string
  price: number | string
  currency: string
  bedrooms: number
  bathrooms: number
  area_sqft: number | string
  address: string
  city: string
  community: string | null
  status: string
  assigned_agent_id: number | null
}


// Property form fields
interface PropertyForm {
  title: string
  description: string
  property_type: string
  listing_type: string
  price: string
  currency: string
  bedrooms: string
  bathrooms: string
  area_sqft: string
  address: string
  city: string
  community: string
  status: string
  assigned_agent_id: string
}


const initialForm: PropertyForm = {
  title: '',
  description: '',
  property_type: 'Apartment',
  listing_type: 'Sale',
  price: '',
  currency: 'AED',
  bedrooms: '0',
  bathrooms: '0',
  area_sqft: '',
  address: '',
  city: 'Dubai',
  community: '',
  status: 'Available',
  assigned_agent_id: '',
}


function PropertiesPage() {

  // Property records
  const [properties, setProperties] = useState<Property[]>([])

  // Loading and messages
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Dialog state
  const [openDialog, setOpenDialog] = useState(false)

  // Property being edited
  const [editingProperty, setEditingProperty] =
    useState<Property | null>(null)

  // Form data
  const [form, setForm] = useState<PropertyForm>(initialForm)


  // ==================================
  // FETCH PROPERTIES
  // ==================================

  async function fetchProperties() {
    try {
      const response = await api.get('/api/properties')

      setProperties(response.data)
      setError('')

    } catch (error) {
      console.error('Failed to fetch properties:', error)

      setError('Unable to load properties. Please try again.')

    } finally {
      setIsLoading(false)
    }
  }


  // Load properties when page opens
  useEffect(() => {
    fetchProperties()
  }, [])


  // ==================================
  // OPEN ADD PROPERTY DIALOG
  // ==================================

  function handleOpenAddDialog() {
    setEditingProperty(null)

    setForm({ ...initialForm })

    setFormError('')
    setSuccessMessage('')

    setOpenDialog(true)
  }


  // ==================================
  // OPEN EDIT PROPERTY DIALOG
  // ==================================

  function handleOpenEditDialog(property: Property) {
    setEditingProperty(property)

    setForm({
      title: property.title,
      description: property.description || '',
      property_type: property.property_type,
      listing_type: property.listing_type,
      price: String(property.price),
      currency: property.currency,
      bedrooms: String(property.bedrooms),
      bathrooms: String(property.bathrooms),
      area_sqft: String(property.area_sqft),
      address: property.address,
      city: property.city,
      community: property.community || '',
      status: property.status,
      assigned_agent_id:
        property.assigned_agent_id !== null
          ? String(property.assigned_agent_id)
          : '',
    })

    setFormError('')
    setSuccessMessage('')

    setOpenDialog(true)
  }


  // ==================================
  // CLOSE DIALOG
  // ==================================

  function handleCloseDialog() {
    if (isSaving) return

    setOpenDialog(false)
    setFormError('')
  }


  // ==================================
  // HANDLE FORM CHANGES
  // ==================================

  function handleFormChange(
    field: keyof PropertyForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }


  // ==================================
  // SAVE PROPERTY
  // ==================================

  async function handleSaveProperty() {
    setFormError('')
    setSuccessMessage('')

    if (
      !form.title.trim() ||
      !form.property_type ||
      !form.listing_type ||
      !form.price ||
      !form.area_sqft ||
      !form.address.trim() ||
      !form.city.trim()
    ) {
      setFormError('Please fill in all required fields.')
      return
    }

    const price = Number(form.price)
    const area = Number(form.area_sqft)
    const bedrooms = Number(form.bedrooms)
    const bathrooms = Number(form.bathrooms)

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isFinite(area) ||
      area <= 0 ||
      !Number.isInteger(bedrooms) ||
      bedrooms < 0 ||
      !Number.isInteger(bathrooms) ||
      bathrooms < 0
    ) {
      setFormError(
        'Enter valid price, area, bedroom and bathroom values.'
      )
      return
    }

    if (
      form.assigned_agent_id &&
      (
        !Number.isInteger(Number(form.assigned_agent_id)) ||
        Number(form.assigned_agent_id) <= 0
      )
    ) {
      setFormError('Assigned agent ID must be a positive integer.')
      return
    }

    const propertyData = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      property_type: form.property_type,
      listing_type: form.listing_type,
      price,
      currency: form.currency,
      bedrooms,
      bathrooms,
      area_sqft: area,
      address: form.address.trim(),
      city: form.city.trim(),
      community: form.community.trim() || null,
      ...(editingProperty
        ? { status: form.status }
        : {}),
      assigned_agent_id: form.assigned_agent_id
        ? Number(form.assigned_agent_id)
        : null,
    }

    try {
      setIsSaving(true)

      if (editingProperty) {

        await api.put(
          `/api/properties/${editingProperty.id}`,
          propertyData
        )

        setSuccessMessage('Property updated successfully.')

      } else {

        await api.post(
          '/api/properties',
          propertyData
        )

        setSuccessMessage('Property created successfully.')
      }

      setOpenDialog(false)

      await fetchProperties()

    } catch (error: any) {
      console.error('Failed to save property:', error)

      setFormError(
        error.response?.data?.detail ||
        'Unable to save property. Please try again.'
      )

    } finally {
      setIsSaving(false)
    }
  }


  // ==================================
  // DELETE PROPERTY
  // ==================================

  async function handleDeleteProperty(property: Property) {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${property.title}"?`
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccessMessage('')

      await api.delete(`/api/properties/${property.id}`)

      setSuccessMessage('Property deleted successfully.')

      await fetchProperties()

    } catch (error: any) {
      console.error('Failed to delete property:', error)

      setError(
        error.response?.data?.detail ||
        'Unable to delete property.'
      )
    }
  }


  // ==================================
  // PAGE UI
  // ==================================

  return (
    <Box>

      {/* Page heading */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold" mb={1}>
            Property Management
          </Typography>

          <Typography color="text.secondary">
            View and manage your real estate properties.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenAddDialog}
        >
          Add Property
        </Button>
      </Box>


      {/* Success message */}
      {successMessage && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccessMessage('')}
        >
          {successMessage}
        </Alert>
      )}


      {/* Property directory */}
      <Card>
        <CardContent>

          <Typography variant="h6" fontWeight="bold" mb={3}>
            Property Directory
          </Typography>

          {isLoading && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                p: 4,
              }}
            >
              <CircularProgress />
            </Box>
          )}

          {error && (
            <Alert severity="error">
              {error}
            </Alert>
          )}

          {!isLoading && !error && (
            <TableContainer>
              <Table>

                <TableHead>
                  <TableRow>
                    <TableCell>Property ID</TableCell>
                    <TableCell>Property Title</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Listing</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Bedrooms</TableCell>
                    <TableCell>Bathrooms</TableCell>
                    <TableCell>Area (sqft)</TableCell>
                    <TableCell>Agent ID</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>

                  {properties.map((property) => (

                    <TableRow key={property.id}>

                      <TableCell>
                        {property.id}
                      </TableCell>

                      <TableCell>
                        {property.title}
                      </TableCell>

                      <TableCell>
                        {property.property_type}
                      </TableCell>

                      <TableCell>
                        {property.listing_type}
                      </TableCell>

                      <TableCell>
                        {property.currency}{' '}
                        {Number(property.price).toLocaleString()}
                      </TableCell>

                      <TableCell>
                        {property.bedrooms}
                      </TableCell>

                      <TableCell>
                        {property.bathrooms}
                      </TableCell>

                      <TableCell>
                        {Number(property.area_sqft).toLocaleString()}
                      </TableCell>

                      <TableCell>
                        {property.assigned_agent_id ?? 'Unassigned'}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={property.status}
                          color={
                            property.status === 'Available'
                              ? 'success'
                              : property.status === 'Sold' ||
                                  property.status === 'Rented'
                                ? 'default'
                                : 'warning'
                          }
                          size="small"
                        />
                      </TableCell>

                      <TableCell>

                        <Tooltip title="Edit property">
                          <IconButton
                            color="primary"
                            onClick={() =>
                              handleOpenEditDialog(property)
                            }
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete property">
                          <IconButton
                            color="error"
                            onClick={() =>
                              handleDeleteProperty(property)
                            }
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>

                      </TableCell>

                    </TableRow>

                  ))}

                  {properties.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={11} align="center">
                        No properties found.
                      </TableCell>
                    </TableRow>
                  )}

                </TableBody>

              </Table>
            </TableContainer>
          )}

        </CardContent>
      </Card>


      {/* Add / Edit Property Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="md"
      >

        <DialogTitle>
          {editingProperty
            ? 'Edit Property'
            : 'Add New Property'}
        </DialogTitle>

        <DialogContent>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              mt: 1,
            }}
          >

            {formError && (
              <Alert severity="error">
                {formError}
              </Alert>
            )}

            <TextField
              label="Property Title"
              fullWidth
              required
              value={form.title}
              onChange={(event) =>
                handleFormChange('title', event.target.value)
              }
            />

            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={form.description}
              onChange={(event) =>
                handleFormChange('description', event.target.value)
              }
            />

            <TextField
              select
              label="Property Type"
              fullWidth
              value={form.property_type}
              onChange={(event) =>
                handleFormChange('property_type', event.target.value)
              }
            >
              <MenuItem value="Apartment">Apartment</MenuItem>
              <MenuItem value="Villa">Villa</MenuItem>
              <MenuItem value="Townhouse">Townhouse</MenuItem>
              <MenuItem value="Penthouse">Penthouse</MenuItem>
              <MenuItem value="Office">Office</MenuItem>
              <MenuItem value="Land">Land</MenuItem>
            </TextField>

            <TextField
              select
              label="Listing Type"
              fullWidth
              value={form.listing_type}
              onChange={(event) =>
                handleFormChange('listing_type', event.target.value)
              }
            >
              <MenuItem value="Sale">Sale</MenuItem>
              <MenuItem value="Rent">Rent</MenuItem>
            </TextField>

            <TextField
              label="Price"
              type="number"
              fullWidth
              required
              value={form.price}
              onChange={(event) =>
                handleFormChange('price', event.target.value)
              }
            />

            <TextField
              select
              label="Currency"
              fullWidth
              value={form.currency}
              onChange={(event) =>
                handleFormChange('currency', event.target.value)
              }
            >
              <MenuItem value="AED">AED</MenuItem>
              <MenuItem value="USD">USD</MenuItem>
              <MenuItem value="INR">INR</MenuItem>
            </TextField>

            <TextField
              label="Bedrooms"
              type="number"
              fullWidth
              value={form.bedrooms}
              onChange={(event) =>
                handleFormChange('bedrooms', event.target.value)
              }
            />

            <TextField
              label="Bathrooms"
              type="number"
              fullWidth
              value={form.bathrooms}
              onChange={(event) =>
                handleFormChange('bathrooms', event.target.value)
              }
            />

            <TextField
              label="Area (sqft)"
              type="number"
              fullWidth
              required
              value={form.area_sqft}
              onChange={(event) =>
                handleFormChange('area_sqft', event.target.value)
              }
            />

            <TextField
              label="Address"
              fullWidth
              required
              value={form.address}
              onChange={(event) =>
                handleFormChange('address', event.target.value)
              }
            />

            <TextField
              label="City"
              fullWidth
              required
              value={form.city}
              onChange={(event) =>
                handleFormChange('city', event.target.value)
              }
            />

            <TextField
              label="Community"
              fullWidth
              value={form.community}
              onChange={(event) =>
                handleFormChange('community', event.target.value)
              }
            />

            {editingProperty && (
              <TextField
                select
                label="Property Status"
                fullWidth
                value={form.status}
                onChange={(event) =>
                  handleFormChange('status', event.target.value)
                }
              >
                <MenuItem value="Available">Available</MenuItem>
                <MenuItem value="Reserved">Reserved</MenuItem>
                <MenuItem value="Sold">Sold</MenuItem>
                <MenuItem value="Rented">Rented</MenuItem>
              </TextField>
            )}

            <TextField
              label="Assigned Agent ID (optional)"
              type="number"
              fullWidth
              value={form.assigned_agent_id}
              onChange={(event) =>
                handleFormChange(
                  'assigned_agent_id',
                  event.target.value
                )
              }
            />

          </Box>

        </DialogContent>

        <DialogActions sx={{ p: 2 }}>

          <Button
            onClick={handleCloseDialog}
            disabled={isSaving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSaveProperty}
            disabled={isSaving}
          >
            {isSaving
              ? 'Saving...'
              : editingProperty
                ? 'Update Property'
                : 'Save Property'}
          </Button>

        </DialogActions>

      </Dialog>

    </Box>
  )
}


export default PropertiesPage
