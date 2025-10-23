import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Grid,
  Paper,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  ToggleOn,
  ToggleOff,
  Star,
} from '@mui/icons-material';
import AdminLayout from '../components/AdminLayout';
import { referralAPI } from '../services/referralService';

const ReferralPlans = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [plans, setPlans] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    creditsForReferrer: 10,
    creditsForReferee: 10,
    isActive: true,
    isDefault: false,
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await referralAPI.getAllPlans();
      setPlans(response.data.data.plans);
    } catch (err) {
      console.error('Failed to fetch plans:', err);
      setError('Failed to load referral plans');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (plan = null) => {
    if (plan) {
      setEditingPlan(plan);
      setFormData({
        name: plan.name,
        description: plan.description || '',
        creditsForReferrer: plan.creditsForReferrer,
        creditsForReferee: plan.creditsForReferee,
        isActive: plan.isActive,
        isDefault: plan.isDefault,
      });
    } else {
      setEditingPlan(null);
      setFormData({
        name: '',
        description: '',
        creditsForReferrer: 10,
        creditsForReferee: 10,
        isActive: true,
        isDefault: false,
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingPlan(null);
    setError('');
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingPlan) {
        await referralAPI.updatePlan(editingPlan._id, formData);
        setSuccess('Referral plan updated successfully');
      } else {
        await referralAPI.createPlan(formData);
        setSuccess('Referral plan created successfully');
      }
      
      await fetchPlans();
      handleCloseDialog();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save referral plan');
    }
  };

  const handleToggleStatus = async (plan) => {
    try {
      await referralAPI.togglePlanStatus(plan._id);
      setSuccess(`Plan ${plan.isActive ? 'deactivated' : 'activated'} successfully`);
      await fetchPlans();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to toggle plan status');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDelete = async (plan) => {
    if (window.confirm(`Are you sure you want to delete the plan "${plan.name}"?`)) {
      try {
        await referralAPI.deletePlan(plan._id);
        setSuccess('Referral plan deleted successfully');
        await fetchPlans();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete referral plan');
        setTimeout(() => setError(''), 3000);
      }
    }
  };

  return (
    <AdminLayout>
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Referral Plans Management
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Configure and manage referral reward plans
            </Typography>
          </Box>
          
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
            size="large"
          >
            Create Plan
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Plan Name</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="center">Referrer Credits</TableCell>
                    <TableCell align="center">Referee Credits</TableCell>
                    <TableCell align="center">Status</TableCell>
                    <TableCell align="center">Default</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {plans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                        <Typography variant="body1" color="text.secondary">
                          No referral plans configured. Create one to get started.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    plans.map((plan) => (
                      <TableRow key={plan._id}>
                        <TableCell>
                          <Typography variant="body2" fontWeight={500}>
                            {plan.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {plan.description || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={plan.creditsForReferrer} 
                            size="small" 
                            color="primary"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={plan.creditsForReferee} 
                            size="small" 
                            color="success"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={plan.isActive ? 'Active' : 'Inactive'}
                            size="small"
                            color={plan.isActive ? 'success' : 'default'}
                          />
                        </TableCell>
                        <TableCell align="center">
                          {plan.isDefault && (
                            <Star sx={{ color: 'warning.main', fontSize: 20 }} />
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                            <IconButton
                              size="small"
                              onClick={() => handleToggleStatus(plan)}
                              title={plan.isActive ? 'Deactivate' : 'Activate'}
                            >
                              {plan.isActive ? <ToggleOn color="success" /> : <ToggleOff />}
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={() => handleOpenDialog(plan)}
                              title="Edit"
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(plan)}
                              color="error"
                              title="Delete"
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        )}

        {/* Create/Edit Plan Dialog */}
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <form onSubmit={handleSubmit}>
            <DialogTitle>
              {editingPlan ? 'Edit Referral Plan' : 'Create Referral Plan'}
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Plan Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    multiline
                    rows={2}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Credits for Referrer"
                    name="creditsForReferrer"
                    type="number"
                    value={formData.creditsForReferrer}
                    onChange={handleChange}
                    required
                    inputProps={{ min: 0 }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Credits for Referee"
                    name="creditsForReferee"
                    type="number"
                    value={formData.creditsForReferee}
                    onChange={handleChange}
                    required
                    inputProps={{ min: 0 }}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.isActive}
                        onChange={handleChange}
                        name="isActive"
                      />
                    }
                    label="Active"
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.isDefault}
                        onChange={handleChange}
                        name="isDefault"
                      />
                    }
                    label="Set as Default Plan"
                  />
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ ml: 4 }}>
                    Only one plan can be default. Setting this will unset other defaults.
                  </Typography>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button onClick={handleCloseDialog}>Cancel</Button>
              <Button type="submit" variant="contained">
                {editingPlan ? 'Update' : 'Create'}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Box>
    </AdminLayout>
  );
};

export default ReferralPlans;

