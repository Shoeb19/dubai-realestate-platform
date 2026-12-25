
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

// Lead information received from backend
interface Lead {
  id: number
  full_name: string
  email: string | null
  phone: string
  source: string
  status: string
  budget_min: number | string | null
  budget_max: number | string | null
  preferred_location: string | null
  property_type: string | null
  listing_type: string | null
  bedrooms: number | null
  notes: string | null
  assigned_agent_id: number | null
}

// Lead form fields
interface LeadForm {
  full_name: string
  email: string
  phone: string
  source: string
  status: string
  budget_min: string
  budget_max: string
  preferred_location: string
  property_type: string
  listing_type: string
  bedrooms: string
  notes: string
  assigned_agent_id: string
}

const initialForm: LeadForm = {
  full_name: '',
  email: '',
  phone: '',
  source: 'Website',
  status: 'New',
  budget_min: '',
  budget_max: '',
  preferred_location: '',
  property_type: 'Apartment',
  listing_type: 'Sale',
  bedrooms: '',
  notes: '',
  assigned_agent_id: '',
}

function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [openDialog, setOpenDialog] = useState(false)

  const [editingLead, setEditingLead] = useState<Lead | null>(null)

  const [form, setForm] = useState<LeadForm>(initialForm)

  // Fetch leads
  async function fetchLeads() {
    try {
      const response = await api.get('/api/leads')

      setLeads(response.data)
      setError('')
    } catch (error) {
      console.error('Failed to fetch leads:', error)
      setError('Unable to load leads. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Load leads when page opens
  useEffect(() => {
    fetchLeads()
  }, [])

  // Open Add Lead dialog
  function handleOpenAddDialog() {
    setEditingLead(null)
    setForm({ ...initialForm })
    setFormError('')
    setSuccessMessage('')
    setOpenDialog(true)
  }

  // Open Edit Lead dialog
  function handleOpenEditDialog(lead: Lead) {
    setEditingLead(lead)

    setForm({
      full_name: lead.full_name,
      email: lead.email || '',
      phone: lead.phone,
      source: lead.source,
      status: lead.status,
      budget_min:
        lead.budget_min !== null ? String(lead.budget_min) : '',
      budget_max:
        lead.budget_max !== null ? String(lead.budget_max) : '',
      preferred_location: lead.preferred_location || '',
      property_type: lead.property_type || 'Apartment',
      listing_type: lead.listing_type || 'Sale',
      bedrooms:
        lead.bedrooms !== null ? String(lead.bedrooms) : '',
      notes: lead.notes || '',
      assigned_agent_id:
        lead.assigned_agent_id !== null
          ? String(lead.assigned_agent_id)
          : '',
    })

    setFormError('')
    setSuccessMessage('')
    setOpenDialog(true)
  }

  // Close dialog
  function handleCloseDialog() {
    if (isSaving) return

    setOpenDialog(false)
    setFormError('')
  }

  // Handle form changes
  function handleFormChange(
    field: keyof LeadForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  // Save lead
  async function handleSaveLead() {
    setFormError('')
    setSuccessMessage('')

    if (
      !form.full_name.trim() ||
      !form.phone.trim()
    ) {
      setFormError('Please enter the lead name and phone number.')
      return
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      setFormError('Please enter a valid email address.')
      return
    }

    const budgetMin = form.budget_min
      ? Number(form.budget_min)
      : null

    const budgetMax = form.budget_max
      ? Number(form.budget_max)
      : null

    const bedrooms = form.bedrooms
      ? Number(form.bedrooms)
      : null

    if (
      (budgetMin !== null &&
        (!Number.isFinite(budgetMin) || budgetMin < 0)) ||
      (budgetMax !== null &&
        (!Number.isFinite(budgetMax) || budgetMax < 0)) ||
      (bedrooms !== null &&
        (!Number.isInteger(bedrooms) || bedrooms < 0))
    ) {
      setFormError('Please enter valid budget and bedroom values.')
      return
    }

    if (
      budgetMin !== null &&
      budgetMax !== null &&
      budgetMin > budgetMax
    ) {
      setFormError('Minimum budget cannot exceed maximum budget.')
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

    const leadData = {
      full_name: form.full_name.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim(),
      source: form.source,
      status: form.status,
      budget_min: budgetMin,
      budget_max: budgetMax,
      preferred_location: form.preferred_location.trim() || null,
      property_type: form.property_type || null,
      listing_type: form.listing_type || null,
      bedrooms,
      notes: form.notes.trim() || null,
      assigned_agent_id: form.assigned_agent_id
        ? Number(form.assigned_agent_id)
        : null,
    }

    try {
      setIsSaving(true)

      if (editingLead) {
        await api.put(
          `/api/leads/${editingLead.id}`,
          leadData
        )

        setSuccessMessage('Lead updated successfully.')
      } else {
        await api.post('/api/leads', leadData)

        setSuccessMessage('Lead created successfully.')
      }

      setOpenDialog(false)
      await fetchLeads()
    } catch (error: any) {
      console.error('Failed to save lead:', error)

      setFormError(
        error.response?.data?.detail ||
        'Unable to save lead. Please try again.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  // Delete lead
  async function handleDeleteLead(lead: Lead) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${lead.full_name}"?`
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccessMessage('')

      await api.delete(`/api/leads/${lead.id}`)

      setSuccessMessage('Lead deleted successfully.')
      await fetchLeads()
    } catch (error: any) {
      console.error('Failed to delete lead:', error)

      setError(
        error.response?.data?.detail ||
        'Unable to delete lead.'
      )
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
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 'bold', mb: 1 }}
          >
            Lead Management
          </Typography>

          <Typography color="text.secondary">
            View and manage your potential property customers.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenAddDialog}
        >
          Add Lead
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

      {/* Lead directory */}
      <Card>
        <CardContent>
          <Typography
            variant="h6"
            sx={{ fontWeight: 'bold', mb: 3 }}
          >
            Lead Directory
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
                    <TableCell>Lead ID</TableCell>
                    <TableCell>Full Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Source</TableCell>
                    <TableCell>Budget</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Property Type</TableCell>
                    <TableCell>Agent ID</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {leads.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell>{lead.id}</TableCell>

                      <TableCell>{lead.full_name}</TableCell>

                      <TableCell>{lead.email || '—'}</TableCell>

                      <TableCell>{lead.phone}</TableCell>

                      <TableCell>{lead.source}</TableCell>

                      <TableCell>
                        {lead.budget_min !== null ||
                        lead.budget_max !== null
                          ? `AED ${lead.budget_min !== null
                              ? Number(lead.budget_min).toLocaleString()
                              : '0'} - ${lead.budget_max !== null
                              ? Number(lead.budget_max).toLocaleString()
                              : 'No maximum'}`
                          : 'Not specified'}
                      </TableCell>

                      <TableCell>
                        {lead.preferred_location || '—'}
                      </TableCell>

                      <TableCell>
                        {lead.property_type || '—'}
                      </TableCell>

                      <TableCell>
                        {lead.assigned_agent_id ?? 'Unassigned'}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={lead.status}
                          color={
                            lead.status === 'Qualified'
                              ? 'success'
                              : lead.status === 'Lost'
                                ? 'error'
                                : lead.status === 'Contacted'
                                  ? 'info'
                                  : 'warning'
                          }
                          size="small"
                        />
                      </TableCell>

                      <TableCell>
                        <Tooltip title="Edit lead">
                          <IconButton
                            color="primary"
                            onClick={() =>
                              handleOpenEditDialog(lead)
                            }
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete lead">
                          <IconButton
                            color="error"
                            onClick={() =>
                              handleDeleteLead(lead)
                            }
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}

                  {leads.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={11} align="center">
                        No leads found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Lead Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          {editingLead ? 'Edit Lead' : 'Add New Lead'}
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
              label="Full Name"
              fullWidth
              required
              value={form.full_name}
              onChange={(event) =>
                handleFormChange('full_name', event.target.value)
              }
            />

            <TextField
              label="Email"
              type="email"
              fullWidth
              value={form.email}
              onChange={(event) =>
                handleFormChange('email', event.target.value)
              }
            />

            <TextField
              label="Phone"
              fullWidth
              required
              value={form.phone}
              onChange={(event) =>
                handleFormChange('phone', event.target.value)
              }
            />

            <TextField
              select
              label="Lead Source"
              fullWidth
              value={form.source}
              onChange={(event) =>
                handleFormChange('source', event.target.value)
              }
            >
              <MenuItem value="Website">Website</MenuItem>
              <MenuItem value="Referral">Referral</MenuItem>
              <MenuItem value="Advertisement">Advertisement</MenuItem>
              <MenuItem value="Social Media">Social Media</MenuItem>
              <MenuItem value="Walk-in">Walk-in</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>

            <TextField
              select
              label="Lead Status"
              fullWidth
              value={form.status}
              onChange={(event) =>
                handleFormChange('status', event.target.value)
              }
            >
              <MenuItem value="New">New</MenuItem>
              <MenuItem value="Contacted">Contacted</MenuItem>
              <MenuItem value="Qualified">Qualified</MenuItem>
              <MenuItem value="Lost">Lost</MenuItem>
              <MenuItem value="Converted">Converted</MenuItem>
            </TextField>

            <TextField
              label="Minimum Budget (AED)"
              type="number"
              fullWidth
              value={form.budget_min}
              onChange={(event) =>
                handleFormChange('budget_min', event.target.value)
              }
            />

            <TextField
              label="Maximum Budget (AED)"
              type="number"
              fullWidth
              value={form.budget_max}
              onChange={(event) =>
                handleFormChange('budget_max', event.target.value)
              }
            />

            <TextField
              label="Preferred Location"
              fullWidth
              value={form.preferred_location}
              onChange={(event) =>
                handleFormChange('preferred_location', event.target.value)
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
              label="Bedrooms"
              type="number"
              fullWidth
              value={form.bedrooms}
              onChange={(event) =>
                handleFormChange('bedrooms', event.target.value)
              }
            />

            <TextField
              label="Notes"
              fullWidth
              multiline
              rows={3}
              value={form.notes}
              onChange={(event) =>
                handleFormChange('notes', event.target.value)
              }
            />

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
            onClick={handleSaveLead}
            disabled={isSaving}
          >
            {isSaving
              ? 'Saving...'
              : editingLead
                ? 'Update Lead'
                : 'Save Lead'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default LeadsPage
