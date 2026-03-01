import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const links = [
  { path: '/admin', label: '📊 Dashboard', exact: true },
  { path: '/admin/pets', label: '🐾 Manage Pets' },
  { path: '/admin/applications', label: '📋 Applications' },
];

export default function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="admin-sidebar">
      <div className="admin-sidebar-title">Admin Panel</div>
      {links.map((link) => {
        const active = link.exact
          ? location.pathname === link.path
          : location.pathname.startsWith(link.path);
        return (
          <div
            key={link.path}
            className={`admin-nav-link ${active ? 'active' : ''}`}
            onClick={() => navigate(link.path)}
          >
            {link.label}
          </div>
        );
      })}
      <div className="admin-nav-link" style={{ marginTop: 'auto' }} onClick={() => navigate('/')}>
        ← Back to Site
      </div>
    </div>
  );
}
