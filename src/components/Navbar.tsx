import styled from 'styled-components';
import { Map, Road, UserRound, Swords, Trophy } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const NavbarLayout = styled.div`
    display: flex;
    flex-direction: column;  
    height: 100vh;
    align-items: center;
    z-index: 10;
    flex-shrink: 0;
    width: 80px;
    background-color: #1A1209;
    padding: 12px 0;
    border-right: 1px solid #C9A84C44;
    justify-content: space-between;
`;

const NavGroup = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
`;

type ButtonProps = { $selected?: boolean };

const Button = styled.button<ButtonProps>`
    width: 52px;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: ${({ $selected }) => $selected ? '#C9A84C33' : 'transparent'};
    border-radius: 8px;
    border: ${({ $selected }) => $selected ? '1px solid #C9A84C66' : 'none'};

    &:hover {
        background-color: #C9A84C22;
        cursor: pointer;
    }
`

export const Navbar = () => {

    const { pathname } = useLocation();

    return (
        <NavbarLayout>
            <NavGroup>
                <Button $selected={pathname === '/'}>
                    <Map color='#f49315ff' width={"24px"}/>
                </Button>
                <Button $selected={pathname === '/routes'}>
                    <Road color='#958b86' />
                </Button>
                <Button $selected={pathname === '/challenges'}>
                    <Swords color='brown' width={"24px"}/>
                </Button>
                <Button $selected={pathname === '/achievements'}>
                    <Trophy color='#d1a71f' />
                </Button>
            </NavGroup>
            <NavGroup>
                <Button $selected={pathname === '/profile'}>
                    <UserRound color='white' />
                </Button>
            </NavGroup>
        </NavbarLayout>
    );
};
