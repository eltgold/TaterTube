import React from 'react';
import { Icons } from './Icons';
import { Link, useLocation } from 'react-router-dom';

interface SidebarProps {
  isOpen: boolean;
  isMobile: boolean;
}

interface SidebarItemProps {
  icon: any;
  label: string;
  path: string;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label, path }) => {
  const location = useLocation();
  const isActive = location.pathname === path;
  return (
    <Link
      to={path}
      className={`flex items-center gap-6 px-3 py-2 rounded-lg hover:bg-yt-hover transition-colors mb-1 ${isActive ? 'bg-yt-hover font-medium' : ''}`}
    >
      <Icon className={`w-6 h-6 ${isActive ? 'fill-[#7b36eb]' : ''}`} />
      <span className={`text-sm tracking-wide ${isActive ? 'font-medium' : 'font-normal'} truncate`}>
        {label}
      </span>
    </Link>
  );
};

const MiniSidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label, path }) => {
  const location = useLocation();
  const isActive = location.pathname === path;
  return (
    <Link
      to={path}
      className="flex flex-col items-center gap-1 py-4 hover:bg-yt-hover rounded-lg mb-1"
    >
      <Icon className={`w-6 h-6 mb-1 ${isActive ? 'fill-[#7b36eb]' : ''}`} />
      <span className="text-[10px] text-center truncate w-full px-1">{label}</span>
    </Link>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ isOpen, isMobile }) => {
  const menuItems = [
    { icon: Icons.Home, label: 'Home', path: '/' },
    { icon: Icons.PlaySquare, label: 'Shorts', path: '/shorts' },
    { icon: Icons.Filter, label: 'Filtered', path: '/filtered' }, // New Filtered Tab
    { icon: Icons.Compass, label: 'Subscriptions', path: '/feed/subscriptions' },
    { icon: ({className}: any) => <span className={`text-xl ${className}`}>🍅</span>, label: 'Tomatoes', path: '/tomatoes' },
  ];

  const secondaryItems = [
    { icon: Icons.Clock, label: 'History', path: '/feed/history' },
    { icon: Icons.ListPlus, label: 'Library', path: '/feed/library' },
    { icon: Icons.ThumbsUp, label: 'Liked', path: '/playlist?list=LL' },
  ];

  if (isMobile && !isOpen) return null;

  if (!isOpen) {
    return (
        <aside className="fixed top-14 left-0 bottom-0 w-[72px] bg-yt-base z-40 hidden sm:flex flex-col px-1 py-2">
            {menuItems.map((item) => (
            <MiniSidebarItem key={item.label} {...item} />
            ))}
        </aside>
    );
  }

  return (
    <aside className={`fixed top-14 left-0 bottom-0 w-60 bg-yt-base z-40 overflow-y-auto px-3 py-3 ${isMobile ? 'shadow-2xl' : ''}`}>
      <div className="mb-3 border-b border-yt-border pb-3">
        {menuItems.map((item) => (
          <SidebarItem key={item.label} {...item} />
        ))}
      </div>
      
      <div className="mb-3 border-b border-yt-border pb-3">
        <h3 className="px-3 py-2 text-base font-bold mb-1 flex items-center gap-2">
            You <Icons.ChevronDown className="w-4 h-4" />
        </h3>
        {secondaryItems.map((item) => (
          <SidebarItem key={item.label} {...item} />
        ))}
      </div>

      <div className="px-3 py-4">
        <p className="text-xs text-yt-textSec mb-2">
          RemixTube is powered by YouTube Data API.
        </p>
        <p className="text-xs text-yt-textSec font-semibold">
          © 2024 RemixTube
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;