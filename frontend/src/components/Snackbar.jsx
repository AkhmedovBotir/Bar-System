import React from 'react';
import { Snackbar as MuiSnackbar, Alert } from '@mui/material';

const Snackbar = ({ open, onClose, message, severity = 'info', autoHideDuration = 6000 }) => {
  // Map severity to custom colors for consistency with Statistics/Sellers
  const severityStyles = {
    success: {
      backgroundColor: 'rgba(76, 175, 80, 0.9)', // #4caf50 with opacity
      color: '#000000',
      border: '1px solid rgba(76, 175, 80, 0.6)',
    },
    error: {
      backgroundColor: 'rgba(239, 68, 68, 0.9)', // #ef4444 with opacity
      color: '#000000',
      border: '1px solid rgba(239, 68, 68, 0.6)',
    },
    warning: {
      backgroundColor: 'rgba(255, 152, 0, 0.9)', // #ff9800 with opacity
      color: '#000000',
      border: '1px solid rgba(255, 152, 0, 0.6)',
    },
    info: {
      backgroundColor: 'rgba(255, 215, 0, 0.9)', // #FFD700 with opacity
      color: '#000000',
      border: '1px solid rgba(255, 215, 0, 0.6)',
    },
  };

  return (
    <MuiSnackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }} // Changed to top-right to match Toaster
    >
      <Alert
        onClose={onClose}
        severity={severity}
        variant="filled"
        sx={{
          borderRadius: '12px',
          minWidth: '300px',
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
          },
          ...severityStyles[severity],
          '& .MuiAlert-icon': {
            fontSize: '24px',
            color: '#000000',
          },
          '& .MuiAlert-message': {
            color: '#000000',
            fontWeight: 500,
          },
        }}
      >
        {message}
      </Alert>
    </MuiSnackbar>
  );
};

export default Snackbar;