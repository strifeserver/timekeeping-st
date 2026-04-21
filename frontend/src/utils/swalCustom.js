import Swal from 'sweetalert2';

export const AtelierSwal = Swal.mixin({
  customClass: {
    confirmButton: 'btn btn-primary bg-organic-gradient',
    cancelButton: 'btn btn-secondary',
    popup: 'glass-panel',
    title: 'swal-title-custom',
    htmlContainer: 'swal-text-custom'
  },
  buttonsStyling: false,
  background: 'var(--surface-container-lowest)',
  color: 'var(--on-surface)',
  backdrop: `rgba(0,0,0,0.4) backdrop-filter: blur(8px)`,
  showClass: {
    popup: 'animate__animated animate__fadeInDown animate__faster'
  },
  hideClass: {
    popup: 'animate__animated animate__fadeOutUp animate__faster'
  }
});

export const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: 'var(--surface-container-highest)',
  color: 'var(--on-surface)',
  customClass: {
    popup: 'glass-panel'
  },
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer);
    toast.addEventListener('mouseleave', Swal.resumeTimer);
  }
});

export default AtelierSwal;
