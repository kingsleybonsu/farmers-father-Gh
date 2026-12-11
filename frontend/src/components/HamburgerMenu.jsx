import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaBars, FaCartShopping } from 'react-icons/fa6';
import ThemeSwitch from './ThemeSwitch.jsx';

function HamburgerMenu({
  isAuthenticated,
  farmerName,
  isBuyerAuthenticated,
  buyerName,
  onLogout,
  onBuyerLogout,
  theme,
  onThemeToggle,
  itemCount,
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mobile-nav">
      <Link className="cart-nav-link mobile-cart-link" to="/cart" aria-label={`Shopping cart, ${itemCount} items`}>
        <FaCartShopping aria-hidden="true" />
        <span className="cart-count-badge">{itemCount > 99 ? '99+' : itemCount}</span>
      </Link>
      <ThemeSwitch theme={theme} onThemeToggle={onThemeToggle} className="mobile-theme-toggle" />
      <button className="hamburger-button" onClick={() => setOpen((prev) => !prev)}>
        <span className="sr-only">Toggle navigation menu</span>
        <FaBars aria-hidden="true" />
      </button>
      {open && (
        <div className="mobile-menu">
          <Link to="/" onClick={() => setOpen(false)}>
            Marketplace
          </Link>
          {isBuyerAuthenticated ? (
            <>
              <div className="mobile-farmer mobile-menu-heading">Hello, {buyerName}</div>
              <Link to="/cart" onClick={() => setOpen(false)}>Cart</Link>
              <Link to="/my-orders" onClick={() => setOpen(false)}>My orders</Link>
              <ThemeSwitch theme={theme} onThemeToggle={onThemeToggle} className="mobile-menu-theme-toggle" />
              <button className="nav-button mobile-logout" onClick={() => { setOpen(false); onBuyerLogout(); }}>
                Logout
              </button>
            </>
          ) : isAuthenticated ? (
            <>
              <div className="mobile-farmer mobile-menu-heading">Hello, {farmerName}</div>
              <Link to="/sell" onClick={() => setOpen(false)}>
                Sell Produce
              </Link>
              <Link to="/dashboard" onClick={() => setOpen(false)}>
                Dashboard
              </Link>
              <Link to="/produce" onClick={() => setOpen(false)}>My produce</Link>
              <Link to="/profile" onClick={() => setOpen(false)}>Profile</Link>
              <Link to="/settings" onClick={() => setOpen(false)}>Settings</Link>
              <ThemeSwitch theme={theme} onThemeToggle={onThemeToggle} className="mobile-menu-theme-toggle" />
              <button className="nav-button mobile-logout" onClick={() => onLogout()}>
                Logout
              </button>
            </>
          ) : (
            <>
              <ThemeSwitch theme={theme} onThemeToggle={onThemeToggle} className="mobile-menu-theme-toggle" />
              <Link to="/login" onClick={() => setOpen(false)}>
                Login
              </Link>
              <Link to="/register" onClick={() => setOpen(false)}>
                Become a Farmer
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default HamburgerMenu;
