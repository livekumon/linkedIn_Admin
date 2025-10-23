import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  IconButton,
  Switch,
  FormControlLabel,
  OutlinedInput,
  Checkbox,
  ListItemText,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Add, Edit, Delete } from '@mui/icons-material';
import AdminLayout from '../components/AdminLayout';
import { planAPI } from '../services/planService';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

const PlansManagement = () => {
  const [plans, setPlans] = useState([]);
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [planToDelete, setPlanToDelete] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    displayName: '',
    description: '',
    price: 0,
    currency: 'USD',
    aiArticleCredits: 0,
    isUnlimited: false,
    features: [],
    tag: '',
    isHighlighted: false,
    isActive: true,
    sortOrder: 0,
    buttonText: 'Get Started',
    buttonVariant: 'contained',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('Fetching plans and features...');
      const [plansRes, featuresRes] = await Promise.all([
        planAPI.getAllPlans(),
        planAPI.getAllFeatures()
      ]);
      console.log('Plans response:', plansRes);
      console.log('Features response:', featuresRes);
      setPlans(plansRes.data.data.plans || []);
      setFeatures(featuresRes.data.data.features || []);
      setError('');
    } catch (err) {
      console.error('Fetch error:', err);
      console.error('Error response:', err.response);
      const errorMsg = err.response?.status === 401 
        ? 'Please login first. Admin requires authentication.' 
        : err.response?.data?.message || 'Failed to load data';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (plan = null) => {
    if (plan) {
      setEditingPlan(plan);
      setFormData({
        name: plan.name || '',
        displayName: plan.displayName || '',
        description: plan.description || '',
        price: plan.price || 0,
        currency: plan.currency || 'USD',
        aiArticleCredits: plan.aiArticleCredits || 0,
        isUnlimited: plan.isUnlimited || false,
        features: plan.features?.map(f => f._id || f) || [],
        tag: plan.tag || '',
        isHighlighted: plan.isHighlighted || false,
        isActive: plan.isActive !== undefined ? plan.isActive : true,
        sortOrder: plan.sortOrder || 0,
        buttonText: plan.metadata?.buttonText || 'Get Started',
        buttonVariant: plan.metadata?.buttonVariant || 'contained',
      });
    } else {
      setEditingPlan(null);
      setFormData({
        name: '',
        displayName: '',
        description: '',
        price: 0,
        currency: 'USD',
        aiArticleCredits: 0,
        isUnlimited: false,
        features: [],
        tag: '',
        isHighlighted: false,
        isActive: true,
        sortOrder: 0,
        buttonText: 'Get Started',
        buttonVariant: 'contained',
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingPlan(null);
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async () => {
    try {
      const planData = {
        ...formData,
        metadata: {
          buttonText: formData.buttonText,
          buttonVariant: formData.buttonVariant
        }
      };

      if (editingPlan) {
        await planAPI.updatePlan(editingPlan._id, planData);
        setSuccess('Plan updated successfully');
      } else {
        await planAPI.createPlan(planData);
        setSuccess('Plan created successfully');
      }

      handleCloseDialog();
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save plan');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeleteClick = (plan) => {
    setPlanToDelete(plan);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await planAPI.deletePlan(planToDelete._id);
      setSuccess('Plan deleted successfully');
      setDeleteDialogOpen(false);
      setPlanToDelete(null);
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete plan');
      setTimeout(() => setError(''), 3000);
    }
  };

  const columns = [
    { field: 'displayName', headerName: 'Plan Name', width: 150 },
    { 
      field: 'price', 
      headerName: 'Price', 
      width: 100,
      renderCell: (params) => params.row.price ? `$${params.row.price}` : 'Custom'
    },
    { 
      field: 'aiArticleCredits', 
      headerName: 'AI Credits', 
      width: 120,
      renderCell: (params) => params.row.isUnlimited ? 'Unlimited' : params.row.aiArticleCredits
    },
    {
      field: 'features',
      headerName: 'Features',
      width: 100,
      renderCell: (params) => params.row.features?.length || 0
    },
    {
      field: 'tag',
      headerName: 'Tag',
      width: 120,
      renderCell: (params) => params.row.tag ? <Chip label={params.row.tag} size="small" color="warning" /> : '-'
    },
    {
      field: 'isActive',
      headerName: 'Active',
      width: 100,
      renderCell: (params) => (
        <Chip 
          label={params.row.isActive ? 'Active' : 'Inactive'} 
          size="small" 
          color={params.row.isActive ? 'success' : 'default'}
        />
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Box>
          <IconButton size="small" onClick={() => handleOpenDialog(params.row)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => handleDeleteClick(params.row)} color="error">
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      )
    },
  ];

  return (
    <AdminLayout>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" fontWeight={700}>
            Plans Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
          >
            Add New Plan
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Paper sx={{ height: 600, width: '100%' }}>
          <DataGrid
            rows={plans}
            columns={columns}
            pageSize={10}
            rowsPerPageOptions={[10, 25, 50]}
            getRowId={(row) => row._id}
            loading={loading}
            disableSelectionOnClick
          />
        </Paper>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>{editingPlan ? 'Edit Plan' : 'Add New Plan'}</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
              <TextField
                label="Plan Name (Internal)"
                name="name"
                value={formData.name}
                onChange={handleChange}
                fullWidth
                required
              />
              <TextField
                label="Display Name"
                name="displayName"
                value={formData.displayName}
                onChange={handleChange}
                fullWidth
                required
              />
              <TextField
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                fullWidth
                multiline
                rows={2}
              />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Price"
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleChange}
                  fullWidth
                />
                <TextField
                  label="Currency"
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  fullWidth
                  select
                >
                  <MenuItem value="USD">USD</MenuItem>
                  <MenuItem value="EUR">EUR</MenuItem>
                  <MenuItem value="GBP">GBP</MenuItem>
                </TextField>
              </Box>
              <TextField
                label="AI Article Credits"
                name="aiArticleCredits"
                type="number"
                value={formData.aiArticleCredits}
                onChange={handleChange}
                fullWidth
                disabled={formData.isUnlimited}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isUnlimited}
                    onChange={handleChange}
                    name="isUnlimited"
                  />
                }
                label="Unlimited Articles"
              />
              <FormControl fullWidth>
                <InputLabel>Features</InputLabel>
                <Select
                  multiple
                  name="features"
                  value={formData.features}
                  onChange={handleChange}
                  input={<OutlinedInput label="Features" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => {
                        const feature = features.find(f => f._id === value);
                        return <Chip key={value} label={feature?.name || value} size="small" />;
                      })}
                    </Box>
                  )}
                  MenuProps={MenuProps}
                >
                  {features.map((feature) => (
                    <MenuItem key={feature._id} value={feature._id}>
                      <Checkbox checked={formData.features.indexOf(feature._id) > -1} />
                      <ListItemText primary={feature.name} secondary={feature.category} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Tag (Optional)"
                name="tag"
                value={formData.tag}
                onChange={handleChange}
                fullWidth
                placeholder="e.g., Best Value, Most Popular"
              />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Button Text"
                  name="buttonText"
                  value={formData.buttonText}
                  onChange={handleChange}
                  fullWidth
                />
                <TextField
                  label="Button Variant"
                  name="buttonVariant"
                  value={formData.buttonVariant}
                  onChange={handleChange}
                  fullWidth
                  select
                >
                  <MenuItem value="contained">Contained</MenuItem>
                  <MenuItem value="outlined">Outlined</MenuItem>
                  <MenuItem value="text">Text</MenuItem>
                </TextField>
              </Box>
              <TextField
                label="Sort Order"
                name="sortOrder"
                type="number"
                value={formData.sortOrder}
                onChange={handleChange}
                fullWidth
              />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isHighlighted}
                      onChange={handleChange}
                      name="isHighlighted"
                    />
                  }
                  label="Highlight Plan"
                />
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
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">
              {editingPlan ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Delete Plan?</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete the plan "{planToDelete?.displayName}"?
              This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleDeleteConfirm} color="error" variant="contained">
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminLayout>
  );
};

export default PlansManagement;

