import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

const BottomNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    {
      id: "chat",
      label: "CHAT",
      path: "/chat",
      icon: (
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
      ),
    },
    {
      id: "exercises",
      label: "EXERCISES",
      path: "/exercises",
      icon: (
       <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
      ),
    },
    {
      id: "mood",
      label: "MOOD",
      path: "/mood",
      icon: (
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
      ),
    },
    {
      id: "profile",
      label: "PROFILE",
      path: "/profile",
      icon: (
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
      ),
    },
  ];

  return (
    <div className="flex items-center justify-around w-full max-w-sm mx-auto px-2 py-3 bg-white/80 backdrop-blur-xl rounded-t-[2rem] shadow-xl border-t border-gray-100">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path || (item.path === "/exercises" && location.pathname === "/");
        return (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            className="relative flex flex-col items-center gap-1 px-3 py-2 flex-1 transition-all duration-300 hover:scale-110 active:scale-95 group"
          >
            <div className={`absolute inset-0 bg-[#00a292]/10 rounded-2xl transition-all duration-300 scale-0 group-hover:scale-100 ${isActive ? 'scale-100 opacity-100' : 'opacity-0'}`}></div>
            
            <span className={`relative z-10 transition-colors duration-300 ${isActive ? "text-[#00a292]" : "text-gray-400 group-hover:text-[#00a292]/70"}`}>
              {item.icon}
            </span>
            <span
              className={`relative z-10 text-[9px] font-bold tracking-wider transition-colors duration-300 leading-tight text-center ${
                isActive ? "text-[#00a292]" : "text-gray-400 group-hover:text-[#00a292]/70"
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default BottomNavbar;