import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TablePagination,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Card,
  CardContent,
  Divider,
  Fade,
  useTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import { LoadingButton } from '@mui/lab';
import DeleteDialog from '../components/DeleteDialog';
import Snackbar from '../components/Snackbar';

const Products = () => {
  const theme = useTheme();
  const [products, setProducts] = useState({ items: [], total: 0 });
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [openDialog, setOpenDialog] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedViewProduct, setSelectedViewProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    subcategory: '',
    price: '',
    unit: 'dona',
    unitSize: '',
    inventory: '',
    quantity: '',
  });
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    name: '',
    category: '',
    subcategory: '',
  });
  const [filterCategory, setFilterCategory] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        orderBy: orderBy,
        order: order,
        ...(filters.name && { search: filters.name }),
        ...(filters.category && { category: filters.category }),
        ...(filters.subcategory && { subcategory: filters.subcategory }),
      };

      const [categoriesResponse, productsResponse] = await Promise.all([
        axios.get('http://localhost:5000/api/category', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('http://localhost:5000/api/product', {
          headers: { Authorization: `Bearer ${token}` },
          params,
        }),
      ]);

      if (productsResponse.data.success) {
        const productsData = productsResponse.data.data;
        const categories = categoriesResponse.data || [];
        const productsWithSubcategories = {
          ...productsData,
          items: productsData.items.map((product) => {
            const category = categories.find((cat) => cat._id === product.category?._id);
            const subcategory = category?.subcategories?.find(
              (sub) => sub._id === product.subcategory
            );
            return {
              ...product,
              subcategoryName: subcategory?.name || '-',
            };
          }),
        };
        setProducts(productsWithSubcategories);
        setCategories(categories);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Mahsulotlarni yuklashda xatolik',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, rowsPerPage, orderBy, order, filters]);

  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;
    const category = categories.find((cat) => cat._id === categoryId);
    setSelectedCategory(category);
    setSelectedSubcategory(null);
    setFormData({
      ...formData,
      category: categoryId,
      subcategory: '',
    });
  };

  const handleSubcategoryChange = (e) => {
    const subcategoryId = e.target.value;
    const subcategory = selectedCategory?.subcategories.find(
      (sub) => sub._id === subcategoryId
    );
    setSelectedSubcategory(subcategory);
    setFormData({
      ...formData,
      subcategory: subcategoryId,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const productData = {
        name: formData.name.trim(),
        category: formData.category,
        subcategory: formData.subcategory,
        price: Number(formData.price),
        unit: formData.unit,
        unitSize: formData.unit === 'dona' ? null : Number(formData.unitSize),
        inventory: Number(formData.quantity),
      };

      const response = await axios({
        method: selectedProduct ? 'PUT' : 'POST',
        url: selectedProduct
          ? `http://localhost:5000/api/product/${selectedProduct._id}`
          : 'http://localhost:5000/api/product',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        data: productData,
      });

      if (response.data.success) {
        setSnackbar({
          open: true,
          message: selectedProduct
            ? 'Mahsulot muvaffaqiyatli yangilandi'
            : 'Mahsulot muvaffaqiyatli qo\'shildi',
          severity: 'success',
        });
        handleCloseDialog();
        fetchProducts();
      }
    } catch (error) {
      console.error('Error submitting product:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Mahsulotni saqlashda xatolik',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const resetFormData = () => {
    setFormData({
      name: '',
      category: '',
      subcategory: '',
      price: '',
      unit: 'dona',
      unitSize: '',
      inventory: '',
      quantity: '',
    });
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

  const handleCloseDialog = () => {
    setSelectedProduct(null);
    resetFormData();
    setOpenDialog(false);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    const category = categories.find((cat) => cat._id === product.category?._id);
    setSelectedCategory(category);
    const subcategory = category?.subcategories.find(
      (sub) => sub._id === product.subcategory?._id
    );
    setSelectedSubcategory(subcategory);
    setFormData({
      name: product.name,
      category: product.category?._id || '',
      subcategory: product.subcategory?._id || '',
      price: product.price || '',
      unit: product.unit || 'dona',
      unitSize: product.unitSize || '',
      inventory: product.inventory || '',
      quantity: product.inventory || '',
    });
    setOpenDialog(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `http://localhost:5000/api/product/${selectedProduct._id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setSnackbar({
          open: true,
          message: response.data.message,
          severity: 'success',
        });
        setDeleteDialogOpen(false);
        fetchProducts();
      }
    } catch (error) {
      console.error('Error:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Xatolik yuz berdi',
        severity: 'error',
      });
    }
  };

  const handleDeleteClick = (product) => {
    setSelectedProduct(product);
    setDeleteDialogOpen(true);
  };

  const handleViewProduct = (product) => {
    const subcategory = categories
      .find((cat) => cat._id === product.category._id)
      ?.subcategories.find((sub) => sub._id === product.subcategory);
    setSelectedViewProduct({
      ...product,
      subcategory: subcategory
        ? { _id: subcategory._id, name: subcategory.name }
        : null,
    });
    setViewDialogOpen(true);
  };

  const handleCloseViewDialog = () => {
    setSelectedViewProduct(null);
    setViewDialogOpen(false);
  };

  const handleUnitChange = (e) => {
    const newUnit = e.target.value;
    setFormData({
      ...formData,
      unit: newUnit,
      unitSize: '',
      inventory: '',
      quantity: '',
    });
  };

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortData = (data) => {
    return [...data].sort((a, b) => {
      let aValue = a[orderBy];
      let bValue = b[orderBy];
      if (orderBy === 'category') {
        aValue = a.category?.name || '';
        bValue = b.category?.name || '';
      }
      if (orderBy === 'subcategory') {
        const aSubcategory = categories
          .find((cat) => cat._id === a.category?._id)
          ?.subcategories.find((sub) => sub._id === a.subcategory);
        const bSubcategory = categories
          .find((cat) => cat._id === b.category?._id)
          ?.subcategories.find((sub) => sub._id === b.subcategory);
        aValue = aSubcategory?.name || '';
        bValue = bSubcategory?.name || '';
      }
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return order === 'asc' ? aValue - bValue : bValue - aValue;
      }
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return order === 'asc'
          ? aValue.localeCompare(bValue, 'uz-UZ')
          : bValue.localeCompare(aValue, 'uz-UZ');
      }
      return 0;
    });
  };

  const filterData = (data) => {
    return data.filter((product) => {
      const nameMatch = product.name.toLowerCase().includes(filters.name.toLowerCase());
      const categoryMatch = !filters.category || product.category?._id === filters.category;
      const subcategoryMatch = !filters.subcategory || product.subcategory === filters.subcategory;
      return nameMatch && categoryMatch && subcategoryMatch;
    });
  };

  const handleFilterCategoryChange = (e) => {
    const categoryId = e.target.value;
    const category = categories.find((cat) => cat._id === categoryId);
    setFilterCategory(category);
    setFilters({
      ...filters,
      category: categoryId,
      subcategory: '',
    });
    setPage(0);
  };

  const handleFilterSubcategoryChange = (e) => {
    const subcategoryId = e.target.value;
    setFilters({
      ...filters,
      subcategory: subcategoryId,
    });
    setPage(0);
  };

  const handleNameSearch = (value) => {
    setFilters({
      ...filters,
      name: value,
    });
    setPage(0);
  };

  const handleClearFilters = () => {
    setFilters({ name: '', category: '', subcategory: '' });
    setFilterCategory(null);
    setPage(0);
  };

  return (
    <Box
      sx={{
        px: { xs: 2, sm: 4, md: 6 },
        py: 4,
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e6e9f0 0%, #d1d9e6 100%)',
      }}
    >
      <Fade in timeout={600}>
        <Card
          sx={{
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
            },
          }}
        >
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 600, color: '#000000' }}>
                Mahsulotlar
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  bgcolor: '#FFD700',
                  color: '#000000',
                  '&:hover': {
                    bgcolor: '#ffca28',
                  },
                }}
              >
                Yangi mahsulot
              </Button>
            </Box>

            <Divider sx={{ mb: 2, bgcolor: 'rgba(255, 255, 255, 0.4)' }} />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2, mb: 2 }}>
              <TextField
                label="Nomi bo'yicha qidirish"
                size="small"
                value={filters.name}
                onChange={(e) => handleNameSearch(e.target.value)}
                sx={{
                  minWidth: { xs: '100%', sm: 200 },
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    background: 'rgba(255, 255, 255, 0.9)',
                    '&:hover fieldset': {
                      borderColor: '#FFD700',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: '#000000',
                  },
                }}
              />
              <TextField
                select
                label="Kategoriya bo'yicha"
                size="small"
                value={filters.category}
                onChange={handleFilterCategoryChange}
                sx={{
                  minWidth: { xs: '100%', sm: 200 },
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    background: 'rgba(255, 255, 255, 0.9)',
                    '&:hover fieldset': {
                      borderColor: '#FFD700',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: '#000000',
                  },
                }}
              >
                <MenuItem value="">
                  <em>Barchasi</em>
                </MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category._id} value={category._id}>
                    {category.name}
                  </MenuItem>
                ))}
              </TextField>
              {filterCategory && (
                <TextField
                  select
                  label="Subkategoriya bo'yicha"
                  size="small"
                  value={filters.subcategory}
                  onChange={handleFilterSubcategoryChange}
                  sx={{
                    minWidth: { xs: '100%', sm: 200 },
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.9)',
                      '&:hover fieldset': {
                        borderColor: '#FFD700',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: '#000000',
                    },
                  }}
                >
                  <MenuItem value="">
                    <em>Barchasi</em>
                  </MenuItem>
                  {filterCategory.subcategories.map((subcategory) => (
                    <MenuItem key={subcategory._id} value={subcategory._id}>
                      {subcategory.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
              {(filters.name || filters.category || filters.subcategory) && (
                <Button
                  variant="outlined"
                  onClick={handleClearFilters}
                  startIcon={<ClearIcon />}
                  sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    color: '#000000',
                    borderColor: '#FFD700',
                    '&:hover': {
                      bgcolor: 'rgba(255, 215, 0, 0.1)',
                      borderColor: '#ffca28',
                      color: '#ffca28',
                    },
                  }}
                >
                  Tozalash
                </Button>
              )}
            </Stack>

            <TableContainer
              component={Paper}
              sx={{
                background: 'rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '12px',
                boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
              }}
            >
              <Table>
                <TableHead>
                  <TableRow>
                    {[
                      { label: 'Nomi', key: 'name' },
                      { label: 'Kategoriya', key: 'category' },
                      { label: 'Subkategoriya', key: 'subcategory' },
                      { label: 'Narxi', key: 'price' },
                      { label: 'O\'lchov birligi', key: 'unit' },
                      { label: 'Birlik hajmi', key: 'unitSize' },
                      { label: 'Soni', key: 'inventory' },
                    ].map(({ label, key }) => (
                      <TableCell
                        key={key}
                        sx={{
                          fontWeight: 600,
                          color: '#000000',
                          cursor: 'pointer',
                          userSelect: 'none',
                          '&:hover': {
                            bgcolor: 'rgba(255, 255, 255, 0.1)',
                          },
                        }}
                        onClick={() => handleSort(key)}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {label}
                          {orderBy === key && (
                            <Box component="span" sx={{ ml: 1 }}>
                              {order === 'asc' ? '↑' : '↓'}
                            </Box>
                          )}
                        </Box>
                      </TableCell>
                    ))}
                    <TableCell sx={{ fontWeight: 600, color: '#000000' }}>
                      Amallar
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <Typography sx={{ py: 2, color: '#E0E0E0' }}>
                          Yuklanmoqda...
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortData(filterData(products.items)).map((product) => {
                      const subcategory = categories
                        .find((cat) => cat._id === product.category?._id)
                        ?.subcategories.find((sub) => sub._id === product.subcategory);
                      return (
                        <TableRow
                          key={product._id}
                          sx={{
                            '&:hover': {
                              bgcolor: 'rgba(255, 255, 255, 0.1)',
                            },
                          }}
                        >
                          <TableCell>
                            <Typography sx={{ color: '#000000' }}>
                              {product.name}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ color: '#000000' }}>
                              {product.category?.name || '-'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ color: '#000000' }}>
                              {subcategory?.name || '-'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ color: '#000000' }}>
                              {product.price.toLocaleString()}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ color: '#000000' }}>
                              {product.unit}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ color: '#000000' }}>
                              {product.unitSize || '-'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ color: '#000000' }}>
                              {product.inventory}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={1}>
                              <IconButton
                                size="small"
                                onClick={() => handleViewProduct(product)}
                                sx={{
                                  color: '#FFD700',
                                  '&:hover': {
                                    bgcolor: 'rgba(255, 215, 0, 0.1)',
                                  },
                                }}
                              >
                                <VisibilityIcon />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={() => handleEdit(product)}
                                sx={{
                                  color: '#FFD700',
                                  '&:hover': {
                                    bgcolor: 'rgba(255, 215, 0, 0.1)',
                                  },
                                }}
                              >
                                <EditIcon />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteClick(product)}
                                sx={{
                                  color: '#ef4444',
                                  '&:hover': {
                                    bgcolor: 'rgba(255, 215, 0, 0.1)',
                                  },
                                }}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                  {products.items.length === 0 && !loading && (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <Typography sx={{ py: 2, color: '#E0E0E0' }}>
                          Ma'lumotlar topilmadi
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={products.total || 0}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                labelRowsPerPage="Qatorlar soni:"
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} dan ${count}`}
                sx={{ color: '#000000' }}
              />
            </TableContainer>
          </CardContent>
        </Card>
      </Fade>

      {/* Mahsulot qo'shish/tahrirlash dialogi */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
          },
        }}
      >
        <Fade in={openDialog} timeout={600}>
          <Box>
            <DialogTitle sx={{ color: '#000000', fontWeight: 600 }}>
              {selectedProduct ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot qo\'shish'}
            </DialogTitle>
            <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.4)' }} />
            <DialogContent>
              <Stack spacing={2} sx={{ mt: 1 }}>
                <TextField
                  label="Nomi"
                  fullWidth
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.9)',
                      '&:hover fieldset': {
                        borderColor: '#FFD700',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: '#000000',
                    },
                  }}
                />
                <TextField
                  select
                  label="Kategoriya"
                  fullWidth
                  required
                  value={formData.category}
                  onChange={handleCategoryChange}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.9)',
                      '&:hover fieldset': {
                        borderColor: '#FFD700',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: '#000000',
                    },
                  }}
                >
                  {categories.map((category) => (
                    <MenuItem key={category._id} value={category._id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </TextField>
                {selectedCategory && (
                  <TextField
                    select
                    label="Subkategoriya"
                    fullWidth
                    required
                    value={formData.subcategory}
                    onChange={handleSubcategoryChange}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.9)',
                        '&:hover fieldset': {
                          borderColor: '#FFD700',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: '#000000',
                      },
                    }}
                  >
                    {selectedCategory.subcategories.map((subcategory) => (
                      <MenuItem key={subcategory._id} value={subcategory._id}>
                        {subcategory.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
                <TextField
                  label="Narxi"
                  fullWidth
                  required
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.9)',
                      '&:hover fieldset': {
                        borderColor: '#FFD700',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: '#000000',
                    },
                  }}
                />
                <TextField
                  select
                  label="O'lchov birligi"
                  fullWidth
                  required
                  value={formData.unit}
                  onChange={handleUnitChange}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.9)',
                      '&:hover fieldset': {
                        borderColor: '#FFD700',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: '#000000',
                    },
                  }}
                >
                  <MenuItem value="dona">Dona</MenuItem>
                  <MenuItem value="kg">Kilogram</MenuItem>
                  <MenuItem value="litr">Litr</MenuItem>
                </TextField>
                {formData.unit === 'kg' && (
                  <>
                    <TextField
                      label="Necha kg"
                      fullWidth
                      required
                      type="number"
                      value={formData.unitSize}
                      onChange={(e) => setFormData({ ...formData, unitSize: e.target.value })}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          background: 'rgba(255, 255, 255, 0.9)',
                          '&:hover fieldset': {
                            borderColor: '#FFD700',
                          },
                        },
                        '& .MuiInputLabel-root': {
                          color: '#000000',
                        },
                      }}
                    />
                    <TextField
                      label="Soni"
                      fullWidth
                      required
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          background: 'rgba(255, 255, 255, 0.9)',
                          '&:hover fieldset': {
                            borderColor: '#FFD700',
                          },
                        },
                        '& .MuiInputLabel-root': {
                          color: '#000000',
                        },
                      }}
                    />
                  </>
                )}
                {formData.unit === 'litr' && (
                  <>
                    <TextField
                      label="Necha litr"
                      fullWidth
                      required
                      type="number"
                      value={formData.unitSize}
                      onChange={(e) => setFormData({ ...formData, unitSize: e.target.value })}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          background: 'rgba(255, 255, 255, 0.9)',
                          '&:hover fieldset': {
                            borderColor: '#FFD700',
                          },
                        },
                        '& .MuiInputLabel-root': {
                          color: '#000000',
                        },
                      }}
                    />
                    <TextField
                      label="Soni"
                      fullWidth
                      required
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          background: 'rgba(255, 255, 255, 0.9)',
                          '&:hover fieldset': {
                            borderColor: '#FFD700',
                          },
                        },
                        '& .MuiInputLabel-root': {
                          color: '#000000',
                        },
                      }}
                    />
                  </>
                )}
                {formData.unit === 'dona' && (
                  <TextField
                    label="Necha dona"
                    fullWidth
                    required
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.9)',
                        '&:hover fieldset': {
                          borderColor: '#FFD700',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: '#000000',
                      },
                    }}
                  />
                )}
              </Stack>
            </DialogContent>
            <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.4)' }} />
            <DialogActions sx={{ p: 2.5 }}>
              <Button
                onClick={handleCloseDialog}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  color: '#000000',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                Bekor qilish
              </Button>
              <LoadingButton
                variant="contained"
                onClick={handleSubmit}
                loading={loading}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  bgcolor: '#FFD700',
                  color: '#000000',
                  '&:hover': {
                    bgcolor: '#ffca28',
                  },
                }}
              >
                {selectedProduct ? 'Saqlash' : 'Qo\'shish'}
              </LoadingButton>
            </DialogActions>
          </Box>
        </Fade>
      </Dialog>

      {/* O'chirish dialogi */}
      <DeleteDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        loading={loading}
        title="Mahsulotni o'chirish"
        description="Siz rostdan ham ushbu mahsulotni o'chirmoqchimisiz?"
      />

      {/* Ko'rish dialogi */}
      <Dialog
        open={viewDialogOpen}
        onClose={handleCloseViewDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
          },
        }}
      >
        <Fade in={viewDialogOpen} timeout={600}>
          <Box>
            <DialogTitle sx={{ color: '#000000', fontWeight: 600 }}>
              Mahsulot haqida ma'lumot
              <IconButton
                onClick={handleCloseViewDialog}
                sx={{
                  position: 'absolute',
                  right: 8,
                  top: 8,
                  color: '#000000',
                }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ bgcolor: 'transparent' }}>
              {selectedViewProduct && (
                <Stack spacing={2}>
                  <Typography variant="subtitle1" sx={{ color: '#000000' }}>
                    <strong>Nomi:</strong> {selectedViewProduct.name}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ color: '#000000' }}>
                    <strong>Kategoriya:</strong> {selectedViewProduct.category?.name || '-'}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ color: '#000000' }}>
                    <strong>Subkategoriya:</strong> {selectedViewProduct.subcategory?.name || '-'}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ color: '#000000' }}>
                    <strong>Narxi:</strong> {selectedViewProduct.price?.toLocaleString()} so'm
                  </Typography>
                  <Typography variant="subtitle1" sx={{ color: '#000000' }}>
                    <strong>O'lchov birligi:</strong> {selectedViewProduct.unit}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ color: '#000000' }}>
                    <strong>Birlik hajmi:</strong> {selectedViewProduct.unitSize || '-'}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ color: '#000000' }}>
                    <strong>Soni:</strong> {selectedViewProduct.inventory}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ color: '#000000' }}>
                    <strong>Yaratilgan vaqti:</strong>{' '}
                    {new Date(selectedViewProduct.createdAt).toLocaleString()}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ color: '#000000' }}>
                    <strong>O'zgartirilgan vaqti:</strong>{' '}
                    {new Date(selectedViewProduct.updatedAt).toLocaleString()}
                  </Typography>
                </Stack>
              )}
            </DialogContent>
          </Box>
        </Fade>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default Products;