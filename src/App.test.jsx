import { render, screen, within, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi, beforeEach, describe, test, expect } from "vitest";

// Firebase is mocked so the tests run offline and never touch the real project.
const authState = vi.hoisted(() => ({ user: null, callback: null }));
const db = vi.hoisted(() => ({ set: vi.fn(() => Promise.resolve()) }));

vi.mock("./firebase", () => ({ auth: {}, googleProvider: {}, database: {} }));
vi.mock("firebase/auth", () => ({
  onAuthStateChanged: (_auth, cb) => {
    authState.callback = cb;
    cb(authState.user);
    return () => {};
  },
  signInWithPopup: vi.fn(() => Promise.resolve()),
  signOut: vi.fn(() => Promise.resolve()),
}));
vi.mock("firebase/database", () => ({
  ref: vi.fn(() => "ordersRef"),
  push: vi.fn(() => "newOrderRef"),
  set: db.set,
  serverTimestamp: () => "SERVER_TIMESTAMP",
}));

import App from "./App";
import { signInWithPopup } from "firebase/auth";
import { buildOrderPayload } from "./Order/Order";

const user = { uid: "u1", email: "pat@example.com", displayName: "Pat" };

function cart() {
  return screen.getByText(/Your order is currently empty|Your Order:/).parentElement
    .parentElement;
}

beforeEach(() => {
  authState.user = null;
  db.set.mockClear();
  signInWithPopup.mockClear();
});

