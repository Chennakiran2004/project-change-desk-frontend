import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '../auth/AuthContext'
import { ALERT_ROLES, AlertsProvider, useAlerts } from '../alerts/AlertsContext'

const NARROW = '860px'

const Shell = styled.div`
  display: grid;
  grid-template-columns: 252px minmax(0, 1fr);
  min-height: 100vh;
  @media (max-width: ${NARROW}) { grid-template-columns: minmax(0, 1fr); }
`

const Sidebar = styled.aside`
  background: ${(p) => p.theme.sidebar};
  color: ${(p) => p.theme.sidebarText};
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 22px 14px 18px;
  position: sticky;
  top: 0;
  height: 100vh;
  @media (max-width: ${NARROW}) {
    position: static;
    height: auto;
    gap: 14px;
    padding: 14px;
  }
`

const Product = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 8px;
  font-weight: 700;
  font-size: 16px;
`

const ProductMark = styled.span`
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: ${(p) => p.theme.accent};
  position: relative;
  flex: none;
  /* Two stacked sheets: an earlier version and the one that replaces it. */
  &::before, &::after {
    content: '';
    position: absolute;
    width: 12px;
    height: 15px;
    border-radius: 2px;
  }
  &::before { left: 7px; top: 6px; background: rgba(31, 61, 47, 0.4); }
  &::after { left: 11px; top: 9px; background: ${(p) => p.theme.sidebar}; }
`

const OrgCard = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 12px;
  background: ${(p) => p.theme.sidebarActive};
`

const OrgInitial = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: ${(p) => p.theme.sidebarText};
  color: ${(p) => p.theme.sidebar};
  font-weight: 700;
  font-size: 16px;
  flex: none;
`

const OrgText = styled.div`
  min-width: 0;
  strong { display: block; font-size: 15px; }
  span { display: block; font-size: 12px; color: ${(p) => p.theme.sidebarMuted}; }
`

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  @media (max-width: ${NARROW}) { flex-direction: row; flex-wrap: wrap; }
  a {
    display: flex;
    align-items: center;
    gap: 10px;
    color: ${(p) => p.theme.sidebarMuted};
    text-decoration: none;
    font-weight: 500;
    font-size: 14px;
    padding: 10px 12px;
    border-radius: 10px;
    transition: background-color 0.15s, color 0.15s;
  }
  a:hover { color: #ffffff; background: rgba(255, 255, 255, 0.06); }
  a.active {
    color: #ffffff;
    background: ${(p) => p.theme.sidebarActive};
    font-weight: 600;
    box-shadow: inset 3px 0 0 ${(p) => p.theme.accent};
  }
  a:focus-visible { outline-color: ${(p) => p.theme.accent}; }
`

const Count = styled.span`
  margin-left: auto;
  min-width: 22px;
  padding: 0 7px;
  border-radius: 999px;
  background: ${(p) => p.theme.accent};
  color: ${(p) => p.theme.sidebar};
  font-size: 12px;
  font-weight: 700;
  text-align: center;
`

const Account = styled.div`
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  padding: 14px 8px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
  div { min-width: 0; }
  strong { display: block; font-size: 14px; overflow: hidden; text-overflow: ellipsis; }
  span { color: ${(p) => p.theme.sidebarMuted}; text-transform: capitalize; }
`

const LogoutButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  color: ${(p) => p.theme.sidebarText};
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 10px;
  padding: 7px 10px;
  font-size: 13px;
  font-weight: 600;
  flex: none;
  transition: background-color 0.15s;
  &:hover { background: rgba(255, 255, 255, 0.1); }
  &:focus-visible { outline-color: ${(p) => p.theme.accent}; }
`

const Main = styled.main`
  padding: 40px 44px 80px;
  max-width: 1040px;
  width: 100%;
  @media (max-width: ${NARROW}) { padding: 24px 16px 64px; }
`

function Icon({ d }) {
  return (
    <svg
      width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}

const ICONS = {
  projects: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  review: 'M9 3h6v4H9zM9 5H5v16h14V5h-4M9 14l2 2 4-4',
  feed: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM8.5 12.5l2.5 2.5 4.5-5',
  alerts: 'M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6zM10 20a2 2 0 0 0 4 0',
  logout: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h10',
}

const ALL_ROLES = ['designer', 'reviewer', 'marketing', 'sales']

const NAV_ITEMS = [
  { to: '/projects', label: 'Projects', icon: 'projects', roles: ALL_ROLES },
  { to: '/review', label: 'Pending review', icon: 'review', roles: ['designer', 'reviewer'] },
  { to: '/feed', label: 'Approved changes', icon: 'feed', roles: ALL_ROLES },
  { to: '/alerts', label: 'Alerts', icon: 'alerts', roles: ALERT_ROLES },
]

function AppSidebar() {
  const { auth, logout } = useAuth()
  const { unreadCount } = useAlerts()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <Sidebar>
      <Product>
        <ProductMark aria-hidden="true" />
        Change Desk
      </Product>

      <OrgCard>
        <OrgInitial aria-hidden="true">{(auth.org.name || '?').charAt(0).toUpperCase()}</OrgInitial>
        <OrgText>
          <strong>{auth.org.name}</strong>
          <span>Organisation</span>
        </OrgText>
      </OrgCard>

      <Nav aria-label="Main">
        {NAV_ITEMS.filter((item) => item.roles.includes(auth.role)).map((item) => (
          <NavLink key={item.to} to={item.to}>
            <Icon d={ICONS[item.icon]} />
            {item.label}
            {item.to === '/alerts' && unreadCount > 0 && (
              <Count aria-label={`${unreadCount} unread`}>{unreadCount}</Count>
            )}
          </NavLink>
        ))}
      </Nav>

      <Account>
        <div>
          <strong>{auth.username}</strong>
          <span>{auth.role}</span>
        </div>
        <LogoutButton onClick={handleLogout}>
          <Icon d={ICONS.logout} />
          Log out
        </LogoutButton>
      </Account>
    </Sidebar>
  )
}

export default function Layout() {
  return (
    <AlertsProvider>
      <Shell>
        <AppSidebar />
        <Main>
          <Outlet />
        </Main>
      </Shell>
    </AlertsProvider>
  )
}
