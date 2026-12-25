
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

interface Customer {
  id: number
  full_name: string
  email: string | null
  phone: string
  customer_type: string
  status: string
  address: string | null
  city: string | null
  country: string
  notes: string | null
  assigned_agent_id: number | null
}

interface CustomerForm {
  full_name: string
  email: string
  phone: string
  customer_type: string
  status: string
  address: string
  city: string
  country: string
  notes: string
  assigned_agent_id: string
}

const initialForm: CustomerForm = {
  full_name: '',
  email: '',
  phone: '',
  customer_type: 'Buyer',
  status: 'Active',
  address: '',
  city: 'Dubai',
  country: 'UAE',
  notes: '',
  assigned_agent_id: '',
}

function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [openDialog, setOpenDialog] = useState(false)
  const [editingCustomer, setEditingCustomer] =
    useState<Customer | null>(null)

  const [form, setForm] = useState<CustomerForm>(initialForm)

  async function fetchCustomers() {
    try {
      const response = await api.get('/api/customers')
      setCustomers(response.data)
      setError('')
    } catch (error) {
      console.error('Failed to fetch customers:', error)
      setError('Unable to load customers. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [])

  function handleOpenAddDialog() {
    setEditingCustomer(null)
    setForm({ ...initialForm })
    setFormError('')
    setSuccessMessage('')
    setOpenDialog(true)
  }

  function handleOpenEditDialog(customer: Customer) {
    setEditingCustomer(customer)

    setForm({
      full_name: customer.full_name,
      email: customer.email || '',
      phone: customer.phone,
      customer_type: customer.customer_type,
      status: customer.status,
      address: customer.address || '',
      city: customer.city || '',
      country: customer.country,
      notes: customer.notes || '',
      assigned_agent_id:
        customer.assigned_agent_id?.toString() || '',
    })

    setFormError('')
    setSuccessMessage('')
    setOpenDialog(true)
  }

  function handleCloseDialog() {
    if (isSaving) return

    setOpenDialog(false)
    setFormError('')
  }

  function handleFormChange(
    field: keyof CustomerForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  function validateForm() {
    if (!form.full_name.trim()) {
      setFormError('Customer name is required.')
      return false
    }

    if (form.full_name.trim().length < 2) {
      setFormError('Customer name must contain at least 2 characters.')
      return false
    }

    if (!form.phone.trim()) {
      setFormError('Phone number is required.')
      return false
    }

    if (form.phone.trim().length < 5) {
      setFormError('Enter a valid phone number.')
      return false
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      setFormError('Enter a valid email address.')
      return false
    }

    if (
      form.assigned_agent_id.trim() &&
      (
        !/^\d+$/.test(form.assigned_agent_id.trim()) ||
        Number(form.assigned_agent_id) <= 0
      )
    ) {
      setFormError('Assigned Agent ID must be a positive number.')
      return false
    }

    return true
  }

  async function handleSaveCustomer() {
    setFormError('')
    setSuccessMessage('')

    if (!validateForm()) {
      return
    }

    setIsSaving(true)

    try {
      const customerData = {
        full_name: form.full_name.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim(),
        customer_type: form.customer_type,
        status: form.status,
        address: form.address.trim() || null,
        city: form.city.trim() || null,
        country: form.country.trim(),
        notes: form.notes.trim() || null,
        assigned_agent_id:
          form.assigned_agent_id.trim()
            ? Number(form.assigned_agent_id)
            : null,
      }

      if (editingCustomer) {
        await api.put(
          `/api/customers/${editingCustomer.id}`,
          customerData
        )

        setSuccessMessage('Customer updated successfully.')
      } else {
        await api.post('/api/customers', customerData)
        setSuccessMessage('Customer created successfully.')
      }

      setOpenDialog(false)
      await fetchCustomers()
    } catch (error: any) {
      console.error('Failed to save customer:', error)

      setFormError(
        error.response?.data?.detail ||
        'Unable to save customer. Please try again.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeleteCustomer(customer: Customer) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.full_name}?`
    )

    if (!confirmed) return

    try {
      await api.delete(`/api/customers/${customer.id}`)

      setSuccessMessage('Customer deleted successfully.')
      await fetchCustomers()
    } catch (error) {
      console.error('Failed to delete customer:', error)
      setError('Unable to delete customer. Please try again.')
    }
  }

  return (
    <Box>
      {/* Page heading */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 'bold', mb: 1 }}
          >
            Customer Management
          </Typography>

          <Typography color="text.secondary">
            Manage your real estate customers and their information.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenAddDialog}
        >
          Add Customer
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

      {/* Error message */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {/* Customer table */}
      <Card>
        <CardContent>
          <Typography
            variant="h6"
            sx={{ fontWeight: 'bold', mb: 2 }}
          >
            All Customers ({customers.length})
          </Typography>

          {isLoading ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                p: 4,
              }}
            >
              <CircularProgress />
            </Box>
          ) : customers.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 5 }}>
              <Typography
                color="text.secondary"
                sx={{ mb: 2 }}
              >
                No customers found.
              </Typography>

              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleOpenAddDialog}
              >
                Add Your First Customer
              </Button>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>ID</strong></TableCell>
                    <TableCell><strong>Customer Name</strong></TableCell>
                    <TableCell><strong>Email</strong></TableCell>
                    <TableCell><strong>Phone</strong></TableCell>
                    <TableCell><strong>Type</strong></TableCell>
                    <TableCell><strong>City</strong></TableCell>
                    <TableCell><strong>Agent ID</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell align="center">
                      <strong>Actions</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id} hover>
                      <TableCell>{customer.id}</TableCell>

                      <TableCell>
                        <Typography sx={{ fontWeight: 'medium' }}>
                          {customer.full_name}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        {customer.email || '-'}
                      </TableCell>

                      <TableCell>{customer.phone}</TableCell>
                      <TableCell>{customer.customer_type}</TableCell>
                      <TableCell>{customer.city || '-'}</TableCell>

                      <TableCell>
                        {customer.assigned_agent_id ?? '-'}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={customer.status}
                          color={
                            customer.status === 'Active'
                              ? 'success'
                              : 'default'
                          }
                          size="small"
                        />
                      </TableCell>

                      <TableCell align="center">
                        <Tooltip title="Edit Customer">
                          <IconButton
                            color="primary"
                            onClick={() =>
                              handleOpenEditDialog(customer)
                            }
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete Customer">
                          <IconButton
                            color="error"
                            onClick={() =>
                              handleDeleteCustomer(customer)
                            }
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Customer Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
        </DialogTitle>

        <DialogContent dividers>
          {formError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {formError}
            </Alert>
          )}

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: '1fr 1fr',
              },
              gap: 2,
              mt: 1,
            }}
          >
            <TextField
              fullWidth
              required
              label="Full Name"
              value={form.full_name}
              onChange={(event) =>
                handleFormChange('full_name', event.target.value)
              }
            />

            <TextField
              fullWidth
              label="Email"
              type="email"
              value={form.email}
              onChange={(event) =>
                handleFormChange('email', event.target.value)
              }
            />

            <TextField
              fullWidth
              required
              label="Phone Number"
              value={form.phone}
              onChange={(event) =>
                handleFormChange('phone', event.target.value)
              }
            />

            <TextField
              fullWidth
              select
              label="Customer Type"
              value={form.customer_type}
              onChange={(event) =>
                handleFormChange('customer_type', event.target.value)
              }
            >
              <MenuItem value="Buyer">Buyer</MenuItem>
              <MenuItem value="Seller">Seller</MenuItem>
              <MenuItem value="Tenant">Tenant</MenuItem>
              <MenuItem value="Landlord">Landlord</MenuItem>
            </TextField>

            <TextField
              fullWidth
              select
              label="Status"
              value={form.status}
              onChange={(event) =>
                handleFormChange('status', event.target.value)
              }
            >
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>

            <TextField
              fullWidth
              label="Address"
              value={form.address}
              onChange={(event) =>
                handleFormChange('address', event.target.value)
              }
            />

            <TextField
              fullWidth
              label="City"
              value={form.city}
              onChange={(event) =>
                handleFormChange('city', event.target.value)
              }
            />

            <TextField
              fullWidth
              label="Country"
              value={form.country}
              onChange={(event) =>
                handleFormChange('country', event.target.value)
              }
            />

            <TextField
              fullWidth
              label="Assigned Agent ID"
              type="number"
              value={form.assigned_agent_id}
              onChange={(event) =>
                handleFormChange(
                  'assigned_agent_id',
                  event.target.value
                )
              }
              helperText="Optional"
            />

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Additional Notes"
              value={form.notes}
              onChange={(event) =>
                handleFormChange('notes', event.target.value)
              }
              sx={{
                gridColumn: {
                  xs: '1',
                  sm: '1 / -1',
                },
              }}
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
            onClick={handleSaveCustomer}
            disabled={isSaving}
          >
            {isSaving
              ? 'Saving...'
              : editingCustomer
                ? 'Update Customer'
                : 'Save Customer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default CustomersPage
