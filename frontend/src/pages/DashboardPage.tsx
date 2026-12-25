
import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material'

import {
  Apartment,
  People,
  PersonAdd,
  Groups,
  Refresh,
  TrendingUp,
  BusinessCenter,
  CheckCircle,
} from '@mui/icons-material'

import api from '../api/client'

interface DashboardStats {
  employees: {
    total: number
    active: number
    inactive: number
  }
  properties: {
    total: number
    available: number
    by_status: { status: string; count: number }[]
    by_listing_type: { listing_type: string; count: number }[]
  }
  leads: {
    total: number
    converted: number
    conversion_rate: number
    by_status: { status: string; count: number }[]
    by_source: { source: string; count: number }[]
  }
  customers: {
    total: number
    active: number
    by_type: { customer_type: string; count: number }[]
  }
}

const gold = '#C9A45C'
const muted = '#91A0AF'

const panelSx = {
  bgcolor: '#1B2733',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '16px',
  color: '#FFFFFF',
  boxShadow: '0 8px 28px rgba(0,0,0,0.12)',
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  accent,
}: {
  title: string
  value: number
  subtitle: string
  icon: ReactNode
  accent: string
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        ...panelSx,
        p: 2.5,
        minWidth: 0,
        height: '100%',
        transition: 'transform 0.2s, border-color 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          borderColor: accent,
        },
      }}
    >
      <Stack
        direction="row"
        sx={{
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography
          sx={{ fontSize: 13, color: muted, fontWeight: 500 }}
        >
          {title}
        </Typography>

        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            color: accent,
            bgcolor: `${accent}18`,
          }}
        >
          {icon}
        </Box>
      </Stack>

      <Typography
        variant="h4"
        sx={{ mt: 2, fontWeight: 750, letterSpacing: '-1px' }}
      >
        {value.toLocaleString()}
      </Typography>

      <Typography sx={{ fontSize: 12, color: muted, mt: 1 }}>
        {subtitle}
      </Typography>

      <Box
        sx={{
          height: 3,
          width: '38px',
          bgcolor: accent,
          borderRadius: 4,
          mt: 2,
        }}
      />
    </Paper>
  )
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <Paper elevation={0} sx={{ ...panelSx, p: 3, height: '100%' }}>
      <Typography sx={{ fontWeight: 700, fontSize: 17, textAlign: 'left' }}>
        {title}
      </Typography>

      <Typography
        sx={{
          color: muted,
          fontSize: 12,
          mt: 0.7,
          mb: 3,
          textAlign: 'left',
        }}
      >
        {subtitle}
      </Typography>

      {children}
    </Paper>
  )
}

