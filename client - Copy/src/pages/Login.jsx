import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

import { Link, useNavigate } from "react-router-dom";
//import { useNavigate } from "react-router-dom";
import { useState } from "react";


export default function Login() {
  const { setUser } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

const handleLogin = async () => {
  try {
    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.msg);
      return;
    }

    localStorage.setItem("token", data.token);
    alert("Login successful");
    setUser(data.user);   // THIS WAS MISSING
    navigate("/dashboard"); // redirect AFTER success
  } 
  catch (err) {
    alert("Server error");
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h2 className="text-2xl font-bold text-center text-indigo-600 mb-6">
          SplitMint Login
        </h2>

        <input
  type="email"
  placeholder="Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  className="w-full mb-4 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
/>

<input
  type="password"
  placeholder="Password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  className="w-full mb-6 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
/>


<button
  onClick={handleLogin}
  className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700"
>
  Login
</button>


        <p className="text-sm text-center mt-4 text-gray-500">
          Don’t have an account?{" "}
          <Link to="/register" className="text-indigo-600 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
