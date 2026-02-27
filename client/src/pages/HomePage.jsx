import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0 },
};

const oswald = { fontFamily: "'Oswald', sans-serif" };
const playfair = { fontFamily: "'Playfair Display', serif", letterSpacing: "-0.5px" };

const features = [
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "Automated Mismatch Detection",
    desc: "Our engine instantly flags discrepancies between bank debit records and merchant credit confirmations — no manual scanning needed.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "Real-Time Resolution",
    desc: "Reconciliation decisions are made in under 5 seconds, triggering refunds or confirmations automatically without human intervention.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
      </svg>
    ),
    title: "Bank & Merchant Sync",
    desc: "Seamlessly cross-references records from all major Indian banks and merchant payment gateways in a unified verification layer.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: "Detailed Audit Logs",
    desc: "Every reconciliation event is logged with full traceability — timestamps, resolution path, and responsible system actions.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
    title: "Instant Alerts",
    desc: "Get notified the moment a failed transaction is detected — via dashboard, webhook, or email — so nothing slips through.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: "Secure & Compliant",
    desc: "Built to meet RBI and NPCI guidelines with end-to-end encryption and role-based access control across all data flows.",
  },
];

export default function HomePage() {
  const { isAuthenticated, role } = useAuth();
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const location = useLocation();

  // Get dashboard URL based on role
  const getDashboardUrl = () => {
    if (role === 'merchant') return '/merchant-dashboard';
    if (role === 'admin') return '/admin-dashboard';
    return '/client-dashboard'; // default for 'client' or undefined
  };

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }, [location]);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error("Please fill in all fields");
      return;
    }
    toast.success("Message sent! We'll get back to you soon.");
    setContactForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-[#fdf6e9] text-stone-800" style={oswald}>
      {/* ── HERO ── */}
      <section id="home" className="relative mx-auto max-w-7xl px-6 pb-24 pt-36 lg:px-10">
        <div className="flex items-center justify-center">
          <motion.div
            initial="hidden"
            animate="show"
            variants={fadeUp}
            transition={{ duration: 0.8 }}
            className="max-w-3xl text-center"
          >
           

            <h1
              className="mt-8 text-4xl font-semibold leading-tight text-stone-900 sm:text-5xl lg:text-6xl"
              style={playfair}
            >
              Automated Reconciliation for
              <span className="block text-amber-600">Failed UPI Transactions</span>
            </h1>

            <p className="mt-6 mx-auto max-w-xl text-lg leading-relaxed text-stone-600" style={oswald}>
              Our intelligent verification engine cross-checks bank and merchant records in real
              time — automatically resolving mismatches, triggering refunds, and eliminating
              manual intervention.
            </p>

            <div className="mt-10 flex justify-center gap-12">
              {[
                { value: "99.95%", label: "Reconciliation Accuracy" },
                { value: "<5s",    label: "Decision Latency" },
                { value: "24/7",   label: "Continuous Monitoring" },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="text-3xl font-bold text-amber-600" style={oswald}>{value}</p>
                  <p className="mt-1 text-sm text-stone-500" style={oswald}>{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex justify-center gap-4">
              <Link
                to={isAuthenticated ? getDashboardUrl() : "/login"}
                className="rounded-full bg-stone-900 px-7 py-3 text-sm font-semibold text-stone-100 shadow-md transition hover:bg-stone-800"
                style={oswald}
              >
                {isAuthenticated ? "Go to Dashboard" : "Get Started"}
              </Link>
              <a
                href="#features"
                className="rounded-full border border-stone-300 px-7 py-3 text-sm font-semibold text-stone-700 transition hover:border-amber-400 hover:text-amber-600"
                style={oswald}
              >
                See Features
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="bg-[#f5ede0] py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <span
              className="inline-flex items-center rounded-full bg-amber-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-700"
              style={oswald}
            >
              What We Offer
            </span>
            <h2
              className="mt-5 text-3xl font-semibold text-stone-900 sm:text-4xl"
              style={playfair}
            >
              Everything You Need to Resolve
              <span className="block text-amber-600">UPI Failures Instantly</span>
            </h2>
            <p className="mt-4 mx-auto max-w-xl text-stone-500" style={oswald}>
              A complete reconciliation stack built for banks, fintechs, and merchants operating
              in India's high-volume UPI ecosystem.
            </p>
          </motion.div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="group rounded-2xl border border-stone-200 bg-[#fdf6e9] p-6 shadow-sm transition hover:shadow-md hover:border-amber-200"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600 group-hover:bg-amber-500 group-hover:text-stone-100 transition-colors">
                  {f.icon}
                </div>
                <h3 className="mt-4 text-base font-semibold text-stone-900" style={oswald}>{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-500" style={oswald}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" className="bg-[#fdf6e9] py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span
                className="inline-flex items-center rounded-full bg-amber-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-700"
                style={oswald}
              >
                About Us
              </span>
              <h2
                className="mt-5 text-3xl font-semibold text-stone-900 sm:text-4xl"
                style={playfair}
              >
                Built for the Scale of
                <span className="block text-amber-600">India's UPI Network</span>
              </h2>
              <p className="mt-5 text-stone-600 leading-relaxed" style={oswald}>
                We're a team of fintech engineers, banking veterans, and payment infrastructure
                specialists who've seen first-hand how failed UPI transactions silently erode
                customer trust and merchant revenues.
              </p>
              <p className="mt-4 text-stone-600 leading-relaxed" style={oswald}>
                Our platform was born from a simple insight — reconciliation shouldn't require
                human intervention. By combining real-time data pipelines with rule-based
                verification logic, we've built a system that resolves mismatches automatically,
                at any scale.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  { value: "₹200Cr+", label: "Transactions Reconciled" },
                  { value: "50+",     label: "Merchant Partners" },
                  { value: "12",      label: "Banks Integrated" },
                  { value: "0",       label: "Manual Interventions" },
                ].map(({ value, label }) => (
                  <div key={label} className="rounded-2xl bg-[#f5ede0] border border-amber-200 p-4 shadow-sm">
                    <p className="text-2xl font-bold text-amber-600" style={oswald}>{value}</p>
                    <p className="mt-1 text-sm text-stone-500" style={oswald}>{label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative overflow-hidden rounded-3xl bg-stone-900 p-8 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)]"
            >
              <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-amber-500/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-orange-500/10 blur-3xl" />

              <p className="text-xs uppercase tracking-widest text-stone-400" style={oswald}>Our Mission</p>
              <h3
                className="mt-4 text-2xl font-semibold leading-snug text-stone-200"
                style={playfair}
              >
                "Make every failed UPI transaction a resolved one — before the customer even notices."
              </h3>

              <div className="mt-8 space-y-4">
                {[
                  "Zero tolerance for unresolved payment failures",
                  "Transparent audit trail for every transaction",
                  "Customer-first refund automation",
                  "RBI & NPCI compliant infrastructure",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-3">
                    <span className="mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-amber-500/20">
                      <svg className="h-3 w-3 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <p className="text-sm text-stone-400" style={oswald}>{point}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="bg-[#f5ede0] py-24">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span
              className="inline-flex items-center rounded-full bg-amber-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-700"
              style={oswald}
            >
              Get In Touch
            </span>
            <h2
              className="mt-5 text-3xl font-semibold text-stone-900 sm:text-4xl"
              style={playfair}
            >
              Ready to Eliminate
              <span className="block text-amber-600">Failed Transactions?</span>
            </h2>
            <p className="mt-4 text-stone-500" style={oswald}>
              Reach out to discuss a demo, integration, or how we can plug into your existing
              payment infrastructure.
            </p>

            <form onSubmit={handleContactSubmit} className="mt-10 rounded-2xl border border-stone-200 bg-[#fdf6e9] p-8 shadow-sm text-left space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500" style={oswald}>Name</label>
                  <input
                    type="text"
                    placeholder="Your name"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-[#f5ede0] px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition"
                    style={oswald}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500" style={oswald}>Email</label>
                  <input
                    type="email"
                    placeholder="you@company.com"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-[#f5ede0] px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition"
                    style={oswald}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500" style={oswald}>Message</label>
                <textarea
                  rows={4}
                  placeholder="Tell us about your use case..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full resize-none rounded-xl border border-stone-200 bg-[#f5ede0] px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition"
                  style={oswald}
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-stone-900 py-3 text-sm font-semibold text-stone-100 transition hover:bg-stone-800"
                style={oswald}
              >
                Send Message
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
}