function BreakdownBars({
  items,
}: {
  items: { label: string; count: number }[]
}) {
  const maximum = Math.max(...items.map((item) => item.count), 1)

  if (items.length === 0) {
    return (
      <Typography sx={{ color: muted, fontSize: 13 }}>
        No records available yet.
      </Typography>
    )
  }

  return (
    <Stack spacing={2.5}>
      {items.map((item) => (
        <Box key={item.label}>
          <Stack
            direction="row"
            sx={{ justifyContent: 'space-between', mb: 1 }}
          >
            <Typography sx={{ fontSize: 13, color: '#DCE3EA' }}>
              {item.label}
            </Typography>

            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
              {item.count}
            </Typography>
          </Stack>

          <LinearProgress
            variant="determinate"
            value={(item.count / maximum) * 100}
            sx={{
              height: 8,
              borderRadius: 5,
              bgcolor: '#2A3948',
              '& .MuiLinearProgress-bar': {
                bgcolor: gold,
                borderRadius: 5,
              },
            }}
          />
        </Box>
      ))}
    </Stack>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/api/dashboard/statistics')
      setStats(response.data)
    } catch (err) {
      console.error('Dashboard loading failed:', err)
      setError('Unable to load dashboard data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: gold }} />
        <Typography sx={{ color: muted }}>
          Preparing your dashboard...
        </Typography>
      </Box>
    )
  }

  if (error || !stats) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || 'Dashboard data unavailable.'}
        </Alert>

        <Button variant="contained" onClick={loadDashboard}>
          Try again
        </Button>
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%', maxWidth: '1600px', mx: 'auto', pb: 4 }}>
      {/* EXECUTIVE HEADER */}

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          mb: 4,
        }}
      >
        <Box>
          <Typography
            sx={{
              color: gold,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 2.5,
            }}
          >
            DUBAI REALTY / BUSINESS INTELLIGENCE
          </Typography>

          <Typography
            variant="h4"
            sx={{ mt: 1, fontWeight: 750, letterSpacing: '-1px' }}
          >
            Executive Overview
          </Typography>

          <Typography sx={{ color: muted, fontSize: 13, mt: 1 }}>
            Monitor your real estate business performance.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={loadDashboard}
          sx={{
            color: gold,
            borderColor: gold,
            borderRadius: 2,
            px: 2.5,
            '&:hover': {
              borderColor: '#E5C47D',
              bgcolor: 'rgba(201,164,92,0.08)',
            },
          }}
        >
          Refresh data
        </Button>
      </Stack>

      {/* KPI CARDS */}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
          },
          gap: 2,
          mb: 3,
        }}
      >
        <StatCard
          title="Total Properties"
          value={stats.properties.total}
          subtitle={`${stats.properties.available} available properties`}
          icon={<Apartment />}
          accent={gold}
        />

        <StatCard
          title="Total Leads"
          value={stats.leads.total}
          subtitle={`${stats.leads.converted} converted leads`}
          icon={<PersonAdd />}
          accent="#64A5E8"
        />

        <StatCard
          title="Total Customers"
          value={stats.customers.total}
          subtitle={`${stats.customers.active} active customers`}
          icon={<People />}
          accent="#56B89A"
        />

        <StatCard
          title="Total Employees"
          value={stats.employees.total}
          subtitle={`${stats.employees.active} active employees`}
          icon={<Groups />}
          accent="#A78BDA"
        />
      </Box>

      {/* ANALYTICS GRID */}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            lg: 'repeat(2, minmax(0, 1fr))',
          },
          gap: 2.5,
        }}
      >
        {/* PROPERTY PORTFOLIO */}

        <Panel
          title="Property Portfolio"
          subtitle="Inventory distribution and listing performance"
        >
          <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ color: muted, fontSize: 12 }}>
                Total inventory
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                {stats.properties.total}
              </Typography>
            </Box>

            <Divider
              orientation="vertical"
              flexItem
              sx={{ borderColor: '#344352' }}
            />

            <Box sx={{ flex: 1 }}>
              <Typography sx={{ color: muted, fontSize: 12 }}>
                Available
              </Typography>
              <Typography
                variant="h4"
                sx={{ fontWeight: 700, mt: 0.5, color: '#56B89A' }}
              >
                {stats.properties.available}
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ borderColor: '#344352', mb: 3 }} />

          <Typography sx={{ fontWeight: 600, fontSize: 13, mb: 2 }}>
            Property status
          </Typography>

          <BreakdownBars
            items={stats.properties.by_status.map((item) => ({
              label: item.status,
              count: item.count,
            }))}
          />

          <Divider sx={{ borderColor: '#344352', my: 3 }} />

          <Typography sx={{ fontWeight: 600, fontSize: 13, mb: 1.5 }}>
            Listing categories
          </Typography>

         <Stack
  direction="row"
  sx={{ flexWrap: 'wrap', gap: 1 }}
