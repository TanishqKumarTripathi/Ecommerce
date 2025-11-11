import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { removeFromCart, increaseQuantity, decreaseQuantity, clearCart, applyPromoCode, removePromoCode } from "../redux/cartSlice";
import { useTheme } from "../contexts/ThemeContext";
import axios from "axios";
import styles from "../styles/pages/Cart.module.css";

function Cart() {
  const cartItems = useSelector(state => state.cart.items);
  const appliedPromoCode = useSelector(state => state.cart.appliedPromoCode);
  const discount = useSelector(state => state.cart.discount);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [promoCode, setPromoCode] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const { colors, isDark } = useTheme();

  const subtotal = cartItems.reduce(
    (total, item) => total + (Math.round(item.product.price * 80) * item.quantity), 0
  );
  
  const discountAmount = Math.round((subtotal * discount) / 100);
  const grandTotal = subtotal - discountAmount;

  const handleApplyPromoCode = async () => {
    if (!promoCode.trim()) {
      alert("Please enter a promo code");
      return;
    }
    
    setPromoLoading(true);
    try {
      const response = await axios.get(`http://localhost:9090/promocode/validate/${promoCode}`);
      dispatch(applyPromoCode({
        promoCode: response.data.promoCode,
        discountPercentage: response.data.discountPercentage
      }));
      setPromoCode("");
      alert(`Promo code applied! ${response.data.discountPercentage}% discount`);
    } catch (error) {
      if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
        alert('🚫 Server is unavailable. Cannot validate promo code right now.');
      } else {
        alert(error.response?.data || "Invalid or expired promo code");
      }
    } finally {
      setPromoLoading(false);
    }
  };

  const handleRemovePromoCode = () => {
    dispatch(removePromoCode());
  };

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }
    navigate("/checkout");
  };

  if (!cartItems || cartItems.length === 0) {
    return (
      <div 
        className={`${styles.emptyCart} ${isDark ? styles.dark : styles.light}`}
        style={{ backgroundColor: colors.background }}
      >
        <h3 className={styles.emptyTitle} style={{ color: colors.text }}>
          Your cart is empty
        </h3>
        <button 
          onClick={() => navigate("/")} 
          className={styles.continueBtn}
          style={{ backgroundColor: colors.primary }}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div 
      className={`${styles.container} ${isDark ? styles.dark : styles.light}`}
      style={{ backgroundColor: colors.background }}
    >
      <div 
        className={styles.cartCard}
        style={{ backgroundColor: colors.cardBg }}
      >
        <h2 
          className={styles.title}
          style={{ color: colors.text }}
        >
          🛒 Your Cart ({cartItems.length} items)
        </h2>
        
        {cartItems.map(({ product, quantity }) => (
          <div 
            key={product.id} 
            className={styles.cartItem}
            style={{ backgroundColor: colors.background }}
          >
            <img 
              src={product.image} 
              alt={product.title} 
              className={styles.productImage}
            />
            <div className={styles.productInfo}>
              <h4 className={styles.productTitle} style={{ color: colors.text }}>
                {product.title}
              </h4>
              <p className={styles.productPrice} style={{ color: colors.text }}>
                ₹{Math.round(product.price * 80)}
              </p>
              <p className={styles.productRating} style={{ color: colors.textSecondary }}>
                ⭐ {product.rating}
              </p>
              
              <div className={styles.quantityControls}>
                <button 
                  onClick={() => dispatch(decreaseQuantity(product.id))}
                  className={styles.quantityBtn}
                  style={{ 
                    backgroundColor: colors.cardBg,
                    color: colors.text,
                    borderColor: colors.border
                  }}
                >
                  -
                </button>
                <span 
                  className={styles.quantityDisplay}
                  style={{ 
                    borderColor: colors.border,
                    backgroundColor: colors.cardBg,
                    color: colors.text
                  }}
                >
                  {quantity}
                </span>
                <button 
                  onClick={() => dispatch(increaseQuantity(product.id))}
                  className={styles.quantityBtn}
                  style={{ 
                    backgroundColor: colors.cardBg,
                    color: colors.text,
                    borderColor: colors.border
                  }}
                >
                  +
                </button>
                <button 
                  onClick={() => dispatch(removeFromCart(product.id))}
                  className={styles.removeBtn}
                  style={{ backgroundColor: colors.danger }}
                >
                  Remove
                </button>
              </div>
              
              <p className={styles.subtotal} style={{ color: colors.text }}>
                Subtotal: ₹{Math.round(product.price * 80) * quantity}
              </p>
            </div>
          </div>
        ))}
        
        <div 
          className={styles.promoSection}
          style={{ backgroundColor: colors.background }}
        >
          <h4 className={styles.promoTitle} style={{ color: colors.text }}>
            Have a Promo Code?
          </h4>
          {!appliedPromoCode ? (
            <div>
              <div className={styles.promoInputGroup}>
                <input
                  type="text"
                  placeholder="Enter promo code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  className={styles.promoInput}
                  style={{
                    borderColor: colors.border,
                    backgroundColor: colors.cardBg,
                    color: colors.text
                  }}
                />
                <button
                  onClick={handleApplyPromoCode}
                  disabled={promoLoading}
                  className={styles.promoBtn}
                  style={{
                    backgroundColor: promoLoading ? "#ccc" : colors.primary
                  }}
                >
                  {promoLoading ? "Applying..." : "Apply"}
                </button>
              </div>
              <p 
                className={styles.skipText}
                style={{ color: colors.textSecondary }}
              >
                Or <span 
                  className={styles.skipLink}
                  style={{ color: colors.primary }}
                  onClick={handleProceedToCheckout}
                >
                  skip and continue
                </span> without promo code
              </p>
            </div>
          ) : (
            <div className={styles.appliedPromo}>
              <span className={styles.appliedText}>
                ✅ {appliedPromoCode} applied ({discount}% off)
              </span>
              <button
                onClick={handleRemovePromoCode}
                className={styles.removeBtn}
                style={{ backgroundColor: colors.danger, marginLeft: 0 }}
              >
                Remove
              </button>
            </div>
          )}
        </div>

        <div 
          className={styles.totalSection}
          style={{ 
            backgroundColor: colors.background,
            borderTopColor: colors.primary
          }}
        >
          <div className={styles.subtotalRow} style={{ color: colors.textSecondary }}>
            Subtotal: ₹{subtotal}
          </div>
          {appliedPromoCode && (
            <div className={styles.discountRow} style={{ color: colors.success }}>
              Discount ({discount}%): -₹{discountAmount}
            </div>
          )}
          <h3 className={styles.grandTotal} style={{ color: colors.text }}>
            Grand Total: ₹{grandTotal}
          </h3>
          
          <div className={styles.actionButtons}>
            <button 
              onClick={() => dispatch(clearCart())}
              className={styles.clearBtn}
            >
              Clear Cart
            </button>
            <button 
              onClick={handleProceedToCheckout}
              className={styles.checkoutBtn}
              style={{ backgroundColor: colors.primary }}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;
