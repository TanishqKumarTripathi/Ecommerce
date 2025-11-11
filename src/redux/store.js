import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";
import orderReducer from "./orderSlice";

const loadState = () => {
  try {
    const savedState = localStorage.getItem("reduxState");
    if (!savedState) return undefined; 
    return JSON.parse(savedState);
  } catch (e) {
    return undefined;
  }
};

// Save state to localStorage
const saveState = (state) => {
  try {
    localStorage.setItem("reduxState", JSON.stringify(state));
  } catch (e) {
    console.log("Could not save state", e);
  }
};

const persistedState = loadState();

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    orders: orderReducer
  },
  preloadedState: persistedState
});

// Save to localStorage whenever state changes
store.subscribe(() => {
  saveState({
    cart: store.getState().cart,
    orders: store.getState().orders
  });
});

export default store;
