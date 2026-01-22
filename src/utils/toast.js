import toast from 'react-hot-toast';

export const showToast = {
  success: (message) => {
    toast.success(message, {
      style: {
        background: '#10b981',
        color: '#fff',
      },
    });
  },

  error: (message) => {
    toast.error(message, {
      style: {
        background: '#ef4444',
        color: '#fff',
      },
    });
  },

  loading: (message) => {
    return toast.loading(message);
  },

  promise: (promise, messages) => {
    return toast.promise(promise, {
      loading: messages.loading || 'Procesando...',
      success: messages.success || '¡Operación exitosa!',
      error: messages.error || 'Ocurrió un error',
    });
  },

  custom: (message, options = {}) => {
    toast(message, options);
  }
};

export default showToast;