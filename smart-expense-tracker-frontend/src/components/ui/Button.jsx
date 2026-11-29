import React from 'react';
import './Button.css';

export default function Button({ children, type = 'button', variant = 'primary', isLoading = false, style, onClick, ...rest }) {
  const className = `btn btn-${variant}`;
  return (
    <button
      type={type}
      className={className}
      disabled={isLoading}
      style={style}
      onClick={onClick}
      {...rest}
    >
      {isLoading ? (
        <span className="spinner" />
      ) : (
        children
      )}
    </button>
  );
}
