import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import React from "react";
import { clearCart } from "../redux/cartSlice";
import { addOrder } from "../redux/orderSlice";
import { useTheme } from "../contexts/ThemeContext";

function Checkout() {
  const cartItems = useSelector(state => state.cart.items);
  const appliedPromoCode = useSelector(state => state.cart.appliedPromoCode);
  const discount = useSelector(state => state.cart.discount);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { colors } = useTheme();
  
  const [address, setAddress] = React.useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: ""
  });
  const [loading, setLoading] = React.useState(false);

  const subtotal = cartItems.reduce(
    (total, item) => total + (Math.round(item.product.price * 80) * item.quantity), 0
  );
  
  const discountAmount = Math.round((subtotal * discount) / 100);
  const totalAmount = subtotal - discountAmount;

  const handleAddressChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async () => {
    if (!address.name || !address.phone || !address.street || !address.city || !address.state || !address.pincode) {
      alert("Please fill all address fields");
      return;
    }

    if (cartItems.length === 0) {
      alert("Cart is empty");
      return;
    }

    setLoading(true);
    const orderId = Date.now().toString();
    
    try {
      const orderData = {
        address: `${address.name}, ${address.phone}, ${address.street}, ${address.city}, ${address.state}, ${address.pincode}`,
        items: cartItems.map(item => ({
          productId: item.product.id,
          title: item.product.title,
          price: Math.round(item.product.price * 80),
          quantity: item.quantity
        }))
      };

      // Try server first
      try {
        const response = await axios.post("http://localhost:9090/orders/checkout", orderData);
        const serverOrderId = response.data.match(/\d+/)?.[0] || orderId;
        
        dispatch(addOrder({
          id: serverOrderId,
          address: orderData.address,
          items: cartItems.map(item => ({
            productId: item.product.id,
            title: item.product.title,
            price: item.product.price,
            quantity: item.quantity,
            image: item.product.image
          })),
          totalAmount: totalAmount,
          status: "Pending",
          placedTime: new Date().toISOString()
        }));
      } catch (serverError) {
        // Fallback: Save order locally if server fails
        console.warn("Server unavailable, saving order locally:", serverError);
        dispatch(addOrder({
          id: orderId,
          address: orderData.address,
          items: cartItems.map(item => ({
            productId: item.product.id,
            title: item.product.title,
            price: item.product.price,
            quantity: item.quantity,
            image: item.product.image
          })),
          totalAmount: totalAmount,
          status: "Pending (Offline)",
          placedTime: new Date().toISOString()
        }));
      }
      
      dispatch(clearCart());
      alert("Order Placed Successfully!");
      navigate("/orders");
    } catch (error) {
      console.error("Checkout failed:", error);
      alert("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div style={{ 
        padding: "20px", 
        textAlign: "center",
        backgroundColor: colors.background,
        minHeight: "100vh"
      }}>
        <h3 style={{ color: colors.text }}>Your cart is empty</h3>
        <button 
          onClick={() => navigate("/")} 
          style={{ 
            padding: "12px 24px",
            backgroundColor: colors.primary,
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: "100vh",
      backgroundColor: colors.background,
      padding: "20px"
    }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <button 
          onClick={() => navigate("/cart")}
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
          ← Back to Cart
        </button>
        
        <div style={{
          backgroundColor: colors.cardBg,
          borderRadius: "12px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          padding: "30px"
        }}>
          <h2 style={{ color: colors.text, textAlign: "center", marginBottom: "30px" }}>🛒 Checkout</h2>
          
          {/* Order Summary */}
          <div style={{ 
            backgroundColor: colors.background,
            padding: "25px",
            borderRadius: "12px",
            marginBottom: "30px"
          }}>
            <h3 style={{ color: colors.text, marginBottom: "20px" }}>📦 Order Summary</h3>
            {cartItems.map(({ product, quantity }) => (
              <div key={product.id} style={{ 
                display: "flex", 
                alignItems: "center",
                padding: "15px 0", 
                borderBottom: `1px solid ${colors.border}`
              }}>
                <div style={{
                  width: "60px",
                  height: "60px",
                  backgroundColor: colors.cardBg,
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "15px",
                  border: `1px solid ${colors.border}`
                }}>
                  <img 
                    src={product.image} 
                    alt={product.title} 
                    style={{ width: "50px", height: "50px", objectFit: "contain" }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: "0", fontWeight: "600", color: colors.text }}>
                    {product.title.slice(0, 40)}...
                  </p>
                  <p style={{ margin: "5px 0 0 0", color: colors.textSecondary, fontSize: "14px" }}>
                    Quantity: {quantity}
                  </p>
                </div>
                <span style={{ fontWeight: "bold", color: colors.text }}>₹{Math.round(product.price * 80) * quantity}</span>
              </div>
            ))}
            
            <div style={{ borderTop: `2px solid ${colors.border}`, paddingTop: "15px", marginTop: "15px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <span style={{ color: colors.textSecondary }}>Subtotal:</span>
                <span style={{ color: colors.text, fontWeight: "600" }}>₹{subtotal}</span>
              </div>
              {appliedPromoCode && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ color: colors.success }}>Discount ({appliedPromoCode} - {discount}%):</span>
                  <span style={{ color: colors.success, fontWeight: "600" }}>-₹{discountAmount}</span>
                </div>
              )}
              <div style={{ borderTop: `2px solid ${colors.primary}`, paddingTop: "10px", marginTop: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontWeight: "bold", fontSize: "20px", color: colors.text }}>Total:</span>
                  <span style={{ fontWeight: "bold", fontSize: "20px", color: colors.primary }}>₹{totalAmount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div style={{ marginBottom: "30px" }}>
            <h3 style={{ color: colors.text, marginBottom: "20px" }}>🏠 Delivery Address</h3>
            <div style={{ display: "grid", gap: "15px" }}>
              <input
                name="name"
                placeholder="Full Name"
                value={address.name}
                onChange={handleAddressChange}
                style={{ 
                  padding: "12px 15px", 
                  border: `2px solid ${colors.border}`, 
                  borderRadius: "8px",
                  backgroundColor: colors.cardBg,
                  color: colors.text,
                  fontSize: "16px"
                }}
              />
              <input
                name="phone"
                placeholder="Phone Number"
                value={address.phone}
                onChange={handleAddressChange}
                style={{ 
                  padding: "12px 15px", 
                  border: `2px solid ${colors.border}`, 
                  borderRadius: "8px",
                  backgroundColor: colors.cardBg,
                  color: colors.text,
                  fontSize: "16px"
                }}
              />
              <input
                name="street"
                placeholder="Street Address"
                value={address.street}
                onChange={handleAddressChange}
                style={{ 
                  padding: "12px 15px", 
                  border: `2px solid ${colors.border}`, 
                  borderRadius: "8px",
                  backgroundColor: colors.cardBg,
                  color: colors.text,
                  fontSize: "16px"
                }}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                <input
                  name="city"
                  placeholder="City"
                  value={address.city}
                  onChange={handleAddressChange}
                  style={{ 
                    padding: "12px 15px", 
                    border: `2px solid ${colors.border}`, 
                    borderRadius: "8px",
                    backgroundColor: colors.cardBg,
                    color: colors.text,
                    fontSize: "16px"
                  }}
                />
                <input
                  name="state"
                  placeholder="State"
                  value={address.state}
                  onChange={handleAddressChange}
                  style={{ 
                    padding: "12px 15px", 
                    border: `2px solid ${colors.border}`, 
                    borderRadius: "8px",
                    backgroundColor: colors.cardBg,
                    color: colors.text,
                    fontSize: "16px"
                  }}
                />
              </div>
              <input
                name="pincode"
                placeholder="Pincode"
                value={address.pincode}
                onChange={handleAddressChange}
                style={{ 
                  padding: "12px 15px", 
                  border: `2px solid ${colors.border}`, 
                  borderRadius: "8px",
                  backgroundColor: colors.cardBg,
                  color: colors.text,
                  fontSize: "16px"
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "15px", marginTop: "30px" }}>
            <button 
              onClick={handlePlaceOrder}
              disabled={loading || cartItems.length === 0}
              style={{ 
                padding: "15px 30px", 
                backgroundColor: loading || cartItems.length === 0 ? "#ccc" : colors.success, 
                color: "white", 
                border: "none", 
                borderRadius: "8px",
                cursor: loading || cartItems.length === 0 ? "not-allowed" : "pointer",
                fontSize: "16px",
                fontWeight: "600",
                flex: 1
              }}
            >
              {loading ? "Placing Order..." : "🛒 Place Order"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;