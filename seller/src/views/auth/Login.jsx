import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, checkAuth, getAuthError, getAuthLoading } from '../../store/auth';
import { Toaster, toast } from 'react-hot-toast';
import {
  Box,
  Paper,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  CircularProgress,
  Fade,
} from '@mui/material';
import { Visibility, VisibilityOff, Person, Lock } from '@mui/icons-material';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(checkAuth);
  const error = useSelector(getAuthError);
  const loading = useSelector(getAuthLoading);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error, { position: 'top-right', duration: 4000 });
    }
  }, [error]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(login(formData)).unwrap();
      toast.success('Muvaffaqiyatli kirish!', { position: 'top-right', duration: 4000 });
      navigate('/');
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e6e9f0 0%, #d1d9e6 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 4,
        px: { xs: 2, sm: 4, md: 6 },
      }}
    >
      <Toaster />
      <Fade in timeout={600}>
        <Paper
          sx={{
            p: { xs: 4, sm: 6 },
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            maxWidth: '450px',
            width: '100%',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
            },
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 600, color: '#000000', mb: 4, textAlign: 'center' }}>
            Kirish
          </Typography>

          <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <TextField
                fullWidth
                variant="outlined"
                name="username"
                placeholder="Foydalanuvchi nomi"
                value={formData.username}
                onChange={handleChange}
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: '#000000' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.9)',
                    '&:hover fieldset': { borderColor: '#FFD700' },
                    '&.Mui-focused fieldset': { borderColor: '#FFD700' },
                    '&.Mui-disabled': { background: 'rgba(255, 255, 255, 0.5)' },
                  },
                  '& .MuiInputBase-input': { color: '#000000' },
                  '& .MuiInputLabel-root': { color: '#000000' },
                }}
              />

              <TextField
                fullWidth
                variant="outlined"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Parol"
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: '#000000' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        sx={{ color: '#000000' }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.9)',
                    '&:hover fieldset': { borderColor: '#FFD700' },
                    '&.Mui-focused fieldset': { borderColor: '#FFD700' },
                    '&.Mui-disabled': { background: 'rgba(255, 255, 255, 0.5)' },
                  },
                  '& .MuiInputBase-input': { color: '#000000' },
                  '& .MuiInputLabel-root': { color: '#000000' },
                }}
              />

              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{
                  borderRadius: '8px',
                  backgroundColor: '#FFD700',
                  color: '#000000',
                  textTransform: 'none',
                  py: 1.5,
                  fontWeight: 500,
                  '&:hover': { backgroundColor: '#ffca28' },
                  '&.Mui-disabled': {
                    backgroundColor: 'rgba(255, 215, 0, 0.7)',
                    color: '#000000',
                  },
                }}
                startIcon={loading ? <CircularProgress size={20} sx={{ color: '#000000' }} /> : null}
              >
                {loading ? 'Yuklanmoqda...' : 'Kirish'}
              </Button>
            </Box>
          </form>
        </Paper>
      </Fade>
    </Box>
  );
};

export default Login;