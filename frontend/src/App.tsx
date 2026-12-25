
import type { ReactNode } from 'react'

import {
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'

import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  TextField,
} from '@mui/material'

import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import './App.css'

import { useAuth } from './context/AuthContext'
import AppLayout from './layouts/AppLayout'

import EmployeesPage from './pages/EmployeesPage'
import PropertiesPage from './pages/PropertiesPage'
import LeadsPage from './pages/LeadsPage'
import CustomersPage from './pages/CustomersPage'
import DashboardPage from './pages/DashboardPage'
import ReportsPage from './pages/ReportsPage'

// ==================================
// LOGIN VALIDATION
// ==================================

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginInput = z.infer<typeof loginSchema>

// ==================================
// LOGIN PAGE
// ==================================

function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  })

  async function handleLogin(data: LoginInput) {
    try {
      await login(data.email, data.password)
      navigate('/dashboard')
    } catch (error) {
      console.error('Login failed:', error)
      alert('Invalid email or password')
    }
  }

  return (
    <Box
      className="login-page"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        p: 2,
      }}
    >
      <Card
        className="login-card"
        sx={{
          width: 420,
          maxWidth: '100%',
          bgcolor: 'rgba(17, 24, 39, 0.88)',
          color: '#FFFFFF',
          borderRadius: 3,
          backdropFilter: 'blur(12px)',
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Typography
            variant="h5"
            color="primary"
            sx={{
              fontWeight: 'bold',
              textAlign: 'center',
              mb: 3,
            }}
          >
            Dubai Realty CRM
          </Typography>

          <Typography
            variant="h6"
            sx={{
              textAlign: 'center',
              mb: 3,
            }}
          >
            Welcome back
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit(handleLogin)}
          >
            <TextField
              fullWidth
              label="Email"
              type="email"
              margin="normal"
              slotProps={{
                inputLabel: { shrink: true },
              }}
              {...register('email')}
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
            />

            <TextField
              fullWidth
              label="Password"
              type="password"
              margin="normal"
              slotProps={{
                inputLabel: { shrink: true },
              }}
              {...register('password')}
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isSubmitting}
              sx={{ mt: 3, py: 1.5 }}
            >
              {isSubmitting ? 'Logging in...' : 'Log in'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

// ==================================
// TEMPORARY MODULE PAGES
// ==================================

function ModulePage({ title }: { title: string }) {
  return (
    <Box>
      <Typography
        variant="h4"
        sx={{ fontWeight: 'bold' }}
      >
        {title}
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ mt: 2 }}
      >
        This module is coming soon.
      </Typography>
    </Box>
  )
}

// ==================================
// PROTECTED ROUTE
// ==================================

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <Typography>Loading...</Typography>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

// ==================================
// PROTECTED DASHBOARD LAYOUT
// ==================================

function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <AppLayout />
    </ProtectedRoute>
  )
}

// ==================================
// MAIN APPLICATION
// ==================================

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedLayout />}>
        <Route
          path="/dashboard"
          element={<DashboardPage />}
        />

        <Route
          path="/employees"
          element={<EmployeesPage />}
        />

        <Route
          path="/properties"
          element={<PropertiesPage />}
        />

        <Route
          path="/leads"
          element={<LeadsPage />}
        />

        <Route
          path="/customers"
          element={<CustomersPage />}
        />

        <Route
          path="/reports"
          element={<ReportsPage />}
        />

        <Route
          path="/settings"
          element={<ModulePage title="Settings" />}
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  )
}
