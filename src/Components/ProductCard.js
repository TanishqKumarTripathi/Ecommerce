import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../redux/cartSlice";
import { useTheme } from "../contexts/ThemeContext";
import styles from "../styles/components/ProductCard.module.css";

function ProductCard({ product }) {
  const dispatch = useDispatch();
  const [added, setAdded] = useState(false);
  const { colors } = useTheme();

  const handleAddToCart = () => {
    dispatch(addToCart(product));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };
  
  return (
    <div 
      className={styles.card}
      style={{ backgroundColor: colors.cardBg }}
    >
      <Link 
        to={`/product/${product.id}`} 
        className={styles.link}
        style={{ color: colors.text }}
      >
        <div 
          className={styles.imageContainer}
          style={{ backgroundColor: colors.background }}
        >
          <img 
            src={product.image} 
            alt={product.title} 
            className={styles.image}
          />
        </div>
        <h4 
          className={styles.title}
          style={{ color: colors.text }}
        >
          {product.title.slice(0, 25)}...
        </h4>
        <p className={styles.price}>
          ₹{Math.round(product.price * 80)}
        </p>
        <p className={styles.rating}>
          ⭐ {product.rating?.rate || product.rating} ({product.rating?.count || "Reviews"})
        </p>
      </Link>
      <button 
        onClick={handleAddToCart} 
        className={`${styles.addButton} ${added ? styles.added : styles.normal}`}
      >
        {added ? "✓ Added!" : "🛒 Add to Cart"}
      </button>
    </div>
  );
}

export default ProductCard;