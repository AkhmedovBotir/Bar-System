import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout, getUser } from '../../store/auth';
import { useNavigate } from 'react-router-dom';
import { socketService } from '../../services/socket';
import axios from 'axios';
import BannerSlider from '../../components/BannerSlider';
import { Toaster, toast } from 'react-hot-toast';
import jsPDF from 'jspdf';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Grid,
  Divider,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Chip,
  Fade,
  AppBar,
  Toolbar,
  Avatar,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
} from '@mui/material';
import { Add, Close, Delete, Save, Print, Check, AddCircle, RemoveCircle, DoorBackSharp } from '@mui/icons-material';
import DeleteDialog from '../../components/DeleteDialog'; // Assuming DeleteDialog is in components
import Snackbar from '../../components/Snackbar'; // Assuming Snackbar is in components

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(getUser);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [totalSum, setTotalSum] = useState(0);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState({});
  const [isViewMode, setIsViewMode] = useState(false);
  const [selectedProductName, setSelectedProductName] = useState(null);
  const [productSizes, setProductSizes] = useState([]);
  const [unfinishedOrders, setUnfinishedOrders] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [computerNumber, setComputerNumber] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [uniqueSizes, setUniqueSizes] = useState([]);
  const [selectedSize, setSelectedSize] = useState(null);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [printData, setPrintData] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const handleRemoveProduct = (index) => {
    const newProducts = selectedProducts.filter((_, i) => i !== index);
    setSelectedProducts(newProducts);
    calculateTotalSum(newProducts);
  };

  const calculateTotalSum = (products) => {
    const sum = products.reduce((acc, product) => acc + product.price * product.quantity, 0);
    setTotalSum(sum);
  };

  const handleViewOrder = async (order) => {
    setSelectedOrder(order);
    setSelectedProducts(order.products);
    calculateTotalSum(order.products);
    setIsViewMode(true);
    setComputerNumber(order.computerId || '');
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedProducts([]);
    setTotalSum(0);
    setIsViewMode(false);
    setComputerNumber('');
    setSelectedOrder({});
  };

  const handleAddOrder = () => {
    setSelectedProducts([]);
    setTotalSum(0);
    setIsViewMode(false);
    setComputerNumber('');
    setIsModalOpen(true);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  useEffect(() => {
    if (socketService.socket) {
      socketService.socket.on('product_created', (product) => {
        console.log('Yangi mahsulot:', product);
        setSnackbar({ open: true, message: 'Yangi mahsulot qo\'shildi', severity: 'success' });
      });

      socketService.socket.on('product_updated', (product) => {
        console.log('Yangilangan mahsulot:', product);
        setSnackbar({ open: true, message: 'Mahsulot yangilandi', severity: 'info' });
      });

      socketService.socket.on('product_deleted', (productId) => {
        console.log('O\'chirilgan mahsulot:', productId);
        setSnackbar({ open: true, message: 'Mahsulot o\'chirildi', severity: 'warning' });
      });
    }

    return () => {
      if (socketService.socket) {
        socketService.socket.off('product_created');
        socketService.socket.off('product_updated');
        socketService.socket.off('product_deleted');
      }
    };
  }, []);

  const handleQuantityChange = async (productId, quantity, operation) => {
    try {
      const product = selectedProducts.find((p) => p.productId === productId);
      if (!product) return;

      if (operation === 'add' && quantity >= product.inventory) {
        setSnackbar({ open: true, message: `${product.name} omborda ${product.inventory} ta mavjud`, severity: 'error' });
        return;
      }

      if (operation === 'subtract' && quantity <= 1) {
        const updatedProducts = selectedProducts.filter((p) => p.productId !== productId);
        setSelectedProducts(updatedProducts);
        calculateTotalSum(updatedProducts);
        return;
      }

      const updatedProducts = selectedProducts.map((p) =>
        p.productId === productId
          ? { ...p, quantity: operation === 'add' ? quantity + 1 : quantity - 1 }
          : p
      );

      setSelectedProducts(updatedProducts);
      calculateTotalSum(updatedProducts);
    } catch (error) {
      console.error('Error updating quantity:', error);
      setSnackbar({ open: true, message: 'Mahsulot sonini o\'zgartirishda xatolik', severity: 'error' });
    }
  };

  const handleProductNameSelect = (productName) => {
    setSelectedProductName(productName);
    const sizes = filteredProducts
      .filter((p) => p.name === productName)
      .sort((a, b) => a.unitSize - b.unitSize);
    setProductSizes(sizes);
  };

  const handleAddProduct = (product) => {
    if (!product) return;

    const existingProduct = selectedProducts.find((p) => p.productId === product._id);
    if (existingProduct) {
      if (existingProduct.quantity >= product.inventory) {
        setSnackbar({ open: true, message: `${product.name} omborda ${product.inventory} ta mavjud`, severity: 'error' });
        return;
      }
      const updatedProducts = selectedProducts.map((p) =>
        p.productId === product._id ? { ...p, quantity: p.quantity + 1 } : p
      );
      setSelectedProducts(updatedProducts);
      calculateTotalSum(updatedProducts);
    } else {
      const newProduct = {
        productId: product._id,
        name: product.name,
        quantity: 1,
        price: product.price,
        unit: product.unit,
        unitSize: product.unitSize,
        inventory: product.inventory,
      };
      setSelectedProducts([...selectedProducts, newProduct]);
      calculateTotalSum([...selectedProducts, newProduct]);
    }
    setIsMenuOpen(false);
    setSelectedProductName('');
  };

  const groupedProducts = useMemo(() => {
    if (!filteredProducts || !Array.isArray(filteredProducts)) return [];
    const grouped = filteredProducts.reduce((acc, product) => {
      if (!acc[product.name]) acc[product.name] = [];
      acc[product.name].push(product);
      return acc;
    }, {});
    return Object.entries(grouped).map(([name, products]) => ({
      name,
      products: products.sort((a, b) => a.unitSize - b.unitSize),
    }));
  }, [filteredProducts]);

  useEffect(() => {
    if (selectedSubcategory) {
      const category = categories.find((cat) => cat._id === selectedCategory);
      const subcategory = category?.subcategories.find((sub) => sub._id === selectedSubcategory);
      if (subcategory) {
        const availableProducts = subcategory.products.filter((product) => product.inventory > 0);
        setFilteredProducts(availableProducts);
        setSelectedProduct(null);
        setSelectedSize(null);
      }
    } else {
      setFilteredProducts([]);
      setSelectedProduct(null);
      setSelectedSize(null);
    }
  }, [selectedSubcategory, categories]);

  useEffect(() => {
    if (selectedProduct) {
      const sizes = selectedProduct.variants?.map((variant) => variant.size) || [];
      setUniqueSizes(sizes.sort((a, b) => a - b));
      setSelectedSize(null);
    } else {
      setUniqueSizes([]);
      setSelectedSize(null);
    }
  }, [selectedProduct]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/category/with-products');
        const result = await response.json();
        if (result.success) {
          setCategories(result.data);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
        setSnackbar({ open: true, message: 'Kategoriyalarni yuklashda xatolik', severity: 'error' });
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      const category = categories.find((cat) => cat._id === selectedCategory);
      if (category && category.subcategories.length > 0) {
        setSelectedSubcategory(null);
      }
    } else {
      setSelectedSubcategory(null);
    }
  }, [selectedCategory, categories]);

  const loadDraftOrders = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/draft-order/drafts', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (response.data.success) {
        setUnfinishedOrders(response.data.data);
      }
    } catch (error) {
      console.error('Error loading draft orders:', error);
      setSnackbar({ open: true, message: 'Draft buyurtmalarni yuklashda xatolik', severity: 'error' });
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  const createDraftOrder = async () => {
    try {
      const response = await axios.post(
        'http://localhost:5000/api/draft-order/draft',
        {
          computerId: computerNumber || null,
          products: selectedProducts,
          totalSum,
        },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      if (response.data.success) {
        loadDraftOrders();
        setSnackbar({ open: true, message: 'Draft buyurtma saqlandi', severity: 'success' });
      }
    } catch (error) {
      console.error('Error creating draft order:', error);
      setSnackbar({ open: true, message: 'Draft buyurtma yaratishda xatolik', severity: 'error' });
    }
  };

  const updateDraftOrder = async (orderId) => {
    try {
      if (!selectedProducts.length) {
        setSnackbar({ open: true, message: "Mahsulotlar ro'yxati bo'sh", severity: 'error' });
        return;
      }
      const response = await axios.put(
        `http://localhost:5000/api/draft-order/draft/${orderId}`,
        {
          products: selectedProducts.map((product) => ({
            productId: product.productId,
            name: product.name,
            quantity: product.quantity,
            price: product.price,
            unit: product.unit || 'dona',
            unitSize: product.unitSize || 1,
          })),
          totalSum,
          ...(computerNumber && { computerId: computerNumber, table: computerNumber }),
          timestamp: new Date().toISOString(),
        },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' } }
      );
      if (response.data.success) {
        const updatedOrder = response.data.data;
        setSelectedOrder({ ...updatedOrder, products: updatedOrder.products, seller: updatedOrder.seller, computerId: updatedOrder.computerId });
        loadDraftOrders();
        handleClose();
        setSnackbar({ open: true, message: 'Draft buyurtma yangilandi', severity: 'success' });
      }
    } catch (error) {
      console.error('Error updating draft order:', error);
      const message = error.response?.status === 400
        ? "Mahsulotlar ro'yxati bo'sh"
        : error.response?.status === 401
        ? 'Avtorizatsiya xatosi'
        : error.response?.status === 403
        ? "Ushbu draft buyurtmani yangilash huquqi yo'q"
        : error.response?.status === 404
        ? 'Draft buyurtma topilmadi'
        : error.response?.status === 500
        ? 'Serverda xatolik yuz berdi'
        : error.response?.data?.message || 'Draft buyurtmani yangilashda xatolik';
      setSnackbar({ open: true, message, severity: 'error' });
    }
  };

  const deleteDraftOrder = async () => {
    try {
      const response = await axios.delete(`http://localhost:5000/api/draft-order/draft/${orderToDelete}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (response.data.success) {
        loadDraftOrders();
        handleClose();
        setDeleteDialogOpen(false);
        setSnackbar({ open: true, message: 'Draft buyurtma o\'chirildi', severity: 'success' });
      }
    } catch (error) {
      console.error('Error deleting draft order:', error);
      setSnackbar({ open: true, message: 'Draft buyurtma o\'chirishda xatolik', severity: 'error' });
    }
  };

  const confirmDraftOrder = async (orderId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setSnackbar({ open: true, message: 'Avtorizatsiyadan o\'tilmagan', severity: 'error' });
        return;
      }
      const response = await fetch(`http://localhost:5000/api/draft-order/draft/${orderId}/confirm`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setShowSuccessModal(true);
        setIsModalOpen(false);
        loadDraftOrders();
        setSnackbar({ open: true, message: 'Buyurtma tasdiqlandi', severity: 'success' });
      } else {
        setSnackbar({ open: true, message: data.message || 'Buyurtmani tasdiqlashda xatolik', severity: 'error' });
      }
    } catch (error) {
      console.error('Error confirming draft order:', error);
      setSnackbar({ open: true, message: 'Serverda xatolik yuz berdi', severity: 'error' });
    }
  };

  const handleCloseOrder = async () => {
    try {
      if (selectedProducts.length === 0) {
        setSnackbar({ open: true, message: 'Buyurtmada mahsulotlar yo\'q', severity: 'error' });
        return;
      }
      const invalidProduct = selectedProducts.find((product) => !product.quantity || product.quantity <= 0);
      if (invalidProduct) {
        setSnackbar({ open: true, message: `${invalidProduct.name} soni noto'g'ri`, severity: 'error' });
        return;
      }
      const response = await fetch('http://localhost:5000/api/draft-order/confirm-direct', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          computerId: computerNumber,
          products: selectedProducts.map((product) => ({
            productId: product.productId,
            quantity: product.quantity,
            price: product.price,
            name: product.name,
            unit: product.unit,
            unitSize: product.unitSize,
          })),
          totalSum,
          timestamp: new Date().toISOString(),
          table: computerNumber,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setSelectedOrder({
          orderId: data.data.orderId,
          products: data.data.products,
          totalSum: data.data.totalSum,
          computerId: data.data.computerId,
          createdAt: data.data.createdAt || new Date().toISOString(),
          seller: data.data.seller,
          status: data.data.status || 'completed',
        });
        setShowSuccessModal(true);
        setShowOrderModal(false);
        setSelectedProducts([]);
        setTotalSum(0);
        setComputerNumber('');
        setSnackbar({ open: true, message: 'Buyurtma muvaffaqiyatli tasdiqlandi', severity: 'success' });
      } else {
        setSnackbar({ open: true, message: data.message || 'Buyurtmani tasdiqlashda xatolik', severity: 'error' });
      }
    } catch (error) {
      console.error('Error confirming order:', error);
      setSnackbar({ open: true, message: 'Buyurtmani tasdiqlashda xatolik yuz berdi', severity: 'error' });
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
      const now = new Date();
      const orderDate = order.createdAt ? new Date(order.createdAt) : now;
      const date = orderDate.toLocaleString('uz-UZ', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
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

      if (order.status) {
        const statusText = order.status.toUpperCase() === 'DRAFT' ? "TO'LANGAN" : order.status.toUpperCase();
        doc.text(statusText, 40, y + 17, { align: 'center' });
      }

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
      setShowSuccessModal(false);
    }
  };

  const executePrint = () => {
    if (window.print) {
      window.print();
    } else {
      setSnackbar({ open: true, message: 'Brauzeringiz print funksiyasini qo\'llab-quvvatlamaydi', severity: 'error' });
    }
  };

  const handleSave = async () => {
    try {
      if (selectedProducts.length === 0) {
        setSnackbar({ open: true, message: 'Buyurtmaga mahsulotlar qo\'shing', severity: 'error' });
        return;
      }
      await createDraftOrder();
      setIsModalOpen(false);
      loadDraftOrders();
    } catch (error) {
      console.error('Error saving draft order:', error);
      setSnackbar({ open: true, message: 'Draft buyurtma saqlashda xatolik', severity: 'error' });
    }
  };

  const handleDirectOrder = async () => {
    if (selectedProducts.length === 0) {
      setSnackbar({ open: true, message: 'Iltimos, mahsulotlarni tanlang', severity: 'error' });
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const requestData = {
        computerId: computerNumber?.trim() || 'DEFAULT',
        products: selectedProducts.map((product) => ({
          productId: product.productId,
          name: product.name,
          quantity: product.quantity,
          price: product.price,
          unit: product.unit || 'dona',
          unitSize: product.unitSize || 1,
        })),
        totalSum,
        createdAt: new Date().toISOString(),
        timestamp: new Date().toISOString(),
        table: computerNumber,
        status: "TO'LANGAN",
      };
      const response = await axios.post(
        'http://localhost:5000/api/order-history/direct-order',
        requestData,
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
      );
      if (response.data.success) {
        setSelectedOrder({
          orderId: response.data.data.orderId,
          products: response.data.data.products,
          totalSum: response.data.data.totalSum,
          computerId: response.data.data.computerId,
          createdAt: response.data.data.createdAt || new Date().toISOString(),
          seller: response.data.data.seller,
          status: response.data.data.status || 'completed',
        });
        setShowSuccessModal(true);
        handleClose();
        setSnackbar({ open: true, message: 'Buyurtma muvaffaqiyatli yaratildi', severity: 'success' });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Buyurtma yaratishda xatolik yuz berdi',
        severity: 'error',
      });
    }
  };

  useEffect(() => {
    loadDraftOrders();
  }, []);

  useEffect(() => {
    if (selectedProducts.length > 0) {
      calculateTotalSum(selectedProducts);
    }
  }, [selectedProducts]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e6e9f0 0%, #d1d9e6 100%)',
        py: 4,
        px: { xs: 2, sm: 4, md: 6 },
        pb: '80px',
      }}
    >
      <Toaster />
      <Snackbar
        open={snackbar.open}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />

      {/* Header */}
      <AppBar
        position="static"
        sx={{
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
          borderRadius: '12px',
          mb: 4,
        }}
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, color: '#000000', fontWeight: 600 }}>
            BAR SELLER
          </Typography>
          <Typography variant="h6" sx={{ color: '#000000', mr: 4 }}>
            BUYURTMALAR DOSKASI
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'rgba(255, 215, 0, 0.4)', color: '#000000' }}>
              {user?.name?.[0] || 'L'}
            </Avatar>
            <Typography sx={{ color: '#000000' }}>{user?.name || 'Leziz'}</Typography>
            <Button
              onClick={handleLogout}
              sx={{
                color: '#000000',
                bgcolor: '#FFD700',
                borderRadius: '8px',
                textTransform: 'none',
                '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.2)' },
              }}
            >
              <DoorBackSharp />
              Chiqish
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Banner Slider */}
      <Box sx={{ maxWidth: '1200px', mx: 'auto', mb: 4 }}>
        <BannerSlider />
      </Box>

      {/* Main Content */}
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          {unfinishedOrders.map((order) => (
            <Grid item xs={12} sm={6} md={4} lg={3} xl={2.4} key={order._id}>
              <Fade in timeout={600}>
                <Paper
                  sx={{
                    p: { xs: 2, sm: 3 },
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
                      Buyurtma #{order.orderId || order._id.slice(-6)}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#000000' }}>
                      {formatTime(order.timestamp)}
                    </Typography>
                  </Box>
                  <Box sx={{ flexGrow: 1, mb: 2 }}>
                    {order.products.slice(0, 3).map((product, index) => (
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
                        <Box>
                          <Typography sx={{ color: '#000000' }}>{product.name}</Typography>
                          {product.unitSize && (
                            <Typography variant="caption" sx={{ color: '#000000' }}>
                              {product.unitSize} {product.unit || ''}
                            </Typography>
                          )}
                        </Box>
                        <Typography sx={{ color: '#000000' }}>{product.quantity} ta</Typography>
                      </Box>
                    ))}
                    {order.products.length > 3 && (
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
                      onClick={() => handleViewOrder(order)}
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
          ))}
        </Grid>

        {(!unfinishedOrders || unfinishedOrders.length === 0) && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
            <img src="/empty-cart.svg" alt="Empty Orders" style={{ width: 64, height: 64, opacity: 0.5 }} />
            <Typography sx={{ color: '#000000', mt: 2 }}>Hozircha buyurtmalar yo'q</Typography>
          </Box>
        )}
      </Box>

      {/* Success Modal */}
      <Modal
        open={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Fade in={showSuccessModal} timeout={600}>
          <Paper
            sx={{
              p: 6,
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
              maxWidth: '450px',
              width: '100%',
              textAlign: 'center',
              position: 'relative',
            }}
          >
            <IconButton
              onClick={() => setShowSuccessModal(false)}
              sx={{ position: 'absolute', top: 8, right: 8, color: '#000000' }}
            >
              <Close />
            </IconButton>
            <Box sx={{ mb: 4 }}>
              <Box sx={{ width: 80, height: 80, mx: 'auto', mb: 2 }}>
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M40 73.3333C58.4095 73.3333 73.3333 58.4095 73.3333 40C73.3333 21.5905 58.4095 6.66667 40 6.66667C21.5905 6.66667 6.66667 21.5905 6.66667 40C6.66667 58.4095 21.5905 73.3333 40 73.3333Z"
                    stroke="#00C49F"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M26.6667 41.6667L36.6667 51.6667L53.3334 31.6667"
                    stroke="#00C49F"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Box>
              <Typography variant="h6" sx={{ color: '#000000', fontWeight: 600, mb: 2 }}>
                Buyurtma №{selectedOrder?.orderId} muvaffaqiyatli yopildi
              </Typography>
              <Typography sx={{ color: '#000000', fontSize: '1.25rem' }}>
                Xaridingiz uchun rahmat
              </Typography>
            </Box>
            <Button
              fullWidth
              onClick={() => handlePrint(selectedOrder)}
              startIcon={<Print />}
              sx={{
                bgcolor: '#FFD700',
                color: '#000000',
                borderRadius: '8px',
                textTransform: 'none',
                py: 1.5,
                '&:hover': { bgcolor: '#ffca28' },
              }}
            >
              Chek chiqarish
            </Button>
          </Paper>
        </Fade>
      </Modal>

      {/* Print Modal */}
      <Modal
        open={printModalOpen}
        onClose={() => {
          setPrintModalOpen(false);
          setShowSuccessModal(false);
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
                Chek №{selectedOrder?.orderId || 'N/A'}
              </Typography>
              <IconButton
                onClick={() => {
                  setPrintModalOpen(false);
                  setShowSuccessModal(false);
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

      {/* Order Modal */}
      <Modal
        open={isModalOpen}
        onClose={handleClose}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 2, sm: 4 } }}
      >
        <Fade in={isModalOpen} timeout={600}>
          <Paper
            sx={{
              p: 0,
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
              width: '100%',
              maxWidth: '900px',
              height: { xs: '90vh', sm: 'auto' },
              minHeight: { xs: '90vh', sm: '600px' },
              maxHeight: { xs: '90vh', sm: '80vh' },
              overflow: 'auto',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {isViewMode && (
              <Box sx={{ p: 4, borderBottom: '1px solid rgba(255, 255, 255, 0.3)' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6" sx={{ color: '#000000', fontWeight: 600 }}>
                    Buyurtma #{selectedOrder.orderId || (selectedOrder._id && selectedOrder._id.slice(-6))}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#000000' }}>
                    {selectedOrder.timestamp && formatTime(selectedOrder.timestamp)}
                  </Typography>
                </Box>
              </Box>
            )}
            <Box sx={{ flexGrow: 1, p: 4, overflowY: 'auto' }}>
              {selectedProducts.length === 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <img src="/empty-cart.svg" alt="Empty Cart" style={{ width: 64, height: 64, opacity: 0.5 }} />
                  <Typography sx={{ color: '#000000', mt: 2, fontSize: '1.125rem' }}>
                    Bu yerda hali hech narsa yo'q
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <TableContainer sx={{ borderRadius: '12px', background: 'rgba(255, 255, 255, 0.25)', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>№</TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold' }}>Mahsulot nomi</TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'center' }}>Miqdori</TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Narxi</TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}>Jami</TableCell>
                          <TableCell sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: '#000000', fontWeight: 'bold', textAlign: 'right' }}></TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedProducts.map((product, index) => (
                          <TableRow key={index} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                            <TableCell sx={{ color: '#000000' }}>{index + 1}</TableCell>
                            <TableCell sx={{ color: '#000000' }}>
                              {product.name}
                              {product.unitSize && (
                                <Typography variant="caption" sx={{ color: '#000000', ml: 1 }}>
                                  ({product.unitSize})
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                                <IconButton
                                  onClick={() => handleQuantityChange(product.productId, product.quantity, 'subtract')}
                                  sx={{ color: '#000000' }}
                                >
                                  <RemoveCircle />
                                </IconButton>
                                <Typography sx={{ color: '#000000' }}>{product.quantity} ta</Typography>
                                <IconButton
                                  disabled={product.quantity >= product.inventory}
                                  onClick={() => handleQuantityChange(product.productId, product.quantity, 'add')}
                                  sx={{ color: product.quantity >= product.inventory ? 'grey.500' : '#000000' }}
                                >
                                  <AddCircle />
                                </IconButton>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ color: '#000000', textAlign: 'right' }}>
                              {product.price.toLocaleString()} so'm
                            </TableCell>
                            <TableCell sx={{ color: '#00C49F', fontWeight: 'bold', textAlign: 'right' }}>
                              {(product.price * product.quantity).toLocaleString()} so'm
                            </TableCell>
                            <TableCell sx={{ textAlign: 'right' }}>
                              <IconButton
                                onClick={() => handleRemoveProduct(index)}
                                sx={{ color: '#ef4444', '&:hover': { color: '#dc2626' } }}
                              >
                                <Delete />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  <Divider sx={{ my: 3, bgcolor: 'rgba(255, 255, 255, 0.3)' }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" sx={{ color: '#000000' }}>Jami</Typography>
                    <Typography variant="h6" sx={{ color: '#00C49F', fontWeight: 600 }}>
                      {totalSum.toLocaleString()} so'm
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 3 }}>
                    <Typography sx={{ color: '#000000' }}>Kompyuter raqami:</Typography>
                    <TextField
                      value={computerNumber}
                      onChange={(e) => setComputerNumber(e.target.value)}
                      placeholder="№"
                      size="small"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          background: 'rgba(255, 255, 255, 0.9)',
                          '&:hover fieldset': { borderColor: '#FFD700' },
                          '&.Mui-focused fieldset': { borderColor: '#FFD700' },
                        },
                        '& .MuiInputBase-input': { color: '#000000' },
                        width: 80,
                      }}
                    />
                  </Box>
                </Box>
              )}
            </Box>
            <Box sx={{ p: 4, borderTop: '1px solid rgba(255, 255, 255, 0.3)', display: 'flex', gap: 2, justifyContent: 'center' }}>
              <Button
                onClick={() => {
                  setIsMenuOpen(true);
                  setSelectedCategory(null);
                  setSelectedSubcategory(null);
                }}
                startIcon={<Add />}
                sx={{
                  bgcolor: '#4caf50',
                  color: '#000000',
                  borderRadius: '8px',
                  textTransform: 'none',
                  px: 3,
                  '&:hover': { bgcolor: '#43A047' },
                }}
              >
                Mahsulot qo'shish
              </Button>
              <Button
                onClick={() => (isViewMode ? updateDraftOrder(selectedOrder._id) : handleSave())}
                startIcon={<Save />}
                sx={{
                  bgcolor: '#FFD700',
                  color: '#000000',
                  borderRadius: '8px',
                  textTransform: 'none',
                  px: 3,
                  '&:hover': { bgcolor: '#ffca28' },
                }}
              >
                Saqlash
              </Button>
              {!isViewMode && (
                <Button
                  onClick={handleDirectOrder}
                  startIcon={<Check />}
                  sx={{
                    bgcolor: '#ef4444',
                    color: '#000000',
                    borderRadius: '8px',
                    textTransform: 'none',
                    px: 3,
                    '&:hover': { bgcolor: '#dc2626' },
                  }}
                >
                  Hisobni yopish
                </Button>
              )}
              {isViewMode && (
                <Button
                  onClick={() => {
                    if (!selectedOrder?._id) {
                      setSnackbar({ open: true, message: 'Buyurtma topilmadi', severity: 'error' });
                      return;
                    }
                    confirmDraftOrder(selectedOrder._id);
                  }}
                  startIcon={<Check />}
                  sx={{
                    bgcolor: '#ef4444',
                    color: '#000000',
                    borderRadius: '8px',
                    textTransform: 'none',
                    px: 3,
                    '&:hover': { bgcolor: '#dc2626' },
                  }}
                >
                  Hisobni yopish
                </Button>
              )}
              {isViewMode && (
                <Button
                  onClick={() => {
                    setOrderToDelete(selectedOrder._id);
                    setDeleteDialogOpen(true);
                  }}
                  startIcon={<Delete />}
                  sx={{
                    bgcolor: '#FF5252',
                    color: '#000000',
                    borderRadius: '8px',
                    textTransform: 'none',
                    px: 3,
                    '&:hover': { bgcolor: '#FF1744' },
                  }}
                >
                  O'chirish
                </Button>
              )}
            </Box>
          </Paper>
        </Fade>
      </Modal>

      {/* Delete Dialog */}
      <DeleteDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={deleteDraftOrder}
        loading={false}
        title="Draft buyurtmani o'chirish"
        description="Bu draft buyurtmani o'chirishni xohlaysizmi? Bu amalni orqaga qaytarib bo'lmaydi."
      />

      {/* Order Details Modal */}
      <Modal
        open={showOrderModal && selectedOrder}
        onClose={() => setShowOrderModal(false)}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Fade in={showOrderModal} timeout={600}>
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
                Buyurtma #{selectedOrder.id}
              </Typography>
              <IconButton onClick={() => setShowOrderModal(false)} sx={{ color: '#000000' }}>
                <Close />
              </IconButton>
            </Box>
            <Box sx={{ mb: 4 }}>
              {selectedOrder?.products?.map((product, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderBottom: '1px dashed rgba(255, 255, 255, 0.3)',
                    py: 2,
                  }}
                >
                  <Typography sx={{ color: '#000000' }}>{product.name}</Typography>
                  <Typography sx={{ color: '#000000' }}>{product.quantity} ta</Typography>
                </Box>
              ))}
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
              <Typography sx={{ color: '#000000', fontWeight: 600 }}>Jami:</Typography>
              <Typography sx={{ color: '#00C49F', fontWeight: 600 }}>
                {selectedOrder?.totalSum?.toLocaleString() || 0} so'm
              </Typography>
            </Box>
            <Box sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography sx={{ color: '#000000' }}>Kompyuter:</Typography>
                <Typography sx={{ color: '#000000', fontWeight: 600 }}>#{selectedOrder?.computerNumber || 'N/A'}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography sx={{ color: '#000000' }}>Vaqt:</Typography>
                <Typography sx={{ color: '#000000', fontWeight: 600 }}>{selectedOrder?.timestamp || 'N/A'}</Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                fullWidth
                onClick={() => setShowOrderModal(false)}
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
                Chop etish
              </Button>
            </Box>
          </Paper>
        </Fade>
      </Modal>

      {/* Menu Modal */}
      <Modal
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 2, sm: 4 } }}
      >
        <Fade in={isMenuOpen} timeout={600}>
          <Paper
            sx={{
              p: { xs: 2, sm: 4 },
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
              width: '100%',
              maxWidth: '1200px',
              minHeight: { xs: '80vh', sm: '700px' },
              maxHeight: { xs: '90vh', sm: '80vh' },
              overflow: 'auto'
            }}
          >
            <Grid container spacing={2}>
              {/* Categories */}
              <Grid item xs={12} sm={6} md={3}>
                <Typography sx={{ color: '#FFD700', fontWeight: 600, mb: 2 }}>Kategoriyalar</Typography>
                <Box sx={{ maxHeight: { xs: '200px', sm: '500px' }, overflowY: 'auto', pr: 1 }}>
                  {categories.map((category) => (
                    <Button
                      key={category._id}
                      fullWidth
                      onClick={() => setSelectedCategory(category._id)}
                      sx={{
                        justifyContent: 'flex-start',
                        color: selectedCategory === category._id ? '#000000' : '#000000',
                        bgcolor: selectedCategory === category._id ? 'rgba(255, 215, 0, 0.4)' : 'transparent',
                        borderRadius: '8px',
                        textTransform: 'none',
                        py: 1.5,
                        mb: 1,
                        '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' },
                      }}
                    >
                      {category.name}
                    </Button>
                  ))}
                </Box>
              </Grid>
              {/* Subcategories */}
              <Grid item xs={12} sm={6} md={3}>
                <Typography sx={{ color: '#FFD700', fontWeight: 600, mb: 2 }}>Subkategoriyalar</Typography>
                <Box sx={{ maxHeight: { xs: '200px', sm: '500px' }, overflowY: 'auto', pr: 1 }}>
                  {selectedCategory ? (
                    categories
                      .find((cat) => cat._id === selectedCategory)
                      ?.subcategories.map((subcategory) => (
                        <Button
                          key={subcategory._id}
                          fullWidth
                          onClick={() => setSelectedSubcategory(subcategory._id)}
                          sx={{
                            justifyContent: 'flex-start',
                            color: selectedSubcategory === subcategory._id ? '#000000' : '#000000',
                            bgcolor: selectedSubcategory === subcategory._id ? 'rgba(255, 215, 0, 0.4)' : 'transparent',
                            borderRadius: '8px',
                            textTransform: 'none',
                            py: 1.5,
                            mb: 1,
                            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' },
                          }}
                        >
                          {subcategory.name}
                        </Button>
                      ))
                  ) : (
                    <Typography sx={{ color: '#000000' }}>Kategoriyani tanlang</Typography>
                  )}
                </Box>
              </Grid>
              {/* Product Names */}
              <Grid item xs={12} sm={6} md={3}>
                <Typography sx={{ color: '#FFD700', fontWeight: 600, mb: 2 }}>Mahsulotlar</Typography>
                <Box sx={{ maxHeight: { xs: '200px', sm: '500px' }, overflowY: 'auto', pr: 1 }}>
                  {selectedSubcategory ? (
                    groupedProducts.map(({ name }) => (
                      <Button
                        key={name}
                        fullWidth
                        onClick={() => handleProductNameSelect(name)}
                        sx={{
                          justifyContent: 'flex-start',
                          color: selectedProductName === name ? '#000000' : '#000000',
                          bgcolor: selectedProductName === name ? 'rgba(255, 215, 0, 0.4)' : 'transparent',
                          borderRadius: '8px',
                          textTransform: 'none',
                          py: 1.5,
                          mb: 1,
                          '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' },
                        }}
                      >
                        {name}
                      </Button>
                    ))
                  ) : (
                    <Typography sx={{ color: '#000000' }}>Subkategoriyani tanlang</Typography>
                  )}
                </Box>
              </Grid>
              {/* Product Sizes */}
              <Grid item xs={12} sm={6} md={3}>
                <Typography sx={{ color: '#FFD700', fontWeight: 600, mb: 2 }}>Hajm</Typography>
                <Box sx={{ maxHeight: { xs: '200px', sm: '500px' }, overflowY: 'auto', pr: 1 }}>
                  {selectedProductName && selectedSubcategory ? (
                    productSizes.map((product) => (
                      <Button
                        key={product._id}
                        fullWidth
                        onClick={() => handleAddProduct(product)}
                        sx={{
                          justifyContent: 'space-between',
                          color: '#000000',
                          borderRadius: '8px',
                          textTransform: 'none',
                          py: 1.5,
                          mb: 1,
                          '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' },
                        }}
                      >
                        <Typography sx={{ color: '#000000' }}>
                          {product.unitSize} {product.unit}
                        </Typography>
                        <Typography sx={{ color: '#00C49F', fontWeight: 600 }}>
                          {product.price.toLocaleString()} so'm
                        </Typography>
                      </Button>
                    ))
                  ) : (
                    <Typography sx={{ color: '#000000' }}>Mahsulotni tanlang</Typography>
                  )}
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Fade>
      </Modal>

      {/* Fixed Bottom Bar */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          bgcolor: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 -4px 10px rgba(0, 0, 0, 0.1)',
          py: 2,
          display: 'flex',
          justifyContent: 'center',
          gap: 4,
        }}
      >
        <Button
          onClick={handleAddOrder}
          startIcon={<Add />}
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
          Buyurtma qo'shish
        </Button>
        <Button
          onClick={() => navigate('/orders')}
          sx={{
            color: '#000000',
            borderRadius: '8px',
            textTransform: 'none',
            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' },
          }}
        >
          Buyurtmalar tarixi
        </Button>
      </Box>
    </Box>
  );
};

export default Dashboard;
