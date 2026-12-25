
import { useEffect, useState } from 'react'

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

import {
  Download,
  Refresh,
  Assessment,
  Apartment,
  People,
  PersonAdd,
  Groups,
} from '@mui/icons-material'

import api from '../api/client'

interface Property {
  id: number
  title: string
  property_type: string
  listing_type: string
  price: number | string
  currency: string
  city: string
  status: string
}

interface Lead {
  id: number
  full_name: string
  source: string
  status: string
}

interface Customer {
  id: number
  full_name: string
  customer_type: string
  status: string
  city?: string
}

interface Employee {
  id: number
  full_name: string
  email: string
  is_active: boolean
}

const gold = '#C9A45C'
const muted = '#91A0AF'

const panelSx = {
  bgcolor: '#1B2733',
  color: '#FFFFFF',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 3,
}

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        ...panelSx,
        p: 2.5,
        flex: '1 1 200px',
      }}
    >
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between' }}
      >
        <Typography
          color={muted}
          sx={{ fontSize: 13 }}
        >
          {title}
        </Typography>

        <Box sx={{ color: gold }}>
          {icon}
        </Box>
      </Stack>

      <Typography
        variant="h4"
        sx={{ fontWeight: 700, mt: 2 }}
      >
        {value.toLocaleString()}
      </Typography>
    </Paper>
  )
}

function BreakdownTable({
  title,
  rows,
}: {
  title: string
  rows: { label: string; count: number }[]
}) {
  return (
    <Paper
      elevation={0}
      sx={{ ...panelSx, p: 2.5, height: '100%' }}
    >
      <Typography
        sx={{ fontWeight: 700, mb: 2 }}
      >
        {title}
      </Typography>

      {rows.length === 0 ? (
        <Typography
          color={muted}
          sx={{ fontSize: 13 }}
        >
          No records available.
        </Typography>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ color: muted }}>
                Category
              </TableCell>

              <TableCell
                align="right"
                sx={{ color: muted }}
              >
                Records
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.label}>
                <TableCell sx={{ color: '#FFFFFF' }}>
                  {row.label}
                </TableCell>

                <TableCell
                  align="right"
                  sx={{ color: gold }}
                >
                  {row.count}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Paper>
  )
}

// Count records by a selected field.
function countBy<T extends object>(
  items: T[],
  field: keyof T
) {
  const counts: Record<string, number> = {}

  items.forEach((item) => {
    const value = String(item[field] || 'Unknown')
    counts[value] = (counts[value] || 0) + 1
  })

  return Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
}

