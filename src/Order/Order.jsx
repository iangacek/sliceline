import { useState } from "react";
import styled from "styled-components";
import { push, ref, serverTimestamp, set } from "firebase/database";
import { database } from "../firebase";
import {
  DialogContent,
  DialogFooter,
  ConfirmButton,
  getPrice,
} from "../FoodDialog/FoodDialog";
import { formatPrice } from "../Data/FoodData";
import { navbarHeight } from "../Navbar/Navbar";

export const taxRate = 0.08;

const OrderStyled = styled.div`
  position: fixed;
  right: 0px;
  top: ${navbarHeight};
  width: 340px;
  background-color: white;
  height: calc(100% - ${navbarHeight});
  z-index: 10;
  box-shadow: 4px 0px 5px 4px grey;
  display: flex;
  flex-direction: column;
`;

const OrderContent = styled(DialogContent)`
  padding: 20px;
  height: 100%;
`;

const OrderContainer = styled.div`
  padding: 10px 0px;
  border-bottom: 1px solid grey;
  ${({ $editable }) =>
    $editable &&
    `
    &:hover {
      cursor: pointer;
      background-color: #e7e7e7;
    }
  `}
`;

const OrderItem = styled.div`
  padding: 10px 0px;
  display: grid;
  grid-template-columns: 20px 150px 20px 60px;
  justify-content: space-between;
`;

const DeleteButton = styled.button`
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
`;

const DetailItem = styled.div`
  color: grey;
  font-size: 10px;
`;

// Turn cart items into plain data for the database. Firebase rejects
// undefined values, so optional fields are only added when present.
export function buildOrderPayload(orders) {
  return orders.map((order) => {
    const item = {
      name: order.name,
      quantity: order.quantity,
      price: getPrice(order),
    };
    const toppings = (order.toppings || [])
      .filter(({ checked }) => checked)
      .map(({ name }) => name);
    if (toppings.length > 0) item.toppings = toppings;
    if (order.choice) item.choice = order.choice;
    return item;
  });
}

async function sendOrder(orders, user) {
  const newOrderRef = push(ref(database, "orders"));
  await set(newOrderRef, {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || user.email,
    order: buildOrderPayload(orders),
    createdAt: serverTimestamp(),
  });
}

export function Order({
  orders,
  setOrders,
  setOpenFood,
  login,
  loggedIn,
  setOpenOrderDialog,
}) {
  const [sending, setSending] = useState(false);

  const subtotal = orders.reduce((total, order) => total + getPrice(order), 0);
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  const deleteItem = (index) => {
    setOrders(orders.filter((_, i) => i !== index));
  };

  async function checkout() {
    if (!loggedIn || loggedIn === "loading") {
      login();
      return;
    }
    setSending(true);
    try {
      await sendOrder(orders, loggedIn);
      setOpenOrderDialog(true);
    } catch (error) {
      console.error("Sending order failed:", error);
      alert("Sorry, we couldn't place your order. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <OrderStyled>
      {orders.length === 0 ? (
        <OrderContent>Your order is currently empty.</OrderContent>
      ) : (
        <OrderContent>
          <OrderContainer>🛒 Your Order:</OrderContainer>
          {orders.map((order, index) => (
            <OrderContainer $editable key={index}>
              <OrderItem
                onClick={() => {
                  setOpenFood({ ...order, index });
                }}
              >
                <div>{order.quantity}</div>
                <div>{order.name}</div>
                <DeleteButton
                  aria-label={`Remove ${order.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteItem(index);
                  }}
                >
                  🗑️
                </DeleteButton>
                <div>{formatPrice(getPrice(order))}</div>
              </OrderItem>
              <DetailItem>
                {(order.toppings || [])
                  .filter((t) => t.checked)
                  .map((topping) => topping.name)
                  .join(", ")}
              </DetailItem>
              {order.choice && <DetailItem>{order.choice}</DetailItem>}
            </OrderContainer>
          ))}
          <OrderContainer>
            <OrderItem>
              <div />
              <div>Subtotal</div>
              <div />
              <div>{formatPrice(subtotal)}</div>
            </OrderItem>
            <OrderItem>
              <div />
              <div>Tax</div>
              <div />
              <div>{formatPrice(tax)}</div>
            </OrderItem>
            <OrderItem>
              <div />
              <div>Total</div>
              <div />
              <div>{formatPrice(total)}</div>
            </OrderItem>
          </OrderContainer>
        </OrderContent>
      )}
      {orders.length > 0 && (
        <DialogFooter>
          <ConfirmButton onClick={checkout} disabled={sending}>
            {sending ? "Placing order..." : "Checkout"}
          </ConfirmButton>
        </DialogFooter>
      )}
    </OrderStyled>
  );
}
