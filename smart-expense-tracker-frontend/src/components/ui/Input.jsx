/* src/components/ui/Input.jsx */
import React, { useState } from 'react';
import './Input.css';

/**
 * Input component with optional left icon and optional show/hide password toggle.
 * Props:
 *   - type: input type (default "text"); password type will get a toggle button.
 *   - icon: React element to render inside the left side of the input.
 *   - placeholder, name, value, onChange, required, etc. passed through ...rest.
 */
export default function Input({ type = 'text', icon, ...rest }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className="input-wrapper">
      {icon && <span className="input-icon">{icon}</span>}
      <input className="input-field" type={inputType} {...rest} />
      {isPassword && (
        <button
          type="button"
          className="password-toggle"
          onClick={() => setShowPassword((v) => !v)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? '🙈' : '👁'}
        </button>
      )}
    </div>
  );
}