export default function ReportsPage() {
  const [properties, setProperties] = useState<Property[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadReports() {
    try {
      setLoading(true)
      setError('')

      const [
        propertiesResponse,
        leadsResponse,
        customersResponse,
        employeesResponse,
      ] = await Promise.all([
        api.get('/api/properties'),
        api.get('/api/leads'),
        api.get('/api/customers'),
        api.get('/api/employees'),
      ])

      setProperties(propertiesResponse.data)
      setLeads(leadsResponse.data)
      setCustomers(customersResponse.data)
      setEmployees(employeesResponse.data)
    } catch (err) {
      console.error('Reports loading failed:', err)

      setError(
        'Unable to load reports. Check your permissions and API connection.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  // Export reports as CSV
  function exportCSV() {
    const rows = [
      ['Dubai Realty CRM - Business Reports'],
      ['Report generated', new Date().toLocaleString()],
      [],
      ['Module', 'Total Records'],
      ['Properties', properties.length],
      ['Leads', leads.length],
      ['Customers', customers.length],
      ['Employees', employees.length],
      [],
      [
        'Property ID',
        'Title',
        'Type',
        'Listing Type',
        'Price',
        'Currency',
        'City',
        'Status',
      ],
      ...properties.map((property) => [
        property.id,
        property.title,
        property.property_type,
        property.listing_type,
        property.price,
        property.currency,
        property.city,
        property.status,
      ]),
      [],
      ['Lead ID', 'Name', 'Source', 'Status'],
      ...leads.map((lead) => [
        lead.id,
        lead.full_name,
        lead.source,
        lead.status,
      ]),
      [],
      ['Customer ID', 'Name', 'Customer Type', 'Status', 'City'],
      ...customers.map((customer) => [
        customer.id,
        customer.full_name,
        customer.customer_type,
        customer.status,
        customer.city || '',
      ]),
      [],
      ['Employee ID', 'Name', 'Email', 'Active'],
      ...employees.map((employee) => [
        employee.id,
        employee.full_name,
        employee.email,
        employee.is_active ? 'Yes' : 'No',
      ]),
    ]

    const csv = rows
      .map((row) =>
        row
          .map((value) => {
            const text = String(value ?? '')
            return `"${text.replace(/"/g, '""')}"`
          })
          .join(',')
      )
      .join('\n')

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'dubai-realty-business-report.csv'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '50vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: gold }} />

        <Typography color={muted}>
          Generating business reports...
        </Typography>
      </Box>
    )
  }

  if (error) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>

        <Button
          onClick={loadReports}
          variant="contained"
        >
          Try again
        </Button>
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%', pb: 4 }}>

      {/* HEADER */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          mb: 4,
        }}
        spacing={2}
      >
        <Box>
          <Typography
            color={gold}
            sx={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 2,
            }}
          >
            DUBAI REALTY / REPORTS
          </Typography>

          <Typography
            variant="h4"
            sx={{ fontWeight: 700, mt: 1 }}
          >
            Business Reports
          </Typography>

          <Typography
            color={muted}
            sx={{ mt: 1, fontSize: 13 }}
          >
            Overview of your business records and performance.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={loadReports}
            sx={{ color: gold, borderColor: gold }}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={exportCSV}
            sx={{
              bgcolor: gold,
              color: '#101820',
              '&:hover': { bgcolor: '#E0BD76' },
            }}
          >
            Export CSV
          </Button>
        </Stack>
      </Stack>

      {/* SUMMARY */}
      <Stack
        direction="row"
        sx={{
          flexWrap: 'wrap',
          gap: 2,
          mb: 3,
        }}
      >
        <SummaryCard
          title="Properties"
          value={properties.length}
          icon={<Apartment />}
        />

        <SummaryCard
          title="Leads"
          value={leads.length}
          icon={<PersonAdd />}
        />

        <SummaryCard
          title="Customers"
          value={customers.length}
          icon={<Groups />}
        />

        <SummaryCard
          title="Employees"
          value={employees.length}
          icon={<People />}
        />
      </Stack>

      {/* REPORT BREAKDOWNS */}
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, mb: 2 }}
      >
        Detailed Reports
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(2, minmax(0, 1fr))',
          },
          gap: 2.5,
        }}
      >
        <BreakdownTable
          title="Properties by Status"
          rows={countBy(properties, 'status')}
        />

        <BreakdownTable
          title="Properties by Listing Type"
          rows={countBy(properties, 'listing_type')}
        />

        <BreakdownTable
          title="Leads by Status"
          rows={countBy(leads, 'status')}
        />

        <BreakdownTable
          title="Leads by Source"
          rows={countBy(leads, 'source')}
        />

        <BreakdownTable
          title="Customers by Type"
          rows={countBy(customers, 'customer_type')}
        />

        <BreakdownTable
          title="Customers by Status"
          rows={countBy(customers, 'status')}
        />

        <BreakdownTable
          title="Employees by Activity"
          rows={[
            {
              label: 'Active',
              count: employees.filter(
                (employee) => employee.is_active
              ).length,
            },
            {
              label: 'Inactive',
              count: employees.filter(
                (employee) => !employee.is_active
              ).length,
            },
          ]}
        />

        <Paper
          elevation={0}
          sx={{ ...panelSx, p: 2.5 }}
        >
          <Stack
            direction="row"
            sx={{ alignItems: 'center', mb: 2 }}
            spacing={1}
          >
            <Assessment sx={{ color: gold }} />

            <Typography sx={{ fontWeight: 700 }}>
              Report Information
            </Typography>
          </Stack>

          <Divider
            sx={{ borderColor: '#344352', mb: 2 }}
          />

          <Typography
            sx={{ fontSize: 13 }}
            color={muted}
          >
            These reports are generated from your current database records.
            Refresh to retrieve the latest information.
          </Typography>

          <Typography
            sx={{ fontSize: 12, mt: 2 }}
            color={muted}
          >
            Generated: {new Date().toLocaleString()}
          </Typography>
        </Paper>
      </Box>
    </Box>
  )
}
