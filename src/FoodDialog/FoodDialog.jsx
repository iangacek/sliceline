import styled from "styled-components";
import { FoodLabel } from "../Menu/FoodGrid";
import { pizzaRed } from "../Styles/colors";
import { formatPrice } from "../Data/FoodData";
import { QuantityInput } from "./QuantityInput";
import { useQuantity } from "../Hooks/useQuantity";
import { Toppings } from "./Toppings";
import { useToppings } from "../Hooks/useToppings";
import { useChoice } from "../Hooks/useChoice";
import { Choices } from "./Choices";

export const Dialog = styled.div`
  width: 500px;
  background-color: white;
  position: fixed;
  top: 75px;
  z-index: 12;
  max-height: calc(100% - 100px);
  left: calc(50% - 250px);
  display: flex;
  flex-direction: column;
`;

export const DialogContent = styled.div`
  overflow: auto;
  min-height: 100px;
  padding: 0px 40px;
  padding-bottom: 80px;
`;

export const DialogFooter = styled.div`
  box-shadow: 0px -2px 10px 0px grey;
  height: 60px;
  display: flex;
  justify-content: center;
`;

export const ConfirmButton = styled.button`
  font-family: "Righteous", cursive;
  font-size: 16px;
  box-sizing: content-box;
  margin: 10px;
  color: white;
  height: 20px;
  border: none;
  border-radius: 5px;
  padding: 10px;
  text-align: center;
  width: 200px;
  cursor: pointer;
  background-color: ${pizzaRed};
  &:disabled {
    opacity: 0.5;
    background-color: grey;
    cursor: default;
  }
`;

export const DialogShadow = styled.div`
  position: fixed;
  height: 100%;
  width: 100%;
  top: 0px;
  left: 0px;
  background-color: black;
  opacity: 0.7;
  z-index: 11;
`;

const DialogBanner = styled.div`
  position: relative;
  min-height: ${({ $img }) => ($img ? "200px" : "75px")};
  margin-bottom: 20px;
  ${({ $img }) => ($img ? `background-image: url(${$img});` : "")}
  background-position: center;
  background-size: cover;
`;

const DialogBannerName = styled(FoodLabel)`
  top: ${({ $img }) => ($img ? "100px" : "20px")};
  font-size: 30px;
  padding: 5px 40px;
`;

export const pricePerTopping = 0.5;

export function getPrice(order) {
  const toppingCount = (order.toppings || []).filter((t) => t.checked).length;
  return order.quantity * (order.price + toppingCount * pricePerTopping);
}

function hasToppings(food) {
  return food.section === "Pizza";
}

function FoodDialogContainer({ openFood, setOpenFood, setOrders, orders }) {
  const quantity = useQuantity(openFood.quantity);
  const toppings = useToppings(openFood.toppings);
  const choiceRadio = useChoice(openFood.choice);
  const isEditing = openFood.index > -1;

  function close() {
    setOpenFood();
  }

  const { index: _index, ...food } = openFood;
  const order = {
    ...food,
    quantity: quantity.value,
    toppings: toppings.toppings,
    choice: choiceRadio.value,
  };

  function editOrder() {
    const newOrders = [...orders];
    newOrders[openFood.index] = order;
    setOrders(newOrders);
    close();
  }

  function addToOrder() {
    setOrders([...orders, order]);
    close();
  }

  return (
    <>
      <DialogShadow onClick={close} />
      <Dialog role="dialog" aria-modal="true" aria-label={openFood.name}>
        <DialogBanner $img={openFood.img}>
          <DialogBannerName $img={openFood.img}>{openFood.name}</DialogBannerName>
        </DialogBanner>
        <DialogContent>
          <QuantityInput quantity={quantity} />
          {hasToppings(openFood) && (
            <>
              <h3>Would you like toppings?</h3>
              <Toppings {...toppings} />
            </>
          )}
          {openFood.choices && (
            <Choices openFood={openFood} choiceRadio={choiceRadio} />
          )}
        </DialogContent>
        <DialogFooter>
          <ConfirmButton
            onClick={isEditing ? editOrder : addToOrder}
            disabled={Boolean(openFood.choices && !choiceRadio.value)}
          >
            {isEditing ? "Update order: " : "Add to order: "}
            {formatPrice(getPrice(order))}
          </ConfirmButton>
        </DialogFooter>
      </Dialog>
    </>
  );
}

export function FoodDialog(props) {
  if (!props.openFood) return null;
  // The key resets the dialog's state whenever a different item is opened.
  const key = `${props.openFood.name}-${props.openFood.index ?? "new"}`;
  return <FoodDialogContainer key={key} {...props} />;
}
