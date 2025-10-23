import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import {
  Category,
  Star,
  TrendingUp,
  People,
} from '@mui/icons-material';
import AdminLayout from '../components/AdminLayout';
import { planAPI } from '../services/planService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPlans: 0,
    totalFeatures: 0,
    activePlans: 0,
    activeFeatures: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [plansRes, featuresRes] = await Promise.all([
        planAPI.getAllPlans(),
        planAPI.getAllFeatures()
      ]);
      
      const plans = plansRes.data.data.plans || [];
      const features = featuresRes.data.data.features || [];

      setStats({
        totalPlans: plans.length,
        totalFeatures: features.length,
        activePlans: plans.filter(p => p.isActive).length,
        activeFeatures: features.filter(f => f.isActive).length,
      });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const statCards = [
    { title: 'Total Plans', value: stats.totalPlans, icon: <Category />, color: '#0077B5' },
    { title: 'Active Plans', value: stats.activePlans, icon: <TrendingUp />, color: '#4CAF50' },
    { title: 'Total Features', value: stats.totalFeatures, icon: <Star />, color: '#F9A826' },
    { title: 'Active Features', value: stats.activeFeatures, icon: <People />, color: '#2196F3' },
  ];

  return (
    <AdminLayout>
      <Box>
        <Typography variant="h4" fontWeight={700} sx={{ mb: 4 }}>
          Dashboard
        </Typography>

        <Grid container spacing={3}>
          {statCards.map((stat, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box
                      sx={{
                        bgcolor: `${stat.color}20`,
                        borderRadius: 2,
                        p: 1.5,
                        mr: 2,
                      }}
                    >
                      {React.cloneElement(stat.icon, { sx: { color: stat.color, fontSize: 32 } })}
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {stat.title}
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {stat.value}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Paper sx={{ p: 3, mt: 4 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Welcome to LinkedIn Admin Panel
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage subscription plans, features, and user access from this panel.
          </Typography>
          <Box component="ul" sx={{ mt: 2, pl: 3 }}>
            <li>
              <Typography variant="body2">
                <strong>Plans:</strong> Create and manage subscription plans with pricing and credits
              </Typography>
            </li>
            <li>
              <Typography variant="body2">
                <strong>Features:</strong> Define features that can be assigned to plans
              </Typography>
            </li>
            <li>
              <Typography variant="body2">
                <strong>Users:</strong> View and manage user subscriptions (Coming soon)
              </Typography>
            </li>
          </Box>
        </Paper>
      </Box>
    </AdminLayout>
  );
};

export default Dashboard;



