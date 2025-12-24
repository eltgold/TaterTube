import React, { useState } from 'react';
import { Icons } from './Icons';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/results?search_query=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-yt-base flex items-center justify-between px-4 z-50 border-b border-yt-border">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 hover:bg-yt-hover rounded-full transition-colors"
        >
          <Icons.Menu className="text-white w-6 h-6" />
        </button>
        <div 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 cursor-pointer select-none"
        >
            {/* Minecraft Potato Icon (CSS Artish) */}
            <div className="w-8 h-8 relative">
               <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                  <path d="M4 3H11V4H13V6H14V11H12V13H5V12H3V9H2V6H3V4H4V3Z" fill="#CDA86F"/>
                  <path d="M5 6H6V7H5V6ZM9 5H10V6H9V5ZM10 9H11V10H10V9ZM6 10H7V11H6V10Z" fill="#8B6638"/>
               </svg>
            </div>
            <span className="text-white text-xl font-bold tracking-tighter font-sans">TaterTube</span>
        </div>
      </div>

      <div className="hidden sm:flex flex-1 max-w-[720px] ml-10 items-center justify-center gap-4">
        <form onSubmit={handleSearch} className="flex flex-1 items-center">
            <div className="flex flex-1 items-center">
                <div className="flex flex-1 bg-yt-searchBorder rounded-l-full border border-yt-searchBorder ml-8 focus-within:border-[#7b36eb] overflow-hidden relative transition-colors">
                    <div className="pl-4 hidden md:block">
                        <Icons.Search className="w-4 h-4 text-gray-400 group-focus-within:hidden" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search"
                        className="w-full bg-[#121212] text-white px-4 py-2 outline-none placeholder-gray-500 font-sans"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <button type="submit" className="px-5 py-2 bg-yt-searchButton border border-l-0 border-yt-searchBorder rounded-r-full hover:bg-yt-hover transition-colors">
                    <Icons.Search className="w-5 h-5 text-white" />
                </button>
            </div>
        </form>
        <button className="p-2 bg-[#181818] hover:bg-yt-hover rounded-full transition-colors">
            <Icons.Mic className="w-5 h-5 text-white" />
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button className="p-2 hover:bg-yt-hover rounded-full transition-colors hidden sm:block">
          <Icons.Video className="w-6 h-6 text-white" />
        </button>
        <button className="p-2 hover:bg-yt-hover rounded-full transition-colors hidden sm:block">
          <Icons.Bell className="w-6 h-6 text-white" />
        </button>
        <button className="px-2 py-1 flex items-center gap-2 hover:bg-yt-hover rounded-full transition-colors">
          <div className="w-8 h-8 bg-purple-600 rounded-full text-white flex items-center justify-center font-bold text-sm shadow-lg">
            T
          </div>
        </button>
      </div>
    </header>
  );
};

export default Header;