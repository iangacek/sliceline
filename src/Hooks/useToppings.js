import { useState } from "react";

export function useToppings(defaultToppings) {
  const [toppings, setToppings] = useState(
    defaultToppings || getDefaultToppings()
  );

  // Copy instead of mutating, so editing a cart item and then closing the
  // dialog without saving leaves the cart item unchanged.
  function checkTopping(index) {
    setToppings((current) =>
      current.map((topping, i) =>
        i === index ? { ...topping, checked: !topping.checked } : topping
      )
    );
  }

  return {
    checkTopping,
    toppings,
  };
}

export const toppingsList = [
  "Extra Cheese",
  "Pepperoni",
  "Sausage",
  "Meatball",
  "Grilled Chicken",
  "Beef",
  "Ham",
  "Bacon",
  "Anchovies",
  "Onions",
  "Green Olives",
  "Black Olives",
  "Tomatoes",
  "Pineapple",
  "Spinach",
  "Artichokes",
  "Mushrooms",
  "Jalapeno Peppers",
  "Banana Peppers",
];

function getDefaultToppings() {
  return toppingsList.map((topping) => ({
    name: topping,
    checked: false,
  }));
}
