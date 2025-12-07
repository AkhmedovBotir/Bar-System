import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  useTheme,
  IconButton,
  Tooltip,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  Fade,
} from '@mui/material';
import {
  Inventory as InventoryIcon,
  Person as PersonIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  EmojiEvents as EmojiEventsIcon,
} from '@mui/icons-material';
import { Toaster, toast } from 'react-hot-toast';
import api from '../utils/axios';

const Dashboard = () => {
  const theme = useTheme();
  const [topProducts, setTopProducts] = useState([]);
  const [topSellers, setTopSellers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dailyStats, setDailyStats] = useState(null);
  const [weeklyStats, setWeeklyStats] = useState(null);
  const [monthlyStats, setMonthlyStats] = useState(null);
  const [warehouseStats, setWarehouseStats] = useState(null);

  const fetchStatistics = async (period) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/api/statistics/${period}`);
      if (response.data.success) {
        const data = response.data.data;
        switch (period) {
          case 'daily':
            setDailyStats({
              ...data,
              productSalesHistory: data.productSalesHistory?.map((item) => ({
                name: item.name || 'Noma\'lum',
                totalQuantity: item.totalQuantity || 0,
                totalAmount: item.totalAmount || 0,
              })) || [],
            });
            break;
          case 'weekly':
            setWeeklyStats({
              ...data,
              dailyStats: data.dailyStats?.map((item) => ({
                date: new Date(item.date).toLocaleDateString('uz-UZ'),
                totalOrders: item.totalOrders || 0,
                totalAmount: item.totalAmount || 0,
              })) || [],
            });
            break;
          case 'monthly':
            setMonthlyStats({
              ...data,
              weeklyStats: data.weeklyStats?.map((item) => ({
                week: `${item.week}-hafta`,
                totalOrders: item.totalOrders || 0,
                totalAmount: item.totalAmount || 0,
              })) || [],
            });
            break;
          case 'warehouse':
            setWarehouseStats({
              ...data,
              categoryStats: data.categoryStats?.map((item) => ({
                categoryName: item.categoryName || 'Noma\'lum',
                totalQuantity: item.totalQuantity || 0,
                totalAmount: item.totalAmount || 0,
              })) || [],
            });
            break;
        }
      } else {
        setError('Ma\'lumotlarni olishda xatolik yuz berdi');
        toast.error('Statistikani olishda xatolik yuz berdi', {
          position: 'top-right',
          duration: 4000,
        });
      }
    } catch (err) {
      console.error(`${period} statistikasini olishda xatolik:`, err);
      const errorMessage =
        err.response?.data?.message || 'Statistikani olishda xatolik yuz berdi';
      setError(errorMessage);
      toast.error(errorMessage, {
        position: 'top-right',
        duration: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTopProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/product', {
        params: {
          page: 1,
          limit: 5,
          orderBy: 'soldCount',
          order: 'desc',
        },
      });

      if (response.data.success) {
        const products = response.data.data.items || [];
        setTopProducts(
          products.map((product) => ({
            ...product,
            soldCount: product.soldCount || 0,
            trend: Math.floor(Math.random() * 20) - 10, // Test uchun
            totalAmount: product.price * (product.soldCount || 0),
          }))
        );
      }
    } catch (err) {
      console.error('Mahsulotlarni yuklashda xatolik:', err);
      const errorMessage =
        err.response?.data?.message || 'Mahsulotlarni yuklashda xatolik';
      toast.error(errorMessage, {
        position: 'top-right',
        duration: 4000,
      });
      setTopProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopSellers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/statistics/sellers', {
        params: {
          page: 1,
          limit: 5,
          orderBy: 'totalAmount',
          order: 'desc',
        },
      });

      if (response.data.success) {
        const sellersData = response.data.data;
        const sellers = Array.isArray(sellersData)
          ? sellersData
          : sellersData?.items
          ? sellersData.items
          : [];
        setTopSellers(
          sellers.map((seller) => ({
            _id: seller._id,
            name: seller.name || seller.username || 'Noma\'lum',
            username: seller.username || '',
            ordersCount: seller.ordersCount || 0,
            ordersTrend: seller.ordersTrend || 0,
            customersCount: seller.customersCount || 0,
            totalAmount: seller.totalAmount || 0,
          }))
        );
      }
    } catch (err) {
      console.error('Sotuvchilar statistikasini yuklashda xatolik:', err);
      const errorMessage =
        err.response?.data?.message || 'Sotuvchilar statistikasini yuklashda xatolik';
      toast.error(errorMessage, {
        position: 'top-right',
        duration: 4000,
      });
      setTopSellers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopProducts();
    fetchTopSellers();
    fetchStatistics('daily');
    fetchStatistics('weekly');
    fetchStatistics('monthly');
    fetchStatistics('warehouse');
  }, []);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('uz-UZ').format(price);
  };

  const COLORS = ['#FFD700', '#1e3a8a', '#f97316', '#a855f7', '#22c55e', '#6b7280'];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e6e9f0 0%, #d1d9e6 100%)',
        py: 4,
        px: { xs: 2, sm: 4, md: 6 },
      }}
    >
      <Toaster />
      <Fade in timeout={800}>
        <Card
          sx={{
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
            maxWidth: '1600px',
            mx: 'auto',
            overflow: 'hidden',
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 4, md: 5 } }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(90deg, #FFD700 0%, #f97316 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 3,
              }}
            >
              CRM Dashboard
            </Typography>
            <Divider sx={{ mb: 4, bgcolor: 'rgba(255, 255, 255, 0.4)' }} />

            <Grid container spacing={3}>
              {/* Eng ko'p sotilgan mahsulotlar */}
              <Grid item xs={12} md={6}>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.25)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: 'rgba(255, 215, 0, 0.4)',
                        color: '#000',
                        mr: 2,
                        width: 40,
                        height: 40,
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                      }}
                    >
                      <InventoryIcon fontSize="medium" />
                    </Avatar>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: '#000',
                      }}
                    >
                      Eng ko'p sotilgan mahsulotlar
                    </Typography>
                  </Box>
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                      <CircularProgress sx={{ color: '#FFD700' }} />
                    </Box>
                  ) : (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600, color: '#000' }}>
                              Mahsulot
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600, color: '#000' }}>
                              Kategoriya
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600, color: '#000' }}>
                              Sotilgan
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600, color: '#000' }} align="right">
                              Summa
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {topProducts.map((product) => (
                            <TableRow
                              key={product._id}
                              sx={{
                                '&:hover': {
                                  background: 'rgba(255, 255, 255, 0.1)',
                                  transition: 'background 0.3s ease',
                                },
                              }}
                            >
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Avatar
                                    src={product.image}
                                    variant="rounded"
                                    sx={{
                                      mr: 2,
                                      width: 32,
                                      height: 32,
                                      bgcolor: 'rgba(255, 215, 0, 0.3)',
                                      color: '#000',
                                      border: '1px solid rgba(255, 255, 255, 0.3)',
                                    }}
                                  >
                                    <InventoryIcon fontSize="small" />
                                  </Avatar>
                                  <Box>
                                    <Typography
                                      variant="body2"
                                      sx={{ fontWeight: 500, color: '#000' }}
                                    >
                                      {product.name}
                                    </Typography>
                                    <Typography
                                      variant="caption"
                                      sx={{ color: '#E0E0E0' }}
                                    >
                                      {product.description?.substring(0, 50) || '-'}
                                    </Typography>
                                  </Box>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={product.category?.name || '-'}
                                  size="small"
                                  sx={{
                                    bgcolor: 'rgba(255, 215, 0, 0.4)',
                                    color: '#000',
                                    fontWeight: 500,
                                    border: '1px solid rgba(255, 255, 255, 0.3)',
                                  }}
                                />
                              </TableCell>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Typography
                                    variant="body2"
                                    sx={{ fontWeight: 500, color: '#000', mr:1 }}
                                  >
                                    {product.soldCount}
                                  </Typography>
                                  <Tooltip
                                    title={`${product.trend}% ${
                                      product.trend > 0 ? "ko'proq" : 'kamroq'
                                    }`}
                                    componentsProps={{
                                      tooltip: {
                                        sx: {
                                          bgcolor: 'rgba(0, 0, 0, 0.8)',
                                          color: '#000',
                                          borderRadius: 1,
                                          border: '1px solid rgba(255, 255, 255, 0.3)',
                                        },
                                      },
                                    }}
                                  >
                                    <IconButton
                                      size="small"
                                      sx={{
                                        p: 0.5,
                                        color: product.trend > 0 ? '#22c55e' : '#ef4444',
                                        bgcolor: 'rgba(255, 255, 255, 0.2)',
                                        borderRadius: '8px',
                                      }}
                                    >
                                      {product.trend > 0 ? (
                                        <ArrowUpwardIcon fontSize="small" />
                                      ) : (
                                        <ArrowDownwardIcon fontSize="small" />
                                      )}
                                    </IconButton>
                                  </Tooltip>
                                </Box>
                              </TableCell>
                              <TableCell align="right">
                                <Typography
                                  variant="body2"
                                  sx={{ fontWeight: 500, color: '#000' }}
                                >
                                  {formatPrice(product.totalAmount)} so'm
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                          {topProducts.length === 0 && !loading && (
                            <TableRow>
                              <TableCell colSpan={4} align="center">
                                <Typography
                                  variant="body2"
                                  sx={{ py: 2, color: '#E0E0E0' }}
                                >
                                  Ma'lumotlar topilmadi
                                </Typography>
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Paper>
              </Grid>

              {/* Eng yaxshi sotuvchilar */}
              <Grid item xs={12} md={6}>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.25)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: 'rgba(255, 215, 0, 0.4)',
                        color: '#000',
                        mr: 2,
                        width: 40,
                        height: 40,
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                      }}
                    >
                      <EmojiEventsIcon fontSize="medium" />
                    </Avatar>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: '#000',
                      }}
                    >
                      Eng yaxshi sotuvchilar
                    </Typography>
                  </Box>
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                      <CircularProgress sx={{ color: '#FFD700' }} />
                    </Box>
                  ) : (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600, color: '#000' }}>
                              Sotuvchi
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600, color: '#000' }}>
                              Buyurtmalar
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600, color: '#000' }}>
                              Mijozlar
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600, color: '#000' }} align="right">
                              Savdo
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {topSellers.map((seller) => (
                            <TableRow
                              key={seller._id}
                              sx={{
                                '&:hover': {
                                  background: 'rgba(255, 255, 255, 0.1)',
                                  transition: 'background 0.3s ease',
                                },
                              }}
                            >
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Avatar
                                    sx={{
                                      mr: 2,
                                      bgcolor: 'rgba(255, 215, 0, 0.3)',
                                      color: '#000',
                                      width: 32,
                                      height: 32,
                                      border: '1px solid rgba(255, 255, 255, 0.3)',
                                    }}
                                  >
                                    <PersonIcon fontSize="small" />
                                  </Avatar>
                                  <Box>
                                    <Typography
                                      variant="body2"
                                      sx={{ fontWeight: 500, color: '#000' }}
                                    >
                                      {seller.name}
                                    </Typography>
                                    <Typography
                                      variant="caption"
                                      sx={{ color: '#E0E0E0' }}
                                    >
                                      {seller.username || '-'}
                                    </Typography>
                                  </Box>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Typography
                                    variant="body2"
                                    sx={{ fontWeight: 500, color: '#000', mr: 1 }}
                                  >
                                    {seller.ordersCount}
                                  </Typography>
                                  <Tooltip
                                    title={`${seller.ordersTrend}% ${
                                      seller.ordersTrend > 0 ? "ko'proq" : 'kamroq'
                                    }`}
                                    componentsProps={{
                                      tooltip: {
                                        sx: {
                                          bgcolor: 'rgba(0, 0, 0, 0.8)',
                                          color: '#000',
                                          borderRadius: 1,
                                          border: '1px solid rgba(255, 255, 255, 0.3)',
                                        },
                                      },
                                    }}
                                  >
                                    <IconButton
                                      size="small"
                                      sx={{
                                        p: 0.5,
                                        color: seller.ordersTrend > 0 ? '#22c55e' : '#ef4444',
                                        bgcolor: 'rgba(255, 255, 255, 0.2)',
                                        borderRadius: '8px',
                                      }}
                                    >
                                      {seller.ordersTrend > 0 ? (
                                        <ArrowUpwardIcon fontSize="small" />
                                      ) : (
                                        <ArrowDownwardIcon fontSize="small" />
                                      )}
                                    </IconButton>
                                  </Tooltip>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Typography
                                  variant="body2"
                                  sx={{ fontWeight: 500, color: '#000' }}
                                >
                                  {seller.customersCount}
                                </Typography>
                              </TableCell>
                              <TableCell align="right">
                                <Typography
                                  variant="body2"
                                  sx={{ fontWeight: 500, color: '#000' }}
                                >
                                  {formatPrice(seller.totalAmount)} so'm
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                          {topSellers.length === 0 && !loading && (
                            <TableRow>
                              <TableCell colSpan={4} align="center">
                                <Typography
                                  variant="body2"
                                  sx={{ py: 2, color: '#E0E0E0' }}
                                >
                                  Ma'lumotlar topilmadi
                                </Typography>
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Paper>
              </Grid>

              {/* Statistika Chartlari */}
              <Grid container spacing={3} sx={{ mt: 2 }}>
                {/* Kunlik Statistika */}
                <Grid item xs={12} md={6}>
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.25)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 40px rgba(31, 38, 135, 0.m3)',
                      },
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: '#000',
                        mb: 2,
                      }}
                    >
                      Kunlik Statistika
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      {loading ? (
                        <Box
                          sx={{ display: 'flex', justifyContent: 'center', p: 4 }}
                        >
                          <CircularProgress sx={{ color: '#FFD700' }} />
                        </Box>
                      ) : error ? (
                        <Typography
                          variant="body2"
                          sx={{ color: '#ef4444', textAlign: 'center', py: 4 }}
                        >
                          {error}
                        </Typography>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={dailyStats?.productSalesHistory || []}
                            margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="rgba(255, 255, 255, 0.4)"
                            />
                            <XAxis
                              dataKey="name"
                              fontSize={12}
                              stroke="#000"
                              tick={{ fill: '#000' }}
                            />
                            <YAxis
                              yAxisId="left"
                              orientation="left"
                              stroke="#FFD700"
                              fontSize={12}
                              tick={{ fill: '#000' }}
                            />
                            <YAxis
                              yAxisId="right"
                              orientation="right"
                              stroke="#22c55e"
                              fontSize={12}
                              tick={{ fill: '#000' }}
                            />
                            <RechartsTooltip
                              contentStyle={{
                                background: 'rgba(255, 255, 255, 0.9)',
                                border: '1px solid rgba(255, 255, 255, 0.3)',
                                borderRadius: 4,
                                color: '#1e3a8a',
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: 12, color: '#000' }} />
                            <Bar
                              yAxisId="left"
                              dataKey="totalQuantity"
                              name="Sotilgan soni"
                              fill="#FFD700"
                              radius={[4, 4, 0, 0]}
                            />
                            <Bar
                              yAxisId="right"
                              dataKey="totalAmount"
                              name="Summa"
                              fill="#22c55e"
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </Box>
                  </Paper>
                </Grid>

                {/* Haftalik Statistika */}
                <Grid item xs={12} md={6}>
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.25)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
                      },
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: '#000',
                        mb: 2,
                      }}
                    >
                      Haftalik Statistika
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      {loading ? (
                        <Box
                          sx={{ display: 'flex', justifyContent: 'center', p: 4 }}
                        >
                          <CircularProgress sx={{ color: '#FFD700' }} />
                        </Box>
                      ) : error ? (
                        <Typography
                          variant="body2"
                          sx={{ color: '#ef4444', textAlign: 'center', py: 4 }}
                        >
                          {error}
                        </Typography>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={weeklyStats?.dailyStats || []}
                            margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="rgba(255, 255, 255, 0.4)"
                            />
                            <XAxis
                              dataKey="date"
                              fontSize={12}
                              stroke="#000"
                              tick={{ fill: '#000' }}
                            />
                            <YAxis
                              fontSize={12}
                              stroke="#000"
                              tick={{ fill: '#000' }}
                            />
                            <RechartsTooltip
                              contentStyle={{
                                background: 'rgba(255, 255, 255, 0.9)',
                                border: '1px solid rgba(255, 255, 255, 0.3)',
                                borderRadius: 4,
                                color: '#1e3a8a',
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: 12, color: '#000' }} />
                            <Bar
                              dataKey="totalOrders"
                              name="Buyurtmalar"
                              fill="#FFD700"
                              radius={[4, 4, 0, 0]}
                            />
                            <Bar
                              dataKey="totalAmount"
                              name="Summa"
                              fill="#22c55e"
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </Box>
                  </Paper>
                </Grid>

                {/* Kategoriyalar bo'yicha */}
                <Grid item xs={12} md={6}>
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.25)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
                      },
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: '#000',
                        mb: 2,
                      }}
                    >
                      Kategoriyalar bo'yicha
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      {loading ? (
                        <Box
                          sx={{ display: 'flex', justifyContent: 'center', p: 4 }}
                        >
                          <CircularProgress sx={{ color: '#FFD700' }} />
                        </Box>
                      ) : error ? (
                        <Typography
                          variant="body2"
                          sx={{ color: '#ef4444', textAlign: 'center', py: 4 }}
                        >
                          {error}
                        </Typography>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={warehouseStats?.categoryStats || []}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              outerRadius={100}
                              dataKey="totalQuantity"
                              nameKey="categoryName"
                              label={({ name, percent }) =>
                                `${name} (${(percent * 100).toFixed(0)}%)`
                              }
                            >
                              {(warehouseStats?.categoryStats || []).map(
                                (entry, index) => (
                                  <Cell
                                    key={`cell-${index}`}
                                    fill={COLORS[index % COLORS.length]}
                                  />
                                )
                              )}
                            </Pie>
                            <RechartsTooltip
                              contentStyle={{
                                background: 'rgba(255, 255, 255, 0.9)',
                                border: '1px solid rgba(255, 255, 255, 0.3)',
                                borderRadius: 4,
                                color: '#1e3a8a',
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: 12, color: '#000' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </Box>
                  </Paper>
                </Grid>

                {/* Oylik Trend */}
                <Grid item xs={12} md={6}>
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.25)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
                      },
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: '#000',
                        mb: 2,
                      }}
                    >
                      Oylik Trend
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      {loading ? (
                        <Box
                          sx={{ display: 'flex', justifyContent: 'center', p: 4 }}
                        >
                          <CircularProgress sx={{ color: '#FFD700' }} />
                        </Box>
                      ) : error ? (
                        <Typography
                          variant="body2"
                          sx={{ color: '#ef4444', textAlign: 'center', py: 4 }}
                        >
                          {error}
                        </Typography>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={monthlyStats?.weeklyStats || []}
                            margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="rgba(255, 255, 255, 0.4)"
                            />
                            <XAxis
                              dataKey="week"
                              fontSize={12}
                              stroke="#000"
                              tick={{ fill: '#000' }}
                            />
                            <YAxis
                              fontSize={12}
                              stroke="#000"
                              tick={{ fill: '#000' }}
                            />
                            <RechartsTooltip
                              contentStyle={{
                                background: 'rgba(255, 255, 255, 0.9)',
                                border: '1px solid rgba(255, 255, 255, 0.3)',
                                borderRadius: 4,
                                color: '#1e3a8a',
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: 12, color: '#000' }} />
                            <Bar
                              dataKey="totalOrders"
                              name="Buyurtmalar"
                              fill="#FFD700"
                              radius={[4, 4, 0, 0]}
                            />
                            <Bar
                              dataKey="totalAmount"
                              name="Summa"
                              fill="#22c55e"
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Fade>
    </Box>
  );
};

export default Dashboard;