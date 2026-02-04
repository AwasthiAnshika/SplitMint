import Dashboard from "./pages/Dashboard";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Group from "./pages/Group";
import ProtectedRoute from "./components/ProtectedRoute";


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/group/:id" element={<Group />} />
        <Route path="/register" element={<Register />} />

        <Route 
        path="/dashboard" 
        element={
        <ProtectedRoute>
        <Dashboard />
        </ProtectedRoute>
      } 
      />

      <Route
          path="/group/:id"
          element={
            <ProtectedRoute>
              <Group />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
