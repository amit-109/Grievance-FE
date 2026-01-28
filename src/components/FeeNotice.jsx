import { Paper, Typography, Box, Divider, Grid } from '@mui/material'
import qrCode from '../public/qrCode.jpg'

function FeeNotice() {
  return (
    <Paper
      elevation={ 2 }
      sx={ {
        p: 3,
        mb: 4,
        borderRadius: 2,
        borderLeft: '6px solid #d32f2f',
        backgroundColor: '#fff5f5'
      } }
    >
      <Typography
        variant="h6"
        sx={ { fontWeight: 'bold', color: '#d32f2f', mb: 1 } }
      >
        ⚠️ Important Notice
      </Typography>

      <Grid container spacing={ 2 } alignItems="center">
        {/* LEFT CONTENT */ }
        <Grid item xs={ 12 } md={ 8 }>
          <Typography variant="body1" sx={ { mb: 2 } }>
            Every correction will be charged{ ' ' }
            <strong>₹500 per correction</strong>. You should pay the fee in the
            following bank account and upload the receipt while submitting the
            grievance.
          </Typography>

          <Divider sx={ { mb: 2 } } />

          <Box>
            <Typography variant="body1">
              <strong>Account Name:</strong> MPU Exam Fee Collection
            </Typography>
            <Typography variant="body1">
              <strong>Account Number:</strong> 8201337029
            </Typography>
            <Typography variant="body1">
              <strong>IFSC Code:</strong> IDIB000B568
            </Typography>
            <Typography variant="body1">
              <strong>Bank Name:</strong> Indian Bank
            </Typography>
          </Box>
        </Grid>

        {/* RIGHT QR */ }
        <Grid item xs={ 12 } md={ 4 } textAlign="center">
          <Typography
            variant="body2"
            sx={ { mb: 1, color: '#666', fontWeight: 500 } }
          >
            You may also pay using the QR code below
          </Typography>

          <img
            src={ qrCode }
            alt="Payment QR Code"
            style={ {
              width: '140px',
              height: '140px',
              border: '1px solid #ddd',
              borderRadius: '6px'
            } }
          />
        </Grid>
      </Grid>
    </Paper>
  )
}

export default FeeNotice
