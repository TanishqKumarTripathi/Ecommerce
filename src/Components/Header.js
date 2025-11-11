import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTheme } from "../contexts/ThemeContext";
import styles from "../styles/components/Header.module.css";

function Header() {
  const cartItems = useSelector(state => state.cart.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className={styles.header}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <h2 className={styles.logoText}>🏬 ShopEasy</h2>
        </Link>

        <nav className={styles.nav}>
          <Link to="/" className={styles.navLink}>Home</Link>
          <Link to="/orders" className={styles.navLink}>Orders</Link>
          
          <button
            onClick={toggleTheme}
            className={styles.themeToggle}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? "☀️" : "🌙"}
          </button>
          
          <Link to="/cart" className={styles.cartLink}>
            🛒
            {cartCount > 0 && (
              <span className={styles.cartBadge}>
                {cartCount}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </div>
  );
}

export default Header;