import { createSlice } from "@reduxjs/toolkit";

const LOCAL_KEY = "innogent_cart_v1";

const loadFromLocal = () => {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return { items: [] };
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse cart from localStorage", e);
    return { items: [] };
  }
};

const saveToLocal = (state) => {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save cart to localStorage", e);
  }
};

const initialState = {
  items: [],
  appliedPromoCode: null,
  discount: 0,
  ...loadFromLocal()
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const existing = state.items.find(i => i.product.id === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ product, quantity: 1 });
      }
      saveToLocal(state);
    },
    increaseQuantity(state, action) {
      const id = action.payload;
      const item = state.items.find(i => i.product.id === id);
      if (item) item.quantity += 1;
      saveToLocal(state);
    },
    decreaseQuantity(state, action) {
      const id = action.payload;
      const itemIndex = state.items.findIndex(i => i.product.id === id);
      if (itemIndex !== -1) {
        const item = state.items[itemIndex];
        if (item.quantity > 1) {
          item.quantity -= 1;
        } else {
          state.items.splice(itemIndex, 1);
        }
      }
      saveToLocal(state);
    },
    removeFromCart(state, action) {
      const id = action.payload;
      state.items = state.items.filter(i => i.product.id !== id);
      saveToLocal(state);
    },
    clearCart(state) {
      state.items = [];
      saveToLocal(state);
    },
    // optional: replaceCart used if you want to set cart from server, etc.
    replaceCart(state, action) {
      state.items = action.payload.items || [];
      saveToLocal(state);
    },
    applyPromoCode(state, action) {
      const { promoCode, discountPercentage } = action.payload;
      state.appliedPromoCode = promoCode;
      state.discount = parseFloat(discountPercentage);
      saveToLocal(state);
    },
    removePromoCode(state) {
      state.appliedPromoCode = null;
      state.discount = 0;
      saveToLocal(state);
    }
  }
});

export const { addToCart, increaseQuantity, decreaseQuantity, removeFromCart, clearCart, replaceCart, applyPromoCode, removePromoCode } = cartSlice.actions;
export default cartSlice.reducer;
