import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setOrders } from "../redux/orderSlice";
import { useTheme } from "../contexts/ThemeContext";
import axios from "axios";

function Orders() {
  const orders = useSelector(state => state.orders.orders);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const { colors } = useTheme();

  const formatDate = (dateString) => {
    if (!dateString) return "Recent";
    const date = new Date(dateString);
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    
    setCancellingOrder(orderId);
    try {
      // Try server first
      try {
        await axios.put(`http://localhost:9090/orders/cancel/${orderId}`);
      } catch (serverError) {
        console.warn("Server unavailable, updating locally:", serverError);
      }
      
      // Update order status in Redux store (works offline)
      const updatedOrders = orders.map(order => 
        order.id === orderId ? { ...order, status: "CANCELLED" } : order
      );
      dispatch(setOrders(updatedOrders));
      alert("Order cancelled successfully");
    } catch (error) {
      console.error("Failed to cancel order:", error);
      alert("Failed to cancel order");
    } finally {
      setCancellingOrder(null);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to permanently delete this order?")) return;
    
    setCancellingOrder(orderId);
    try {
      // Try server first
      try {
        await axios.delete(`http://localhost:9090/orders/delete/${orderId}`);
      } catch (serverError) {
        console.warn("Server unavailable, updating locally:", serverError);
      }
      
      // Remove from Redux store (works offline)
      const updatedOrders = orders.filter(order => order.id !== orderId);
      dispatch(setOrders(updatedOrders));
      alert("Order deleted successfully");
    } catch (error) {
      console.error("Failed to delete order:", error);
      alert("Failed to delete order");
    } finally {
      setCancellingOrder(null);
    }
  };

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'pending': return '#ffc107';
      case 'shipped': return '#17a2b8';
      case 'out_for_delivery': 
      case 'out for delivery': return '#fd7e14';
      case 'delivered': return '#28a745';
      case 'cancelled': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusIcon = (status) => {
    switch(status?.toLowerCase()) {
      case 'pending': return '⏳';
      case 'shipped': return '📦';
      case 'out_for_delivery':
      case 'out for delivery': return '🚚';
      case 'delivered': return '✅';
      case 'cancelled': return '❌';
      default: return '📋';
    }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axios.get("http://localhost:9090/orders/getAll");
        dispatch(setOrders(response.data));
      } catch (error) {
        console.error("Failed to fetch orders:", error);
        // Don't show alert, just use local orders from Redux
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [dispatch]);

  if (loading) {
    return (
      <div style={{ 
        padding: "20px", 
        textAlign: "center",
        backgroundColor: colors.background,
        minHeight: "100vh",
        color: colors.text
      }}>
        Loading orders...
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div style={{ 
        padding: "20px", 
        textAlign: "center",
        backgroundColor: colors.background,
        minHeight: "100vh"
      }}>
        <h2 style={{ color: colors.text }}>Your Orders</h2>
        <p style={{ color: colors.textSecondary }}>No orders found</p>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: "20px", 
      maxWidth: "800px", 
      margin: "0 auto",
      backgroundColor: colors.background,
      minHeight: "100vh"
    }}>
      <h2 style={{ color: colors.text, textAlign: "center", marginBottom: "30px" }}>
        📋 Your Orders ({orders.length})
      </h2>
      {orders.map(order => (
        <div key={order.id} style={{
          border: `1px solid ${colors.border}`,
          borderRadius: "12px",
          padding: "25px",
          marginBottom: "25px",
          backgroundColor: colors.cardBg,
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
            <div>
              <h4 style={{ color: colors.text, margin: "0 0 10px 0" }}>Order #{order.id}</h4>
              <p style={{ color: colors.textSecondary, margin: "5px 0", fontSize: "14px" }}>
                Placed on: {formatDate(order.placedTime)}
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: "5px 0", fontWeight: "bold", fontSize: "20px", color: colors.text }}>
                Total: ₹{order.totalAmount ? Math.round(order.totalAmount * 80) : "0"}
              </p>
              <p style={{ color: getStatusColor(order.status), margin: "5px 0", fontWeight: "bold", fontSize: "16px" }}>
                {getStatusIcon(order.status)} {order.status || "Pending"}
              </p>
              {order.status?.toLowerCase() === "cancelled" ? (
                <button
                  onClick={() => handleDeleteOrder(order.id)}
                  disabled={cancellingOrder === order.id}
                  style={{
                    padding: "8px 12px",
                    backgroundColor: cancellingOrder === order.id ? "#ccc" : "#dc3545",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: cancellingOrder === order.id ? "not-allowed" : "pointer",
                    fontSize: "12px",
                    marginTop: "8px"
                  }}
                >
                  {cancellingOrder === order.id ? "Deleting..." : "Delete Order"}
                </button>
              ) : (order.status?.toLowerCase() !== "delivered" && (
                <button
                  onClick={() => handleCancelOrder(order.id)}
                  disabled={cancellingOrder === order.id}
                  style={{
                    padding: "8px 12px",
                    backgroundColor: cancellingOrder === order.id ? "#ccc" : "#dc3545",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: cancellingOrder === order.id ? "not-allowed" : "pointer",
                    fontSize: "12px",
                    marginTop: "8px"
                  }}
                >
                  {cancellingOrder === order.id ? "Cancelling..." : "Cancel Order"}
                </button>
              ))}
            </div>
          </div>
          
          <div style={{ marginBottom: "20px" }}>
            <h5 style={{ color: colors.text, marginBottom: "8px" }}>Delivery Address:</h5>
            <p style={{ color: colors.textSecondary, lineHeight: "1.5" }}>{order.address}</p>
          </div>
          
          <div>
            <h5 style={{ color: colors.text, marginBottom: "15px" }}>Items Ordered:</h5>
            {order.items && order.items.map((item, index) => (
              <div key={item.productId || index} style={{
                display: "flex",
                alignItems: "center",
                padding: "15px 0",
                borderBottom: index < order.items.length - 1 ? `1px solid ${colors.border}` : "none"
              }}>
                <div style={{
                  width: "80px",
                  height: "80px",
                  backgroundColor: colors.background,
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "20px",
                  border: `1px solid ${colors.border}`
                }}>
                  {item.image ? (
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      style={{ width: "70px", height: "70px", objectFit: "contain", borderRadius: "6px" }}
                    />
                  ) : (
                    <span style={{ color: colors.textSecondary, fontSize: "12px" }}>No Image</span>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: "0 0 8px 0", fontWeight: "bold", color: colors.text, fontSize: "16px" }}>{item.title}</p>
                  <p style={{ margin: "5px 0", color: colors.textSecondary, fontSize: "14px" }}>Quantity: {item.quantity}</p>
                  <p style={{ margin: "0", color: colors.textSecondary, fontSize: "14px" }}>₹{Math.round(item.price)} each</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ margin: "0", fontWeight: "bold", color: colors.text, fontSize: "18px" }}>₹{Math.round(item.price * item.quantity)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Orders;
