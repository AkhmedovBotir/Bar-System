import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { Toaster, toast } from 'react-hot-toast';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  TablePagination,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Divider,
  Tooltip,
  Tabs,
  Tab,
  Fade,
  useTheme,
  Button,
  Avatar,
} from '@mui/material';
import {
  Download as DownloadIcon,
  Receipt as ReceiptIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import axiosInstance from '../utils/axios';
import { formatPrice } from '../utils/format';

const API_URL = 'http://localhost:5000'; // Backend URL

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

const Orders = () => {
  const theme = useTheme();
  const [orders, setOrders] = useState({});
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, tabValue]);

  const fetchOrders = async () => {
    try {
      const response = await axiosInstance.get(`${API_URL}/api/order-history/completed-orders`);
      if (response.data.success) {
        console.log('Barcha buyurtmalar:', response.data.data);
        setOrders(response.data.data);
      } else {
        throw new Error('Buyurtmalarni yuklashda xatolik yuz berdi');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Buyurtmalarni yuklashda xatolik yuz berdi', { position: 'top-right', duration: 4000 });
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    if (!orders.orders) return;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - today.getDay());
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    let filtered = [];
    switch (tabValue) {
      case 0: // Kunlik
        filtered = orders.orders.filter((order) => {
          const orderDate = new Date(order.createdAt);
          return orderDate >= today;
        });
        console.log('Kunlik buyurtmalar:', filtered);
        break;
      case 1: // Haftalik
        filtered = orders.orders.filter((order) => {
          const orderDate = new Date(order.createdAt);
          return orderDate >= thisWeekStart;
        });
        console.log('Haftalik buyurtmalar:', filtered);
        break;
      case 2: // Oylik
        filtered = orders.orders.filter((order) => {
          const orderDate = new Date(order.createdAt);
          return orderDate >= thisMonthStart;
        });
        console.log('Oylik buyurtmalar:', filtered);
        break;
      default: // Hammasi
        filtered = orders.orders;
        console.log('Barcha buyurtmalar:', filtered);
    }
    setFilteredOrders(filtered);
    setPage(0);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handlePrint = (order) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, 150],
        putOnlyUsedFonts: true,
        floatPrecision: 16,
      });

      doc.setFontSize(14);
      doc.setFont('Helvetica', 'bold');
      doc.text('WINSTRIKE', 40, 10, { align: 'center' });

      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      const date = new Date(order.createdAt).toLocaleString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      doc.text(`Чек №${order.orderId || 'N/A'}`, 5, 20);
      doc.text(`Дата: ${date}`, 5, 25);
      doc.text(`Компьютер: ${order.table || order.computerNumber || 'N/A'}`, 5, 30);
      doc.line(5, 40, 75, 40);

      doc.setFont('Helvetica', 'bold');
      doc.text('Наименование', 5, 45);
      doc.text('Кол-во', 45, 45);
      doc.text('Сумма', 60, 45);
      doc.setFont('Helvetica', 'normal');

      let y = 52;
      if (Array.isArray(order.products)) {
        order.products.forEach((item) => {
          const { name, quantity, price, unitSize, unit } = item;
          const total = quantity * price;
          const unitText = unitSize ? ` ${unitSize}${unit}` : '';
          doc.text(`${name}${unitText}`, 5, y);
          doc.text(`${quantity}`, 47, y);
          doc.text(`${total.toLocaleString()}`, 60, y);
          y += 5;
        });
      }

      doc.line(5, y + 2, 75, y + 2);
      doc.setFont('Helvetica', 'bold');
      doc.text('ИТОГО:', 5, y + 7);
      doc.text(`${order.totalSum.toLocaleString()} сум`, 45, y + 7);
      const statusText = order.status === 'completed' ? 'ОПЛАЧЕНО' : order.status.toUpperCase();
      doc.text(statusText, 40, y + 12, { align: 'center' });

      y += 20;
      doc.setFontSize(8);
      doc.setFont('Helvetica', 'normal');
      doc.text('Спасибо за покупку!', 40, y, { align: 'center' });
      doc.text('WINSTRIKE', 40, y + 3, { align: 'center' });

      doc.save(`check-${order.orderId || order._id}.pdf`);
      toast.success('Чек успешно создан', { position: 'top-right', duration: 4000 });
    } catch (error) {
      console.error('PDF yaratishda xatolik:', error);
      toast.error('Ошибка при создании чека', { position: 'top-right', duration: 4000 });
    }
  };

  const handleDownloadReceipt = (order) => {
    try {
      handlePrint(order);
    } catch (error) {
      console.error('Error downloading receipt:', error);
      toast.error('Ошибка при скачивании чека', { position: 'top-right', duration: 4000 });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return {
          color: '#4caf50',
          backgroundColor: 'rgba(76, 175, 80, 0.4)',
          border: '1px solid rgba(76, 175, 80, 0.6)',
        };
      case 'pending':
        return {
          color: '#ff9800',
          backgroundColor: 'rgba(255, 152, 0, 0.4)',
          border: '1px solid rgba(255, 152, 0, 0.6)',
        };
      case 'cancelled':
        return {
          color: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.4)',
          border: '1px solid rgba(239, 68, 68, 0.6)',
        };
      default:
        return {
          color: theme.palette.text.secondary,
          backgroundColor: theme.palette.action.disabledBackground,
          border: '1px solid rgba(255, 255, 255, 0.3)',
        };
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Bajarildi';
      case 'pending':
        return 'Kutilmoqda';
      case 'cancelled':
        return 'Bekor qilindi';
      default:
        return status;
    }
  };

  const handleOpenModal = (order) => {
    setSelectedOrder(order);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedOrder(null);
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
            Buyurtmalar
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
                fontWeight: 500,
                '&.Mui-selected': { color: '#FFD700' },
              },
            }}
          >
            <Tab label="Kunlik" />
            <Tab label="Haftalik" />
            <Tab label="Oylik" />
            <Tab label="Hammasi" />
          </Tabs>

          <TabPanel value={tabValue} index={tabValue}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress sx={{ color: '#FFD700' }} />
              </Box>
            ) : filteredOrders.length === 0 ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <Typography sx={{ color: '#000000' }}>Buyurtmalar topilmadi</Typography>
              </Box>
            ) : (
              <TableContainer sx={{ borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)', overflow: 'hidden' }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Buyurtma ID</TableCell>
                      <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Sana</TableCell>
                      <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Mahsulotlar</TableCell>
                      <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Status</TableCell>
                      <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Summa</TableCell>
                      <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Amallar</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredOrders
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((order) => (
                        <TableRow
                          key={order._id}
                          sx={{
                            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' },
                            transition: 'all 0.2s',
                          }}
                        >
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Avatar sx={{ bgcolor: 'rgba(255, 215, 0, 0.4)', color: '#000000', width: 36, height: 36, border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                                <ReceiptIcon fontSize="small" />
                              </Avatar>
                              <Typography sx={{ color: '#000000' }}>#{order.orderId}</Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ color: '#000000' }}>{new Date(order.createdAt).toLocaleDateString('uz-UZ')}</Typography>
                            <Typography variant="caption" sx={{ color: '#000000' }}>{new Date(order.createdAt).toLocaleTimeString('uz-UZ')}</Typography>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                              {order.products.map((product, index) => (
                                <Box key={index}>
                                  <Typography sx={{ color: '#000000' }}>{product.name}</Typography>
                                  <Typography variant="caption" sx={{ color: '#000000' }}>
                                    {product.quantity} x {product.unitSize} {product.unit}
                                  </Typography>
                                </Box>
                              ))}
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              label={getStatusText(order.status)}
                              sx={{
                                ...getStatusColor(order.status),
                                fontWeight: 'bold',
                                minWidth: 100,
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Typography sx={{ color: '#00C49F', fontWeight: 'bold' }}>{formatPrice(order.totalSum)}</Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                              <Tooltip title="Ko'rish">
                                <IconButton
                                  onClick={() => handleOpenModal(order)}
                                  sx={{
                                    color: '#FFD700',
                                    '&:hover': { bgcolor: 'rgba(255, 215, 0, 0.2)' },
                                  }}
                                >
                                  <VisibilityIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Chek">
                                <IconButton
                                  onClick={() => handleDownloadReceipt(order)}
                                  sx={{
                                    color: '#FFD700',
                                    '&:hover': { bgcolor: 'rgba(255, 215, 0, 0.2)' },
                                  }}
                                >
                                  <DownloadIcon />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            <TablePagination
              rowsPerPageOptions={[10, 25, 50]}
              component="div"
              count={filteredOrders.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{ color: '#000000' }}
            />
          </TabPanel>
        </Paper>
      </Fade>

      {/* Order Details Modal */}
      <Dialog
        open={openModal}
        onClose={handleCloseModal}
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
        {selectedOrder && (
          <Fade in={openModal} timeout={600}>
            <Box>
              <DialogTitle>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'rgba(255, 215, 0, 0.4)', color: '#000000', width: 40, height: 40, border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                    <ReceiptIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#000000' }}>
                      Buyurtma #{selectedOrder.orderId}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#000000' }}>
                      {new Date(selectedOrder.createdAt).toLocaleString('uz-UZ')}
                    </Typography>
                  </Box>
                </Box>
              </DialogTitle>
              <DialogContent sx={{ mt: 2 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#000000', mb: 1 }}>
                        Buyurtma holati
                      </Typography>
                      <Chip
                        label={getStatusText(selectedOrder.status)}
                        sx={{
                          ...getStatusColor(selectedOrder.status),
                          fontWeight: 'bold',
                          minWidth: 100,
                        }}
                      />
                    </Box>
                    <Divider sx={{ my: 2, bgcolor: 'rgba(255, 255, 255, 0.3)' }} />
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#000000', mb: 2 }}>
                      Mahsulotlar
                    </Typography>
                    <TableContainer sx={{ borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Nomi</TableCell>
                            <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Miqdori</TableCell>
                            <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Narxi</TableCell>
                            <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Jami</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {selectedOrder.products.map((product, index) => (
                            <TableRow key={index} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                              <TableCell>
                                <Typography sx={{ color: '#000000' }}>{product.name}</Typography>
                                <Typography variant="caption" sx={{ color: '#000000' }}>
                                  {product.unitSize} {product.unit}
                                </Typography>
                              </TableCell>
                              <TableCell align="center">
                                <Typography sx={{ color: '#000000' }}>{product.quantity}</Typography>
                              </TableCell>
                              <TableCell align="center">
                                <Typography sx={{ color: '#00C49F' }}>{formatPrice(product.price)}</Typography>
                              </TableCell>
                              <TableCell align="right">
                                <Typography sx={{ color: '#00C49F' }}>{formatPrice(product.price * product.quantity)}</Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                          <TableRow>
                            <TableCell colSpan={3} sx={{ fontWeight: 600, color: '#000000' }}>
                              Jami summa
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600, color: '#00C49F' }}>
                              {formatPrice(selectedOrder.totalSum)}
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Grid>

                  <Grid item xs={12}>
                    <Divider sx={{ my: 2, bgcolor: 'rgba(255, 255, 255, 0.3)' }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#000000' }}>
                          To'lov turi
                        </Typography>
                        <Chip
                          label={selectedOrder.paymentMethod === 'cash' ? 'Naqd' : 'Karta'}
                          sx={{
                            bgcolor: 'rgba(255, 215, 0, 0.4)',
                            color: '#000000',
                            fontWeight: 'bold',
                            mt: 1,
                            border: '1px solid rgba(255, 215, 0, 0.6)',
                          }}
                        />
                      </Box>
                      {selectedOrder.computerNumber && (
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#000000', textAlign: 'right' }}>
                            Kompyuter
                          </Typography>
                          <Chip
                            label={`№${selectedOrder.computerNumber}`}
                            sx={{
                              bgcolor: 'rgba(255, 215, 0, 0.4)',
                              color: '#000000',
                              fontWeight: 'bold',
                              mt: 1,
                              border: '1px solid rgba(255, 215, 0, 0.6)',
                            }}
                          />
                        </Box>
                      )}
                    </Box>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 2 }}>
                <Button
                  onClick={handleCloseModal}
                  sx={{
                    color: '#000000',
                    textTransform: 'none',
                    borderRadius: 2,
                    '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' },
                  }}
                >
                  Yopish
                </Button>
                <Button
                  onClick={() => handleDownloadReceipt(selectedOrder)}
                  startIcon={<DownloadIcon />}
                  sx={{
                    bgcolor: '#FFD700',
                    color: '#000000',
                    textTransform: 'none',
                    borderRadius: 2,
                    '&:hover': { bgcolor: '#ffca28' },
                  }}
                >
                  Chek
                </Button>
              </DialogActions>
            </Box>
          </Fade>
        )}
      </Dialog>
    </Box>
  );
};

export default Orders;