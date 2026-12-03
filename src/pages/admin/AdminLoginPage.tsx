import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import {
  ArchitecturalLibraryHeroVisual,
  ArchitecturalLogoMark,
} from '../../components/architectural/ArchitecturalVisuals';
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
      setError('Enter any 4+ character demonstration password, or use Demo Staff Access.');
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
    <div className="flex min-h-screen flex-col bg-[#111416] text-[#F5F2EA]">
      <header className="border-b border-white/10 px-4 py-3.5 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-3">
            <ArchitecturalLogoMark size={36} darkSurface />
            <div>
              <p className="font-heading text-sm font-bold text-white">A Seat to Study</p>
              <p className="text-[11px] text-[#C6A66B]">Library Operations Centre</p>
            </div>
          </div>

          <Link
            to="/student"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#202629] px-3.5 py-2 font-heading text-xs font-semibold text-[#F5F2EA] hover:border-white/25"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#56C8D8]" />
            <span>Return to Student Portal</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-10">
        <div className="grid w-full grid-cols-1 overflow-hidden rounded-2xl border border-white/12 bg-[#202629] shadow-2xl md:grid-cols-12">
          <div className="flex flex-col justify-between border-b border-white/10 bg-[#161A1D] p-7 md:col-span-6 md:border-r md:border-b-0">
            <div>
              <span className="font-heading text-[10px] font-bold tracking-widest text-[#C6A66B] uppercase">
                Digital Twin Control Access
              </span>
              <h1 className="mt-2 font-editorial text-3xl font-semibold text-white">
                Library Operations Centre
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#A6B0B5] sm:text-sm">
                Monitor 3D floor utilization, manage bookings, verify facility metadata, and review
                anonymous student feedback.
              </p>
            </div>

            <div className="my-5 overflow-hidden rounded-xl border border-white/10">
              <ArchitecturalLibraryHeroVisual className="h-auto w-full" />
            </div>

            <p className="text-[11px] text-[#7D878C]">
              Simulated staff authentication for academic prototype evaluation.
            </p>
          </div>

          <div className="flex flex-col justify-center p-7 sm:p-9 md:col-span-6">
            <div className="rounded-xl border border-[#39A879]/40 bg-[#39A879]/10 p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#39A879]" />
                <div>
                  <p className="font-heading text-sm font-bold text-white">
                    Prototype Demonstration Access
                  </p>
                  <p className="mt-0.5 text-xs text-[#B5BDC1]">
                    Enter immediately with the configured library staff account.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDemoAccess}
                className="tactile-btn mt-3 w-full rounded-lg bg-[#C6A66B] py-2.5 font-heading text-xs font-bold tracking-wider text-[#111416] uppercase hover:bg-[#D4B67D]"
              >
                Use Demonstration Admin Access
              </button>
            </div>

            <div className="my-5 flex items-center gap-3 text-[11px] text-[#7D878C]">
              <div className="h-px flex-1 bg-white/10" />
              <span>or sign in with credentials</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#D86D6D]/50 bg-[#D86D6D]/15 px-3 py-2 text-xs text-[#F2B3B3]"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block font-heading text-xs font-semibold text-[#D7DDE0]"
                >
                  Staff Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-white/12 bg-[#111416] px-3 py-2 text-xs text-white focus:border-[#56C8D8] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block font-heading text-xs font-semibold text-[#D7DDE0]"
                >
                  Passcode
                </label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Any 4+ characters for demo"
                  className="w-full rounded-lg border border-white/12 bg-[#111416] px-3 py-2 text-xs text-white focus:border-[#56C8D8] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="tactile-btn inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#111416] py-2.5 font-heading text-xs font-bold tracking-wider text-white uppercase hover:border-[#56C8D8]"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#56C8D8]" />
                <span>Sign In</span>
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