describe("Sliceline", () => {
  test("shows every menu section and an empty cart", () => {
    render(<App />);
    for (const section of ["Pizza", "Sandwich", "Sides", "Drinks"]) {
      expect(screen.getByRole("heading", { name: section })).toBeInTheDocument();
    }
    expect(screen.getByText("Your order is currently empty.")).toBeInTheDocument();
    expect(document.title).toBe("What's for dinner?");
  });

  test("adds a pizza with toppings and quantity, with correct totals", async () => {
    const u = userEvent.setup();
    render(<App />);
    await u.click(screen.getByRole("button", { name: /Cheese Pizza/ }));
    const dialog = screen.getByRole("dialog", { name: "Cheese Pizza" });
    await u.click(within(dialog).getByLabelText("Bacon"));
    await u.click(within(dialog).getByLabelText("Increase quantity"));
    // 2 x ($1.00 + $0.50 topping) = $3.00
    await u.click(within(dialog).getByRole("button", { name: /Add to order: \$3\.00/ }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const order = cart();
    expect(within(order).getByText("Bacon")).toBeInTheDocument();
    expect(within(order).getAllByText("$3.00")).toHaveLength(2); // line + subtotal
    expect(within(order).getByText("$0.24")).toBeInTheDocument(); // 8% tax
    expect(within(order).getByText("$3.24")).toBeInTheDocument();
    expect(document.title).toBe("[1] item in your order!");
  });

  test("drinks need a choice before they can be added", async () => {
    const u = userEvent.setup();
    render(<App />);
    await u.click(screen.getByRole("button", { name: /Soda/ }));
    const add = screen.getByRole("button", { name: /Add to order/ });
    expect(add).toBeDisabled();
    await u.click(screen.getByLabelText("Sprite"));
    expect(add).toBeEnabled();
    await u.click(add);
    expect(within(cart()).getByText("Sprite")).toBeInTheDocument();
  });

  test("closing an edit without saving leaves the cart item unchanged", async () => {
    const u = userEvent.setup();
    render(<App />);
    await u.click(screen.getByRole("button", { name: /Cheese Pizza/ }));
    await u.click(screen.getByRole("button", { name: /Add to order/ }));

    await u.click(within(cart()).getByText("Cheese Pizza"));
    await u.click(screen.getByLabelText("Bacon"));
    // Click the dark backdrop to close without saving.
    await u.click(screen.getByRole("dialog").previousSibling);

    expect(within(cart()).queryByText("Bacon")).not.toBeInTheDocument();
    expect(within(cart()).getAllByText("$1.00")).toHaveLength(2);
  });

  test("editing an item updates it in place", async () => {
    const u = userEvent.setup();
    render(<App />);
    await u.click(screen.getByRole("button", { name: /Cheese Pizza/ }));
    await u.click(screen.getByRole("button", { name: /Add to order/ }));
    await u.click(within(cart()).getByText("Cheese Pizza"));
    await u.click(screen.getByLabelText("Mushrooms"));
    await u.click(screen.getByRole("button", { name: /Update order: \$1\.50/ }));
    expect(within(cart()).getByText("Mushrooms")).toBeInTheDocument();
    expect(within(cart()).getAllByText("Cheese Pizza")).toHaveLength(1);
  });

  test("removes an item from the cart", async () => {
    const u = userEvent.setup();
    render(<App />);
    await u.click(screen.getByRole("button", { name: /Fries/ }));
    await u.click(screen.getByRole("button", { name: /Add to order/ }));
    await u.click(screen.getByRole("button", { name: "Remove Fries" }));
    expect(screen.getByText("Your order is currently empty.")).toBeInTheDocument();
  });

  test("checkout asks a logged-out user to log in and sends nothing", async () => {
    const u = userEvent.setup();
    render(<App />);
    await u.click(screen.getByRole("button", { name: /Fries/ }));
    await u.click(screen.getByRole("button", { name: /Add to order/ }));
    await u.click(screen.getByRole("button", { name: "Checkout" }));
    expect(signInWithPopup).toHaveBeenCalledTimes(1);
    expect(db.set).not.toHaveBeenCalled();
  });

  test("checkout saves the order for a logged-in user and confirms it", async () => {
    authState.user = user;
    const u = userEvent.setup();
    render(<App />);
    expect(screen.getByText(/Hello Pat/)).toBeInTheDocument();

    await u.click(screen.getByRole("button", { name: /Soda/ }));
    await u.click(screen.getByLabelText("Coke"));
    await u.click(screen.getByRole("button", { name: /Add to order/ }));
    await u.click(screen.getByRole("button", { name: "Checkout" }));

    expect(db.set).toHaveBeenCalledWith("newOrderRef", {
      uid: "u1",
      email: "pat@example.com",
      displayName: "Pat",
      order: [{ name: "Soda", quantity: 1, price: 2.5, choice: "Coke" }],
      createdAt: "SERVER_TIMESTAMP",
    });
    expect(await screen.findByText(/Your order is on the way/)).toBeInTheDocument();

    await u.click(screen.getByRole("button", { name: "I'm still hungry" }));
    expect(screen.getByText("Your order is currently empty.")).toBeInTheDocument();
  });

  test("a failed checkout keeps the cart and tells the user", async () => {
    authState.user = user;
    db.set.mockImplementationOnce(() => Promise.reject(new Error("denied")));
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const u = userEvent.setup();
    render(<App />);
    await u.click(screen.getByRole("button", { name: /Fries/ }));
    await u.click(screen.getByRole("button", { name: /Add to order/ }));
    await u.click(screen.getByRole("button", { name: "Checkout" }));

    expect(alert).toHaveBeenCalled();
    expect(screen.queryByText(/Your order is on the way/)).not.toBeInTheDocument();
    expect(within(cart()).getByText("Fries")).toBeInTheDocument();
    alert.mockRestore();
    error.mockRestore();
  });

  test("navbar follows login state", async () => {
    render(<App />);
    expect(screen.getByRole("button", { name: "Log in / Sign up" })).toBeInTheDocument();
    act(() => authState.callback(user));
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });
});

test("order payload never contains undefined values", () => {
  const payload = buildOrderPayload([
    { name: "Fries", quantity: 1, price: 2, toppings: [{ name: "x", checked: false }] },
  ]);
  expect(payload).toEqual([{ name: "Fries", quantity: 1, price: 2 }]);
});
