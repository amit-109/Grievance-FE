
import { Button, Container, Paper, Typography, Box, TextField } from '@mui/material'
import { Login as LoginIcon } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f5f5f5'
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={8}
          sx={{
            p: 4,
            borderRadius: 3,
            textAlign: 'center'
          }}
        >
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: '#1976d2' }}>
              Grievance Management System
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Welcome back! Please sign in to continue
            </Typography>
          </Box>

          <Box sx={{ mb: 4 }}>
            <TextField
              fullWidth
              label="Username"
              variant="outlined"
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />
            <TextField
              fullWidth
              label="Password"
              type="password"
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />
          </Box>

          <Button
            fullWidth
            variant="contained"
            size="large"
            startIcon={<LoginIcon />}
            onClick={() => navigate('/dashboard')}
            sx={{
              py: 1.5,
              borderRadius: 2,
              fontSize: '1.1rem',
              fontWeight: 'bold',
              textTransform: 'none'
            }}
          >
            Sign In
          </Button>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Demo: Click to proceed without credentials
          </Typography>
        </Paper>
      </Container>
    </Box>
  )
}
