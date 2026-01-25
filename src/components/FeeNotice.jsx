import { Paper, Typography, Box, Divider } from '@mui/material'

function FeeNotice() {
  return (
    <Paper
      elevation={2}
      sx={{
        p: 3,
        mb: 4,
        borderRadius: 2,
        borderLeft: '6px solid #d32f2f', // RED border
        backgroundColor: '#fff5f5'
      }}
    >
      <Typography
        variant="h6"
        sx={{ fontWeight: 'bold', color: '#d32f2f', mb: 1 }}
      >
        ⚠️ Important Notice
      </Typography>

      <Typography variant="body1" sx={{ mb: 2 }}>
        Every correction will be charged{' '}
        <strong>₹500 per correction</strong>. You should pay the fee in the
        following bank account and upload the receipt while submitting the
        grievance.
      </Typography>

      <Divider sx={{ mb: 2 }} />

      <Box sx={{ pl: 1 }}>
        <Typography variant="body1">
          <strong>Account Name:</strong> MPU Exam Fee Collection
        </Typography>
        <Typography variant="body1">
          <strong>Account Number:</strong> 8201337029
        </Typography>
        <Typography variant="body1">
          <strong>IFSC Code:</strong> IDIB000M446
        </Typography>
        <Typography variant="body1">
          <strong>Bank Name:</strong> Indian Bank
        </Typography>
      </Box>
    </Paper>
  )
}

export default FeeNotice
