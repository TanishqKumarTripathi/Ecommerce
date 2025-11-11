import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/home";
import ProductDetails from "./pages/ProductDetails";
import Header from "./Components/Header";
import 'bootstrap/dist/css/bootstrap.min.css';
import Cart from "./pages/cart";
import CartPage from "./Components/CartPage";
import Orders from "./Components/Orders";
import Checkout from "./Components/CheckOut";

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/cartpage" element={<CartPage />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
      </Routes>
    </Router>
  );
}

export default App;

