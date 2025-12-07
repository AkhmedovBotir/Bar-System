import React, { useState } from 'react';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useTheme,
  Fade,
  InputAdornment,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Dashboard as DashboardIcon,
  Category as CategoryIcon,
  Inventory as InventoryIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Settings as SettingsIcon,
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  AccountCircle,
  Home as HomeIcon,
  Logout as LogoutIcon,
  Group as GroupIcon,
  BarChart as BarChartIcon,
  Receipt as ReceiptIcon,
  Lock as LockIcon,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { Toaster, toast } from 'react-hot-toast';
import api from '../utils/axios';

const drawerWidth = 225;

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Sotuvchilar', icon: <GroupIcon />, path: '/sellers' },
    { text: 'Kategoriyalar', icon: <CategoryIcon />, path: '/categories' },
    { text: 'Mahsulotlar', icon: <InventoryIcon />, path: '/products' },
    { text: 'Statistika', icon: <BarChartIcon />, path: '/statistics' },
    { text: 'Buyurtmalar', icon: <ReceiptIcon />, path: '/orders' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminData');
    toast.success('Tizimdan chiqildi', {
      position: 'top-right',
      duration: 3000,
    });
    navigate('/login');
  };

  const handlePasswordDialogOpen = () => {
    setPasswordDialogOpen(true);
    handleMenuClose();
  };

  const handlePasswordDialogClose = () => {
    setPasswordDialogOpen(false);
    setPasswordData({
      currentPassword: '',
      newPassword: '',
    });
    setShowCurrentPassword(false);
    setShowNewPassword(false);
  };

  const handlePasswordChange = async () => {
    try {
      await api.patch('/api/admin/password', passwordData);
      toast.success('Parol muvaffaqiyatli yangilandi. Qayta kirish talab qilinadi.', {
        position: 'top-right',
        duration: 4000,
      });
      handlePasswordDialogClose();
      handleLogout();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || 'Parolni yangilashda xatolik yuz berdi';
      toast.error(errorMessage, {
        position: 'top-right',
        duration: 4000,
      });
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const adminData = (() => {
    try {
      const data = localStorage.getItem('adminData');
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error parsing adminData:', error);
      return {};
    }
  })();

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e6e9f0 0%, #d1d9e6 100%)',
      }}
    >
      <Toaster />
      <AppBar
        position="fixed"
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          background: 'rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              sx={{ color: '#000000', mr: 2 }}
              onClick={() => setDrawerOpen(!drawerOpen)}
              edge="start"
            >
              {drawerOpen ? <ChevronLeftIcon /> : <MenuIcon />}
            </IconButton>
            <Typography
              variant="h6"
              noWrap
              sx={{ fontWeight: 600, color: '#000000' }}
            >
              {menuItems.find((item) => item.path === location.pathname)?.text ||
                'Admin Panel'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography
              variant="body2"
              sx={{ mr: 2, color: '#000000' }}
            >
              {adminData.username || 'Admin'}
            </Typography>
            <IconButton onClick={handleMenuOpen} size="small">
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: 'rgba(255, 215, 0, 0.4)',
                  color: '#000000',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                }}
              >
                {adminData.username?.charAt(0)?.toUpperCase() || <AccountCircle />}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              PaperProps={{
                sx: {
                  minWidth: 220,
                  borderRadius: 2,
                  background: 'rgba(255, 255, 255, 0.25)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
                },
              }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography
                  variant="subtitle1"
                  noWrap
                  sx={{ color: '#000000' }}
                >
                  {adminData.username || 'Admin'}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: '#000' }}
                  noWrap
                >
                  Administrator
                </Typography>
              </Box>
              <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.4)' }} />
              <MenuItem onClick={handlePasswordDialogOpen}>
                <ListItemIcon sx={{ color: '#000000' }}>
                  <SettingsIcon fontSize="small" />
                </ListItemIcon>
                <Typography sx={{ color: '#000000' }}>
                  Parolni o'zgartirish
                </Typography>
              </MenuItem>
              <MenuItem onClick={handleLogout}>
                <ListItemIcon sx={{ color: '#ef4444' }}>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <Typography sx={{ color: '#000000' }}>
                  Chiqish
                </Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerOpen ? drawerWidth : theme.spacing(7),
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          '& .MuiDrawer-paper': {
            width: drawerOpen ? drawerWidth : '70px',
            borderTopRightRadius: drawerOpen ? 0 : 10,
            borderBottomRightRadius: drawerOpen ? 0 : 10,
            transition: theme.transitions.create('width', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
            overflowX: 'hidden',
            borderRight: 'none',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
          },
        }}
      >
        <Toolbar />
        <Fade in timeout={600}>
          <Box sx={{ overflow: 'hidden', mt: 2, px: 1 }}>
            <List>
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <ListItem
                    button
                    key={item.text}
                    onClick={() => navigate(item.path)}
                    sx={{
                      mx: 1,
                      py: 1,
                      cursor: 'pointer',
                      borderRadius: 2,
                      mb: 0.5,
                      bgcolor: isActive ? 'rgba(255, 215, 0, 0.3)' : 'transparent',
                      transition: 'all 0.2s',
                      '&:hover': {
                        bgcolor: isActive
                          ? 'rgba(255, 215, 0, 0.4)'
                          : 'rgba(255, 255, 255, 0.1)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 16px rgba(31, 38, 135, 0.15)',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: isActive ? '#000000' : '#000000',
                        minWidth: 40,
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      sx={{
                        opacity: drawerOpen ? 1 : 0,
                        '& .MuiTypography-root': {
                          fontWeight: isActive ? 600 : 400,
                          color: isActive ? '#000000' : '#000000',
                        },
                      }}
                    />
                  </ListItem>
                );
              })}
            </List>
          </Box>
        </Fade>
      </Drawer>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: `calc(100% - ${drawerOpen ? drawerWidth : theme.spacing(7)}px)`,
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
        }}
      >
        <Toolbar />
        <Fade in timeout={600}>
          <Box>{children}</Box>
        </Fade>
      </Box>

      <Dialog
        open={passwordDialogOpen}
        onClose={handlePasswordDialogClose}
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 500, color: '#000000' }}>
          Parolni yangilash
        </DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Joriy parol"
            type={showCurrentPassword ? 'text' : 'password'}
            fullWidth
            variant="outlined"
            value={passwordData.currentPassword}
            onChange={(e) =>
              setPasswordData({
                ...passwordData,
                currentPassword: e.target.value,
              })
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon sx={{ color: '#000000' }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    edge="end"
                    sx={{ color: '#000000' }}
                  >
                    {showCurrentPassword ? (
                      <VisibilityOff fontSize="small" />
                    ) : (
                      <Visibility fontSize="small" />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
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
            margin="dense"
            label="Yangi parol"
            type={showNewPassword ? 'text' : 'password'}
            fullWidth
            variant="outlined"
            value={passwordData.newPassword}
            onChange={(e) =>
              setPasswordData({ ...passwordData, newPassword: e.target.value })
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon sx={{ color: '#000000' }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    edge="end"
                    sx={{ color: '#000000' }}
                  >
                    {showNewPassword ? (
                      <VisibilityOff fontSize="small" />
                    ) : (
                      <Visibility fontSize="small" />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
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
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handlePasswordDialogClose}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              color: '#000000',
            }}
          >
            Bekor qilish
          </Button>
          <Button
            onClick={handlePasswordChange}
            variant="contained"
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              px: 3,
              bgcolor: '#FFD700',
              color: '#000000',
              '&:hover': {
                bgcolor: '#ffca28',
              },
            }}
          >
            Saqlash
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Layout;