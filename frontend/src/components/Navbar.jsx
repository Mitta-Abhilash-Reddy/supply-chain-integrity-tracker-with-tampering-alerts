import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth, roleToDashboard } from "../context/AuthContext.jsx";
import { useWallet } from "../context/WalletContext.jsx";

export function Navbar() {
  const { user, logout } = useAuth();
  const { account, connectWallet, disconnectWallet } = useWallet();
  const location = useLocation();

  const isAuthRoute = ["/login", "/register"].includes(location.pathname);

  return (
    <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="text-sm font-semibold tracking-wide text-slate-100">
            ACKERMANS TRACE
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {!isAuthRoute && user && (
            <Link
              to={roleToDashboard(user.role)}
              className="text-xs text-slate-300 hover:text-slate-100"
            >
              Dashboard
            </Link>
          )}

          <Link
            to="/verify"
            className="text-xs text-slate-300 hover:text-slate-100"
          >
            Verify Product
          </Link>

          {account ? (
            <button
              onClick={disconnectWallet}
              className="rounded-full bg-slate-800 px-3 py-1 text-[11px] text-emerald-300"
            >
              {account.slice(0, 6)}…{account.slice(-4)}
            </button>
          ) : (
            <button
              onClick={connectWallet}
              className="rounded-full bg-slate-800 px-3 py-1 text-[11px] text-slate-200 hover:bg-slate-700"
            >
              Connect Wallet
            </button>
          )}

          {user ? (
            <button
              onClick={logout}
              className="rounded-full border border-slate-700 px-3 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
            >
              Logout
            </button>
          ) : !isAuthRoute ? (
            <Link
              to="/login"
              className="rounded-full border border-slate-700 px-3 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
            >
              Login
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}

