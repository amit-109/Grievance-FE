
import { useEffect, useState } from 'react'
import {
  TextField, Button, Paper, MenuItem, Autocomplete, Box, Typography, CircularProgress, Grid
} from '@mui/material'
import { api } from '../services/api'
import FeeNotice from './FeeNotice'

export default function GrievanceForm({ onSubmit, initialData = null, onCancel = null }) {
  const [orgs, setOrgs] = useState([])
  const [types, setTypes] = useState([])
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    OUId: '',
    GrievanceTypeId: '',
    EnrolmentNo: '',
    EmailId: '',
    MobileNo: '',
    StudentName: '',
    GrievanceDetail: '',
    Status: 'Open',
    Attachment: null
  })

  useEffect(() => {
    const loadData = async () => {
      try {
        const [orgsResponse, typesResponse] = await Promise.all([
          api.get('/organisational-units'),
          api.get('/grievance-types')
        ])
        setOrgs(orgsResponse.data)
        setTypes(typesResponse.data)
      } catch (error) {
        // Error loading form data
      }
    }
    loadData()
  }, [])

  useEffect(() => {
    if (initialData) {
      // If OUId is not present but AisheCode is, we need to find the OUId from organizations
      let formData = { ...initialData }

      if (!initialData.OUId && initialData.AisheCode && orgs.length > 0) {
        const matchingOrg = orgs.find(org => org.AisheCode === initialData.AisheCode)
        if (matchingOrg) {
          formData.OUId = matchingOrg.Id
        }
      }

      setForm(formData)
    }
  }, [initialData, orgs])

  // const handleSubmit = async () => {
  //   // Validate all fields before submit
  //   const enrolmentError = validateEnrolmentNo(form.EnrolmentNo)
  //   if (enrolmentError) {
  //     setErrors({ ...errors, EnrolmentNo: enrolmentError })
  //     return
  //   }

  //   setLoading(true)
  //   try {
  //     if (initialData) {
  //       await api.put(`/grievances/${initialData.Id}`, form)
  //       alert('Grievance Updated')
  //     } else {
  //       await api.post('/grievances', form)
  //       alert('Grievance Submitted')
  //     }
  //     onSubmit && onSubmit()
  //   } catch (error) {
  //     alert('Error submitting grievance: ' + (error.response?.data?.message || error.message))
  //   } finally {
  //     setLoading(false)
  //   }
  // }
  const handleSubmit = async () => {
    const enrolmentError = validateEnrolmentNo(form.EnrolmentNo)
    if (enrolmentError) {
      setErrors({ ...errors, EnrolmentNo: enrolmentError })
      return
    }

    setLoading(true)

    try {
      const formData = new FormData()

      // append all normal fields
      Object.keys(form).forEach((key) => {
        if (key !== 'Attachment') {
          formData.append(key, form[key])
        }
      })

      // append file separately
      if (form.Attachment) {
        formData.append('Attachment', form.Attachment)
      }

      if (initialData) {
        await api.put(`/grievances/${initialData.Id}`, formData, {
          // headers: { 'Content-Type': 'multipart/form-data' }
        })
        alert('Grievance Updated')
      } else {
        await api.post('/grievances', formData, {
          // headers: { 'Content-Type': 'multipart/form-data' }
        })
        alert('Grievance Submitted')
      }

      onSubmit && onSubmit()
    } catch (error) {
      alert(
        'Error submitting grievance: ' +
        (error.response?.data?.message || error.message)
      )
    } finally {
      setLoading(false)
    }
  }

  const validateEnrolmentNo = (value) => {
    if (!value) return 'Enrolment Number is required'
    if (!value.startsWith('MPUB25')) return 'Enrolment Number must start with MPUB25'
    if (value.length !== 13) return 'Enrolment Number must be 13 characters long'
    return ''
  }

  const isFormValid = form.OUId && form.GrievanceTypeId && form.EnrolmentNo && form.StudentName && form.GrievanceDetail && form.Attachment

  return (
    <>
      <FeeNotice />

      <Box>
        <Box sx={ { mb: 3 } }>
          <Typography variant="h4" component="h1" gutterBottom sx={ { fontWeight: 'bold', color: '#1976d2' } }>
            { initialData ? 'Edit Grievance' : 'Add New Grievance' }
          </Typography>
          <Typography variant="body1" color="text.secondary">
            { initialData ? 'Update the grievance details below' : 'Fill in the details to submit a new grievance' }
          </Typography>
        </Box>

        <Grid container spacing={ 3 }>
          <Grid item xs={ 12 } md={ 6 }>
            <Autocomplete
              options={ orgs }
              getOptionLabel={ (option) => `${option.CollegeName} (${option.CollegeCode}, ${option.AisheCode})` }
              filterOptions={ (options, { inputValue }) =>
                options.filter((option) =>
                  option.CollegeName.toLowerCase().includes(inputValue.toLowerCase()) ||
                  option.CollegeCode.toString().includes(inputValue) ||
                  option.AisheCode.toLowerCase().includes(inputValue.toLowerCase())
                )
              }
              value={ orgs.find(o => o.Id === form.OUId) || null }
              loading={ orgs.length === 0 }
              onChange={ (e, v) => setForm({ ...form, OUId: v?.Id || '' }) }
              renderInput={ (params) => (
                <TextField
                  { ...params }
                  label="Organization"
                  required
                  variant="outlined"
                  sx={ {
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    }
                  } }
                />
              ) }
              sx={ { mb: 2 } }
            />
          </Grid>

          <Grid item xs={ 12 } md={ 6 }>
            <TextField
              select
              fullWidth
              label="Grievance Type"
              value={ form.GrievanceTypeId }
              onChange={ (e) => setForm({ ...form, GrievanceTypeId: e.target.value }) }
              required
              variant="outlined"
              sx={ {
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              } }
            >
              { types.map((t) => (
                <MenuItem key={ t.Id } value={ t.Id }>
                  { t.Type }
                </MenuItem>
              )) }
            </TextField>
          </Grid>

          <Grid item xs={ 12 } md={ 6 }>
            <TextField
              fullWidth
              label="Enrolment Number"
              value={ form.EnrolmentNo }
              onChange={ (e) => {
                setForm({ ...form, EnrolmentNo: e.target.value })
                setErrors({ ...errors, EnrolmentNo: '' })
              } }
              onBlur={ () => setErrors({ ...errors, EnrolmentNo: validateEnrolmentNo(form.EnrolmentNo) }) }
              required
              variant="outlined"
              error={ !!errors.EnrolmentNo }
              helperText={ errors.EnrolmentNo }
              sx={ {
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              } }
            />
          </Grid>

          <Grid item xs={ 12 } md={ 6 }>
            <TextField
              fullWidth
              label="Email Address"
              type="email"
              value={ form.EmailId }
              onChange={ (e) => setForm({ ...form, EmailId: e.target.value }) }
              // required
              variant="outlined"
              sx={ {
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              } }
            />
          </Grid>

          <Grid item xs={ 12 } md={ 6 }>
            <TextField
              fullWidth
              label="Mobile Number"
              type="tel"
              value={ form.MobileNo }
              onChange={ (e) => setForm({ ...form, MobileNo: e.target.value }) }
              // required
              variant="outlined"
              sx={ {
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              } }
            />
          </Grid>

          <Grid item xs={ 12 } md={ 6 }>
            <TextField
              fullWidth
              label="Student Name"
              value={ form.StudentName }
              onChange={ (e) => setForm({ ...form, StudentName: e.target.value }) }
              required
              variant="outlined"
              sx={ {
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              } }
            />
          </Grid>

          <Grid item xs={ 12 } md={ 6 }>
            <TextField
              select
              fullWidth
              label="Status"
              value={ form.Status }
              onChange={ (e) => setForm({ ...form, Status: e.target.value }) }
              disabled={ !initialData }
              variant="outlined"
              sx={ {
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              } }
            >
              <MenuItem value="Open">Open</MenuItem>
              <MenuItem value="In Progress">In Progress</MenuItem>
              <MenuItem value="Resolved">Resolved</MenuItem>
              <MenuItem value="Closed">Closed</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={ 12 }>
            <TextField
              fullWidth
              multiline
              rows={ 4 }
              label="Grievance Details"
              value={ form.GrievanceDetail }
              onChange={ (e) => setForm({ ...form, GrievanceDetail: e.target.value }) }
              required
              variant="outlined"
              placeholder="Please provide detailed information about your grievance..."
              sx={ {
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              } }
            />
          </Grid>
          <Grid item xs={ 12 } md={ 6 }>
            <TextField
              fullWidth
              label="Upload Transaction Slip(png,jpeg,pdf only)"
              type="file"
              required
              InputLabelProps={ {
                shrink: true,   // IMPORTANT for file input
              } }
              inputProps={ {
                accept: "image/jpeg,image/png,application/pdf"
              } }
              onChange={ (e) =>
                setForm({ ...form, Attachment: e.target.files[0] })
              }
              variant="outlined"
              sx={ {
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              } }
            />
          </Grid>

          <Grid item xs={ 12 }>
            <Box sx={ { display: 'flex', gap: 2, justifyContent: 'flex-end' } }>
              { onCancel && (
                <Button
                  variant="outlined"
                  onClick={ onCancel }
                  sx={ {
                    px: 4,
                    py: 1.5,
                    borderRadius: 2,
                    fontWeight: 'bold'
                  } }
                >
                  Cancel
                </Button>
              ) }
              <Button
                variant="contained"
                onClick={ handleSubmit }
                disabled={ !isFormValid || loading }
                sx={ {
                  px: 4,
                  py: 1.5,
                  borderRadius: 2,
                  fontWeight: 'bold',
                  fontSize: '1rem'
                } }
              >
                { loading ? <CircularProgress size={ 20 } sx={ { mr: 1 } } /> : null }
                { initialData ? 'Update Grievance' : 'Submit Grievance' }
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </>
  )
}
