import React from 'react';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  type = 'button',
  disabled = false,
  loading = false,
  icon: Icon,
  className = '',
  style: customStyle = {},
  ...props
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          background: 'var(--color-secondary)',
          color: '#ffffff',
          border: '1px solid var(--color-secondary)',
        };
      case 'outline':
        return {
          background: 'transparent',
          color: 'var(--text-main)',
          border: '1px solid var(--border-color)',
        };
      case 'ghost':
        return {
          background: 'transparent',
          color: 'var(--text-secondary)',
          border: '1px solid transparent',
        };
      case 'danger':
        return {
          background: 'var(--color-error)',
          color: '#ffffff',
          border: '1px solid var(--color-error)',
        };
      case 'success':
        return {
          background: 'var(--color-success)',
          color: '#ffffff',
          border: '1px solid var(--color-success)',
        };
      case 'primary':
      default:
        return {
          background: 'var(--gradient-primary)',
          color: '#ffffff',
          border: '1px solid transparent',
          boxShadow: 'var(--shadow-glow)',
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return { padding: '6px 12px', fontSize: '0.85rem' };
      case 'lg':
        return { padding: '14px 28px', fontSize: '1.05rem' };
      case 'md':
      default:
        return { padding: '10px 20px', fontSize: '0.95rem' };
    }
  };

  const style = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.6 : 1,
    transition: 'all var(--transition-fast)',
    ...getVariantStyles(),
    ...getSizeStyles(),
    ...customStyle,
  };

  return (
    <button
      type={type}
      style={style}
      onClick={onClick}
      disabled={disabled || loading}
      className={`btn-component ${className}`}
      {...props}
    >
      {loading ? (
        <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⟳</span>
      ) : (
        Icon && <Icon size={18} />
      )}
      {children}
    </button>
  );
};

export default Button;
