import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import AddWarranty from "./pages/AddWarranty";
import EditWarranty from "./pages/EditWarranty";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-warranty" element={<AddWarranty />} />
        <Route path="/edit-warranty/:id" element={<EditWarranty />} />
      </Routes>
    </Router>
  );
}

export default App;