import React, { useState, useEffect } from 'react';
import {
  Box, Paper, Typography, Tabs, Tab, Grid, CircularProgress, TableContainer, Table, TableHead, TableBody, TableCell, TableRow,
  Chip, Avatar, Tooltip, Dialog, DialogTitle, DialogContent, IconButton, TextField, InputAdornment, MenuItem, Select,
  FormControl, InputLabel, Fade, Button
} from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import { Toaster, toast } from 'react-hot-toast';
import api from '../utils/axios';
import axios from 'axios';
import { formatPrice } from '../utils/format';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import StorefrontIcon from '@mui/icons-material/Storefront';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import WarningIcon from '@mui/icons-material/Warning';
import CategoryIcon from '@mui/icons-material/Category';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';

const COLORS = ['#FFD700', '#00C49F', '#FFBB28', '#FF8042'];

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
};

const Statistics = () => {
  const [tabValue, setTabValue] = useState(0);
  const [selectedTab, setSelectedTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatus, setOrderStatus] = useState('all');
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dailyStats, setDailyStats] = useState(null);
  const [weeklyStats, setWeeklyStats] = useState(null);
  const [monthlyStats, setMonthlyStats] = useState(null);
  const [warehouseStats, setWarehouseStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [sellersStats, setSellersStats] = useState(null);
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [sellerOrders, setSellerOrders] = useState(null);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState([]);

  const fetchStatistics = async (period) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await api.get(`/api/statistics/${period}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        switch (period) {
          case 'daily':
            setDailyStats(response.data.data);
            break;
          case 'weekly':
            setWeeklyStats(response.data.data);
            break;
          case 'monthly':
            setMonthlyStats(response.data.data);
            break;
          case 'warehouse':
            setWarehouseStats(response.data.data);
            break;
        }
      } else {
        throw new Error(response.data.message);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Statistikani olishda xatolik yuz berdi';
      setError(errorMessage);
      toast.error(errorMessage, { position: 'top-right', duration: 4000 });
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.get('/api/product', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(response.data.data.items || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
      toast.error('Mahsulotlarni yuklashda xatolik yuz berdi', { position: 'top-right', duration: 4000 });
    }
  };

  const fetchSellersStatistics = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(
        `http://localhost:5000/api/statistics/sellers?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      if (response.data.success) {
        setSellersStats(response.data.data);
      } else {
        throw new Error('Ma\'lumotlarni olishda xatolik yuz berdi');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message;
      setError(errorMessage);
      toast.error(errorMessage, { position: 'top-right', duration: 4000 });
    } finally {
      setLoading(false);
    }
  };

  const fetchSellerOrders = async (sellerId) => {
    setLoadingOrders(true);
    try {
      const response = await api.get(`/api/orders?sellerId=${sellerId}`);
      if (response.data.success) {
        setSellerOrders(response.data.data);
      } else {
        throw new Error('Buyurtmalarni olishda xatolik yuz berdi');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Buyurtmalarni olishda xatolik yuz berdi';
      toast.error(errorMessage, { position: 'top-right', duration: 4000 });
    } finally {
      setLoadingOrders(false);
    }
  };

  const getCurrentStats = () => {
    switch (tabValue) {
      case 0: return dailyStats;
      case 1: return weeklyStats;
      case 2: return monthlyStats;
      case 3: return warehouseStats;
      default: return null;
    }
  };

  const getTimeData = () => {
    const stats = getCurrentStats();
    if (!stats) return [];

    switch (tabValue) {
      case 0:
        const dailyTotalProducts = stats.productSalesHistory.reduce((total, product) => total + product.totalQuantity, 0);
        return [{ name: 'Bugun', "Sotilgan mahsulotlar": dailyTotalProducts, "Summa": stats.totalAmount }];

      case 1:
        return stats.dailyStats.map(day => {
          const totalProducts = stats.productSalesHistory.reduce((total, product) => {
            const dayStats = product.dailyStats.find(d => d.date === day.date);
            return total + (dayStats ? dayStats.quantity : 0);
          }, 0);
          return {
            name: new Date(day.date).toLocaleDateString('uz-UZ', { weekday: 'short' }),
            "Sotilgan mahsulotlar": totalProducts,
            "Summa": day.totalAmount
          };
        });

      case 2:
        return stats.weeklyStats.map(stat => ({
          name: `${stat.week}-hafta`,
          "Sotilgan mahsulotlar": stat.totalOrders,
          "Summa": stat.totalAmount
        }));

      case 3:
        return stats.productSalesHistory.map(product => ({
          name: product.name,
          "Sotilgan mahsulotlar": product.totalQuantity,
          "Summa": product.totalAmount
        }));

      default:
        return [];
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleSellerClick = (seller) => {
    setSelectedSeller(seller);
    fetchSellerOrders(seller.sellerId);
  };

  const getProductQuantity = (productId) => {
    if (!Array.isArray(products)) return 0;
    const product = products.find(p => p._id === productId);
    return product ? product.inventory : 0;
  };

  useEffect(() => {
    const periods = ['daily', 'weekly', 'monthly', 'warehouse'];
    const currentPeriod = periods[tabValue];
    if (tabValue < 4) {
      fetchStatistics(currentPeriod);
    } else if (tabValue === 4) {
      fetchSellersStatistics();
    }
    fetchProducts();
  }, [tabValue, dateRange]);

  useEffect(() => {
    if (selectedSeller?.allProducts) {
      const filtered = selectedSeller.allProducts
        .filter(product => product.name.toLowerCase().includes(searchQuery.toLowerCase()))
        .sort((a, b) => {
          let comparison = 0;
          switch (sortField) {
            case 'name': comparison = a.name.localeCompare(b.name); break;
            case 'quantity': comparison = a.quantity - b.quantity; break;
            case 'price': comparison = a.price - b.price; break;
            case 'total': comparison = a.totalAmount - b.totalAmount; break;
            default: comparison = 0;
          }
          return sortOrder === 'asc' ? comparison : -comparison;
        });
      setFilteredProducts(filtered);
    }
  }, [selectedSeller, searchQuery, sortField, sortOrder]);

  const renderOverviewCards = (stats) => {
    if (!stats?.overview) return null;
    return (
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {[
          { title: 'Jami Buyurtmalar', value: stats.overview.totalOrders || stats.overview.totalProducts || 0, icon: <ShoppingBagIcon />, color: '#FFD700' },
          { title: 'Jami Summa', value: formatPrice(stats.overview.totalAmount || 0), icon: <MonetizationOnIcon />, color: '#00C49F' },
          { title: 'O\'rtacha Buyurtma', value: formatPrice(stats.overview.totalOrders ? Math.round(stats.overview.totalAmount / stats.overview.totalOrders) : 0), icon: <TrendingUpIcon />, color: '#FFBB28' }
        ].map((card, index) => (
          <Grid item xs={12} md={4} key={index}>
            <Paper
              sx={{
                p: 3,
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(ස, 255, 255, 0.3)',
                boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
                },
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 500, color: '#000000' }}>
                  {card.title}
                </Typography>
                <Box sx={{ width: 40, height: 40, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(255, 215, 0, 0.4)', border: `1px solid ${card.color}` }}>
                  {card.icon}
                </Box>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: card.color }}>
                {card.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    );
  };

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
      <Fade in timeout={600}>
        <Paper
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            maxWidth: '1600px',
            mx: 'auto',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
            },
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 600, color: '#000000', mb: 3 }}>
            Statistika
          </Typography>

          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            sx={{
              mb: 3,
              '& .MuiTabs-indicator': { backgroundColor: '#FFD700' },
              '& .MuiTab-root': {
                textTransform: 'none',
                color: '#000000',
                '&.Mui-selected': { color: '#FFD700' },
              },
            }}
          >
            <Tab label="Kunlik" />
            <Tab label="Haftalik" />
            <Tab label="Oylik" />
            <Tab label="Ombor" />
            <Tab label="Sotuvchilar" />
          </Tabs>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
              <CircularProgress sx={{ color: '#FFD700' }} />
            </Box>
          ) : error ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
              <Typography sx={{ color: '#ef4444' }}>{error}</Typography>
            </Box>
          ) : (
            <>
              {[0, 1, 2].map(index => (
                <TabPanel value={tabValue} index={index} key={index}>
                  {renderOverviewCards(getCurrentStats())}
                  {getCurrentStats() && (
                    <Paper sx={{ p: 3, mb: 3, borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                      <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold', color: '#000000' }}>
                        {index === 0 ? 'Kunlik statistika' : index === 1 ? 'Haftalik statistika' : 'Oylik statistika'}
                      </Typography>
                      <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={getTimeData()}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis yAxisId="left" orientation="left" stroke="#FFD700" />
                          <YAxis yAxisId="right" orientation="right" stroke="#00C49F" />
                          <RechartsTooltip />
                          <Legend />
                          <Bar yAxisId="left" dataKey="Sotilgan mahsulotlar" fill="#FFD700" />
                          <Bar yAxisId="right" dataKey="Summa" fill="#00C49F" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Paper>
                  )}
                  {getCurrentStats()?.productSalesHistory && (
                    <Paper sx={{ borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)', overflow: 'hidden' }}>
                      <Box sx={{ p: 3, borderBottom: '1px solid rgba(255, 255, 255, 0.3)' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#000000' }}>
                          Mahsulotlar sotilishi
                        </Typography>
                      </Box>
                      <TableContainer sx={{ maxHeight: 440 }}>
                        <Table stickyHeader>
                          <TableHead>
                            <TableRow>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Nomi</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Sotilgan soni</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Qoldiq</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Jami summa</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {getCurrentStats().productSalesHistory.map((product) => {
                              const remainingQuantity = getProductQuantity(product._id);
                              return (
                                <TableRow key={product._id} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                                  <TableCell>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                      <Avatar sx={{ bgcolor: 'rgba(255, 215, 0, 0.4)', color: '#000000', mr: 2, width: 36, height: 36, border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                                        <Inventory2Icon fontSize="small" />
                                      </Avatar>
                                      <Typography sx={{ fontWeight: 500, color: '#000000' }}>{product.name}</Typography>
                                    </Box>
                                  </TableCell>
                                  <TableCell sx={{ textAlign: 'center' }}>{product.totalQuantity}</TableCell>
                                  <TableCell sx={{ textAlign: 'center', color: remainingQuantity < 10 ? '#ef4444' : '#000000' }}>{remainingQuantity}</TableCell>
                                  <TableCell sx={{ textAlign: 'right' }}>{formatPrice(product.totalAmount)}</TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Paper>
                  )}
                </TabPanel>
              ))}

              <TabPanel value={tabValue} index={3}>
                {warehouseStats && (
                  <>
                    <Grid container spacing={3} sx={{ mb: 3 }}>
                      {[
                        { title: 'Jami mahsulotlar', value: warehouseStats.overview.totalProducts, icon: <Inventory2Icon />, color: '#FFD700' },
                        { title: 'Jami miqdor', value: warehouseStats.overview.totalQuantity, icon: <StorefrontIcon />, color: '#00C49F' },
                        { title: 'Jami qiymat', value: formatPrice(warehouseStats.overview.totalValue), icon: <MonetizationOnIcon />, color: '#FFBB28' }
                      ].map((card, index) => (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                          <Paper
                            sx={{
                              p: 3,
                              borderRadius: '12px',
                              background: 'rgba(255, 255, 255, 0.25)',
                              backdropFilter: 'blur(12px)',
                              border: '1px solid rgba(255, 255, 255, 0.3)',
                              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                              '&:hover': {
                                transform: 'translateY(-4px)',
                                boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
                              },
                            }}
                          >
                            <Typography sx={{ color: '#000000', mb: 2 }}>{card.title}</Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Avatar sx={{ bgcolor: 'rgba(255, 215, 0, 0.4)', color: '#000000', width: 36, height: 36, border: `1px solid ${card.color}` }}>
                                {card.icon}
                              </Avatar>
                              <Typography variant="h4" sx={{ fontWeight: 'bold', color: card.color }}>{card.value}</Typography>
                            </Box>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>

                    <Paper sx={{ borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)', mb: 3, overflow: 'hidden' }}>
                      <Box sx={{ p: 3, borderBottom: '1px solid rgba(255, 255, 255, 0.3)' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#000000' }}>Kategoriyalar bo'yicha</Typography>
                      </Box>
                      <TableContainer>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Kategoriya</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Mahsulotlar soni</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Umumiy miqdor</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Umumiy qiymat</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {warehouseStats.categoryStats.map((category) => (
                              <TableRow key={category.categoryId} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                                <TableCell>{category.categoryName}</TableCell>
                                <TableCell sx={{ textAlign: 'center' }}>{category.productsCount}</TableCell>
                                <TableCell sx={{ textAlign: 'center' }}>{category.totalQuantity}</TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>{formatPrice(category.totalValue)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Paper>

                    <Paper sx={{ borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)', mb: 3, overflow: 'hidden' }}>
                      <Box sx={{ p: 3, borderBottom: '1px solid rgba(255, 255, 255, 0.3)' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#000000' }}>Kam qolgan mahsulotlar</Typography>
                      </Box>
                      <TableContainer>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Mahsulot</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Qoldiq</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Narxi</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Umumiy qiymat</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {warehouseStats.lowStockProducts.map((product) => (
                              <TableRow key={product._id} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Avatar sx={{ bgcolor: 'rgba(239, 68, 68, 0.4)', color: '#ef4444', width: 36, height: 36, border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                                      <WarningIcon fontSize="small" />
                                    </Avatar>
                                    <Box>
                                      <Typography sx={{ color: '#000000' }}>{product.name}</Typography>
                                      <Typography variant="caption" sx={{ color: '#000000' }}>{product.category} • {product.unitSize} {product.unit}</Typography>
                                    </Box>
                                  </Box>
                                </TableCell>
                                <TableCell sx={{ textAlign: 'center', color: '#ef4444', fontWeight: 'bold' }}>{product.inventory}</TableCell>
                                <TableCell sx={{ textAlign: 'center' }}>{formatPrice(product.price)}</TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>{formatPrice(product.totalValue)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Paper>

                    <Paper sx={{ borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)', overflow: 'hidden' }}>
                      <Box sx={{ p: 3, borderBottom: '1px solid rgba(255, 255, 255, 0.3)' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#000000' }}>Ko'p sotilgan mahsulotlar</Typography>
                      </Box>
                      <TableContainer>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Mahsulot</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>O'rtacha kunlik sotilish</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Jami sotilgan</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Jami summa</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {warehouseStats.productSalesHistory.map((product) => (
                              <TableRow key={product.name} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Avatar sx={{ bgcolor: 'rgba(255, 215, 0, 0.4)', color: '#000000', width: 36, height: 36, border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                                      <TrendingUpIcon fontSize="small" />
                                    </Avatar>
                                    <Box>
                                      <Typography sx={{ color: '#000000' }}>{product.name}</Typography>
                                      <Typography variant="caption" sx={{ color: '#000000' }}>{product.category} • {product.unitSize} {product.unit}</Typography>
                                    </Box>
                                  </Box>
                                </TableCell>
                                <TableCell sx={{ textAlign: 'center' }}>{product.averageDailySales.toFixed(1)}</TableCell>
                                <TableCell sx={{ textAlign: 'center' }}>{product.totalQuantitySold}</TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>{formatPrice(product.totalAmountSold)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Paper>
                  </>
                )}
              </TabPanel>

              <TabPanel value={tabValue} index={4}>
                {loading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                    <CircularProgress sx={{ color: '#FFD700' }} />
                  </Box>
                ) : error ? (
                  <Paper sx={{ p: 2, bgcolor: 'rgba(239, 68, 68, 0.4)', color: '#000000', borderRadius: '12px' }}>
                    <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                      <WarningIcon sx={{ mr: 1, color: '#ef4444' }} />
                      Xatolik yuz berdi: {error}
                    </Typography>
                  </Paper>
                ) : sellersStats ? (
                  <>
                    <Paper sx={{ p: 3, mb: 3, borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                      <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', color: '#000000' }}>
                        <StorefrontIcon sx={{ mr: 1, color: '#FFD700' }} />
                        Sotuvchilar ro'yxati
                      </Typography>
                      <TableContainer>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Sotuvchi</TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>
                                <Tooltip title="Jami buyurtmalar soni">
                                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                    <ShoppingBagIcon sx={{ mr: 0.5, fontSize: 20, color: '#FFD700' }} />
                                    Buyurtmalar
                                  </Box>
                                </Tooltip>
                              </TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>
                                <Tooltip title="Jami savdo summasi">
                                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                    <MonetizationOnIcon sx={{ mr: 0.5, fontSize: 20, color: '#00C49F' }} />
                                    Jami savdo
                                  </Box>
                                </Tooltip>
                              </TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>
                                <Tooltip title="Sotilgan mahsulotlar soni">
                                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                    <Inventory2Icon sx={{ mr: 0.5, fontSize: 20, color: '#FFBB28' }} />
                                    Mahsulotlar
                                  </Box>
                                </Tooltip>
                              </TableCell>
                              <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>
                                <Tooltip title="O'rtacha buyurtma summasi">
                                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                    <TrendingUpIcon sx={{ mr: 0.5, fontSize: 20, color: '#FF8042' }} />
                                    O'rtacha buyurtma
                                  </Box>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {sellersStats.sellers.map((seller) => (
                              <TableRow key={seller.sellerId} hover onClick={() => handleSellerClick(seller)} sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Avatar sx={{ mr: 2, bgcolor: 'rgba(255, 215, 0, 0.4)', color: '#000000', width: 36, height: 36, border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                                      {seller.name.charAt(0)}
                                    </Avatar>
                                    <Box>
                                      <Typography sx={{ fontWeight: 500, color: '#000000' }}>{seller.name}</Typography>
                                      <Typography variant="caption" sx={{ color: '#000000' }}>@{seller.username}</Typography>
                                    </Box>
                                  </Box>
                                </TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>
                                  <Chip label={seller.totalOrders} sx={{ bgcolor: '#FFD700', color: '#000000', minWidth: 60 }} size="small" />
                                </TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>
                                  <Typography sx={{ color: '#00C49F' }}>{formatPrice(seller.totalAmount)}</Typography>
                                </TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>
                                  <Chip label={seller.totalProducts} sx={{ bgcolor: '#FFBB28', color: '#000000', minWidth: 60 }} size="small" />
                                </TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>
                                  <Typography sx={{ color: '#FF8042' }}>{formatPrice(seller.averageOrderAmount)}</Typography>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Paper>

                    {sellersStats.sellers.map((seller) => (
                      <Paper key={seller.sellerId} sx={{ p: 3, mb: 3, borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                        <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', color: '#000000' }}>
                          <Avatar sx={{ mr: 2, bgcolor: 'rgba(255, 215, 0, 0.4)', color: '#000000', width: 36, height: 36, border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                            {seller.name.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle1">{seller.name} - Top 5 mahsulotlar</Typography>
                            <Typography variant="caption" sx={{ color: '#000000' }}>@{seller.username}</Typography>
                          </Box>
                        </Typography>
                        <TableContainer>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Mahsulot</TableCell>
                                <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>
                                  <Tooltip title="Sotilgan soni">
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                      <Inventory2Icon sx={{ mr: 0.5, fontSize: 20, color: '#FFBB28' }} />
                                      Soni
                                    </Box>
                                  </Tooltip>
                                </TableCell>
                                <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>
                                  <Tooltip title="Mahsulot narxi">
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                      <MonetizationOnIcon sx={{ mr: 0.5, fontSize: 20, color: '#00C49F' }} />
                                      Narxi
                                    </Box>
                                  </Tooltip>
                                </TableCell>
                                <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>
                                  <Tooltip title="Jami savdo summasi">
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                      <TrendingUpIcon sx={{ mr: 0.5, fontSize: 20, color: '#FF8042' }} />
                                      Jami summa
                                    </Box>
                                  </Tooltip>
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {seller.topProducts.map((product) => (
                                <TableRow key={product.productId} hover sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                                  <TableCell>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                      <CategoryIcon sx={{ mr: 1, color: '#FFD700' }} />
                                      <Typography sx={{ color: '#000000' }}>{product.name}</Typography>
                                    </Box>
                                  </TableCell>
                                  <TableCell sx={{ textAlign: 'right' }}>
                                    <Chip label={product.quantity} sx={{ bgcolor: '#FFBB28', color: '#000000', minWidth: 60 }} size="small" />
                                  </TableCell>
                                  <TableCell sx={{ textAlign: 'right' }}>
                                    <Typography sx={{ color: '#00C49F' }}>{formatPrice(product.price)}</Typography>
                                  </TableCell>
                                  <TableCell sx={{ textAlign: 'right' }}>
                                    <Typography sx={{ color: '#FF8042' }}>{formatPrice(product.totalAmount)}</Typography>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </Paper>
                    ))}
                  </>
                ) : null}
              </TabPanel>
            </>
          )}
        </Paper>
      </Fade>

      <Dialog
        open={Boolean(selectedSeller)}
        onClose={() => setSelectedSeller(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
            p: 1,
          },
        }}
      >
        {selectedSeller && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar sx={{ mr: 2, bgcolor: 'rgba(255, 215, 0, 0.4)', color: '#000000', width: 40, height: 40, border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                    {selectedSeller.name.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#000000' }}>{selectedSeller.name}</Typography>
                    <Typography variant="caption" sx={{ color: '#000000' }}>@{selectedSeller.username}</Typography>
                  </Box>
                </Box>
                <IconButton onClick={() => setSelectedSeller(null)} sx={{ color: '#000000' }}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>
            <DialogContent>
              <Tabs
                value={selectedTab}
                onChange={(e, newValue) => setSelectedTab(newValue)}
                sx={{
                  mb: 3,
                  '& .MuiTabs-indicator': { backgroundColor: '#FFD700' },
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    color: '#000000',
                    '&.Mui-selected': { color: '#FFD700' },
                  },
                }}
              >
                <Tab label="Statistika" />
                <Tab label="Barcha mahsulotlar" />
                <Tab label="Buyurtmalar tarixi" />
              </Tabs>

              <TabPanel value={selectedTab} index={0}>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  {[
                    { title: 'Birinchi buyurtma', value: selectedSeller.firstOrderDate ? `${new Date(selectedSeller.firstOrderDate).toLocaleDateString('uz-UZ')} ${new Date(selectedSeller.firstOrderDate).toLocaleTimeString('uz-UZ')}` : '-' },
                    { title: 'Oxirgi buyurtma', value: selectedSeller.lastOrderDate ? `${new Date(selectedSeller.lastOrderDate).toLocaleDateString('uz-UZ')} ${new Date(selectedSeller.lastOrderDate).toLocaleTimeString('uz-UZ')}` : '-' }
                  ].map((item, index) => (
                    <Grid item xs={12} md={6} key={index}>
                      <Paper sx={{ p: 2, borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                        <Typography sx={{ color: '#000000' }}>{item.title}</Typography>
                        <Typography variant="subtitle1" sx={{ color: '#000000' }}>{item.value}</Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>

                <Grid container spacing={2} sx={{ mb: 3 }}>
                  {[
                    { title: 'Buyurtmalar', value: selectedSeller.totalOrders || 0, icon: <ShoppingBagIcon />, color: '#FFD700' },
                    { title: 'Jami savdo', value: formatPrice(selectedSeller.totalAmount || 0), icon: <MonetizationOnIcon />, color: '#00C49F' },
                    { title: 'Mahsulotlar', value: selectedSeller.totalProducts || 0, icon: <Inventory2Icon />, color: '#FFBB28' },
                    { title: 'O\'rtacha buyurtma', value: formatPrice(selectedSeller.averageOrderAmount || 0), icon: <TrendingUpIcon />, color: '#FF8042' }
                  ].map((card, index) => (
                    <Grid item xs={12} md={3} key={index}>
                      <Paper
                        sx={{
                          p: 2,
                          borderRadius: '12px',
                          background: 'rgba(255, 255, 255, 0.25)',
                          backdropFilter: 'blur(12px)',
                          border: `1px solid ${card.color}`,
                          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
                          },
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          {card.icon}
                          <Typography sx={{ ml: 1, color: '#000000' }}>{card.title}</Typography>
                        </Box>
                        <Typography variant={card.title.includes('Jami savdo') || card.title.includes('O\'rtacha') ? 'h6' : 'h4'} sx={{ color: card.color, fontWeight: 'bold' }}>
                          {card.value}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </TabPanel>

              <TabPanel value={selectedTab} index={1}>
                <Box sx={{ mt: 0 }}>
                  <Typography variant="h6" sx={{ mb: 3, color: '#000000' }}>Barcha mahsulotlar</Typography>
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        variant="outlined"
                        placeholder="Mahsulot nomini qidirish..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            background: 'rgba(255, 255, 255, 0.9)',
                            '&:hover fieldset': { borderColor: '#FFD700' },
                          },
                          '& .MuiInputLabel-root': { color: '#000000' },
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <SearchIcon sx={{ color: '#000000' }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth>
                        <InputLabel sx={{ color: '#000000' }}>Saralash</InputLabel>
                        <Select
                          value={sortField}
                          onChange={(e) => setSortField(e.target.value)}
                          label="Saralash"
                          sx={{
                            borderRadius: 2,
                            background: 'rgba(255, 255, 255, 0.9)',
                            '&:hover fieldset': { borderColor: '#FFD700' },
                          }}
                        >
                          <MenuItem value="name">Nomi bo'yicha</MenuItem>
                          <MenuItem value="quantity">Soni bo'yicha</MenuItem>
                          <MenuItem value="price">Narxi bo'yicha</MenuItem>
                          <MenuItem value="total">Umumiy summa bo'yicha</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth>
                        <InputLabel sx={{ color: '#000000' }}>Tartib</InputLabel>
                        <Select
                          value={sortOrder}
                          onChange={(e) => setSortOrder(e.target.value)}
                          label="Tartib"
                          sx={{
                            borderRadius: 2,
                            background: 'rgba(255, 255, 255, 0.9)',
                            '&:hover fieldset': { borderColor: '#FFD700' },
                          }}
                        >
                          <MenuItem value="asc">O'sish bo'yicha</MenuItem>
                          <MenuItem value="desc">Kamayish bo'yicha</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                  <TableContainer component={Paper} sx={{ borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Mahsulot</TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>
                            <Tooltip title="Sotilgan soni">
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                <Inventory2Icon sx={{ mr: 0.5, fontSize: 20, color: '#FFBB28' }} />
                                Soni
                              </Box>
                            </Tooltip>
                          </TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>
                            <Tooltip title="Mahsulot narxi">
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                <MonetizationOnIcon sx={{ mr: 0.5, fontSize: 20, color: '#00C49F' }} />
                                Narxi
                              </Box>
                            </Tooltip>
                          </TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>
                            <Tooltip title="Jami savdo summasi">
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                <TrendingUpIcon sx={{ mr: 0.5, fontSize: 20, color: '#FF8042' }} />
                                Jami summa
                              </Box>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredProducts.map((product) => (
                          <TableRow key={product.productId} hover sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <CategoryIcon sx={{ mr: 1, color: '#FFD700' }} />
                                <Typography sx={{ color: '#000000' }}>{product.name}</Typography>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ textAlign: 'right' }}>
                              <Chip label={product.quantity} sx={{ bgcolor: '#FFBB28', color: '#000000', minWidth: 60 }} size="small" />
                            </TableCell>
                            <TableCell sx={{ textAlign: 'right' }}>
                              <Typography sx={{ color: '#00C49F' }}>{formatPrice(product.price)}</Typography>
                            </TableCell>
                            <TableCell sx={{ textAlign: 'right' }}>
                              <Typography sx={{ color: '#FF8042' }}>{formatPrice(product.totalAmount)}</Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </TabPanel>

              <TabPanel value={selectedTab} index={2}>
                <Box sx={{ mt: 0 }}>
                  <Typography variant="h6" sx={{ mb: 3, color: '#000000' }}>Buyurtmalar tarixi</Typography>
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        variant="outlined"
                        placeholder="Buyurtma ID bo'yicha qidirish..."
                        value={orderSearchQuery}
                        onChange={(e) => setOrderSearchQuery(e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            background: 'rgba(255, 255, 255, 0.9)',
                            '&:hover fieldset': { borderColor: '#FFD700' },
                          },
                          '& .MuiInputLabel-root': { color: '#000000' },
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <SearchIcon sx={{ color: '#000000' }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth>
                        <InputLabel sx={{ color: '#000000' }}>Status</InputLabel>
                        <Select
                          value={orderStatus}
                          onChange={(e) => setOrderStatus(e.target.value)}
                          label="Status"
                          sx={{
                            borderRadius: 2,
                            background: 'rgba(255, 255, 255, 0.9)',
                            '&:hover fieldset': { borderColor: '#FFD700' },
                          }}
                        >
                          <MenuItem value="all">Barchasi</MenuItem>
                          <MenuItem value="completed">Yakunlangan</MenuItem>
                          <MenuItem value="pending">Kutilmoqda</MenuItem>
                          <MenuItem value="cancelled">Bekor qilingan</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth>
                        <InputLabel sx={{ color: '#000000' }}>Sana bo'yicha</InputLabel>
                        <Select
                          value={dateRange.startDate ? 'custom' : 'all'}
                          onChange={(e) => {
                            if (e.target.value === 'all') {
                              setDateRange({ startDate: '', endDate: '' });
                            } else if (e.target.value === 'today') {
                              const today = new Date();
                              today.setHours(0, 0, 0, 0);
                              setDateRange({ startDate: today.toISOString(), endDate: new Date().toISOString() });
                            } else if (e.target.value === 'week') {
                              const today = new Date();
                              const weekAgo = new Date(today);
                              weekAgo.setDate(weekAgo.getDate() - 7);
                              setDateRange({ startDate: weekAgo.toISOString(), endDate: today.toISOString() });
                            } else if (e.target.value === 'month') {
                              const today = new Date();
                              const monthAgo = new Date(today);
                              monthAgo.setMonth(monthAgo.getMonth() - 1);
                              setDateRange({ startDate: monthAgo.toISOString(), endDate: today.toISOString() });
                            }
                          }}
                          label="Sana bo'yicha"
                          sx={{
                            borderRadius: 2,
                            background: 'rgba(255, 255, 255, 0.9)',
                            '&:hover fieldset': { borderColor: '#FFD700' },
                          }}
                        >
                          <MenuItem value="all">Barchasi</MenuItem>
                          <MenuItem value="today">Bugun</MenuItem>
                          <MenuItem value="week">Oxirgi 7 kun</MenuItem>
                          <MenuItem value="month">Oxirgi 30 kun</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                  <TableContainer component={Paper} sx={{ borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Buyurtma ID</TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Sana</TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Mahsulotlar</TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Status</TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Summa</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {sellerOrders
                          ?.filter(order => {
                            if (orderSearchQuery && !order.orderId.toString().includes(orderSearchQuery)) return false;
                            if (orderStatus !== 'all' && order.status !== orderStatus) return false;
                            if (dateRange.startDate && dateRange.endDate) {
                              const orderDate = new Date(order.createdAt);
                              const start = new Date(dateRange.startDate);
                              const end = new Date(dateRange.endDate);
                              if (orderDate < start || orderDate > end) return false;
                            }
                            return true;
                          })
                          ?.map((order) => (
                            <TableRow key={order.orderId} hover sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                              <TableCell>
                                <Typography sx={{ color: '#000000' }}>#{order.orderId}</Typography>
                              </TableCell>
                              <TableCell>
                                <Typography sx={{ color: '#000000' }}>{new Date(order.createdAt).toLocaleDateString('uz-UZ')}</Typography>
                                <Typography variant="caption" sx={{ color: '#000000' }}>{new Date(order.createdAt).toLocaleTimeString('uz-UZ')}</Typography>
                              </TableCell>
                              <TableCell>
                                {order.products.map((product, index) => (
                                  <Box key={product._id} sx={{ mb: index !== order.products.length - 1 ? 1 : 0 }}>
                                    <Typography sx={{ color: '#000000' }}>{product.name}</Typography>
                                    <Typography variant="caption" sx={{ color: '#000000' }}>{product.quantity} {product.unit} ({product.unitSize} {product.unit})</Typography>
                                  </Box>
                                ))}
                              </TableCell>
                              <TableCell sx={{ textAlign: 'right' }}>
                                <Chip
                                  label={
                                    order.status === 'completed' ? 'Yakunlangan' :
                                    order.status === 'pending' ? 'Kutilmoqda' :
                                    order.status === 'cancelled' ? 'Bekor qilingan' : order.status
                                  }
                                  sx={{
                                    bgcolor: order.status === 'completed' ? 'rgba(34, 197, 94, 0.4)' :
                                              order.status === 'pending' ? 'rgba(255, 193, 7, 0.4)' :
                                              order.status === 'cancelled' ? 'rgba(239, 68, 68, 0.4)' : 'default',
                                    color: '#000000',
                                    border: order.status === 'completed' ? '1px solid rgba(34, 197, 94, 0.6)' :
                                            order.status === 'pending' ? '1px solid rgba(255, 193, 7, 0.6)' :
                                            order.status === 'cancelled' ? '1px solid rgba(239, 68, 68, 0.6)' : 'default',
                                  }}
                                  size="small"
                                />
                              </TableCell>
                              <TableCell sx={{ textAlign: 'right' }}>
                                <Typography sx={{ color: '#00C49F' }}>{formatPrice(order.totalSum)}</Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </TabPanel>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Statistics;