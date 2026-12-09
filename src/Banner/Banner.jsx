import styled from "styled-components";
import { navbarHeight } from "../Navbar/Navbar";

export const Banner = styled.div`
  height: 200px;
  margin-top: ${navbarHeight};
  background-image: url("/img/banner.jpeg");
  background-position: center;
  background-size: cover;
  filter: contrast(75%);
`;
