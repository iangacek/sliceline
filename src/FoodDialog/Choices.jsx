import styled from "styled-components";

const RadioInput = styled.input`
  cursor: pointer;
`;

const Label = styled.label`
  cursor: pointer;
`;

export function Choices({ openFood, choiceRadio }) {
  return (
    <>
      <h3>Choose one</h3>
      {openFood.choices.map((choice) => (
        <span key={choice}>
          <RadioInput
            type="radio"
            id={choice}
            name="choice"
            value={choice}
            checked={choiceRadio.value === choice}
            onChange={choiceRadio.onChange}
          />
          <Label htmlFor={choice}> {choice} </Label>
        </span>
      ))}
    </>
  );
}
