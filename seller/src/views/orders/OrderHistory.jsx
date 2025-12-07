import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getUser } from '../../store/auth';
import { jsPDF } from 'jspdf';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Grid,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Fade,
  AppBar,
  Toolbar,
  Avatar,
  CircularProgress,
  Pagination as MuiPagination,
  Pagination as MuiPaginationItem,
} from '@mui/material';
import { Close, Print, ArrowLeft, ArrowRight, ArrowBack } from '@mui/icons-material';
import Snackbar from '../../components/Snackbar'; // Assuming Snackbar is in components

const OrderHistory = () => {
  const navigate = useNavigate();
  const user = useSelector(getUser);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [printData, setPrintData] = useState(null);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pages: 1,
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const token = localStorage.getItem('token');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const endDate = new Date();
      endDate.setHours(23, 59, 59, 999);
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      startDate.setHours(0, 0, 0, 0);

      const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      const params = new URLSearchParams({
        page: pagination.page,
        limit: 20,
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
      });

      const response = await fetch(
        `http://localhost:5000/api/order-history?${params}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setOrders(data.data.orders);
        setPagination(data.data.pagination);
      } else {
        setSnackbar({ open: true, message: data.message || 'Buyurtmalar tarixini yuklashda xatolik', severity: 'error' });
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      setSnackbar({ open: true, message: 'Buyurtmalar tarixini yuklashda xatolik', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/order-history/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setSelectedOrder(data.data);
      } else {
        setSnackbar({ open: true, message: data.message || 'Buyurtma ma\'lumotlarini yuklashda xatolik', severity: 'error' });
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
      setSnackbar({ open: true, message: 'Buyurtma ma\'lumotlarini yuklashda xatolik', severity: 'error' });
    }
  };

  const generatePDF = (order) => {
    try {
      const headerHeight = 50;
      const productsHeight = (order?.products?.length || 0) * 5;
      const footerHeight = 60;
      const totalHeight = headerHeight + productsHeight + footerHeight;

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, Math.max(totalHeight, 150)],
        putOnlyUsedFonts: true,
        floatPrecision: 16,
      });

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.line(5, 5, 75, 5);
      doc.text('WINSTRIKE', 40, 15, { align: 'center' });
      doc.line(5, 20, 75, 20);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const date = new Date(order.createdAt).toLocaleString('uz-UZ', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).replace(',', '');

      doc.text(`Chek №${order.orderId || 'N/A'}`, 5, 25);
      doc.text(`Sana: ${date}`, 5, 30);
      doc.text(`Kompyuter: ${order.computerId || 'N/A'}`, 5, 35);
      doc.text(`Sotuvchi: ${user?.name || 'N/A'}`, 5, 40);
      doc.line(5, 45, 75, 45);

      doc.setFont('helvetica', 'bold');
      doc.text('Nomi', 5, 50);
      doc.text('Soni', 45, 50);
      doc.text('Summa', 60, 50);
      doc.setFont('helvetica', 'normal');

      let y = 57;
      if (Array.isArray(order?.products)) {
        order.products.forEach((item) => {
          const name = item?.name || 'Nomsiz mahsulot';
          const quantity = item?.quantity || 0;
          const price = item?.price || 0;
          const total = quantity * price;
          const unit = item?.unit ? ` (${item.unit})` : '';
          doc.text(`${name}${unit}`, 5, y);
          doc.text(`${quantity}`, 47, y);
          doc.text(`${total.toLocaleString()}`, 60, y);
          y += 5;
        });
      }

      doc.line(5, y + 2, 75, y + 2);
      doc.setFont('helvetica', 'bold');
      doc.text('Jami:', 5, y + 7);
      doc.text(`${order.totalSum.toLocaleString()} so'm`, 45, y + 7);

      const statusText = order.status === 'completed' ? "TO'LANGAN" : order.status.toUpperCase();
      doc.text(statusText, 40, y + 17, { align: 'center' });

      y += 25;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('Xaridingiz uchun rahmat!', 40, y, { align: 'center' });
      doc.text('WINSTRIKE', 40, y + 3, { align: 'center' });

      return doc;
    } catch (error) {
      console.error('Error generating PDF:', error);
      setSnackbar({ open: true, message: 'Chek yaratishda xatolik yuz berdi', severity: 'error' });
      return null;
    }
  };

  const handlePrint = (order) => {
    const doc = generatePDF(order);
    if (doc) {
      const blob = new Blob([doc.output('blob')], { type: 'application/pdf' });
      setPdfBlob(blob);
      const pdfData = doc.output('datauristring');
      setPrintData(pdfData);
      setPrintModalOpen(true);
      setSelectedOrder(order);
    }
  };

  const downloadPDF = () => {
    if (pdfBlob && selectedOrder) {
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `check-${selectedOrder.orderId || selectedOrder._id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setPrintModalOpen(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [pagination.page]);

  const handlePageChange = (event, newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setPagination((prev) => ({ ...prev, page: newPage }));
    }
  };

  // Condensed pagination items
  const getPaginationItems = () => {
    const maxPagesToShow = 5;
    const pages = [];
    const currentPage = pagination.page;
    const totalPages = pagination.pages;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1); // First page
      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);

      if (currentPage <= 3) {
        endPage = 4;
      } else if (currentPage >= totalPages - 2) {
        startPage = totalPages - 3;
      }

      if (startPage > 2) {
        pages.push('...');
      }

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      if (endPage < totalPages - 1) {
        pages.push('...');
      }

      pages.push(totalPages); // Last page
    }

    return pages;
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e6e9f0 0%, #d1d9e6 100%)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'auto',
      }}
    >
      <Snackbar
        open={snackbar.open}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />

      {/* Main Content */}
      <Box
        sx={{
          flexGrow: 1,
          px: { xs: 2, sm: 4, md: 6 },
          py: 4,
          pt: 10,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box sx={{ maxWidth: '1200px', flexGrow: 1 }}>
          <Typography variant="h5" sx={{ color: '#000000', textAlign: 'center', fontWeight: 600, mb: 4 }}>
            Buyurtmalar Tarixi
          </Typography>
          <Grid container spacing={3}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', py: 8 }}>
                <CircularProgress sx={{ color: '#FFD700' }} />
                <Typography sx={{ color: '#000000', ml: 2 }}>Yuklanmoqda...</Typography>
              </Box>
            ) : !Array.isArray(orders) || orders.length === 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', py: 8 }}>
                <img src="/empty-cart.svg" alt="Empty Orders" style={{ width: 64, height: 64, opacity: 0.5 }} />
                <Typography sx={{ color: '#000000', mt: 2 }}>Buyurtmalar tarixi bo‘sh</Typography>
              </Box>
            ) : (
              orders.map((order) => (
                <Grid item xs={12} sm={6} md={4} lg={2.4} key={order?._id || Math.random()}>
                  <Fade in timeout={600}>
                    <Paper
                      sx={{
                        p: 3,
                        borderRadius: '12px',
                        background: 'rgba(255, 255, 255, 0.25)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
                        },
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography sx={{ fontWeight: 600, color: '#000000' }}>
                          Buyurtma #{order?.orderId || 'N/A'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#000000' }}>
                          {order?.createdAt
                            ? new Date(order.createdAt).toLocaleString('ru-RU', {
                                day: 'numeric',
                                month: 'long',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Sana mavjud emas'}
                        </Typography>
                      </Box>
                      <Box sx={{ flexGrow: 1, mb: 2 }}>
                        {Array.isArray(order?.products) &&
                          order.products.slice(0, 3).map((item, index) => {
                            const productName = item?.productId?.name || item?.name || 'Nomsiz mahsulot';
                            const quantity = item?.quantity || 0;
                            return (
                              <Box
                                key={index}
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  borderBottom: '1px dashed rgba(255, 255, 255, 0.3)',
                                  pb: 1,
                                  mb: 1,
                                }}
                              >
                                <Typography sx={{ color: '#000000' }}>{productName}</Typography>
                                <Typography sx={{ color: '#000000' }}>{quantity} ta</Typography>
                              </Box>
                            );
                          })}
                        {Array.isArray(order?.products) && order.products.length > 3 && (
                          <Typography sx={{ color: '#000000', textAlign: 'center', fontSize: '0.875rem' }}>
                            Yana {order.products.length - 3} ta mahsulot
                          </Typography>
                        )}
                      </Box>
                      <Box sx={{ mt: 'auto' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                          <Typography sx={{ color: '#000000' }}>Jami:</Typography>
                          <Typography sx={{ color: '#00C49F', fontWeight: 600 }}>
                            {order.totalSum.toLocaleString()} so'm
                          </Typography>
                        </Box>
                        <Button
                          fullWidth
                          onClick={() => fetchOrderDetails(order._id)}
                          sx={{
                            color: '#FFD700',
                            borderRadius: '8px',
                            textTransform: 'none',
                            '&:hover': { bgcolor: 'rgba(255, 215, 0, 0.2)' },
                          }}
                        >
                          Barchasini ko'rish
                        </Button>
                      </Box>
                    </Paper>
                  </Fade>
                </Grid>
              ))
            )}
          </Grid>

          {/* Pagination */}
          {!loading && Array.isArray(orders) && orders.length > 0 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6, mb: 4 }}>
              <MuiPagination
                count={pagination.pages}
                page={pagination.page}
                onChange={handlePageChange}
                sx={{
                  '& .MuiPaginationItem-root': {
                    color: '#000000',
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.2)' },
                  },
                  '& .Mui-selected': {
                    bgcolor: '#FFD700',
                    color: '#000000',
                    '&:hover': { bgcolor: '#ffca28' },
                  },
                  '& .MuiPaginationItem-ellipsis': {
                    color: '#000000',
                    bgcolor: 'transparent',
                  },
                }}
                renderItem={(item) => (
                  <MuiPaginationItem
                    {...item}
                    components={{
                      previous: ArrowLeft,
                      next: ArrowRight,
                    }}
                    disabled={item.type === 'previous' ? pagination.page === 1 : item.type === 'next' ? pagination.page === pagination.pages : false}
                    sx={{
                      ...(item.type === 'ellipsis' && {
                        pointerEvents: 'none',
                        cursor: 'default',
                      }),
                    }}
                  />
                )}
              />
            </Box>
          )}
        </Box>
      </Box>

      {/* Order Details Modal */}
      <Modal
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Fade in={!!selectedOrder} timeout={600}>
          <Paper
            sx={{
              p: 4,
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
              maxWidth: '500px',
              width: '100%',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Typography variant="h6" sx={{ color: '#000000', fontWeight: 600 }}>
                Buyurtma #{selectedOrder?.orderId || 'N/A'}
              </Typography>
              <IconButton onClick={() => setSelectedOrder(null)} sx={{ color: '#000000' }}>
                <Close />
              </IconButton>
            </Box>
            <Box sx={{ mb: 4 }}>
              <TableContainer sx={{ borderRadius: '8px', background: 'rgba(255, 255, 255, 0.25)', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Mahsulot</TableCell>
                      <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Miqdori</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Array.isArray(selectedOrder?.products) &&
                      selectedOrder.products.map((item, index) => {
                        const productName = item?.productId?.name || item?.name || 'Nomsiz mahsulot';
                        const quantity = item?.quantity || 0;
                        return (
                          <TableRow key={index} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                            <TableCell sx={{ color: '#000000' }}>{productName}</TableCell>
                            <TableCell sx={{ color: '#000000', textAlign: 'right' }}>{quantity} ta</TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
              <Typography sx={{ color: '#000000', fontWeight: 600 }}>Jami:</Typography>
              <Typography sx={{ color: '#00C49F', fontWeight: 600 }}>
                {selectedOrder?.totalSum?.toLocaleString() || 0} so'm
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                fullWidth
                onClick={() => setSelectedOrder(null)}
                sx={{
                  color: '#000000',
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  textTransform: 'none',
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.2)' },
                }}
              >
                Yopish
              </Button>
              <Button
                fullWidth
                onClick={() => handlePrint(selectedOrder)}
                startIcon={<Print />}
                sx={{
                  bgcolor: '#FFD700',
                  color: '#000000',
                  borderRadius: '8px',
                  textTransform: 'none',
                  '&:hover': { bgcolor: '#ffca28' },
                }}
              >
                Chek chiqarish
              </Button>
            </Box>
          </Paper>
        </Fade>
      </Modal>

      {/* Print Modal */}
      <Modal
        open={printModalOpen}
        onClose={() => {
          setPrintModalOpen(false);
          setPrintData(null);
          setPdfBlob(null);
        }}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Fade in={printModalOpen} timeout={600}>
          <Paper
            sx={{
              p: 4,
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
              maxWidth: '500px',
              width: '100%',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
              <Typography variant="h6" sx={{ color: '#000000', fontWeight: 600 }}>
                Chek #{selectedOrder?.orderId || 'N/A'}
              </Typography>
              <IconButton
                onClick={() => {
                  setPrintModalOpen(false);
                  setPrintData(null);
                  setPdfBlob(null);
                }}
                sx={{ color: '#000000' }}
              >
                <Close />
              </IconButton>
            </Box>
            <Box sx={{ height: '350px', mb: 4, borderRadius: '12px', overflow: 'hidden' }}>
              <iframe src={printData} style={{ width: '100%', height: '100%', border: 'none' }} title="Chek" />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Button
                onClick={downloadPDF}
                startIcon={<Print />}
                sx={{
                  bgcolor: '#FFD700',
                  color: '#000000',
                  borderRadius: '8px',
                  textTransform: 'none',
                  px: 4,
                  py: 1.5,
                  '&:hover': { bgcolor: '#ffca28' },
                }}
              >
                Yuklab olish
              </Button>
            </Box>
          </Paper>
        </Fade>
      </Modal>

      {/* Fixed Bottom Bar */}
      <Box
        sx={{
          position: 'sticky',
          bottom: 0,
          bgcolor: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 -4px 10px rgba(0, 0, 0, 0.1)',
          py: 2,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 10,
        }}
      >
        <Button
          onClick={() => navigate('/')}
          startIcon={<ArrowBack />}
          sx={{
            bgcolor: '#D32F2F',
            color: '#000000',
            borderRadius: '8px',
            textTransform: 'none',
            px: 4,
            py: 1.5,
            '&:hover': { bgcolor: '#C62828' },
          }}
        >
          Orqaga
        </Button>
      </Box>
    </Box>
  );
};

export default OrderHistory;
