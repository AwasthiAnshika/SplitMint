import Navbar from "../components/Navbar";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
    const [groupName, setGroupName] = useState("");
    const [groups, setGroups] = useState([]);
    const [totalSpent, setTotalSpent] = useState(0);
    const [youOwe, setYouOwe] = useState(0);
    const [youAreOwed, setYouAreOwed] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
      fetchGroups();
    }, []);

    useEffect(() => {
      calculateTotals();
    }, [groups]);

    const fetchGroups = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/groups", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        if (res.ok) {
          const data = await res.json();
          setGroups(data);
        }
      } catch (err) {
        console.error("Error fetching groups:", err);
      }
    };

    const calculateTotals = () => {
      let spent = 0;
      let owe = 0;
      let owed = 0;

      groups.forEach(group => {
        if (group.expenses && group.expenses.length > 0) {
          const balances = {};
          
          if (group.participants) {
            group.participants.forEach(p => {
              const name = p.name || p;
              balances[name] = 0;
            });

            group.expenses
              .filter(exp => !exp.settled)
              .forEach(exp => {
                spent += Number(exp.amount);
                
                balances[exp.paidBy] = (balances[exp.paidBy] || 0) + Number(exp.amount);
                
                exp.splitAmong.forEach(person => {
                  balances[person] = (balances[person] || 0) - Number(exp.split);
                });
              });

            Object.values(balances).forEach(balance => {
              if (balance < 0) {
                owe += Math.abs(balance);
              } else if (balance > 0) {
                owed += balance;
              }
            });
          }
        }
      });

      setTotalSpent(spent);
      setYouOwe(owe);
      setYouAreOwed(owed);
    };

    const createGroup = async () => {
      if (!groupName.trim()) return;
      
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/groups", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: groupName }),
        });
        
        if (res.ok) {
          const newGroup = await res.json();
          setGroups([...groups, newGroup]);
          setGroupName("");
        }
      } catch (err) {
        console.error("Error creating group:", err);
      }
    };

    return (
        <>
        <Navbar/>

      <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50 to-rose-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 to-amber-600 bg-clip-text text-transparent mb-2">
              Dashboard
            </h1>
            <p className="text-stone-600">Manage your groups and track expenses</p>
          </div>
  
          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-amber-200">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-400 rounded-xl flex items-center justify-center shadow-md">
                  <svg className="w-6 h-6 text-stone-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-sm text-stone-600 mb-1">Total Spent</p>
              <h2 className="text-3xl font-bold text-stone-800">₹{totalSpent.toFixed(2)}</h2>
            </div>
  
            <div className="bg-gradient-to-br from-rose-100 to-pink-100 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-rose-200">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-rose-400 to-pink-400 rounded-xl flex items-center justify-center shadow-md">
                  <svg className="w-6 h-6 text-stone-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                  </svg>
                </div>
              </div>
              <p className="text-sm text-stone-600 mb-1">You Owe</p>
              <h2 className="text-3xl font-bold text-rose-700">₹{youOwe.toFixed(2)}</h2>
            </div>
  
            <div className="bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-emerald-200">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-xl flex items-center justify-center shadow-md">
                  <svg className="w-6 h-6 text-stone-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                  </svg>
                </div>
              </div>
              <p className="text-sm text-stone-600 mb-1">You Are Owed</p>
              <h2 className="text-3xl font-bold text-emerald-700">₹{youAreOwed.toFixed(2)}</h2>
            </div>
          </div>
  
          {/* Groups section */}
          <div className="bg-gradient-to-br from-stone-100 to-amber-100 rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-stone-800">Your Groups</h2>
              <span className="px-3 py-1 bg-amber-200 text-amber-800 rounded-full text-sm font-medium">
                {groups.length} {groups.length === 1 ? 'group' : 'groups'}
              </span>
            </div>

            <div className="flex gap-3 mb-8">
              <input
                type="text"
                placeholder="Enter group name..."
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && createGroup()}
                className="flex-1 px-4 py-3 bg-stone-50 border-2 border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-stone-800 placeholder-stone-400"
              />

              <button
                onClick={createGroup}
                className="bg-gradient-to-r from-rose-500 to-amber-500 text-stone-50 px-6 py-3 rounded-xl hover:from-rose-400 hover:to-amber-400 hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create
              </button>
            </div>

            {groups.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-stone-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-12 h-12 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <p className="text-stone-600 text-lg">No groups yet</p>
                <p className="text-stone-400 text-sm mt-2">Create your first group to start tracking expenses</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groups.map((g) => (
                  <div
                    key={g._id}
                    onClick={() => navigate(`/group/${g._id}`)}
                    className="group relative p-6 bg-gradient-to-br from-rose-50 to-amber-50 rounded-xl border-2 border-stone-200 hover:border-rose-300 hover:shadow-xl cursor-pointer transition-all duration-300 overflow-hidden"
                  >
                    {/* Decorative element */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-rose-200 to-amber-200 rounded-full blur-3xl opacity-0 group-hover:opacity-50 transition-opacity duration-300 -mr-16 -mt-16"></div>
                    
                    <div className="relative">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-amber-400 rounded-lg flex items-center justify-center shadow-md">
                          <svg className="w-5 h-5 text-stone-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                        </div>
                        <svg className="w-5 h-5 text-stone-400 group-hover:text-rose-600 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                      
                      <h3 className="font-bold text-lg text-stone-800 mb-1 group-hover:text-rose-600 transition-colors">
                        {g.name}
                      </h3>
                      <p className="text-sm text-stone-500">
                        {g.participants?.length || 0} {g.participants?.length === 1 ? 'member' : 'members'} • {g.expenses?.length || 0} {g.expenses?.length === 1 ? 'expense' : 'expenses'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      </>
    );
  }

