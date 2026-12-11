import React from 'react';

export const Loader = ({ size = 'md', text = 'Loading...' }) => {
  const getDimension = () => {
    switch (size) {
      case 'sm':
        return 20;
      case 'lg':
        return 48;
      case 'md':
      default:
        return 32;
    }
  };

  const dim = getDimension();

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      padding: '24px',
    }}>
      <div
        style={{
          width: `${dim}px`,
          height: `${dim}px`,
          borderRadius: '50%',
          border: '3px solid var(--border-color)',
          borderTopColor: 'var(--color-primary)',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      {text && (
        <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          {text}
        </span>
      )}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Loader;
