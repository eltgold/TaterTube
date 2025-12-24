import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Watch from './pages/Watch';
import Search from './pages/Search';
import Tomatoes from './pages/Tomatoes';
import Shorts from './pages/Shorts';
import Filtered from './pages/Filtered';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <Router>
      <div className="min-h-screen bg-yt-base text-yt-text font-sans selection:bg-[#7b36eb] selection:text-white">
        <Header toggleSidebar={toggleSidebar} />
        
        <div className="flex pt-14 h-screen overflow-hidden">
          {/* Sidebar */}
          <div className="hidden sm:block">
            <Sidebar isOpen={isSidebarOpen} isMobile={false} />
          </div>
          {/* Mobile Overlay Sidebar */}
          {isSidebarOpen && (
             <div className="fixed inset-0 z-50 sm:hidden">
                 <div className="absolute inset-0 bg-black/50" onClick={toggleSidebar}></div>
                 <Sidebar isOpen={true} isMobile={true} />
             </div>
          )}

          {/* Main Content */}
          <main 
            className={`flex-1 overflow-y-auto w-full transition-all duration-300 ${isSidebarOpen ? 'sm:ml-60' : 'sm:ml-[72px]'}`}
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/watch" element={<Watch />} />
              <Route path="/results" element={<Search />} />
              <Route path="/tomatoes" element={<Tomatoes />} />
              <Route path="/shorts" element={<Shorts />} />
              <Route path="/filtered" element={<Filtered />} />
              <Route path="/feed/subscriptions" element={<div className="p-10 text-center">Login to see subscriptions</div>} />
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;