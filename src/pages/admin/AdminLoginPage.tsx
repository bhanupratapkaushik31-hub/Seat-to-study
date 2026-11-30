import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, KeyRound, ShieldCheck } from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { PortalLogo } from '../../components/PortalLogo';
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
      setError('Enter any 4+ character demonstration password, or use the Demo Access button below.');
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
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#202B36]">
      <DemoDataBanner compact />

      <header className="border-b border-[#E1E6EB] bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <PortalLogo subtitle="Library Operations · Admin Access" />
          <Link
            to="/student"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#416784] hover:text-[#17324D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to Student Portal</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="rounded-md border border-[#E1E6EB] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#416784]">
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Simulated Staff Authentication</span>
          </div>
          <h1 className="mt-2 font-heading text-xl font-bold text-[#17324D]">
            Library Admin Portal
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[#687586]">
            Access area management, manual availability updates, and student feedback review.
          </p>

          {/* One-Click Demonstration Access */}
          <div className="mt-5 rounded-md border border-[#17324D]/20 bg-[#F7F8FA] p-4">
            <div className="flex items-start gap-2 text-xs text-[#202B36]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3E8064]" aria-hidden="true" />
              <div>
                <p className="font-semibold">Prototype Demonstration Access</p>
                <p className="mt-0.5 text-[#687586]">
                  For live walkthrough and demonstration, enter directly with the demo staff account.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDemoAccess}
              className="tactile-btn mt-3 w-full rounded bg-[#17324D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#10253A]"
            >
              Use Demonstration Admin Access
            </button>
          </div>

          <div className="my-5 flex items-center gap-3 text-[11px] text-[#687586]">
            <div className="h-px flex-1 bg-[#E1E6EB]" />
            <span>or sign in with demo credentials</span>
            <div className="h-px flex-1 bg-[#E1E6EB]" />
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="rounded border border-[#B95B5B]/40 bg-[#B95B5B]/10 px-3 py-2 text-xs text-[#8F4040]"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="mb-1 block text-xs font-semibold text-[#202B36]">
                Staff Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff.demo@lpu-prototype.edu"
                className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm text-[#202B36] focus:border-[#17324D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1 block text-xs font-semibold text-[#202B36]"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter demonstration password"
                className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm text-[#202B36] focus:border-[#17324D] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded border border-[#17324D] bg-white px-4 py-2 text-xs font-semibold text-[#17324D] hover:bg-[#17324D]/5"
            >
              Sign In to Admin Portal
            </button>
          </form>

          <div className="mt-5 flex items-start gap-2 border-t border-[#E1E6EB] pt-4 text-[11px] text-[#687586]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#416784]" aria-hidden="true" />
            <span>
              Simulated prototype access only. Does not connect to official Lovely Professional
              University authentication servers.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
};