>
            {stats.properties.by_listing_type.length > 0 ? (
              stats.properties.by_listing_type.map((item) => (
                <Chip
                  key={item.listing_type}
                  label={`${item.listing_type}: ${item.count}`}
                  sx={{
                    bgcolor: 'rgba(201,164,92,0.12)',
                    color: '#E6C57F',
                    fontWeight: 600,
                  }}
                />
              ))
            ) : (
              <Typography sx={{ color: muted, fontSize: 13 }}>
                No listing categories available.
              </Typography>
            )}
          </Stack>
        </Panel>

        {/* LEAD PIPELINE */}

        <Panel
          title="Lead Pipeline"
          subtitle="Track prospects and conversion performance"
        >
          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: 'center', mb: 3 }}
          >
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ color: muted, fontSize: 12 }}>
                Total leads
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                {stats.leads.total}
              </Typography>
            </Box>

            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: 'rgba(86,184,154,0.1)',
                minWidth: 120,
              }}
            >
              <Typography sx={{ color: muted, fontSize: 11 }}>
                Conversion rate
              </Typography>
              <Typography
                sx={{ fontSize: 23, fontWeight: 750, color: '#65D0AB' }}
              >
                {stats.leads.conversion_rate}%
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ borderColor: '#344352', mb: 3 }} />

          <Typography sx={{ fontWeight: 600, fontSize: 13, mb: 2 }}>
            Lead stages
          </Typography>

          <BreakdownBars
            items={stats.leads.by_status.map((item) => ({
              label: item.status,
              count: item.count,
            }))}
          />

          <Divider sx={{ borderColor: '#344352', my: 3 }} />

          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center' }}
          >
            <CheckCircle sx={{ color: '#56B89A', fontSize: 18 }} />
            <Typography sx={{ color: muted, fontSize: 12 }}>
              {stats.leads.converted} successfully converted
            </Typography>
          </Stack>
        </Panel>

        {/* LEAD SOURCES */}

        <Panel
          title="Lead Acquisition"
          subtitle="Understand where your prospects originate"
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', mb: 3 }}
          >
            <TrendingUp sx={{ color: gold }} />
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
              Lead sources
            </Typography>
          </Stack>

          <BreakdownBars
            items={stats.leads.by_source.map((item) => ({
              label: item.source,
              count: item.count,
            }))}
          />
        </Panel>

        {/* CUSTOMER AND TEAM OVERVIEW */}

        <Panel
          title="People & Relationships"
          subtitle="Customer segments and employee activity"
        >
          <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 2 }}>
            Customer segments
          </Typography>

          <BreakdownBars
            items={stats.customers.by_type.map((item) => ({
              label: item.customer_type,
              count: item.count,
            }))}
          />

          <Divider sx={{ borderColor: '#344352', my: 3 }} />

          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', mb: 2 }}
          >
            <BusinessCenter sx={{ color: gold }} />
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
              Team overview
            </Typography>
          </Stack>

          <Stack
            direction="row"
            sx={{ justifyContent: 'space-between', mb: 1 }}
          >
            <Typography sx={{ color: muted, fontSize: 13 }}>
              Active employees
            </Typography>
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
              {stats.employees.active} / {stats.employees.total}
            </Typography>
          </Stack>

          <LinearProgress
            variant="determinate"
            value={
              stats.employees.total > 0
                ? (stats.employees.active / stats.employees.total) * 100
                : 0
            }
            sx={{
              height: 8,
              borderRadius: 5,
              bgcolor: '#293746',
              '& .MuiLinearProgress-bar': {
                bgcolor: '#A78BDA',
                borderRadius: 5,
              },
            }}
          />

          <Typography sx={{ color: muted, fontSize: 12, mt: 2 }}>
            {stats.employees.inactive} inactive employees
          </Typography>
        </Panel>
      </Box>

      {/* FOOTER */}

      <Box
        sx={{
          mt: 3,
          pt: 2,
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          sx={{ justifyContent: 'space-between' }}
        >
          <Typography sx={{ color: muted, fontSize: 11 }}>
            DUBAI REALTY CRM · ENTERPRISE BUSINESS INTELLIGENCE
          </Typography>

          <Typography sx={{ color: muted, fontSize: 11 }}>
            Connected to live database
          </Typography>
        </Stack>
      </Box>
    </Box>
  )
}
