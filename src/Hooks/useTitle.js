import { useEffect } from "react";

export function useTitle({ openFood, orders }) {
  useEffect(() => {
    if (openFood) {
      document.title = openFood.name;
    } else if (orders.length === 0) {
      document.title = "What's for dinner?";
    } else {
      document.title = `[${orders.length}] ${
        orders.length === 1 ? "item" : "items"
      } in your order!`;
    }
  }, [openFood, orders]);
}
