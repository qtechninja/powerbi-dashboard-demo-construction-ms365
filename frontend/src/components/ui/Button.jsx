import { Loader2 } from 'lucide-react';

const variantClass = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
};

export default function Button({ children, variant = 'primary', loading = false, disabled = false, onClick, type = 'button', className = '' }) {
  return (
    <button
      type={type}
      className={`${variantClass[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
      {children}
    </button>
  );
}
