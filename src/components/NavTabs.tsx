import { NavLink } from 'react-router-dom';

const tabs: Array<{ path: string; label: string }> = [
  { path: '/expenses', label: 'Add Expense' },
  { path: '/upload-csv', label: 'Upload CSV' },
  { path: '/rules', label: 'Rules' },
  { path: '/dashboard', label: 'Dashboard' }
];

export default function NavTabs() {
  return (
    <nav className="tabs" aria-label="Main navigation">
      {tabs.map((tab) => (
        <NavLink
          key={tab.path}
          className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}
          to={tab.path}
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
