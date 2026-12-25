
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  AppBar,
  Button,
} from '@mui/material'

import {
  Dashboard,
  People,
  Home,
  PersonSearch,
  Groups,
  Settings,
  Logout,
  Assessment,
} from '@mui/icons-material'

import { NavLink, Outlet, useNavigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

const drawerWidth = 250

const menuItems = [
  { label: 'Dashboard', path: '/dashboard', icon: <Dashboard /> },
  { label: 'Employees', path: '/employees', icon: <People /> },
  { label: 'Properties', path: '/properties', icon: <Home /> },
  { label: 'Leads', path: '/leads', icon: <PersonSearch /> },
  { label: 'Customers', path: '/customers', icon: <Groups /> },
  { label: 'Reports', path: '/reports', icon: <Assessment /> },
  { label: 'Settings', path: '/settings', icon: <Settings /> },
]

function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        sx={{
          width: `calc(100% - ${drawerWidth}px)`,
          ml: `${drawerWidth}px`,
          bgcolor: '#1B2733',
          boxShadow: 'none',
          borderBottom: '1px solid #34424f',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" sx={{ color: '#C9A45C' }}>
            Dubai Realty CRM
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ textAlign: 'right' }}>
              <Typography
                variant="body2"
                color="white"
                sx={{ fontWeight: 'bold' }}
              >
                {user?.full_name || 'Employee'}
              </Typography>

              <Typography variant="caption" color="#C9A45C">
                {user?.role || 'User'}
              </Typography>
            </Box>

            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Logout />}
              onClick={handleLogout}
              sx={{
                borderColor: '#C9A45C',
                color: '#C9A45C',
                '&:hover': {
                  borderColor: '#E0BD76',
                  bgcolor: '#263746',
                },
              }}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            bgcolor: '#101820',
            color: '#FFFFFF',
            borderRight: '1px solid #34424f',
          },
        }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 'bold',
              color: '#C9A45C',
            }}
          >
            DUBAI REALTY
          </Typography>
        </Toolbar>

        <List>
          {menuItems.map((item) => (
            <ListItemButton
              key={item.path}
              component={NavLink}
              to={item.path}
              sx={{
                mx: 1,
                my: 0.5,
                borderRadius: 2,
                color: '#B0BEC5',
                '&.active': {
                  bgcolor: '#263746',
                  color: '#C9A45C',
                },
                '&:hover': {
                  bgcolor: '#1B2733',
                },
              }}
            >
              <ListItemIcon sx={{ color: 'inherit' }}>
                {item.icon}
              </ListItemIcon>

              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          bgcolor: '#101820',
          minHeight: '100vh',
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  )
}

export default AppLayout
