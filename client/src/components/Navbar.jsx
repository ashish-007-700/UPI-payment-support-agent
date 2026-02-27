import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = ["Home", "Features", "About", "Contact"];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, logout, user, role } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  // Get dashboard URL based on role
  const getDashboardUrl = () => {
    if (role === 'merchant') return '/merchant-dashboard';
    if (role === 'admin') return '/admin-dashboard';
    return '/client-dashboard'; // default for 'client' or undefined
  };

  return (
    <div className="sticky top-5 left-0 right-0 z-50 flex justify-center px-6">
      {/* Pill Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex items-center gap-2 rounded-full bg-stone-900 px-3 py-2 shadow-[0_8px_40px_-8px_rgba(0,0,0,0.35)]"
        style={{ fontFamily: "'Oswald', sans-serif" }}
      >
        {/* Logo Icon */}
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-stone-100 shadow-inner flex-shrink-0">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
            <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 2a8 8 0 110 16A8 8 0 0112 4zm0 2a6 6 0 100 12A6 6 0 0012 6z"/>
            <ellipse cx="12" cy="12" rx="10" ry="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" transform="rotate(-20 12 12)"/>
          </svg>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1 px-2">
          {links.map((link) => {
            const href = link === "Home" ? "/" : `/#${link.toLowerCase()}`;
            return (
              <Link
                key={link}
                to={href}
                className="rounded-full px-4 py-1.5 text-sm font-medium tracking-wide text-stone-400 transition-colors hover:bg-stone-800 hover:text-stone-200"
              >
                {link}
              </Link>
            );
          })}
        </div>

        {/* Auth Button */}
        {isAuthenticated ? (
          <div className="hidden md:flex items-center gap-2">
            <Link
              to={getDashboardUrl()}
              className="inline-flex items-center rounded-full bg-amber-100 px-4 py-1.5 text-sm font-semibold tracking-wide text-stone-800 transition-all hover:bg-amber-200 shadow-sm"
            >
              Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center rounded-full bg-stone-800 px-4 py-1.5 text-sm font-semibold tracking-wide text-stone-400 transition-all hover:bg-stone-700 hover:text-stone-200"
            >
              Logout
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="hidden md:inline-flex items-center rounded-full bg-amber-100 px-4 py-1.5 text-sm font-semibold tracking-wide text-stone-800 transition-all hover:bg-amber-200 shadow-sm"
          >
            Login / Sign Up
          </Link>
        )}

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex md:hidden items-center justify-center rounded-full bg-stone-800 p-2 text-stone-400"
          aria-label="Toggle menu"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </motion.nav>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute top-16 left-6 right-6 rounded-2xl bg-stone-900 px-4 py-4 shadow-xl md:hidden"
            style={{ fontFamily: "'Oswald', sans-serif" }}
          >
            <div className="flex flex-col gap-1">
              {links.map((link) => {
                const href = link === "Home" ? "/" : `/#${link.toLowerCase()}`;
                return (
                  <Link
                    key={link}
                    to={href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl px-4 py-2.5 text-sm font-medium tracking-wide text-stone-400 transition-colors hover:bg-stone-800 hover:text-stone-200"
                  >
                    {link}
                  </Link>
                );
              })}
              {isAuthenticated ? (
                <>
                  <Link
                    to={getDashboardUrl()}
                    onClick={() => setMenuOpen(false)}
                    className="mt-2 rounded-xl bg-amber-500 px-4 py-2.5 text-center text-sm font-semibold tracking-wide text-stone-100 hover:bg-amber-600 transition-colors"
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="rounded-xl bg-stone-800 px-4 py-2.5 text-center text-sm font-semibold tracking-wide text-stone-400 hover:bg-stone-700 hover:text-stone-200 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="mt-2 rounded-xl bg-amber-500 px-4 py-2.5 text-center text-sm font-semibold tracking-wide text-stone-100 hover:bg-amber-600 transition-colors"
                >
                  Login / Sign Up
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}