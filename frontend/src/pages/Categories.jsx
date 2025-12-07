import React, { useState, useEffect, useMemo } from 'react';
import api from '../utils/axios';
import socket from '../utils/socket';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Snackbar,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Collapse,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Avatar,
  Chip,
  Tooltip,
  InputAdornment,
  useTheme,
  CircularProgress,
  Fade,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandLess,
  ExpandMore,
  Search as SearchIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';

function Categories() {
  const theme = useTheme();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openSubDialog, setOpenSubDialog] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    category: null,
    subcategory: null,
  });

  // Kategoriyalarni yuklash
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/category');
      setCategories(response.data);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setSnackbar({
        open: true,
        message: err.response?.data?.message || 'Kategoriyalarni yuklashda xatolik yuz berdi',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  // WebSocket eventlarini ulash
  useEffect(() => {
    socket.on('CATEGORY_CREATED', (data) => {
      const { category } = data;
      setCategories((prev) => [...prev, category]);
      setSnackbar({
        open: true,
        message: "Yangi kategoriya qo'shildi",
        severity: 'success',
      });
    });

    socket.on('CATEGORY_UPDATED', (data) => {
      const { category } = data;
      setCategories((prev) =>
        prev.map((cat) => (cat._id === category._id ? category : cat))
      );
      setSnackbar({
        open: true,
        message: 'Kategoriya yangilandi',
        severity: 'success',
      });
    });

    socket.on('CATEGORY_DELETED', (data) => {
      const { categoryId } = data;
      setCategories((prev) => prev.filter((cat) => cat._id !== categoryId));
      setSnackbar({
        open: true,
        message: "Kategoriya o'chirildi",
        severity: 'info',
      });
    });

    socket.on('SUBCATEGORY_CREATED', ({ categoryId, subcategory }) => {
      setCategories((prev) =>
        prev.map((cat) =>
          cat._id === categoryId
            ? { ...cat, subcategories: [...cat.subcategories, subcategory] }
            : cat
        )
      );
      setSnackbar({
        open: true,
        message: "Yangi subkategoriya qo'shildi",
        severity: 'success',
      });
    });

    socket.on('SUBCATEGORY_UPDATED', ({ categoryId, subcategoryId, changes }) => {
      setCategories((prev) =>
        prev.map((cat) =>
          cat._id === categoryId
            ? {
                ...cat,
                subcategories: cat.subcategories.map((sub) =>
                  sub._id === subcategoryId ? { ...sub, ...changes } : sub
                ),
              }
            : cat
        )
      );
      setSnackbar({
        open: true,
        message: 'Subkategoriya yangilandi',
        severity: 'success',
      });
    });

    socket.on('SUBCATEGORY_DELETED', ({ categoryId, subcategoryId }) => {
      setCategories((prev) =>
        prev.map((cat) =>
          cat._id === categoryId
            ? {
                ...cat,
                subcategories: cat.subcategories.filter(
                  (sub) => sub._id !== subcategoryId
                ),
              }
            : cat
        )
      );
      setSnackbar({
        open: true,
        message: "Subkategoriya o'chirildi",
        severity: 'info',
      });
    });

    fetchCategories();

    return () => {
      socket.off('CATEGORY_CREATED');
      socket.off('CATEGORY_UPDATED');
      socket.off('CATEGORY_DELETED');
      socket.off('SUBCATEGORY_CREATED');
      socket.off('SUBCATEGORY_UPDATED');
      socket.off('SUBCATEGORY_DELETED');
    };
  }, []);

  const handleSearch = (value) => {
    setSearchTerm(value);
    setPage(0);
  };

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.name.trim()) {
      setSnackbar({
        open: true,
        message: 'Nom kiritilishi shart',
        severity: 'error',
      });
      setLoading(false);
      return;
    }

    try {
      if (selectedCategory) {
        if (selectedSubcategory) {
          const response = await api.put(
            `/api/category/${selectedCategory._id}/subcategories/${selectedSubcategory._id}`,
            { name: formData.name }
          );

          if (response.status === 200) {
            setOpenDialog(false);
            setFormData({ name: '', description: '' });
            setSnackbar({
              open: true,
              message: 'Subkategoriya muvaffaqiyatli yangilandi',
              severity: 'success',
            });
            fetchCategories();
          }
        } else {
          const response = await api.put(`/api/category/${selectedCategory._id}`, {
            name: formData.name,
          });

          if (response.status === 200) {
            setOpenDialog(false);
            setFormData({ name: '', description: '' });
            setSnackbar({
              open: true,
              message: 'Kategoriya muvaffaqiyatli yangilandi',
              severity: 'success',
            });
            fetchCategories();
          }
        }
      } else {
        const response = await api.post('/api/category', {
          name: formData.name,
        });

        if (response.status === 201) {
          setOpenDialog(false);
          setFormData({ name: '', description: '' });
          setSnackbar({
            open: true,
            message: "Kategoriya muvaffaqiyatli qo'shildi",
            severity: 'success',
          });
          fetchCategories();
        }
      }
    } catch (err) {
      console.error('Error submitting:', err);
      let errorMessage = 'Xatolik yuz berdi';

      if (err.response) {
        switch (err.response.status) {
          case 400:
            errorMessage = "Noto'g'ri ma'lumot kiritildi";
            break;
          case 404:
            errorMessage = 'Kategoriya topilmadi';
            break;
          case 500:
            errorMessage = 'Serverda xatolik yuz berdi';
            break;
          default:
            errorMessage = err.response.data?.message || 'Xatolik yuz berdi';
        }
      }

      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubcategorySubmit = async (e) => {
    e.preventDefault();

    if (!selectedCategory || !selectedCategory._id) {
      setSnackbar({
        open: true,
        message: 'Kategoriya tanlanmagan',
        severity: 'error',
      });
      return;
    }

    try {
      await api.post(`/api/category/${selectedCategory._id}/subcategories`, {
        name: formData.name,
      });

      fetchCategories();

      setSnackbar({
        open: true,
        message: "Subkategoriya muvaffaqiyatli qo'shildi",
        severity: 'success',
      });

      handleClose();
    } catch (err) {
      console.error('Error adding subcategory:', err);
      setSnackbar({
        open: true,
        message:
          err.response?.data?.message ||
          "Subkategoriya qo'shishda xatolik yuz berdi",
        severity: 'error',
      });
    }
  };

  const handleDelete = async (category, subcategory = null) => {
    try {
      if (subcategory) {
        await api.delete(
          `/api/category/${category._id}/subcategories/${subcategory._id}`
        );
      } else {
        await api.delete(`/api/category/${category._id}`);
      }

      fetchCategories();
      setDeleteDialog({ open: false, category: null });
      setSnackbar({
        open: true,
        message: subcategory ? "Subkategoriya o'chirildi" : "Kategoriya o'chirildi",
        severity: 'success',
      });
    } catch (err) {
      console.error('Delete error:', err);
      let errorMessage = "O'chirishda xatolik yuz berdi";

      if (err.response) {
        switch (err.response.status) {
          case 404:
            errorMessage = 'Kategoriya topilmadi';
            break;
          case 500:
            errorMessage = 'Serverda xatolik yuz berdi';
            break;
          default:
            errorMessage =
              err.response.data?.message || "O'chirishda xatolik yuz berdi";
        }
      }

      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error',
      });
    }
  };

  const handleDeleteClick = (category, subcategory = null) => {
    setDeleteDialog({
      open: true,
      category,
      subcategory,
    });
  };

  const handleDeleteConfirm = async () => {
    const { category, subcategory } = deleteDialog;
    await handleDelete(category, subcategory);
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({
      open: false,
      category: null,
      subcategory: null,
    });
  };

  const handleClose = () => {
    if (openDialog) {
      setOpenDialog(false);
      setSelectedCategory(null);
      setSelectedSubcategory(null);
    } else if (openSubDialog) {
      setOpenSubDialog(false);
    }
    setFormData({ name: '', description: '' });
  };

  const handleAddClick = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setFormData({ name: '', description: '' });
    setOpenDialog(true);
  };

  const handleAddSubcategory = (category) => {
    if (!category || !category._id) {
      setSnackbar({
        open: true,
        message: 'Kategoriya tanlanmagan',
        severity: 'error',
      });
      return;
    }
    setSelectedCategory(category);
    setFormData({ name: '', description: '' });
    setOpenSubDialog(true);
  };

  const handleEdit = (category, subcategory = null) => {
    setSelectedCategory(category);
    setSelectedSubcategory(subcategory);
    setFormData({
      name: subcategory ? subcategory.name : category.name,
      description: subcategory ? subcategory.description : '',
    });
    setOpenDialog(true);
  };

  const handleExpand = (categoryId) => {
    setExpanded((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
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
      <Fade in timeout={600}>
        <Paper
          sx={{
            p: 3,
            mb: 3,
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
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 3,
            }}
          >
            <Typography
              variant="h5"
              sx={{ fontWeight: 600, color: '#000000' }}
            >
              Kategoriyalar
            </Typography>
            <Button
              variant="contained"
              sx={{
                bgcolor: '#FFD700',
                color: '#000000',
                borderRadius: 2,
                textTransform: 'none',
                '&:hover': {
                  bgcolor: '#ffca28',
                },
              }}
              startIcon={<AddIcon />}
              onClick={handleAddClick}
            >
              Kategoriya qo'shish
            </Button>
          </Box>

          <TextField
            fullWidth
            variant="outlined"
            placeholder="Qidirish..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            sx={{
              mb: 3,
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
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#000000' }} />
                </InputAdornment>
              ),
            }}
          />

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress sx={{ color: '#FFD700' }} />
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: '#000000' }}>
                        Nomi
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#000000' }}>
                        Subkategoriyalar
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ fontWeight: 600, color: '#000000' }}
                      >
                        Amallar
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(filteredCategories.length > 0 ? filteredCategories : [])
                      .slice(
                        page * rowsPerPage,
                        page * rowsPerPage + rowsPerPage
                      )
                      .map((category) => (
                        <TableRow
                          key={`category-${category._id}`}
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
                                  bgcolor: 'rgba(255, 215, 0, 0.4)',
                                  color: '#000000',
                                  mr: 2,
                                  width: 32,
                                  height: 32,
                                  border: '1px solid rgba(255, 255, 255, 0.3)',
                                }}
                              >
                                <CategoryIcon fontSize="small" />
                              </Avatar>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 500, color: '#000000' }}
                              >
                                {category.name}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              {category.subcategories?.map((sub) => (
                                <Chip
                                  key={`subcategory-${sub._id}`}
                                  label={sub.name}
                                  size="small"
                                  onClick={() => handleEdit(category, sub)}
                                  onDelete={() => handleDeleteClick(category, sub)}
                                  sx={{
                                    bgcolor: 'rgba(255, 215, 0, 0.4)',
                                    color: '#000000',
                                    borderRadius: 1,
                                    border: '1px solid rgba(255, 255, 255, 0.3)',
                                    '& .MuiChip-deleteIcon': {
                                      color: '#ef4444',
                                    },
                                    '&:hover': {
                                      bgcolor: 'rgba(255, 215, 0, 0.5)',
                                    },
                                  }}
                                />
                              ))}
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="Tahrirlash">
                              <IconButton
                                onClick={() => handleEdit(category)}
                                sx={{ color: '#FFD700' }}
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="O'chirish">
                              <IconButton
                                onClick={() => handleDeleteClick(category)}
                                sx={{ color: '#ef4444' }}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<AddIcon />}
                              onClick={() => handleAddSubcategory(category)}
                              sx={{
                                borderRadius: 2,
                                borderColor: '#FFD700',
                                color: '#FFD700',
                                textTransform: 'none',
                                ml: 1,
                                '&:hover': {
                                  borderColor: '#ffca28',
                                  color: '#ffca28',
                                  background: 'rgba(255, 215, 0, 0.1)',
                                },
                              }}
                            >
                              Subkategoriya
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    {filteredCategories.length === 0 && !loading && (
                      <TableRow>
                        <TableCell colSpan={3} align="center">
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

              <TablePagination
                component="div"
                count={filteredCategories.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                labelRowsPerPage="Qatorlar soni:"
                sx={{ color: '#000000' }}
              />
            </>
          )}
        </Paper>
      </Fade>

      {/* Kategoriya/Subkategoriya Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleClose}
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
        <DialogTitle sx={{ color: '#000000', fontWeight: 500 }}>
          {selectedCategory
            ? selectedSubcategory
              ? 'Subkategoriyani tahrirlash'
              : 'Kategoriyani tahrirlash'
            : "Yangi kategoriya qo'shish"}
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
            <TextField
              autoFocus
              margin="dense"
              name="name"
              label="Nomi"
              type="text"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={handleChange}
              required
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
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleClose}
            sx={{
              color: '#000000',
              textTransform: 'none',
              borderRadius: 2,
            }}
          >
            Bekor qilish
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{
              bgcolor: '#FFD700',
              color: '#000000',
              borderRadius: 2,
              textTransform: 'none',
              '&:hover': {
                bgcolor: '#ffca28',
              },
            }}
            disabled={loading}
          >
            {selectedCategory
              ? selectedSubcategory
                ? 'Saqlash'
                : 'Yangilash'
              : "Qo'shish"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Yangi Subkategoriya Dialog */}
      <Dialog
        open={openSubDialog}
        onClose={handleClose}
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
        <DialogTitle sx={{ color: '#000000', fontWeight: 500 }}>
          Yangi subkategoriya
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubcategorySubmit} sx={{ mt: 2 }}>
            <TextField
              autoFocus
              margin="dense"
              name="name"
              label="Nomi"
              type="text"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={handleChange}
              required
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
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleClose}
            sx={{
              color: '#000000',
              textTransform: 'none',
              borderRadius: 2,
            }}
          >
            Bekor qilish
          </Button>
          <Button
            onClick={handleSubcategorySubmit}
            variant="contained"
            sx={{
              bgcolor: '#FFD700',
              color: '#000000',
              borderRadius: 2,
              textTransform: 'none',
              '&:hover': {
                bgcolor: '#ffca28',
              },
            }}
            disabled={loading}
          >
            Qo'shish
          </Button>
        </DialogActions>
      </Dialog>

      {/* O'chirish tasdiqlash dialogi */}
      <Dialog
        open={deleteDialog.open}
        onClose={handleDeleteCancel}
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
        <DialogTitle sx={{ color: '#000000', fontWeight: 500 }}>
          O'chirishni tasdiqlang
        </DialogTitle>
        <DialogContent sx={{ px: 2.5, py: 0.5 }}>
          <Typography sx={{ color: '#000000' }}>
            {deleteDialog.subcategory
              ? `"${deleteDialog.subcategory.name}" subkategoriyasini o'chirishni xohlaysizmi?`
              : `"${deleteDialog.category?.name}" kategoriyasini o'chirishni xohlaysizmi?`}
          </Typography>
          {!deleteDialog.subcategory &&
            deleteDialog.category?.subcategories?.length > 0 && (
              <Typography sx={{ mt: 1, color: '#ef4444' }}>
                Diqqat: Bu kategoriyaning barcha subkategoriyalari ham o'chiriladi!
              </Typography>
            )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={handleDeleteCancel}
            sx={{
              color: '#000000',
              borderRadius: 2,
              textTransform: 'none',
              px: 3,
            }}
          >
            Bekor qilish
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            variant="contained"
            sx={{
              bgcolor: '#ef4444',
              color: '#FFFFFF',
              borderRadius: 2,
              textTransform: 'none',
              px: 3,
              '&:hover': {
                bgcolor: '#dc2626',
              },
            }}
          >
            O'chirish
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{
            borderRadius: 2,
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            color: '#000000',
            '& .MuiAlert-icon': {
              color:
                snackbar.severity === 'success'
                  ? '#22c55e'
                  : snackbar.severity === 'error'
                  ? '#ef4444'
                  : '#0288d1',
            },
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default Categories;