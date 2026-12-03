import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';
import {
  CozyBrandEmblem,
  LibrarianManagerIllustration,
} from '../../components/cozy/CozyIllustrations';
import { useStudySpace } from '../../context/StudySpaceContext';

export const AdminLoginPage: React.FC = () => {
  const { loginAdmin, db } = useStudySpace();
  const navigate = useNavigate();

  const [email, setEmail] = useState(db.settings.demoAdminEmail);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid demonstration email address.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Enter any 4+ character demonstration password, or use Demo Staff Access below.');
      return;
    }
    setError('');
    loginAdmin(email, db.settings.demoAdminName);
    navigate('/admin');
  };

  const handleDemoAccess = () => {
    loginAdmin(db.settings.demoAdminEmail, db.settings.demoAdminName);
    navigate('/admin');
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Bar */}
      <header className="border-b border-[#E5EEF6] bg-white/80 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-3">
            <CozyBrandEmblem size={38} />
            <div>
              <p className="font-heading text-sm font-black text-[#283746]">A Seat to Study</p>
              <p className="text-[11px] font-semibold text-[#356B91]">
                Library Operations · Staff Portal
              </p>
            </div>
          </div>

          <Link
            to="/student"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl border border-[#DCE7F2] bg-white px-3.5 py-2 font-heading text-xs font-extrabold text-[#356B91] shadow-xs hover:bg-[#EDF6FC]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Student World</span>
          </Link>
        </div>
      </header>

      {/* Main Split Cozy Library Auth Panel */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid w-full grid-cols-1 overflow-hidden rounded-[32px] border-2 border-[#DCEAF6] bg-white shadow-2xl md:grid-cols-12"
        >
          {/* Left Illustrated Library Desk Scene */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-[#DDF0FB] via-[#FFF6E9] to-[#E5F6EE] p-7 md:col-span-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 font-heading text-xs font-extrabold text-[#356B91] shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#F0B95C]" />
                <span>Cozy Campus Admin Portal</span>
              </span>
              <h1 className="mt-4 font-heading text-3xl font-black text-[#283746]">
                Library Manager Sign In
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#4D6175] sm:text-sm">
                Manage floor maps, update seat statuses, review student feedback, and keep campus
                study zones welcoming and accurate.
              </p>
            </div>

            <div className="my-4 flex justify-center">
              <LibrarianManagerIllustration className="animate-cozy-float h-auto w-full max-w-[270px]" />
            </div>

            <p className="text-[11px] font-medium text-[#5C6F82]">
              Demonstration Prototype — Simulated staff authentication for academic evaluation.
            </p>
          </div>

          {/* Right Form */}
          <div className="flex flex-col justify-center p-7 sm:p-9 md:col-span-6">
            <div className="rounded-2xl border-2 border-[#A9DDBD] bg-[#F2FBF6] p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#56B985]" />
                <div>
                  <p className="font-heading text-sm font-black text-[#283746]">
                    One-Click Demonstration Access
                  </p>
                  <p className="mt-0.5 text-xs text-[#4D6175]">
                    Enter directly with the pre-configured Library Staff account.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDemoAccess}
                className="tactile-btn mt-3 w-full rounded-2xl bg-gradient-to-r from-[#56B985] to-[#41A16E] py-2.5 font-heading text-xs font-black text-white shadow-sm hover:brightness-105"
              >
                Enter Library Admin Portal
              </button>
            </div>

            <div className="my-5 flex items-center gap-3 text-[11px] font-semibold text-[#7A8DA1]">
              <div className="h-px flex-1 bg-[#E5EEF6]" />
              <span>or use demo credentials</span>
              <div className="h-px flex-1 bg-[#E5EEF6]" />
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#E87979]/50 bg-[#FFF0F0] px-3 py-2 text-xs font-semibold text-[#B44141]"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]"
                >
                  Staff Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] px-3.5 py-2.5 text-xs font-semibold text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]"
                >
                  Passcode
                </label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Any 4+ characters for demo"
                  className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] px-3.5 py-2.5 text-xs font-semibold text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="tactile-btn inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#356B91] py-2.5 font-heading text-xs font-black text-white shadow-sm hover:bg-[#2A5778]"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Sign In with Credentials</span>
              </button>
            </form>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
