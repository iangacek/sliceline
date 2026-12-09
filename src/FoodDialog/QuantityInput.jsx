import styled from "styled-components";
import { Title } from "../Styles/title";
import { pizzaRed } from "../Styles/colors";

const QuantityInputStyled = styled.input`
  font-size: 18px;
  width: 32px;
  text-align: center;
  border: none;
  outline: none;
`;

const IncrementContainer = styled(Title)`
  display: flex;
  height: 24px;
`;

const IncrementButton = styled.button`
  width: 25px;
  padding: 0;
  background: none;
  color: ${pizzaRed};
  font-family: inherit;
  font-size: 20px;
  text-align: center;
  cursor: pointer;
  line-height: 23px;
  margin: 0px 10px;
  border: 1px solid ${pizzaRed};
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
  &:hover:not(:disabled) {
    background-color: #ffe3e3;
  }
`;

export function QuantityInput({ quantity }) {
  return (
    <IncrementContainer>
      <div>Quantity: </div>
      <IncrementButton
        type="button"
        aria-label="Decrease quantity"
        onClick={() => quantity.setValue(quantity.value - 1)}
        disabled={quantity.value <= 1}
      >
        -
      </IncrementButton>
      <QuantityInputStyled
        aria-label="Quantity"
        inputMode="numeric"
        value={quantity.value}
        onChange={quantity.onChange}
      />
      <IncrementButton
        type="button"
        aria-label="Increase quantity"
        onClick={() => quantity.setValue(quantity.value + 1)}
      >
        +
      </IncrementButton>
    </IncrementContainer>
  );
}
