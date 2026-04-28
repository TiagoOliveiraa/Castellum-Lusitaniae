import { Outlet } from 'react-router';
import { Navbar } from '../components/Navbar';
import styled from 'styled-components';

const MainLayout = styled.div`
  display: flex;
  flex-direction: row;
`;

const Main = styled.div`
  width: 100%;
`;

export const RootLayout = () => {
  return (
    <MainLayout>
      <Navbar />
      <Main>
        <Outlet />
      </Main>
    </MainLayout>
  );
};
