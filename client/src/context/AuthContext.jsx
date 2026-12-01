import React, { createContext, useContext, useState } from "react";

export const API_URL = "http://localhost:5000";

const AuthContext = createContext(null);

// stores the logged in user and lets the whole app read it
export function AuthProvider({ children }) {
  // if someone logged in before, pick up where they left off
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));

  // remembers the login in the browser and in memory
  function saveLogin(newToken, newUser) {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  // clears the saved login
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, saveLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// gives any component access to the logged in user
export function useAuth() {
  return useContext(AuthContext);
}
