import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  ToggleButtonGroup,
  ToggleButton,
  Divider,
} from '@mui/material';
import {
  People,
  TrendingUp,
  CardGiftcard,
  EmojiEvents,
  CalendarToday,
  DateRange,
  Today,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import AdminLayout from '../components/AdminLayout';
import { referralAPI } from '../services/referralService';

const ReferralDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('monthly');
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await referralAPI.getAnalytics(period);
      setAnalytics(response.data.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      setError('Failed to load referral analytics');
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = (event, newPeriod) => {
    if (newPeriod) {
      setPeriod(newPeriod);
    }
  };

  const formatChartData = () => {
    if (!analytics?.growth) return [];
    
    return analytics.growth.map(item => {
      let label = '';
      if (period === 'daily') {
        label = `${item._id.month}/${item._id.day}`;
      } else if (period === 'weekly') {
        label = `Week ${item._id.week}`;
      } else {
        label = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
      }
      
      return {
        label,
        referrals: item.count,
        credits: item.creditsGranted
      };
    });
  };

  return (
    <AdminLayout>
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Referral Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Track referral performance and growth metrics
            </Typography>
          </Box>
          
          <ToggleButtonGroup
            value={period}
            exclusive
            onChange={handlePeriodChange}
            size="small"
          >
            <ToggleButton value="daily">
              <Today sx={{ mr: 1, fontSize: 18 }} />
              Daily
            </ToggleButton>
            <ToggleButton value="weekly">
              <DateRange sx={{ mr: 1, fontSize: 18 }} />
              Weekly
            </ToggleButton>
            <ToggleButton value="monthly">
              <CalendarToday sx={{ mr: 1, fontSize: 18 }} />
              Monthly
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : analytics ? (
          <>
            {/* Summary Stats */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box
                        sx={{
                          bgcolor: 'primary.lighter',
                          width: 56,
                          height: 56,
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <People sx={{ fontSize: 32, color: 'primary.main' }} />
                      </Box>
                      <Box>
                        <Typography variant="h4" fontWeight={700}>
                          {analytics.stats.totalReferrals || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Total Referrals
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box
                        sx={{
                          bgcolor: 'success.lighter',
                          width: 56,
                          height: 56,
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <CardGiftcard sx={{ fontSize: 32, color: 'success.main' }} />
                      </Box>
                      <Box>
                        <Typography variant="h4" fontWeight={700} color="success.main">
                          {analytics.stats.totalCreditsGranted || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Total Credits Granted
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box
                        sx={{
                          bgcolor: 'warning.lighter',
                          width: 56,
                          height: 56,
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <TrendingUp sx={{ fontSize: 32, color: 'warning.main' }} />
                      </Box>
                      <Box>
                        <Typography variant="h4" fontWeight={700} color="warning.dark">
                          {Math.round(analytics.stats.avgCreditsPerReferral || 0)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Avg Credits/Referral
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box
                        sx={{
                          bgcolor: 'info.lighter',
                          width: 56,
                          height: 56,
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <EmojiEvents sx={{ fontSize: 32, color: 'info.main' }} />
                      </Box>
                      <Box>
                        <Typography variant="h4" fontWeight={700} color="info.main">
                          {analytics.topReferrers?.length || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Active Referrers
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Growth Chart */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid size={{ xs: 12, md: 8 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Referral Growth
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      {period === 'daily' && 'Last 30 days'}
                      {period === 'weekly' && 'Last 12 weeks'}
                      {period === 'monthly' && 'Last 12 months'}
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={formatChartData()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="label" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="referrals" 
                          stroke="#0077B5" 
                          strokeWidth={2}
                          name="Referrals"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Credits Distributed
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      {period === 'daily' && 'Last 30 days'}
                      {period === 'weekly' && 'Last 12 weeks'}
                      {period === 'monthly' && 'Last 12 months'}
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={formatChartData()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="label" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="credits" fill="#2e7d32" name="Credits" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Top Referrers */}
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Top Referrers
                    </Typography>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>User</TableCell>
                            <TableCell align="center">Referrals</TableCell>
                            <TableCell align="center">Credits Earned</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {analytics.topReferrers?.slice(0, 5).map((referrer, index) => (
                            <TableRow key={referrer._id}>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Chip 
                                    label={index + 1} 
                                    size="small" 
                                    color={index === 0 ? 'warning' : 'default'}
                                    sx={{ minWidth: 30 }}
                                  />
                                  <Box>
                                    <Typography variant="body2" fontWeight={500}>
                                      {referrer.userName}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      {referrer.userEmail}
                                    </Typography>
                                  </Box>
                                </Box>
                              </TableCell>
                              <TableCell align="center">
                                <Chip label={referrer.totalReferrals} size="small" color="primary" />
                              </TableCell>
                              <TableCell align="center">
                                <Chip label={referrer.totalCreditsEarned} size="small" color="success" />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>

              {/* Recent Referrals */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Recent Referrals
                    </Typography>
                    <TableContainer sx={{ maxHeight: 400 }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Referrer</TableCell>
                            <TableCell>Referee</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell>Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {analytics.recentReferrals?.map((referral) => (
                            <TableRow key={referral._id}>
                              <TableCell>
                                <Typography variant="body2" fontSize="0.85rem">
                                  {referral.referrerId?.name || 'Unknown'}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" fontSize="0.85rem">
                                  {referral.refereeId?.name || 'Unknown'}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="caption">
                                  {new Date(referral.createdAt).toLocaleDateString()}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip 
                                  label={referral.status} 
                                  size="small" 
                                  color={referral.status === 'completed' ? 'success' : 'default'}
                                  sx={{ fontSize: '0.7rem', textTransform: 'capitalize' }}
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </>
        ) : null}
      </Box>
    </AdminLayout>
  );
};

export default ReferralDashboard;

