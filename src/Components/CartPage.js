// src/Components/CartPage.js
import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { removeFromCart, increaseQuantity, decreaseQuantity, clearCart } from "../redux/cartSlice";

function CartPage() {
  const cartItems = useSelector(state => state.cart.items);
  const dispatch = useDispatch();

  const [address, setAddress] = useState({
    name: "",
    line1: "",
    city: "",
    state: "",
    postalCode: "",
    country: "IN"
  });

  const totalPriceINR = cartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity * 80,
    0
  );

  const handleAddressChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const proceedToCheckout = async () => {
    if (cartItems.length === 0) return alert("Cart is empty");

    // Simple validation
    if (!address.name || !address.line1 || !address.city || !address.state || !address.postalCode) {
      return alert("Please fill in all address fields");
    }

    const payload = {
      address: `${address.name}, ${address.line1}, ${address.city}, ${address.state}, ${address.postalCode}, ${address.country}`,
      items: cartItems.map(item => ({
        productId: item.product.id,
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.image
      }))
    };

    try {
      const response = await fetch("http://localhost:9090/orders/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Order placed successfully!");
        dispatch(clearCart());
      } else {
        const text = await response.text();
        throw new Error(`Checkout failed: ${response.status} ${text}`);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to place order. Check console.");
    }
  };

  if (cartItems.length === 0) {
    return <h2 style={{ padding: "20px" }}>Your cart is empty</h2>;
  }

  return (
    <div style={{ padding: "20px" }}>
      <h2>Shopping Cart</h2>

      {cartItems.map(({ product, quantity }) => (
        <div key={product.id} style={{
          display: "flex",
          alignItems: "center",
          borderBottom: "1px solid #ddd",
          padding: "10px 0"
        }}>
          <img src={product.image} alt={product.title} style={{ width: "80px", height: "80px", objectFit: "contain", marginRight: "15px" }} />
          <div style={{ flex: 1 }}>
            <h4>{product.title}</h4>
            <p>₹{(product.price * 80).toFixed(2)}</p>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <button onClick={() => dispatch(decreaseQuantity(product.id))}>-</button>
              <span>{quantity}</span>
              <button onClick={() => dispatch(increaseQuantity(product.id))}>+</button>
              <button onClick={() => dispatch(removeFromCart(product.id))} style={{ marginLeft: "10px" }}>Remove</button>
            </div>
          </div>
        </div>
      ))}

      <h3>Total: ₹{totalPriceINR.toFixed(2)}</h3>

      <h3>Shipping Address</h3>
      <div style={{ display: "flex", flexDirection: "column", maxWidth: "400px" }}>
        <input name="name" placeholder="Full Name" value={address.name} onChange={handleAddressChange} style={{ marginBottom: "8px", padding: "5px" }} />
        <input name="line1" placeholder="Address Line 1" value={address.line1} onChange={handleAddressChange} style={{ marginBottom: "8px", padding: "5px" }} />
        <input name="city" placeholder="City" value={address.city} onChange={handleAddressChange} style={{ marginBottom: "8px", padding: "5px" }} />
        <input name="state" placeholder="State" value={address.state} onChange={handleAddressChange} style={{ marginBottom: "8px", padding: "5px" }} />
        <input name="postalCode" placeholder="Postal Code" value={address.postalCode} onChange={handleAddressChange} style={{ marginBottom: "8px", padding: "5px" }} />
      </div>

      <div style={{ marginTop: "12px" }}>
        <button onClick={() => dispatch(clearCart())} style={{ padding: "8px 12px", marginRight: "8px" }}>Clear Cart</button>
        <button onClick={proceedToCheckout} style={{ padding: "8px 12px" }}>Proceed to Checkout</button>
      </div>
    </div>
  );
}

export default CartPage;

 