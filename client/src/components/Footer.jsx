import React from "react";

const oswald = { fontFamily: "'Oswald', sans-serif" };

export default function Footer() {
  return (
    <footer className="bg-stone-900 px-6 py-10 lg:px-10" style={oswald}>
      <div className="mx-auto max-w-7xl">

        {/* Top row */}
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-stone-100">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 2a8 8 0 110 16A8 8 0 0112 4zm0 2a6 6 0 100 12A6 6 0 0012 6z"/>
                <ellipse cx="12" cy="12" rx="10" ry="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" transform="rotate(-20 12 12)"/>
              </svg>
            </div>
            <span className="text-base font-semibold tracking-wide text-stone-200">
              FinDisputeX
            </span>
          </div>

          {/* Nav links */}
          <nav className="flex items-center gap-6">
            {["Home", "Features", "About", "Contact"].map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                className="text-sm text-stone-400 transition hover:text-amber-400"
              >
                {link}
              </a>
            ))}
          </nav>
        </div>

        {/* Divider */}
        <div className="my-6 border-t border-stone-800" />

        {/* Bottom row */}
        <div className="flex flex-col items-center justify-between gap-3 text-xs text-stone-500 sm:flex-row">
          <p>© {new Date().getFullYear()} UPI Reconcile. All rights reserved.</p>
          <div className="flex gap-5">
            <a href="#" className="transition hover:text-amber-400">Privacy Policy</a>
            <a href="#" className="transition hover:text-amber-400">Terms of Service</a>
            <a href="mailto:hello@upireconcile.in" className="transition hover:text-amber-400">
              hello@FinDisputeX.in
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}