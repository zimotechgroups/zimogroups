import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';

export const HRNav: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isNetworksPrefix = location.pathname.startsWith('/admin/networks');

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3.5 sm:px-4 py-2 min-h-[38px] inline-flex items-center whitespace-nowrap shrink-0 text-xs sm:text-sm font-semibold rounded-lg transition-colors duration-150 ${
      isActive
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
    }`;

  const isEstateAdmin =
    user?.role === 'superadmin' ||
    user?.role === 'super_admin' ||
    user?.role === 'estate_admin' ||
    user?.role === 'estate_manager';

  return (
    <div className="bg-white border-b border-gray-200 sticky top-20 z-30 shadow-2xs w-full max-w-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full min-w-0">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-3 gap-3 w-full min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              Networks Administration
            </span>
            <span className="text-xs text-gray-700 font-mono bg-gray-100 px-2 py-0.5 rounded">
              Role: {user?.role}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto min-w-0 max-w-full pb-1 shrink">
            <NavLink to={isNetworksPrefix ? '/admin/networks' : '/hr'} end className={navLinkClass}>
              Dashboard Overview
            </NavLink>
            <NavLink to={isNetworksPrefix ? '/admin/networks/applications' : '/hr/applications'} className={navLinkClass}>
              Student Applications
            </NavLink>
            <NavLink to={isNetworksPrefix ? '/admin/networks/positions' : '/hr/positions'} className={navLinkClass}>
              Programs &amp; Postings
            </NavLink>
            {isEstateAdmin && (
              <NavLink
                to="/admin/estate"
                className="px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                title="Switch to Estate Admin Console"
              >
                Estate Console &rarr;
              </NavLink>
            )}
            <Button variant="ghost" size="sm" onClick={logout} className="text-gray-500 hover:text-red-600 ml-auto sm:ml-2 shrink-0">
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

