import { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Typography,
  Container,
  Paper,
  useTheme,
  useMediaQuery
} from '@mui/material'
import { Add } from '@mui/icons-material'

import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import GrievanceForm from '../components/GrievanceForm'
import GrievanceList from '../components/GrievanceList'
import FeeNotice from '../components/FeeNotice'
import { api } from '../services/api'

const drawerWidth = 240

export default function Dashboard() {
  const [showForm, setShowForm] = useState(false)
  const [editingGrievance, setEditingGrievance] = useState(null)
  const [grievances, setGrievances] = useState([])
  const [loading, setLoading] = useState(true)

  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  useEffect(() => {
    fetchGrievances()
  }, [])

  const fetchGrievances = async () => {
    try {
      const response = await api.get('/grievances')
      setGrievances(response.data)
    } catch (error) {
      console.error('Error fetching grievances')
    } finally {
      setLoading(false)
    }
  }

  const handleFormSubmit = () => {
    setShowForm(false)
    setEditingGrievance(null)
    fetchGrievances()
  }

  const handleEdit = async (grievance) => {
    try {
      const response = await api.get(`/grievances/${grievance.Id}`)
      setEditingGrievance(response.data)
      setShowForm(true)
    } catch {
      alert('Error loading grievance details')
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingGrievance(null)
  }

  const handleDelete = (id) => {
    setGrievances(grievances.filter(g => g.Id !== id))
  }

  const handleStatusUpdate = (id, newStatus) => {
    setGrievances(
      grievances.map(g =>
        g.Id === id ? { ...g, Status: newStatus } : g
      )
    )
  }

  return (
    <Box sx={{ display: 'flex' }}>
      <Sidebar />
      <Navbar />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: isMobile ? 2 : 3,
          width: isMobile ? '100%' : { md: `calc(100% - ${drawerWidth}px)` },
          mt: '64px' // AppBar height
        }}
      >
        <Container maxWidth="xl">

          {/* 🔴 Dashboard Header */}
          {!showForm && (
            <Paper sx={{ p: 3, mb: 3, bgcolor: '#f5f5f5' }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    Grievance Management System
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Manage and track student grievances efficiently
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setShowForm(true)}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontWeight: 'bold',
                    borderRadius: 2
                  }}
                >
                  Add New Grievance
                </Button>
              </Box>
            </Paper>
          )}

          {/* 🔴 NOTICE (THIS WILL NOW BE VISIBLE) */}
          {!showForm && <FeeNotice />}

          {/* 🔴 FORM */}
          {showForm && (
            <Paper sx={{ p: 4, mb: 3 }}>
              <GrievanceForm
                onSubmit={handleFormSubmit}
                initialData={editingGrievance}
                onCancel={handleCancel}
              />
            </Paper>
          )}

          {/* 🔴 LIST */}
          <GrievanceList
            grievances={grievances}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onStatusUpdate={handleStatusUpdate}
          />
        </Container>
      </Box>
    </Box>
  )
}
