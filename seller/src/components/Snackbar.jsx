import React from 'react';
import {
  Snackbar as MuiSnackbar,
  Alert,
  Box,
  Fade,
} from '@mui/material';

const Snackbar = ({ open, onClose, message, severity }) => {
  return (
    <MuiSnackbar
      open={open}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      TransitionComponent={Fade}
      TransitionProps={{ timeout: 600 }}
    >
      <Alert
        onClose={onClose}
        severity={severity || 'info'}
        sx={{
          borderRadius: '8px',
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)',
          color: '#000000',
          '& .MuiAlert-icon': {
            color: severity === 'success' ? '#00C49F' :
                   severity === 'error' ? '#FF5252' :
                   severity === 'warning' ? '#FFBB28' : '#FFD700',
          },
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 40px rgba(31, 38, 135, 0.3)',
          },
        }}
      >
        {message}
      </Alert>
    </MuiSnackbar>
  );
};

export default Snackbar;