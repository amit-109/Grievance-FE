import { useState, useEffect } from 'react'
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Typography, Box, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Chip, TablePagination, Card, CardContent, useTheme, useMediaQuery, TextField, MenuItem, InputAdornment
} from '@mui/material'
import { Search, FilterList } from '@mui/icons-material'
import { Edit, Delete, Visibility } from '@mui/icons-material'
import { api } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export default function GrievanceList({ grievances, loading, onEdit, onDelete }) {
  const [deleteDialog, setDeleteDialog] = useState({ open: false, grievance: null })
  const [viewDialog, setViewDialog] = useState({ open: false, grievance: null })
  const [types, setTypes] = useState([])
  const [orgs, setOrgs] = useState([])
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const { isAdmin } = useAuth()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  useEffect(() => {
    api.get('/grievance-types').then(r => setTypes(r.data)).catch(() => {})
  }, [])

  const getTypeName = (typeId) => {
    const type = types.find(t => t.Id === typeId)
    return type ? type.Type : typeId
  }

  const getOrgInfo = (grievance) => {
    // Use CollegeName and AisheCode directly from grievance data if available
    if (grievance.CollegeName && grievance.AisheCode) {
      return `${grievance.CollegeName}(${grievance.AisheCode})`
    }
    return 'N/A'
  }

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value)
    setPage(0) // Reset to first page when searching
  }

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value)
    setPage(0) // Reset to first page when filtering
  }

  const handleTypeFilterChange = (event) => {
    setTypeFilter(event.target.value)
    setPage(0) // Reset to first page when filtering
  }

  const clearFilters = () => {
    setSearchTerm('')
    setStatusFilter('')
    setTypeFilter('')
    setPage(0)
  }

  // Filter grievances based on search term and filters
  const filteredGrievances = grievances.filter((g) => {
    const matchesSearch = !searchTerm ||
      g.StudentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.EmailId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.EnrolmentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.MobileNo?.includes(searchTerm)

    const matchesStatus = !statusFilter || g.Status === statusFilter
    const matchesType = !typeFilter || g.GrievanceTypeId === typeFilter

    return matchesSearch && matchesStatus && matchesType
  })

  const paginatedGrievances = filteredGrievances.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

  const getStatusColor = (status) => {
    switch (status) {
      case 'Open':
        return { bg: '#e3f2fd', color: '#1976d2' }
      case 'In Progress':
        return { bg: '#fff3e0', color: '#f57c00' }
      case 'Resolved':
        return { bg: '#e8f5e8', color: '#2e7d32' }
      case 'Closed':
        return { bg: '#fafafa', color: '#616161' }
      default:
        return { bg: '#f5f5f5', color: '#424242' }
    }
  }

  const handleDelete = async () => {
    if (!deleteDialog.grievance) return
    try {
      await api.delete(`/grievances/${deleteDialog.grievance.Id}`)
      onDelete(deleteDialog.grievance.Id)
      setDeleteDialog({ open: false, grievance: null })
      alert('Grievance deleted successfully')
    } catch (error) {
      alert('Error deleting grievance: ' + (error.response?.data?.message || error.message))
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Paper sx={{ p: 3, mt: 4, borderRadius: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: '#1976d2' }}>
          Grievance Records
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View and manage all submitted grievances
        </Typography>
      </Box>

      {/* Search and Filter Controls */}
      <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField
          size="small"
          placeholder="Search by name, email, enrolment number, or mobile..."
          value={searchTerm}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: 300, flexGrow: 1 }}
        />

        <TextField
          select
          size="small"
          label="Filter by Status"
          value={statusFilter}
          onChange={handleStatusFilterChange}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All Status</MenuItem>
          <MenuItem value="Open">Open</MenuItem>
          <MenuItem value="In Progress">In Progress</MenuItem>
          <MenuItem value="Resolved">Resolved</MenuItem>
          <MenuItem value="Closed">Closed</MenuItem>
        </TextField>

        <TextField
          select
          size="small"
          label="Filter by Type"
          value={typeFilter}
          onChange={handleTypeFilterChange}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All Types</MenuItem>
          {types.map((type) => (
            <MenuItem key={type.Id} value={type.Id}>
              {type.Type}
            </MenuItem>
          ))}
        </TextField>

        <Button
          variant="outlined"
          size="small"
          onClick={clearFilters}
          startIcon={<FilterList />}
          sx={{ minWidth: 'auto' }}
        >
          Clear Filters
        </Button>
      </Box>

      {/* Results Summary */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Showing {filteredGrievances.length} of {grievances.length} grievances
          {(searchTerm || statusFilter || typeFilter) && (
            <span> (filtered)</span>
          )}
        </Typography>
      </Box>

      {grievances.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No grievances found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Grievances will appear here once submitted
          </Typography>
        </Box>
      ) : isMobile ? (
        // Mobile Card View
        <Box>
          {paginatedGrievances.map((g) => (
            <Card key={g.Id} sx={{ mb: 2, borderRadius: 2 }}>
              <CardContent sx={{ pb: 2 }}>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2', mb: 1 }}>
                    {g.StudentName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    {g.EmailId}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {g.MobileNo} • {g.EnrolmentNo}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'medium', mb: 0.5 }}>
                    College: {getOrgInfo(g)}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 0.5 }}>
                    Type: {getTypeName(g.GrievanceTypeId)}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">Status:</Typography>
                    <Box
                      sx={{
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                        display: 'inline-block',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        bgcolor: getStatusColor(g.Status).bg,
                        color: getStatusColor(g.Status).color
                      }}
                    >
                      {g.Status}
                    </Box>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    size="small"
                    variant="outlined"
                    color="primary"
                    onClick={() => setViewDialog({ open: true, grievance: g })}
                    sx={{
                      minWidth: 'auto',
                      px: 2,
                      borderRadius: 1
                    }}
                  >
                    <Visibility fontSize="small" sx={{ mr: 0.5 }} />
                    View
                  </Button>
                  {isAdmin && (
                    <>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => onEdit(g)}
                        sx={{
                          minWidth: 'auto',
                          px: 2,
                          borderRadius: 1
                        }}
                      >
                        <Edit fontSize="small" sx={{ mr: 0.5 }} />
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => setDeleteDialog({ open: true, grievance: g })}
                        sx={{
                          minWidth: 'auto',
                          px: 2,
                          borderRadius: 1
                        }}
                      >
                        <Delete fontSize="small" sx={{ mr: 0.5 }} />
                        Delete
                      </Button>
                    </>
                  )}
                </Box>
              </CardContent>
            </Card>
          ))}

          <TablePagination
            component="div"
            count={filteredGrievances.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            sx={{ mt: 2 }}
          />
        </Box>
      ) : (
        // Desktop Table View
        <Box>
          <TableContainer sx={{ borderRadius: 1, border: '1px solid #e0e0e0' }}>
            <Table>
              <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem', width: '60px' }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Student Name</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Mobile</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Enrolment No</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>College Name(Aishe Code)</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedGrievances.map((g, index) => (
                  <TableRow
                    key={g.Id}
                    sx={{
                      '&:nth-of-type(odd)': { bgcolor: '#fafafa' },
                      '&:hover': { bgcolor: '#f0f0f0' }
                    }}
                  >
                    <TableCell sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>
                      {page * rowsPerPage + index + 1}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.9rem' }}>{g.StudentName}</TableCell>
                    <TableCell sx={{ fontSize: '0.9rem' }}>{g.EmailId}</TableCell>
                    <TableCell sx={{ fontSize: '0.9rem' }}>{g.MobileNo}</TableCell>
                    <TableCell sx={{ fontSize: '0.9rem' }}>{g.EnrolmentNo}</TableCell>
                    <TableCell sx={{ fontSize: '0.9rem' }}>{getOrgInfo(g)}</TableCell>
                    <TableCell sx={{ fontSize: '0.9rem' }}>{getTypeName(g.GrievanceTypeId)}</TableCell>
                    <TableCell>
                      <Box
                        sx={{
                          px: 1.5,
                          py: 0.5,
                          borderRadius: 1,
                          display: 'inline-block',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          bgcolor: getStatusColor(g.Status).bg,
                          color: getStatusColor(g.Status).color
                        }}
                      >
                        {g.Status}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="primary"
                          onClick={() => setViewDialog({ open: true, grievance: g })}
                          sx={{
                            minWidth: 'auto',
                            p: 1,
                            borderRadius: 1
                          }}
                        >
                          <Visibility fontSize="small" />
                        </Button>
                        {isAdmin && (
                          <>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => onEdit(g)}
                              sx={{
                                minWidth: 'auto',
                                p: 1,
                                borderRadius: 1
                              }}
                            >
                              <Edit fontSize="small" />
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              onClick={() => setDeleteDialog({ open: true, grievance: g })}
                              sx={{
                                minWidth: 'auto',
                                p: 1,
                                borderRadius: 1
                              }}
                            >
                              <Delete fontSize="small" />
                            </Button>
                          </>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={filteredGrievances.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            sx={{ mt: 2 }}
          />
        </Box>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, grievance: null })}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this grievance for {deleteDialog.grievance?.StudentName}?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, grievance: null })}>
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Grievance Details Dialog */}
      <Dialog
        open={viewDialog.open}
        onClose={() => setViewDialog({ open: false, grievance: null })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#f5f5f5', pb: 1 }}>
          <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
            Grievance Details
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {viewDialog.grievance && (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Student Name
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                      {viewDialog.grievance.StudentName}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Email Address
                    </Typography>
                    <Typography variant="body1">
                      {viewDialog.grievance.EmailId}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Mobile Number
                    </Typography>
                    <Typography variant="body1">
                      {viewDialog.grievance.MobileNo}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Enrolment Number
                    </Typography>
                    <Typography variant="body1">
                      {viewDialog.grievance.EnrolmentNo}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Grievance Type
                    </Typography>
                    <Typography variant="body1">
                      {getTypeName(viewDialog.grievance.GrievanceTypeId)}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Status
                    </Typography>
                    <Chip
                      label={viewDialog.grievance.Status}
                      sx={{
                        bgcolor: getStatusColor(viewDialog.grievance.Status).bg,
                        color: getStatusColor(viewDialog.grievance.Status).color,
                        fontWeight: 'bold'
                      }}
                    />
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      College Name (Aishe Code)
                    </Typography>
                    <Typography variant="body1">
                      {getOrgInfo(viewDialog.grievance)}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Grievance Details
                    </Typography>
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', bgcolor: '#f9f9f9', p: 2, borderRadius: 1 }}>
                      {viewDialog.grievance.GrievanceDetail}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            onClick={() => setViewDialog({ open: false, grievance: null })}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  )
}
