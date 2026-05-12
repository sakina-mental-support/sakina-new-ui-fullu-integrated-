import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import Badge from "./Badge";

const Profile = () => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [profileImage, setProfileImage] = useState(localStorage.getItem('sakina_avatar') || "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format,compress&q=90&w=600");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setProfileImage(reader.result);
            localStorage.setItem('sakina_avatar', reader.result);
        };
        reader.readAsDataURL(file);
    }
  };

  const stats = [
    { label: "Total Sessions", value: "24", icon: "history", color: "teal" },
    { label: "Daily Streak", value: "12 Days", icon: "bolt", color: "amber" },
    { label: "Mindful Minutes", value: "480", icon: "timer", color: "indigo" },
  ];

  return (
    <div className="py-6 animate-fade-in font-['Inter']">
      
      {/* Header Section: Dramatic Like Home */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-20">
        <div>
            <Badge variant="subtle" color="teal" size="sm" className="mb-6 tracking-[5px]">Account & Identity</Badge>
            <h1 className="font-['Manrope'] text-7xl font-bold text-[#091426] tracking-tighter mb-6 uppercase leading-[0.85]">My <br /><span className="text-[#00a292] italic">Serenity.</span></h1>
            <p className="text-[#505f76] font-medium text-xl leading-relaxed max-w-xl opacity-80">Manage your journey, view your milestones, and customize your experience within the Sakina sanctuary.</p>
        </div>
        <div className="flex items-center gap-6">
            <button 
                onClick={logout}
                className="px-10 py-6 bg-white text-[#ef4444] font-black rounded-[28px] shadow-sakina border border-gray-100 hover:shadow-sakina-lg hover:bg-rose-50 hover:border-rose-100 transition-all flex items-center gap-4 uppercase text-xs tracking-[5px]"
            >
                <span className="material-symbols-outlined text-[20px]">logout</span>
                Sign Out
            </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-12 items-start">
        
        {/* Left Column: Identity Card */}
        <div className="col-span-12 lg:col-span-5 space-y-10">
          <div className="bg-[#091426] rounded-[56px] p-16 text-white shadow-sakina-lg relative overflow-hidden group">
            <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[120%] bg-[#00a292]/20 rounded-full blur-[100px] animate-blob"></div>
            
            <div className="relative z-10 flex flex-col items-center text-center">
                <div className="relative w-40 h-40 rounded-[48px] overflow-hidden border-4 border-white/20 shadow-2xl mb-10 group/avatar p-1">
                    <img 
                        src={profileImage} 
                        alt="Profile avatar" 
                        className="w-full h-full object-cover rounded-[40px]"
                    />
                    <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer">
                        <span className="material-symbols-outlined text-white">photo_camera</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                    </label>
                </div>
                <h2 className="text-4xl font-['Manrope'] font-bold mb-3 tracking-tighter uppercase">{user?.name || "Sakina Henderson"}</h2>
                <Badge variant="glass" color="teal" size="md" className="mb-8 tracking-[4px]">Premium Operator</Badge>
                
                <div className="flex gap-4 mb-12">
                    <button className="w-14 h-14 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all border border-white/10">
                        <span className="material-symbols-outlined">edit</span>
                    </button>
                    <button className="w-14 h-14 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all border border-white/10">
                        <span className="material-symbols-outlined">share</span>
                    </button>
                </div>

                <div className="w-full h-px bg-white/10 mb-10"></div>
                
                <div className="grid grid-cols-2 w-full gap-8">
                    <div className="text-left">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[4px] mb-2">Member Since</p>
                        <p className="text-lg font-bold text-white">October 2023</p>
                    </div>
                    <div className="text-left">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[4px] mb-2">Location</p>
                        <p className="text-lg font-bold text-white">United Kingdom</p>
                    </div>
                </div>
            </div>
          </div>

          <div className="bg-white rounded-[48px] p-12 border border-gray-100 shadow-sakina">
            <h3 className="text-[11px] font-black text-gray-300 uppercase tracking-[5px] mb-10">Security Protocol</h3>
            <button className="w-full py-6 rounded-3xl bg-[#f7f9fb] border border-gray-100 text-[#091426] font-bold hover:bg-white hover:shadow-md transition-all flex items-center justify-between px-10 group">
                <span className="flex items-center gap-4">
                    <span className="material-symbols-outlined text-gray-300 group-hover:text-[#00a292]">lock</span>
                    Update Security Code
                </span>
                <span className="material-symbols-outlined text-gray-200">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Right Column: Stats & Settings */}
        <div className="col-span-12 lg:col-span-7 space-y-12">
          
          {/* Bento Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {stats.map((stat, i) => (
                <div key={i} className="bg-white rounded-[48px] p-10 border border-gray-100 shadow-sakina group hover:shadow-sakina-lg hover:-translate-y-2 transition-all">
                    <div className={`w-14 h-14 rounded-2xl bg-[#F4F9FF] flex items-center justify-center text-2xl mb-8 shadow-inner group-hover:scale-110 group-hover:bg-[#00a292] group-hover:text-white transition-all duration-700`}>
                        <span className="material-symbols-outlined">{stat.icon}</span>
                    </div>
                    <p className="text-4xl font-bold text-[#091426] mb-2 tracking-tighter">{stat.value}</p>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[4px]">{stat.label}</p>
                </div>
            ))}
          </div>

          <div className="bg-white rounded-[56px] p-12 md:p-16 shadow-sakina border border-gray-100">
            <h3 className="font-['Manrope'] text-3xl font-bold text-[#091426] tracking-tighter uppercase mb-12">System Settings</h3>
            
            <div className="space-y-12">
                <div className="flex items-center justify-between group">
                    <div className="flex items-center gap-8">
                        <div className="w-16 h-16 rounded-[24px] bg-[#F4F9FF] flex items-center justify-center text-[#00a292] shadow-inner group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-[28px]">notifications</span>
                        </div>
                        <div>
                            <p className="text-xl font-bold text-[#091426] uppercase tracking-tight">Sync Notifications</p>
                            <p className="text-sm font-medium text-gray-400">Receive reminders for your neural sync.</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setNotifications(!notifications)}
                        className={`w-20 h-10 rounded-full transition-all duration-500 relative flex items-center px-1.5 ${notifications ? 'bg-[#00a292]' : 'bg-gray-200'}`}
                    >
                        <div className={`w-7 h-7 bg-white rounded-full shadow-lg transition-transform duration-500 ${notifications ? 'translate-x-10' : 'translate-x-0'}`}></div>
                    </button>
                </div>

                <div className="flex items-center justify-between group opacity-50">
                    <div className="flex items-center gap-8">
                        <div className="w-16 h-16 rounded-[24px] bg-[#F4F9FF] flex items-center justify-center text-[#6366f1] shadow-inner">
                            <span className="material-symbols-outlined text-[28px]">dark_mode</span>
                        </div>
                        <div>
                            <p className="text-xl font-bold text-[#091426] uppercase tracking-tight">Neural Abyss Mode</p>
                            <p className="text-sm font-medium text-gray-400">Rest your eyes with a futuristic dark shell.</p>
                        </div>
                    </div>
                    <button 
                        disabled
                        className="w-20 h-10 rounded-full bg-gray-100 relative flex items-center px-1.5 cursor-not-allowed"
                    >
                        <div className="w-7 h-7 bg-white rounded-full shadow-lg"></div>
                    </button>
                </div>

                <div className="flex items-center justify-between group">
                    <div className="flex items-center gap-8">
                        <div className="w-16 h-16 rounded-[24px] bg-[#F4F9FF] flex items-center justify-center text-[#f59e0b] shadow-inner group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-[28px]">language</span>
                        </div>
                        <div>
                            <p className="text-xl font-bold text-[#091426] uppercase tracking-tight">Interface Language</p>
                            <p className="text-sm font-medium text-gray-400">Select your preferred system language.</p>
                        </div>
                    </div>
                    <Badge variant="subtle" color="amber" size="md" className="cursor-pointer hover:bg-[#f59e0b] hover:text-white transition-all">English (UK)</Badge>
                </div>
            </div>

            <div className="mt-20 pt-12 border-t border-gray-50 flex items-center justify-between">
                <div>
                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-[4px] mb-1">System Version</p>
                    <p className="text-sm font-bold text-[#091426]">v4.0.1 Stable</p>
                </div>
                <button className="text-[10px] font-black text-[#00a292] uppercase tracking-[4px] hover:underline">Check for Updates</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;