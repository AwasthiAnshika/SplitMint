import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function Group() {
  const [isEditingName, setIsEditingName] = useState(false);
  const [groupName, setGroupName] = useState("My Expense Group");
  const [editIdx, setEditIdx] = useState(null);
  const [editParticipantName, setEditParticipantName] = useState("");
  const { id } = useParams();
  const [participantName, setParticipantName] = useState("");
  const [participants, setParticipants] = useState([]);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [paidBy, setPaidBy] = useState("");
  const [splitAmong, setSplitAmong] = useState([]);
  const [balances, setBalances] = useState({});
  const [settlements, setSettlements] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchGroupData();
  }, [id]);

  const fetchGroupData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/groups/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setGroupName(data.name || "My Expense Group");
        setParticipants(data.participants || []);
        setExpenses(data.expenses || []);
      }
    } catch (err) {
      console.error("Error fetching group:", err);
    }
  };

  const calculateBalances = () => {
    const bal = {};

    participants.forEach((p) => {
      const name = p.name || p;
      bal[name] = 0;
    });

    // ONLY CALCULATE UNSETTLED EXPENSES
    expenses
      .filter(exp => !exp.settled)
      .forEach((exp) => {
        bal[exp.paidBy] += Number(exp.amount);

        exp.splitAmong.forEach((p) => {
          bal[p] -= Number(exp.split);
        });
      });

    setBalances(bal);
    calculateSettlements(bal);
  };

  const calculateSettlements = (bal) => {
    const debtors = [];
    const creditors = [];

    Object.entries(bal).forEach(([person, amount]) => {
      if (amount < 0) debtors.push({ person, amount: -amount });
      if (amount > 0) creditors.push({ person, amount });
    });

    const res = [];
    let i = 0,
      j = 0;

    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amount, creditors[j].amount);

      res.push({
        from: debtors[i].person,
        to: creditors[j].person,
        amount: pay.toFixed(2),
        paid: false,
      });

      debtors[i].amount -= pay;
      creditors[j].amount -= pay;

      if (debtors[i].amount === 0) i++;
      if (creditors[j].amount === 0) j++;
    }

    setSettlements(res);
  };

  const markAsPaid = async (index) => {
    const settlement = settlements[index];
    
    try {
      const token = localStorage.getItem("token");
      
      const res = await fetch(`http://localhost:5000/api/groups/${id}/settle`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          from: settlement.from,
          to: settlement.to,
          amount: settlement.amount
        }),
      });
      
      if (res.ok) {
        const updated = [...settlements];
        updated[index].paid = true;
        setSettlements(updated);
        
        await fetchGroupData();
      }
    } catch (err) {
      console.error("Error settling payment:", err);
      alert("Failed to mark payment as settled");
    }
  };

  const updateGroupName = async () => {
    const newName = groupName.trim();
    if (!newName) {
      alert("Group name cannot be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/groups/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newName }),
      });

      if (res.ok) {
        setIsEditingName(false);
      } else {
        alert("Failed to update group name");
      }
    } catch (err) {
      alert("Error updating group name");
    }
  };

  const updateParticipant = async (idx) => {
    const oldName = participants[idx];
    const newName = editParticipantName.trim();
    if (!newName) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/groups/${id}/participants/${idx}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: newName }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        setParticipants(data.participants);

        if (paidBy === oldName) setPaidBy(newName);
        setSplitAmong(splitAmong.map((p) => (p === oldName ? newName : p)));
        setExpenses(
          expenses.map((exp) => ({
            ...exp,
            paidBy: exp.paidBy === oldName ? newName : exp.paidBy,
            splitAmong: exp.splitAmong.map((p) => (p === oldName ? newName : p)),
          }))
        );

        setEditIdx(null);
        setEditParticipantName("");
      } else {
        alert("Failed to update participant");
      }
    } catch (err) {
      alert("Error updating participant");
    }
  };

  const removeParticipant = async (idx) => {
    const removedName = participants[idx];

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/groups/${id}/participants/${idx}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        setParticipants(data.participants);

        if (paidBy === removedName) setPaidBy("");
        setSplitAmong(splitAmong.filter((p) => p !== removedName));
      }
    } catch (err) {
      console.error("Error removing participant:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50 to-rose-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header with back button */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-stone-600 hover:text-rose-600 transition-colors mb-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </button>

          <div className="flex items-center gap-3">
            {isEditingName ? (
              <>
                <input
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="text-3xl font-bold bg-stone-100 border-2 border-rose-400 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 text-stone-800"
                />
                <button
                  onClick={updateGroupName}
                  className="bg-gradient-to-r from-rose-500 to-amber-500 text-stone-50 px-4 py-2 rounded-lg hover:from-rose-400 hover:to-amber-400 transition-colors font-medium"
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditingName(false)}
                  className="text-stone-500 hover:text-stone-700 px-4 py-2"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 to-amber-600 bg-clip-text text-transparent">
                  {groupName}
                </h1>
                <button
                  onClick={() => setIsEditingName(true)}
                  className="text-rose-600 hover:text-rose-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column - Participants */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Add Participant */}
            <div className="bg-gradient-to-br from-stone-100 to-amber-100 rounded-2xl shadow-lg p-6 border border-stone-200">
              <h2 className="text-xl font-bold text-stone-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Add Member
              </h2>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Member name"
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && document.getElementById('add-participant-btn').click()}
                  className="flex-1 px-4 py-3 bg-stone-50 border-2 border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-stone-800 placeholder-stone-400"
                />
                <button
                  id="add-participant-btn"
                  onClick={async () => {
                    if (!participantName.trim()) return;

                    try {
                      const token = localStorage.getItem("token");
                      const res = await fetch(`http://localhost:5000/api/groups/${id}/participants`, {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({ name: participantName.trim() }),
                      });

                      if (res.ok) {
                        const data = await res.json();
                        setParticipants(data.participants);
                        setParticipantName("");
                      }
                    } catch (err) {
                      console.error("Error adding participant:", err);
                    }
                  }}
                  className="bg-gradient-to-r from-rose-500 to-amber-500 text-stone-50 px-5 rounded-xl hover:from-rose-400 hover:to-amber-400 hover:shadow-lg hover:scale-105 transition-all duration-200"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Participants List */}
            <div className="bg-gradient-to-br from-stone-100 to-amber-100 rounded-2xl shadow-lg p-6 border border-stone-200">
              <h2 className="text-xl font-bold text-stone-800 mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Members
                </span>
                <span className="text-sm font-normal text-stone-500">{participants.length}</span>
              </h2>

              {participants.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-stone-200 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-8 h-8 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <p className="text-stone-500 text-sm">No members yet</p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {participants.map((p, i) => (
                    <li key={i} className="group p-3 bg-stone-50 hover:bg-rose-50 rounded-xl border border-stone-200 hover:border-rose-300 transition-all">
                      {editIdx === i ? (
                        <div className="flex items-center gap-2">
                          <input
                            value={editParticipantName}
                            onChange={(e) => setEditParticipantName(e.target.value)}
                            className="flex-1 px-3 py-2 bg-stone-50 border-2 border-rose-400 rounded-lg focus:outline-none text-stone-800"
                          />
                          <button
                            onClick={() => updateParticipant(i)}
                            className="bg-gradient-to-r from-rose-500 to-amber-500 text-stone-50 px-3 py-2 rounded-lg hover:from-rose-400 hover:to-amber-400 transition-colors text-sm font-medium"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditIdx(null)}
                            className="text-stone-500 hover:text-stone-700 px-2"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-rose-400 to-amber-400 rounded-full flex items-center justify-center text-stone-50 font-bold text-sm">
                              {(p.name || p).charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium text-stone-700">{p.name || p}</span>
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => {
                                setEditIdx(i);
                                setEditParticipantName(p.name || p);
                              }}
                              className="text-amber-600 hover:text-amber-700 p-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => removeParticipant(i)}
                              className="text-rose-500 hover:text-rose-600 p-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right Column - Expenses */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Add Expense */}
            <div className="bg-gradient-to-br from-stone-100 to-amber-100 rounded-2xl shadow-lg p-6 border border-stone-200">
              <h2 className="text-xl font-bold text-stone-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Expense
              </h2>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="What was this expense for?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-stone-50 border-2 border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-stone-800 placeholder-stone-400"
                />

                <input
                  type="number"
                  placeholder="Amount (₹)"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 bg-stone-50 border-2 border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-stone-800 placeholder-stone-400"
                />

                <select
                  value={paidBy}
                  onChange={(e) => setPaidBy(e.target.value)}
                  className="w-full px-4 py-3 bg-stone-50 border-2 border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-stone-800"
                >
                  <option value="">Who paid?</option>
                  {participants.map((p, i) => (
                    <option key={i} value={p.name || p}>
                      {p.name || p}
                    </option>
                  ))}
                </select>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    Split among
                  </label>
                  <select
                    multiple
                    value={splitAmong}
                    onChange={(e) =>
                      setSplitAmong(
                        Array.from(e.target.selectedOptions, (option) => option.value)
                      )
                    }
                    className="w-full px-4 py-3 bg-stone-50 border-2 border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-stone-800"
                  >
                    {participants.map((p, i) => (
                      <option key={i} value={p.name || p}>
                        {p.name || p}
                      </option>
                    ))}
                  </select>
                </div>

                {splitAmong.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {splitAmong.map((p, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-amber-200 text-amber-800 rounded-full text-sm font-medium"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                )}

                <button
                  onClick={async () => {
                    if (!description || !amount || !paidBy || splitAmong.length === 0) return;

                    const split = (Number(amount) / splitAmong.length).toFixed(2);

                    try {
                      const token = localStorage.getItem("token");
                      const res = await fetch(`http://localhost:5000/api/groups/${id}/expenses`, {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                          description,
                          amount,
                          paidBy,
                          split,
                          splitAmong,
                        }),
                      });

                      if (res.ok) {
                        const data = await res.json();
                        setExpenses(data.expenses);
                        setDescription("");
                        setAmount("");
                      }
                    } catch (err) {
                      console.error("Error adding expense:", err);
                    }
                  }}
                  className="w-full bg-gradient-to-r from-rose-500 to-amber-500 text-stone-50 px-6 py-3 rounded-xl hover:from-rose-400 hover:to-amber-400 hover:shadow-lg hover:scale-[1.02] transition-all duration-200 font-medium"
                >
                  Add Expense
                </button>
              </div>
            </div>

            {/* Expenses List */}
            <div className="bg-gradient-to-br from-stone-100 to-amber-100 rounded-2xl shadow-lg p-6 border border-stone-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-stone-800 flex items-center gap-2">
                  <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Expenses
                </h2>
                <span className="text-sm text-stone-500">{expenses.length} total</span>
              </div>

              {expenses.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-stone-200 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-8 h-8 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <p className="text-stone-500">No expenses yet</p>
                  <p className="text-stone-400 text-sm mt-1">Add your first expense above</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {expenses.map((e, i) => (
                    <li key={i} className="p-4 bg-stone-50 rounded-xl border border-stone-200 hover:border-rose-300 hover:shadow-md transition-all">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-semibold text-stone-800 mb-1">{e.description}</div>
                          <div className="flex items-center gap-4 text-sm text-stone-600">
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                              </svg>
                              Paid by <span className="font-medium text-stone-700">{e.paidBy}</span>
                            </span>
                            <span className="text-stone-400">•</span>
                            <span>Each owes ₹{e.split}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold text-rose-600">₹{e.amount}</div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Calculate Balances Button */}
            {expenses.length > 0 && (
              <button
                onClick={calculateBalances}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-stone-50 px-6 py-4 rounded-xl hover:from-emerald-400 hover:to-teal-400 hover:shadow-lg hover:scale-[1.02] transition-all duration-200 font-medium flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                Calculate Balances
              </button>
            )}

            {/* Balances */}
            {Object.keys(balances).length > 0 && (
              <div className="bg-gradient-to-br from-stone-100 to-amber-100 rounded-2xl shadow-lg p-6 border border-stone-200">
                <h2 className="text-xl font-bold text-stone-800 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  Balances
                </h2>

                <div className="space-y-2">
                  {Object.entries(balances).map(([p, amt]) => (
                    <div key={p} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                      <span className="font-medium text-stone-700">{p}</span>
                      <span className={`text-lg font-bold ${amt >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                        {amt >= 0 ? "+" : ""}₹{amt.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Settlements */}
            {settlements.length > 0 && (
              <div className="bg-gradient-to-br from-stone-100 to-amber-100 rounded-2xl shadow-lg p-6 border border-stone-200">
                <h2 className="text-xl font-bold text-stone-800 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                  Settle Up
                </h2>

                <div className="space-y-3">
                  {settlements.map((s, i) => (
                    <div
                      key={i}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        s.paid
                          ? "bg-emerald-50 border-emerald-300"
                          : "bg-amber-50 border-amber-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className={`flex-1 ${s.paid ? "line-through text-emerald-700" : "text-stone-700"}`}>
                          <span className="font-semibold">{s.from}</span> pays{" "}
                          <span className="font-semibold">{s.to}</span>{" "}
                          <span className="font-bold text-lg">₹{s.amount}</span>
                        </p>

                        {!s.paid ? (
                          <button
                            onClick={() => markAsPaid(i)}
                            className="bg-gradient-to-r from-rose-500 to-amber-500 text-stone-50 px-4 py-2 rounded-lg hover:from-rose-400 hover:to-amber-400 transition-colors text-sm font-medium"
                          >
                            Mark Paid
                          </button>
                        ) : (
                          <span className="text-emerald-600 font-semibold flex items-center gap-1">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Paid
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}








