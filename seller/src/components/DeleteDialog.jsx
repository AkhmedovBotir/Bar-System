import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  IconButton,
  Box,
  Fade,
  Paper,
} from '@mui/material';
import { Close, Delete } from '@mui/icons-material';

const DeleteDialog = ({ open, onClose, onConfirm, loading, title, description }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Fade}
      TransitionProps={{ timeout: 600 }}
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: '12px',
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
          maxWidth: '450px',
          width: '100%',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
          },
        },
      }}
    >
      <Box sx={{ position: 'relative', p: 4 }}>
        <IconButton
          onClick={onClose}
          sx={{ position: 'absolute', top: 8, right: 8, color: '#000000' }}
          disabled={loading}
        >
          <Close />
        </IconButton>
        <DialogTitle sx={{ p: 0, mb: 2 }}>
          <Typography variant="h6" sx={{ color: '#000000', fontWeight: 600 }}>
            {title || "O'chirishni tasdiqlash"}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 0, mb: 3 }}>
          <Typography sx={{ color: '#000000' }}>
            {description || "Bu amalni o'chirishni xohlaysizmi? Bu amalni orqaga qaytarib bo'lmaydi."}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 0, display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            onClick={onClose}
            disabled={loading}
            sx={{
              color: '#000000',
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              textTransform: 'none',
              px: 3,
              py: 1,
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.2)' },
              '&.Mui-disabled': { color: '#000000', opacity: 0.5 },
            }}
          >
            Bekor qilish
          </Button>
          <Button
            onClick={onConfirm}
            disabled={loading}
            startIcon={loading ? null : <Delete />}
            sx={{
              bgcolor: '#FF5252',
              color: '#000000',
              borderRadius: '8px',
              textTransform: 'none',
              px: 3,
              py: 1,
              '&:hover': { bgcolor: '#FF1744' },
              '&.Mui-disabled': { bgcolor: 'rgba(255, 82, 82, 0.7)', color: '#000000' },
            }}
          >
            {loading ? <CircularProgress size={20} sx={{ color: '#000000' }} /> : "O'chirish"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default DeleteDialog;