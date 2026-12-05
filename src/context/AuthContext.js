import { createContext, useContext, useState } from "react";
import { dummyUser } from "../data/dummyData";

// Static version: login/signup just "pretend" to work.
// Later, put Supabase sign-in / sign-up / sign-out inside these functions.

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = not logged in

  function login(email) {
    setUser({ ...dummyUser, email: email || dummyUser.email });
  }

  function signup(name, email) {
    setUser({
      ...dummyUser,
      name: name || dummyUser.name,
      email: email || dummyUser.email,
    });
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// In a screen: const { user, login, logout } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
}
