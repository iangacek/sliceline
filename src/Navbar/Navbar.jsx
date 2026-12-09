import styled from "styled-components";
import { pizzaRed } from "../Styles/colors";
import { Title } from "../Styles/title";

export const navbarHeight = "48px";

export const NavbarStyled = styled.div`
  background-color: ${pizzaRed};
  padding: 0 10px;
  height: ${navbarHeight};
  box-sizing: border-box;
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled(Title)`
  font-size: 20px;
  color: white;
  text-shadow: 1px 1px 4px #380502;
`;

const UserStatus = styled.div`
  color: white;
  font-size: 12px;
  margin-right: 30px;
`;

const LoginButton = styled.button`
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  padding: 0;
  cursor: pointer;
`;

export function Navbar({ login, loggedIn, logout }) {
  return (
    <NavbarStyled>
      <Logo>
        Sliceline{" "}
        <span role="img" aria-label="pizza slice">
          🍕
        </span>
      </Logo>
      <UserStatus>
        {loggedIn === "loading" ? (
          "loading..."
        ) : (
          <>
            👤 {loggedIn ? `Hello ${loggedIn.displayName || loggedIn.email} | ` : ""}
            {loggedIn ? (
              <LoginButton onClick={logout}>Log out</LoginButton>
            ) : (
              <LoginButton onClick={login}>Log in / Sign up</LoginButton>
            )}
          </>
        )}
      </UserStatus>
    </NavbarStyled>
  );
}
