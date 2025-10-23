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
  MenuItem,
  Chip,
  Alert,
  IconButton,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Add, Edit, Delete } from '@mui/icons-material';
import AdminLayout from '../components/AdminLayout';
import { planAPI } from '../services/planService';

const FeaturesManagement = () => {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState(null);
  const [featureToDelete, setFeatureToDelete] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    key: '',
    description: '',
    category: 'other',
    isActive: true,
  });

  useEffect(() => {
    fetchFeatures();
  }, []);

  const fetchFeatures = async () => {
    try {
      setLoading(true);
      console.log('Fetching features...');
      const res = await planAPI.getAllFeatures();
      console.log('Features response:', res);
      setFeatures(res.data.data.features || []);
      setError('');
    } catch (err) {
      console.error('Fetch features error:', err);
      console.error('Error response:', err.response);
      const errorMsg = err.response?.status === 401 
        ? 'Please login first. Admin requires authentication.' 
        : err.response?.data?.message || 'Failed to load features';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (feature = null) => {
    if (feature) {
      setEditingFeature(feature);
      setFormData({
        name: feature.name || '',
        key: feature.key || '',
        description: feature.description || '',
        category: feature.category || 'other',
        isActive: feature.isActive !== undefined ? feature.isActive : true,
      });
    } else {
      setEditingFeature(null);
      setFormData({
        name: '',
        key: '',
        description: '',
        category: 'other',
        isActive: true,
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingFeature(null);
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    
    // Auto-generate key from name if creating new feature
    if (name === 'name' && !editingFeature) {
      setFormData(prev => ({
        ...prev,
        name: value,
        key: value.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSave = async () => {
    try {
      if (editingFeature) {
        await planAPI.updateFeature(editingFeature._id, formData);
        setSuccess('Feature updated successfully');
      } else {
        await planAPI.createFeature(formData);
        setSuccess('Feature created successfully');
      }

      handleCloseDialog();
      fetchFeatures();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save feature');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeleteClick = (feature) => {
    setFeatureToDelete(feature);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await planAPI.deleteFeature(featureToDelete._id);
      setSuccess('Feature deleted successfully');
      setDeleteDialogOpen(false);
      setFeatureToDelete(null);
      fetchFeatures();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete feature');
      setTimeout(() => setError(''), 3000);
    }
  };

  const columns = [
    { field: 'name', headerName: 'Feature Name', width: 250 },
    { field: 'key', headerName: 'Key', width: 200 },
    { field: 'description', headerName: 'Description', width: 300 },
    {
      field: 'category',
      headerName: 'Category',
      width: 120,
      renderCell: (params) => (
        <Chip label={params.row.category} size="small" color="primary" />
      )
    },
    {
      field: 'isActive',
      headerName: 'Status',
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
      width: 120,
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
            Features Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
          >
            Add New Feature
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Paper sx={{ height: 600, width: '100%' }}>
          <DataGrid
            rows={features}
            columns={columns}
            pageSize={10}
            rowsPerPageOptions={[10, 25, 50]}
            getRowId={(row) => row._id}
            loading={loading}
            disableSelectionOnClick
          />
        </Paper>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>{editingFeature ? 'Edit Feature' : 'Add New Feature'}</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
              <TextField
                label="Feature Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                fullWidth
                required
              />
              <TextField
                label="Key (Auto-generated)"
                name="key"
                value={formData.key}
                onChange={handleChange}
                fullWidth
                required
                disabled={!!editingFeature}
                helperText="Unique identifier for this feature"
              />
              <TextField
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                fullWidth
                multiline
                rows={2}
                required
              />
              <TextField
                label="Category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                fullWidth
                select
                required
              >
                <MenuItem value="content">Content</MenuItem>
                <MenuItem value="publishing">Publishing</MenuItem>
                <MenuItem value="analytics">Analytics</MenuItem>
                <MenuItem value="integration">Integration</MenuItem>
                <MenuItem value="support">Support</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </TextField>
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
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">
              {editingFeature ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Delete Feature?</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete the feature "{featureToDelete?.name}"?
              This may affect existing plans that use this feature.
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

export default FeaturesManagement;

