import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  CircularProgress,
  InputAdornment,
  IconButton,
  Fade,
  useTheme,
} from '@mui/material';
import {
  Person,
  Lock,
  Login as LoginIcon,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import api from '../utils/axios';
import { useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';

const Login = () => {
  const theme = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log('Login request body:', { username, password });

      const response = await api.post('/api/admin/login', {
        username,
        password,
      });

      console.log('Full login response:', {
        status: response.status,
        headers: response.headers,
        data: response.data,
      });

      if (response.data.success) {
        const { token, admin } = response.data.data;

        console.log('Token structure:', {
          raw: token,
          length: token?.length,
          startsWithBearer: token?.startsWith('Bearer '),
        });
        console.log('Admin data:', admin);

        if (!token) {
          throw new Error('Token topilmadi');
        }
        if (!admin) {
          throw new Error("Admin ma'lumotlari topilmadi");
        }

        const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
        localStorage.setItem('token', cleanToken);
        localStorage.setItem('adminData', JSON.stringify(admin));

        console.log('Saved data:', {
          token: localStorage.getItem('token'),
          adminData: localStorage.getItem('adminData'),
        });

        toast.success('Muvaffaqiyatli kirish!', {
          position: 'top-right',
          duration: 3000,
        });

        navigate('/');
      } else {
        toast.error("Login yoki parol noto'g'ri", {
          position: 'top-right',
          duration: 4000,
        });
      }
    } catch (err) {
      console.error('Login error:', {
        message: err.message,
        response: {
          status: err.response?.status,
          statusText: err.response?.statusText,
          data: err.response?.data,
          headers: err.response?.headers,
        },
        request: {
          headers: err.config?.headers,
          url: err.config?.url,
          method: err.config?.method,
        },
      });

      const errorMessage =
        err.response?.status === 401
          ? "Login yoki parol noto'g'ri"
          : err.message.includes('Token') || err.message.includes('Admin')
          ? err.message
          : 'Serverga ulanishda xatolik yuz berdi';

      toast.error(errorMessage, {
        position: 'top-right',
        duration: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="main">
      <Toaster />
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#FFFFFF', // theme.colors.background.light
        }}
      >
        <Fade in timeout={600}>
          <Paper
            sx={{
              p: { xs: 3, sm: 4 },
              borderRadius: 3,
              width: '100%',
              maxWidth: 400,
              background: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(0, 0, 0, 0.1)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
            }}
          >
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <LoginIcon
                sx={{
                  fontSize: 48,
                  color: '#FFD700', // theme.colors.primary.light
                  mb: 1,
                }}
              />
              <Typography
                variant="h5"
                component="h1"
                sx={{
                  fontWeight: 600,
                  color: '#000000', // theme.colors.text.light
                }}
              >
                Admin Panel
              </Typography>
              <Typography
                variant="body2"
                sx={{ mt: 1, color: '#6b7280' }}
              >
                Tizimga kirish uchun ma'lumotlaringizni kiriting
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                margin="normal"
                label="Login"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
                required
                variant="outlined"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: '#6b7280' }} />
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
                    color: '#6b7280',
                  },
                }}
              />
              <TextField
                fullWidth
                margin="normal"
                label="Parol"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                variant="outlined"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: '#6b7280' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        sx={{ color: '#6b7280' }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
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
                    color: '#6b7280',
                  },
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{
                  mt: 3,
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 500,
                  bgcolor: '#FFD700', // theme.colors.primary.light
                  color: '#000000', // theme.colors.text.light
                  '&:hover': {
                    bgcolor: '#ffca28',
                  },
                }}
                startIcon={
                  loading ? <CircularProgress size={20} sx={{ color: '#000000' }} /> : null
                }
              >
                {loading ? 'Yuklanmoqda...' : 'Kirish'}
              </Button>
            </Box>
          </Paper>
        </Fade>
      </Box>
    </Box>
  );
};

export default Login;