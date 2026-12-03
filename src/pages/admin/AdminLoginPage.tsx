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
    <div className="flex min-h-screen flex-col bg-[#13211D] text-[#F7F5EF]">
      <header className="border-b border-white/10 px-4 py-3.5 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-3">
            <ArchitecturalLogoMark size={38} darkSurface />
            <div>
              <p className="font-editorial text-lg font-semibold leading-none text-[#F7F5EF]">
                A Seat to Study
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#C5A46D]">
                Library Operations Centre
              </p>
            </div>
          </div>

          <Link
            to="/student"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#1B2C26] px-3.5 py-2 text-xs font-semibold text-[#F7F5EF] hover:border-[#C5A46D]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span>Return to Student Portal</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-10">
        <div className="grid w-full grid-cols-1 overflow-hidden rounded-2xl border border-white/12 bg-[#192D27] shadow-2xl md:grid-cols-12">
          <div className="flex flex-col justify-between border-b border-white/10 bg-[#101D19] p-7 md:col-span-6 md:border-r md:border-b-0">
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
                Operations Control Access
              </span>
              <h1 className="mt-2 font-editorial text-3xl font-semibold text-[#F7F5EF]">
                Library Operations Centre
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#DCE7DC]/80 sm:text-sm">
                Monitor real-time floor occupancy, manage individual seat availability, oversee
                bookings, and review student feedback.
              </p>
            </div>

            <div className="my-5 overflow-hidden rounded-xl border border-white/12">
              <ArchitecturalLibraryHeroVisual className="aspect-video w-full" />
            </div>

            <p className="text-[11px] text-[#DCE7DC]/60">
              Demonstration staff login for Lovely Professional University Library prototype.
            </p>
          </div>

          <div className="flex flex-col justify-center p-7 sm:p-9 md:col-span-6">
            <div className="rounded-xl border border-[#C5A46D]/40 bg-[#13211D] p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C5A46D]" />
                <div>
                  <p className="text-sm font-semibold text-[#F7F5EF]">
                    Demonstration Staff Access
                  </p>
                  <p className="mt-0.5 text-xs text-[#DCE7DC]/75">
                    Sign in immediately with the configured library operations profile.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDemoAccess}
                className="tactile-btn mt-3 w-full rounded-xl bg-[#C5A46D] py-2.5 text-xs font-semibold text-[#193B32] hover:bg-[#D2B47E]"
              >
                Enter Library Operations Centre
              </button>
            </div>

            <div className="my-5 flex items-center gap-3 text-[11px] text-[#DCE7DC]/55">
              <div className="h-px flex-1 bg-white/10" />
              <span>or sign in manually</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#C87972]/50 bg-[#C87972]/15 px-3 py-2 text-xs text-[#F2B3B3]"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-semibold text-[#DCE7DC]"
                >
                  Staff Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#101D19] px-3.5 py-2 text-xs text-white focus:border-[#C5A46D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold text-[#DCE7DC]"
                >
                  Passcode
                </label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Any 4+ characters for demo"
                  className="w-full rounded-xl border border-white/12 bg-[#101D19] px-3.5 py-2 text-xs text-white focus:border-[#C5A46D] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="tactile-btn inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#101D19] py-2.5 text-xs font-semibold text-[#F7F5EF] hover:border-[#C5A46D]"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#C5A46D]" />
                <span>Sign In</span>
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
