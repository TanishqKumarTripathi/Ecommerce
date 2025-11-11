import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../redux/cartSlice";
import { useTheme } from "../contexts/ThemeContext";
import Recommendations from "../Components/Recommendations";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { colors } = useTheme();

  useEffect(() => {
    // Fetch specific product
    fetch(`http://localhost:9090/product/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Server error');
        return res.json();
      })
      .then(data => setProduct(data))
      .catch(error => {
        console.error('Failed to fetch product:', error);
        alert('🚫 Unable to connect to server. Please check your connection and try again.');
        navigate('/');
      });
    
    // Fetch all products for recommendations
    fetch("http://localhost:9090/product")
      .then(res => {
        if (!res.ok) throw new Error('Server error');
        return res.json();
      })
      .then(data => setAllProducts(data))
      .catch(error => console.error('Failed to fetch products for recommendations:', error));
  }, [id, navigate]);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      dispatch(addToCart(product));
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const getRelatedProducts = () => {
    return allProducts
      .filter(p => p.category === product?.category && p.id !== product.id)
      .slice(0, 4);
  };

  if (!product) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        height: "50vh",
        fontSize: "18px",
        color: colors.primary,
        backgroundColor: colors.background,
        minHeight: "100vh"
      }}>
        Loading product details...
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: "100vh", 
      backgroundColor: colors.background, 
      paddingBottom: "40px" 
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)}
          style={{
            padding: "10px 20px",
            backgroundColor: colors.primary,
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            marginBottom: "20px",
            fontSize: "14px"
          }}
        >
          ← Back
        </button>

        {/* Product Details Card */}
        <div style={{
          backgroundColor: colors.cardBg,
          borderRadius: "12px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          overflow: "hidden",
          marginBottom: "40px"
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "40px",
            padding: "40px",
            alignItems: "center"
          }}>
            {/* Product Image */}
            <div style={{
              backgroundColor: colors.background,
              borderRadius: "12px",
              padding: "30px",
              textAlign: "center"
            }}>
              <img 
                src={product.image} 
                alt={product.title} 
                style={{ 
                  width: "100%", 
                  maxWidth: "300px", 
                  height: "300px", 
                  objectFit: "contain" 
                }} 
              />
            </div>

            {/* Product Info */}
            <div>
              <div style={{
                backgroundColor: colors.primary,
                color: "white",
                padding: "8px 16px",
                borderRadius: "20px",
                display: "inline-block",
                fontSize: "12px",
                fontWeight: "600",
                marginBottom: "15px",
                textTransform: "uppercase"
              }}>
                {product.category}
              </div>
              
              <h1 style={{ 
                fontSize: "32px", 
                fontWeight: "bold", 
                color: colors.text, 
                marginBottom: "15px",
                lineHeight: "1.3"
              }}>
                {product.title}
              </h1>
              
              <div style={{ marginBottom: "20px" }}>
                <span style={{ 
                  fontSize: "36px", 
                  fontWeight: "bold", 
                  color: "#e74c3c" 
                }}>
                  ₹{Math.round(product.price * 80)}
                </span>
                <span style={{ 
                  fontSize: "18px", 
                  color: colors.textSecondary, 
                  textDecoration: "line-through", 
                  marginLeft: "10px" 
                }}>
                  ₹{Math.round(product.price * 80 * 1.2)}
                </span>
                <span style={{ 
                  backgroundColor: "#28a745", 
                  color: "white", 
                  padding: "4px 8px", 
                  borderRadius: "4px", 
                  fontSize: "12px", 
                  marginLeft: "10px" 
                }}>
                  17% OFF
                </span>
              </div>

              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                marginBottom: "25px",
                fontSize: "16px"
              }}>
                <span style={{ color: "#f39c12", marginRight: "8px" }}>⭐⭐⭐⭐⭐</span>
                <span style={{ fontWeight: "600", marginRight: "8px", color: colors.text }}>
                  {product.rating?.rate || product.rating}
                </span>
                <span style={{ color: colors.textSecondary }}>({product.rating?.count || "100+"} reviews)</span>
              </div>

              <p style={{ 
                color: colors.textSecondary, 
                lineHeight: "1.6", 
                marginBottom: "30px",
                fontSize: "16px"
              }}>
                {product.description || "High-quality product with excellent features and great value for money. Perfect for everyday use."}
              </p>

              {/* Quantity and Add to Cart */}
              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "20px", 
                marginBottom: "20px" 
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontWeight: "600", color: colors.text }}>Quantity:</span>
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    style={{
                      padding: "8px 12px",
                      border: `1px solid ${colors.border}`,
                      borderRadius: "4px",
                      cursor: "pointer",
                      backgroundColor: colors.cardBg,
                      color: colors.text
                    }}
                  >
                    -
                  </button>
                  <span style={{ 
                    padding: "8px 16px", 
                    border: `1px solid ${colors.border}`, 
                    borderRadius: "4px",
                    minWidth: "50px",
                    textAlign: "center",
                    backgroundColor: colors.cardBg,
                    color: colors.text
                  }}>
                    {quantity}
                  </span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    style={{
                      padding: "8px 12px",
                      border: `1px solid ${colors.border}`,
                      borderRadius: "4px",
                      cursor: "pointer",
                      backgroundColor: colors.cardBg,
                      color: colors.text
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", gap: "15px" }}>
                <button 
                  onClick={handleAddToCart}
                  style={{
                    padding: "15px 30px",
                    backgroundColor: added ? "#28a745" : colors.primary,
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "16px",
                    fontWeight: "600",
                    flex: 1
                  }}
                >
                  {added ? "✓ Added to Cart!" : "🛒 Add to Cart"}
                </button>
                <button 
                  onClick={() => {
                    handleAddToCart();
                    navigate("/cart");
                  }}
                  style={{
                    padding: "15px 30px",
                    backgroundColor: "#e74c3c",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "16px",
                    fontWeight: "600"
                  }}
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {getRelatedProducts().length > 0 && (
          <Recommendations 
            products={getRelatedProducts()} 
            title={`More from ${product.category}`} 
          />
        )}
      </div>
    </div>
  );
}

export default ProductDetails;