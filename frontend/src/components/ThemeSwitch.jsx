import { FaMoon, FaSun } from 'react-icons/fa6';

function ThemeSwitch({ theme, onThemeToggle, className = '' }) {
  const isDark = theme === 'dark';
  const title = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      title={title}
      className={`theme-switch ${className}`.trim()}
      onClick={onThemeToggle}
    >
      <span className="theme-switch-track" aria-hidden="true" />
      <span className="theme-switch-icon theme-switch-sun" aria-hidden="true"><FaSun /></span>
      <span className="theme-switch-icon theme-switch-moon" aria-hidden="true"><FaMoon /></span>
      <span className="theme-switch-knob" aria-hidden="true" />
    </button>
  );
}

export default ThemeSwitch;
