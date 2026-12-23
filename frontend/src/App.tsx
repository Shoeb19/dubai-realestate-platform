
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
  Grid,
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


// Login validation
const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginInput = z.infer<typeof loginSchema>


// Login page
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
            fontWeight="bold"
            color="primary"
            textAlign="center"
            mb={3}
          >
            Dubai Realty CRM
          </Typography>

          <Typography variant="h6" textAlign="center" mb={3}>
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
              InputLabelProps={{ shrink: true }}
              {...register('email')}
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
            />

            <TextField
              fullWidth
              label="Password"
              type="password"
              margin="normal"
              InputLabelProps={{ shrink: true }}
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


// Dashboard page
function DashboardPage() {
  const stats = [
    { title: 'Total Properties', value: '248' },
    { title: 'Active Listings', value: '186' },
    { title: 'Total Leads', value: '1,240' },
    { title: 'Closed Deals', value: '86' },
  ]

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" mb={1}>
        Dashboard Overview
      </Typography>

      <Typography color="text.secondary" mb={4}>
        Welcome back! Here's what's happening with your business today.
      </Typography>

      <Grid container spacing={3}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.title}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">
                  {stat.title}
                </Typography>

                <Typography variant="h4" fontWeight="bold" mt={1}>
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}


// Temporary module pages
function ModulePage({ title }: { title: string }) {
  return (
    <Box>
      <Typography variant="h4" fontWeight="bold">
        {title}
      </Typography>

      <Typography color="text.secondary" mt={2}>
        This module is coming soon.
      </Typography>
    </Box>
  )
}


// Protected route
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


// Protected dashboard layout
function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <AppLayout />
    </ProtectedRoute>
  )
}


// Main application
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />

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
          element={<ModulePage title="Lead Management" />}
        />

        <Route
          path="/customers"
          element={<ModulePage title="Customer Management" />}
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
