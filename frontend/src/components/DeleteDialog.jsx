import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Divider,
  IconButton,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import CloseIcon from '@mui/icons-material/Close';

const DeleteDialog = ({ open, onClose, onConfirm, loading, title, description }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          borderRadius: '12px',
          minWidth: '400px',
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
          },
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#000000' }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#000000' }}>
          {title}
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{ color: '#000000', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.3)' }} />
      <DialogContent>
        <Typography sx={{ color: '#000000', fontWeight: 500 }}>
          {description}
        </Typography>
      </DialogContent>
      <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.3)' }} />
      <DialogActions sx={{ p: 2.5 }}>
        <Button
          onClick={onClose}
          sx={{
            borderRadius: '8px',
            textTransform: 'none',
            color: '#000000',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
            },
          }}
        >
          Bekor qilish
        </Button>
        <LoadingButton
          variant="contained"
          onClick={onConfirm}
          loading={loading}
          sx={{
            borderRadius: '8px',
            textTransform: 'none',
            backgroundColor: '#ef4444',
            color: '#000000',
            border: '1px solid rgba(239, 68, 68, 0.6)',
            '&:hover': {
              backgroundColor: '#dc2626',
            },
            '&.MuiLoadingButton-loading': {
              backgroundColor: 'rgba(239, 68, 68, 0.7)',
            },
          }}
        >
          O'chirish
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteDialog;