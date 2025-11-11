import { createSlice } from "@reduxjs/toolkit";

const ORDERS_KEY = "innogent_orders_v1";

const loadOrdersFromLocal = () => {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse orders from localStorage", e);
    return [];
  }
};

const saveOrdersToLocal = (orders) => {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch (e) {
    console.error("Failed to save orders to localStorage", e);
  }
};

const initialState = {
  orders: loadOrdersFromLocal(), 
};

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    addOrder: (state, action) => {
      state.orders.push(action.payload);
      saveOrdersToLocal(state.orders);
    },
    setOrders: (state, action) => {
      state.orders = action.payload;
      saveOrdersToLocal(state.orders);
    },
  },
});

export const { addOrder, setOrders } = orderSlice.actions;
export default orderSlice.reducer;
