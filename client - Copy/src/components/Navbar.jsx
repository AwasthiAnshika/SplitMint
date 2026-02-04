import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };
  

  return (
    <div className="bg-gradient-to-r from-stone-100 via-amber-50 to-rose-50 px-6 py-4 flex justify-between items-center sticky top-0 w-full shadow-lg border-b border-stone-200 z-50 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-amber-400 rounded-xl flex items-center justify-center shadow-md">
          <svg className="w-6 h-6 text-stone-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-rose-600 to-amber-600 bg-clip-text text-transparent tracking-tight">SplitMint</h1>
      </div>
      <button
        onClick={handleLogout}
        className="bg-gradient-to-r from-rose-500 to-amber-500 text-stone-50 px-6 py-2 rounded-xl hover:from-rose-400 hover:to-amber-400 transition-all duration-200 font-medium hover:scale-105 shadow-md"
      >
        Logout
      </button>
    </div>
  );
}
