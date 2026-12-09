import { Fragment } from "react";
import styled from "styled-components";
import { foods, formatPrice } from "../Data/FoodData";
import { Food, FoodGrid, FoodLabel } from "./FoodGrid";

const MenuStyled = styled.div`
  margin: 0px 400px 50px 20px;
`;

export function Menu({ setOpenFood }) {
  return (
    <MenuStyled>
      {Object.entries(foods).map(([sectionName, sectionFoods]) => (
        <Fragment key={sectionName}>
          <h1>{sectionName}</h1>
          <FoodGrid>
            {sectionFoods.map((food) => (
              <Food
                key={food.name}
                $img={food.img}
                role="button"
                tabIndex={0}
                aria-label={`${food.name}, ${formatPrice(food.price)}`}
                onClick={() => setOpenFood(food)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setOpenFood(food);
                  }
                }}
              >
                <FoodLabel>
                  <div>{food.name}</div>
                  <div>{formatPrice(food.price)}</div>
                </FoodLabel>
              </Food>
            ))}
          </FoodGrid>
        </Fragment>
      ))}
    </MenuStyled>
  );
}
