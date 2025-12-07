import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  Tooltip,
  InputAdornment,
  useTheme,
  Tabs,
  Tab,
  Avatar,
  DialogContentText,
  MenuItem,
  Fade,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Person as PersonIcon,
  Key as KeyIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from '@mui/icons-material';
import { Toaster, toast } from 'react-hot-toast';
import api from '../utils/axios';
import socket from '../utils/socket';

const Sellers = () => {
  const theme = useTheme();
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogTab, setDialogTab] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    newPassword: '',
    status: 'active',
    phone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    seller: null,
  });

  const fetchSellers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const adminData = localStorage.getItem('adminData');

      console.log('Auth check:', {
        token: token ? token.substring(0, 20) + '...' : null,
        adminData: adminData ? JSON.parse(adminData) : null,
      });

      if (!token || !adminData) {
        throw new Error("Token yoki admin ma'lumotlari topilmadi");
      }

      console.log('Sending request to:', '/api/seller');
      const response = await api.get('/api/seller');

      console.log('API Response:', {
        status: response.status,
        statusText: response.statusText,
        data: response.data,
      });

      if (response.data) {
        setSellers(response.data);
      }
    } catch (err) {
      console.error('Sotuvchilarni yuklashda xatolik:', {
        message: err.message,
        response: {
          status: err.response?.status,
          statusText: err.response?.statusText,
          data: err.response?.data,
          headers: err.response?.headers,
        },
        request: {
          url: err.config?.url,
          method: err.config?.method,
          headers: err.config?.headers,
        },
      });

      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        'Sotuvchilarni yuklashda xatolik yuz berdi';
      toast.error(errorMessage, {
        position: 'top-right',
        duration: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSellers();

    socket.on('sellerCreated', () => {
      fetchSellers();
    });

    return () => {
      socket.off('sellerCreated');
    };
  }, []);

  const handleOpen = (seller = null) => {
    if (seller) {
      setSelectedSeller(seller);
      setFormData({
        name: seller.name,
        username: seller.username,
        password: '',
        newPassword: '',
        status: seller.status || 'active',
        phone: seller.phone,
      });
    } else {
      setSelectedSeller(null);
      setFormData({
        name: '',
        username: '',
        password: '',
        newPassword: '',
        status: 'active',
        phone: '',
      });
    }
    setDialogTab(0);
    setOpen(true);
    setShowPassword(false);
    setShowNewPassword(false);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedSeller(null);
    setFormData({
      name: '',
      username: '',
      password: '',
      newPassword: '',
      status: 'active',
      phone: '',
    });
    setDialogTab(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token topilmadi');
      }

      if (selectedSeller) {
        if (dialogTab === 0) {
          // Asosiy ma'lumotlarni yangilash
          const response = await api.patch(`/api/seller/${selectedSeller._id}`, {
            name: formData.name,
            username: formData.username,
            phone: formData.phone,
            status: formData.status,
          });

          if (response.data.success) {
            toast.success("Sotuvchi ma'lumotlari yangilandi", {
              position: 'top-right',
              duration: 3000,
            });
            handleClose();
            fetchSellers();
          }
        } else {
          // Parolni yangilash
          if (formData.newPassword) {
            validatePassword(formData.newPassword);
            const response = await api.patch(`/api/seller/${selectedSeller._id}`, {
              password: formData.newPassword,
            });

            if (response.data.success) {
              toast.success('Parol yangilandi', {
                position: 'top-right',
                duration: 3000,
              });
              handleClose();
              fetchSellers();
            }
          } else {
            throw new Error('Yangi parol kiritilmadi');
          }
        }
      } else {
        // Yangi sotuvchi qo'shish
        validatePassword(formData.password);
        const response = await api.post('/api/seller', {
          name: formData.name,
          username: formData.username,
          password: formData.password,
          phone: formData.phone,
          status: formData.status,
        });

        if (response.data.success) {
          toast.success("Yangi sotuvchi qo'shildi", {
            position: 'top-right',
            duration: 3000,
          });
          handleClose();
          fetchSellers();
          socket.emit('sellerCreated', response.data.data);
        }
      }
    } catch (err) {
      console.error('Sotuvchi qo\'shishda xatolik:', err);
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        'Sotuvchi qo\'shishda xatolik yuz berdi';
      toast.error(errorMessage, {
        position: 'top-right',
        duration: 4000,
      });

      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('adminData');
        window.location.href = '/login';
      }
    } finally {
      setLoading(false);
    }
  };

  const validatePassword = (password) => {
    if (!password || password.length < 6) {
      throw new Error("Parol kamida 6 ta belgidan iborat bo'lishi kerak");
    }
  };

  const handleDeleteClick = (seller) => {
    setDeleteDialog({
      open: true,
      seller,
    });
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({
      open: false,
      seller: null,
    });
  };

  const handleDeleteConfirm = async () => {
    try {
      await api.delete(`/api/seller/${deleteDialog.seller._id}`);
      toast.success("Sotuvchi muvaffaqiyatli o'chirildi", {
        position: 'top-right',
        duration: 3000,
      });
      fetchSellers();
      socket.emit('sellerDeleted', { id: deleteDialog.seller._id });
      handleDeleteCancel();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        "Sotuvchini o'chirishda xatolik yuz berdi";
      toast.error(errorMessage, {
        position: 'top-right',
        duration: 4000,
      });
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleTabChange = (event, newValue) => {
    setDialogTab(newValue);
  };

  const filteredSellers = sellers.filter(
    (seller) =>
      seller.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seller.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
              Sotuvchilar
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpen()}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                bgcolor: '#FFD700',
                color: '#000000',
                px: 3,
                '&:hover': {
                  bgcolor: '#ffca28',
                },
              }}
            >
              Yangi sotuvchi
            </Button>
          </Box>

          <TextField
            fullWidth
            variant="outlined"
            placeholder="Ism yoki username bo'yicha qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, color: '#000000' }}>
                    Sotuvchi
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#000000' }}>
                    Username
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#000000' }}>
                    Telefon
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#000000' }}>
                    Status
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: 600, color: '#000000' }}
                    align="right"
                  >
                    Amallar
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Box sx={{ py: 4 }}>
                        <CircularProgress sx={{ color: '#FFD700' }} />
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : filteredSellers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography
                        variant="body2"
                        sx={{ py: 2, color: '#E0E0E0' }}
                      >
                        Sotuvchilar topilmadi
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSellers
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((seller) => (
                      <TableRow
                        key={seller._id}
                        sx={{
                          '&:hover': {
                            bgcolor: 'rgba(255, 255, 255, 0.1)',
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
                                width: 36,
                                height: 36,
                                border: '1px solid rgba(255, 255, 255, 0.3)',
                              }}
                            >
                              <PersonIcon fontSize="small" />
                            </Avatar>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 500, color: '#000000' }}
                            >
                              {seller.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ color: '#000000' }}
                          >
                            {seller.username}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ color: '#000000' }}
                          >
                            {seller.phone || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={seller.status === 'active' ? 'Faol' : 'Nofaol'}
                            size="small"
                            sx={{
                              bgcolor:
                                seller.status === 'active'
                                  ? 'rgba(34, 197, 94, 0.4)'
                                  : 'rgba(239, 68, 68, 0.4)',
                              color: '#000000',
                              fontWeight: 500,
                              borderRadius: 1,
                              border:
                                seller.status === 'active'
                                  ? '1px solid rgba(34, 197, 94, 0.6)'
                                  : '1px solid rgba(239, 68, 68, 0.6)',
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Tahrirlash">
                            <IconButton
                              onClick={() => handleOpen(seller)}
                              sx={{
                                color: '#FFD700',
                                '&:hover': {
                                  bgcolor: 'rgba(255, 215, 0, 0.1)',
                                },
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="O'chirish">
                            <IconButton
                              onClick={() => handleDeleteClick(seller)}
                              sx={{
                                color: '#ef4444',
                                '&:hover': {
                                  bgcolor: 'rgba(239, 68, 68, 0.1)',
                                },
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={filteredSellers.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Qatorlar soni:"
            sx={{ mt: 2, color: '#000000' }}
          />
        </Paper>
      </Fade>

      <Dialog
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
            p: 1,
            width: '100%',
            maxWidth: 500,
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar
              sx={{
                bgcolor: 'rgba(255, 215, 0, 0.4)',
                color: '#000000',
                mr: 2,
                width: 40,
                height: 40,
                border: '1px solid rgba(255, 255, 255, 0.3)',
              }}
            >
              {selectedSeller ? <EditIcon /> : <AddIcon />}
            </Avatar>
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: '#000000' }}
            >
              {selectedSeller ? 'Sotuvchini tahrirlash' : 'Yangi sotuvchi'}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
            <Box sx={{ width: '100%' }}>
              <Tabs
                value={dialogTab}
                onChange={handleTabChange}
                sx={{ mb: 2 }}
                variant="fullWidth"
              >
                <Tab
                  label="Asosiy ma'lumotlar"
                  sx={{
                    textTransform: 'none',
                    color: '#000000',
                    '&.Mui-selected': { color: '#FFD700' },
                  }}
                />
                {selectedSeller && (
                  <Tab
                    label="Parolni o'zgartirish"
                    sx={{
                      textTransform: 'none',
                      color: '#000000',
                      '&.Mui-selected': { color: '#FFD700' },
                    }}
                  />
                )}
              </Tabs>
            </Box>

            {dialogTab === 0 && (
              <Box>
                <TextField
                  fullWidth
                  label="Ism"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{
                    mb: 2,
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
                        <PersonIcon sx={{ color: '#000000' }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  fullWidth
                  label="Username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{
                    mb: 2,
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
                        <PersonIcon sx={{ color: '#000000' }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  fullWidth
                  label="Telefon"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{
                    mb: 2,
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
                {!selectedSeller && (
                  <TextField
                    fullWidth
                    type={showPassword ? 'text' : 'password'}
                    label="Parol"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    variant="outlined"
                    error={formData.password ? formData.password.length < 6 : false}
                    helperText={
                      formData.password && formData.password.length < 6
                        ? "Parol kamida 6 ta belgidan iborat bo'lishi kerak"
                        : ''
                    }
                    sx={{
                      mb: 2,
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
                          <KeyIcon sx={{ color: '#000000' }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <VisibilityOffIcon
                                fontSize="small"
                                sx={{ color: '#000000' }}
                              />
                            ) : (
                              <VisibilityIcon
                                fontSize="small"
                                sx={{ color: '#000000' }}
                              />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
                <TextField
                  select
                  fullWidth
                  label="Status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{
                    mb: 2,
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
                  <MenuItem value="active">Faol</MenuItem>
                  <MenuItem value="inactive">Nofaol</MenuItem>
                </TextField>
              </Box>
            )}
            {dialogTab === 1 && selectedSeller && (
              <Box>
                <TextField
                  fullWidth
                  type={showNewPassword ? 'text' : 'password'}
                  label="Yangi parol"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  variant="outlined"
                  error={
                    formData.newPassword ? formData.newPassword.length < 6 : false
                  }
                  helperText={
                    formData.newPassword && formData.newPassword.length < 6
                      ? "Parol kamida 6 ta belgidan iborat bo'lishi kerak"
                      : ''
                  }
                  sx={{
                    mb: 2,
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
                        <KeyIcon sx={{ color: '#000000' }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowNewPassword(!showNewPassword)}
                        >
                          {showNewPassword ? (
                            <VisibilityOffIcon
                              fontSize="small"
                              sx={{ color: '#000000' }}
                            />
                          ) : (
                            <VisibilityIcon
                              fontSize="small"
                              sx={{ color: '#000000' }}
                            />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleClose}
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
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={loading}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              bgcolor: '#FFD700',
              color: '#000000',
              px: 3,
              '&:hover': {
                bgcolor: '#ffca28',
              },
            }}
            startIcon={loading ? <CircularProgress size={20} sx={{ color: '#000000' }} /> : null}
          >
            {loading
              ? 'Yuklanmoqda...'
              : selectedSeller
              ? 'Saqlash'
              : "Qo'shish"}
          </Button>
        </DialogActions>
      </Dialog>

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
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar
              sx={{
                bgcolor: 'rgba(239, 68, 68, 0.4)',
                color: '#ef4444',
                mr: 2,
                width: 40,
                height: 40,
                border: '1px solid rgba(255, 255, 255, 0.3)',
              }}
            >
              <DeleteIcon />
            </Avatar>
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: '#000000' }}
            >
              Sotuvchini o'chirish
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: '#000000' }}>
            Rostdan ham <strong>{deleteDialog.seller?.name}</strong> ni
            o'chirmoqchimisiz?
            <br />
            Bu amalni ortga qaytarib bo'lmaydi.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleDeleteCancel}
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
          <Button
            onClick={handleDeleteConfirm}
            variant="contained"
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              bgcolor: '#ef4444',
              color: '#FFFFFF',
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
    </Box>
  );
};

export default Sellers;