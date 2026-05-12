import React, { useState } from "react";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const InputField = ({ type, placeholder, value, onChange, icon, rightIcon, onRightClick }) => (
  <div className="relative group">
    {icon && (
      <span className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#00a292] transition-colors">{icon}</span>
    )}
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full pl-18 pr-16 py-7 bg-[#f7f9fb] border border-gray-100 rounded-[32px] text-[16px] text-[#091426] outline-none focus:bg-white focus:border-[#00a292]/20 focus:ring-[15px] focus:ring-[#00a292]/5 transition-all placeholder:text-gray-300 font-medium"
    />
    {rightIcon && (
      <button
        type="button"
        onClick={onRightClick}
        className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 hover:text-[#00a292] transition-colors"
      >
        {rightIcon}
      </button>
    )}
  </div>
);

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter your credentials to continue.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/"); 
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row font-['Inter'] overflow-hidden animate-fade-in relative">
      
      {/* Decorative Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#00a292]/5 rounded-full blur-[120px] animate-blob"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#6366f1]/5 rounded-full blur-[120px] animate-blob [animation-delay:2s]"></div>
      </div>

      {/* Left Side: Brand Visual */}
      <div className="w-full md:w-[45%] bg-[#091426] relative flex flex-col justify-between p-16 md:p-24 overflow-hidden text-white">
        {/* Background Visual */}
        <div className="absolute inset-0">
            <img 
                src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format,compress&q=90&w=1920" 
                className="w-full h-full object-cover opacity-30 mix-blend-overlay"
                alt="Meditation"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091426] via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-5 mb-24 group cursor-pointer" onClick={() => navigate("/")}>
            <div className="w-12 h-12 rounded-[20px] bg-[#00a292] flex items-center justify-center shadow-xl shadow-[#00a292]/20 group-hover:scale-110 transition-transform">
               <span className="material-symbols-outlined text-white text-[28px]">spa</span>
            </div>
            <span className="text-3xl font-['Manrope'] font-bold tracking-tighter uppercase">Sakina</span>
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-['Manrope'] font-bold mb-10 leading-[1.1] tracking-tighter uppercase">
            Find Your <br />
            <span className="text-[#00a292]">Inner Calm.</span>
          </h1>
          <p className="text-gray-400 text-xl font-medium leading-relaxed max-w-sm opacity-80">
            A sanctuary for mental wellness, guided by empathy and enhanced by AI.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-12">
            <div>
                <p className="text-4xl font-bold mb-1">24k+</p>
                <p className="text-[10px] font-extrabold text-[#00a292] uppercase tracking-[4px]">Active Users</p>
            </div>
            <div className="w-[1px] h-12 bg-white/10"></div>
            <div>
                <p className="text-4xl font-bold mb-1">4.9</p>
                <p className="text-[10px] font-extrabold text-[#00a292] uppercase tracking-[4px]">User Rating</p>
            </div>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex-1 flex flex-col justify-center px-12 md:px-24 lg:px-40 py-20 bg-white relative z-10">
        <div className="max-w-md w-full mx-auto">
          <div className="mb-16">
            <h2 className="text-5xl font-['Manrope'] font-bold text-[#091426] mb-4 tracking-tighter uppercase">Sign In</h2>
            <p className="text-[#505f76] font-medium text-lg opacity-70">Welcome back to your serenity space.</p>
          </div>

          <form className="space-y-10" onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
            <div className="space-y-4">
              <label className="text-[11px] font-extrabold text-gray-400 uppercase tracking-[4px] ml-4">Identifier</label>
              <InputField
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={
                  <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>mail</span>
                }
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-4">
                <label className="text-[11px] font-extrabold text-gray-400 uppercase tracking-[4px]">Security Code</label>
                <button 
                  type="button" 
                  onClick={() => navigate("/forgot-password")}
                  className="text-[11px] font-extrabold text-[#00a292] uppercase tracking-[3px] hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <InputField
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={
                  <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>lock</span>
                }
                rightIcon={
                  <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                }
                onRightClick={() => setShowPassword(!showPassword)}
              />
            </div>

            {error && (
              <div className="p-8 bg-rose-50 text-rose-600 text-[15px] font-bold rounded-[32px] border border-rose-100 flex items-center gap-5 animate-in shake duration-500">
                <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                    <span className="material-symbols-outlined">error</span>
                </div>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-8 bg-[#091426] text-white font-bold rounded-[32px] transition-all duration-500 flex items-center justify-center gap-5 shadow-2xl shadow-[#091426]/20 active:scale-[0.98] ${
                loading ? "opacity-70 cursor-not-allowed" : "hover:bg-[#00a292] hover:shadow-[#00a292]/30"
              }`}
            >
              {loading ? (
                <>
                  <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span className="uppercase tracking-[6px] text-xs">Authenticating...</span>
                </>
              ) : (
                <>
                  <span className="uppercase tracking-[6px] text-xs">Authorize Access</span>
                  <span className="material-symbols-outlined text-2xl">arrow_forward</span>
                </>
              )}
            </button>

            <div className="pt-12 text-center">
              <p className="text-sm text-[#505f76] font-medium tracking-wide">
                First time here?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="font-bold text-[#00a292] uppercase tracking-[2px] hover:underline ml-2"
                >
                  Create Identity
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;