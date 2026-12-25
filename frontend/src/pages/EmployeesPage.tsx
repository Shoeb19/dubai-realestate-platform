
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
import BlockIcon from '@mui/icons-material/Block'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'

import api from '../api/client'

interface Employee {
  id: number
  full_name: string
  email: string
  role_id: number
  is_active: boolean
}

interface Role {
  id: number
  name: string
}

interface EmployeeForm {
  full_name: string
  email: string
  password: string
  role_id: number | ''
}

function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [roles, setRoles] = useState<Role[]>([])

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [openDialog, setOpenDialog] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [editingEmployee, setEditingEmployee] =
    useState<Employee | null>(null)

  const [form, setForm] = useState<EmployeeForm>({
    full_name: '',
    email: '',
    password: '',
    role_id: '',
  })

  // Fetch employees
  async function fetchEmployees() {
    try {
      const response = await api.get('/api/employees')
      setEmployees(response.data)
      setError('')
    } catch (error) {
      console.error('Failed to fetch employees:', error)
      setError('Unable to load employees. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch roles
  async function fetchRoles() {
    try {
      const response = await api.get('/api/roles')
      setRoles(response.data)
    } catch (error) {
      console.error('Failed to fetch roles:', error)
      setFormError('Unable to load employee roles.')
    }
  }

  useEffect(() => {
    fetchEmployees()
    fetchRoles()
  }, [])

  // Open Add Employee dialog
  function handleOpenAddDialog() {
    setEditingEmployee(null)

    setForm({
      full_name: '',
      email: '',
      password: '',
      role_id: '',
    })

    setFormError('')
    setSuccessMessage('')
    setOpenDialog(true)
  }

  // Open Edit Employee dialog
  function handleOpenEditDialog(employee: Employee) {
    setEditingEmployee(employee)

    setForm({
      full_name: employee.full_name,
      email: employee.email,
      password: '',
      role_id: employee.role_id,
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

  // Update form fields
  function handleFormChange(
    field: keyof EmployeeForm,
    value: string | number
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  // Save employee
  async function handleSaveEmployee() {
    setFormError('')
    setSuccessMessage('')

    if (
      !form.full_name.trim() ||
      !form.email.trim() ||
      form.role_id === ''
    ) {
      setFormError('Please fill in all required fields.')
      return
    }

    if (!editingEmployee && !form.password) {
      setFormError('Password is required for a new employee.')
      return
    }

    if (form.password && form.password.length < 6) {
      setFormError('Password must contain at least 6 characters.')
      return
    }

    try {
      setIsSaving(true)

      if (editingEmployee) {
        await api.put(
          `/api/employees/${editingEmployee.id}`,
          {
            full_name: form.full_name.trim(),
            email: form.email.trim(),
            role_id: form.role_id,
          }
        )

        setSuccessMessage('Employee updated successfully.')
      } else {
        await api.post('/api/employees', {
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          password: form.password,
          role_id: form.role_id,
        })

        setSuccessMessage('Employee created successfully.')
      }

      setOpenDialog(false)
      await fetchEmployees()
    } catch (error: any) {
      console.error('Failed to save employee:', error)

      setFormError(
        error.response?.data?.detail ||
        'Unable to save employee. Please try again.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  // Activate or deactivate employee
  async function handleToggleEmployee(employee: Employee) {
    const action = employee.is_active
      ? 'deactivate'
      : 'reactivate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${employee.full_name}?`
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccessMessage('')

      await api.patch(
        `/api/employees/${employee.id}/${action}`
      )

      setSuccessMessage(
        `${employee.full_name} ${action}d successfully.`
      )

      await fetchEmployees()
    } catch (error: any) {
      console.error('Failed to update employee status:', error)

      setError(
        error.response?.data?.detail ||
        'Unable to update employee status.'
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
            Employee Management
          </Typography>

          <Typography color="text.secondary">
            View and manage employees in your organisation.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenAddDialog}
        >
          Add Employee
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

      {/* Employee directory */}
      <Card>
        <CardContent>
          <Typography
            variant="h6"
            sx={{ fontWeight: 'bold', mb: 3 }}
          >
            Employee Directory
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
                    <TableCell>Employee ID</TableCell>
                    <TableCell>Full Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {employees.map((employee) => {
                    const employeeRole = roles.find(
                      (role) => role.id === employee.role_id
                    )

                    return (
                      <TableRow key={employee.id}>
                        <TableCell>
                          {employee.id}
                        </TableCell>

                        <TableCell>
                          {employee.full_name}
                        </TableCell>

                        <TableCell>
                          {employee.email}
                        </TableCell>

                        <TableCell>
                          {employeeRole?.name || `Role ${employee.role_id}`}
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={employee.is_active ? 'Active' : 'Inactive'}
                            color={employee.is_active ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>

                        <TableCell>
                          <Tooltip title="Edit employee">
                            <IconButton
                              color="primary"
                              onClick={() =>
                                handleOpenEditDialog(employee)
                              }
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>

                          <Tooltip
                            title={
                              employee.is_active
                                ? 'Deactivate employee'
                                : 'Reactivate employee'
                            }
                          >
                            <IconButton
                              color={
                                employee.is_active
                                  ? 'error'
                                  : 'success'
                              }
                              onClick={() =>
                                handleToggleEmployee(employee)
                              }
                            >
                              {employee.is_active
                                ? <BlockIcon />
                                : <CheckCircleIcon />}
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    )
                  })}

                  {employees.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        No employees found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Employee dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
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
              value={form.full_name}
              onChange={(event) =>
                handleFormChange('full_name', event.target.value)
              }
            />

            <TextField
              label="Email Address"
              type="email"
              fullWidth
              value={form.email}
              onChange={(event) =>
                handleFormChange('email', event.target.value)
              }
            />

            {!editingEmployee && (
              <TextField
                label="Password"
                type="password"
                fullWidth
                value={form.password}
                onChange={(event) =>
                  handleFormChange('password', event.target.value)
                }
              />
            )}

            <TextField
              select
              label="Employee Role"
              fullWidth
              value={form.role_id}
              onChange={(event) =>
                handleFormChange('role_id', Number(event.target.value))
              }
            >
              {roles.map((role) => (
                <MenuItem key={role.id} value={role.id}>
                  {role.name}
                </MenuItem>
              ))}
            </TextField>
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
            onClick={handleSaveEmployee}
            disabled={isSaving || roles.length === 0}
          >
            {isSaving
              ? 'Saving...'
              : editingEmployee
                ? 'Update Employee'
                : 'Save Employee'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default EmployeesPage
