import { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  History,
  KeyRound,
  LogIn,
  LogOut,
  MapPin,
  Phone,
  PlayCircle,
  QrCode,
  User,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/seedData';
import { EngineerAvailability } from '../types';

type EngineerTab = 'active' | 'history' | 'collections' | 'profile';

export function EngineerMobileApp() {
  const {
    state,
    currentEngineer,
    loginEngineer,
    quickLoginEngineer,
    logoutEngineer,
    updateEngineerProfile,
    startEngineerTask,
    completeEngineerTask,
  } = useStore();

  const [tab, setTab] = useState<EngineerTab>('active');
  const [showAll, setShowAll] = useState(false);

  // Login form state
  const [loginId, setLoginId] = useState('arun@deenstore.in');
  const [loginPass, setLoginPass] = useState('pass123');
  const [loginErr, setLoginErr] = useState<string | null>(null);

  // Profile edit state
  const [profName, setProfName] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [profSpecialty, setProfSpecialty] = useState('');
  const [profAvail, setProfAvail] = useState<EngineerAvailability>('available');

  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [notesInputs, setNotesInputs] = useState<Record<string, string>>({});
  const [payChoices, setPayChoices] = useState<Record<string, 'online_upi' | 'cash'>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    if (currentEngineer) {
      setProfName(currentEngineer.name);
      setProfPhone(currentEngineer.phone);
      setProfSpecialty(currentEngineer.specialty);
      setProfAvail(currentEngineer.availability);
    }
  }, [currentEngineer]);

  const showBanner = (msg: string) => {
    setBanner(msg);
    setTimeout(() => setBanner((cur) => (cur === msg ? null : cur)), 3200);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr(null);
    const res = loginEngineer(loginId, loginPass);
    if (!res.ok) {
      setLoginErr(res.error || 'Login failed.');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentEngineer) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          updateEngineerProfile(currentEngineer.id, { photoUrl: dataUrl });
          showBanner('Profile photo updated');
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEngineer) return;
    updateEngineerProfile(currentEngineer.id, {
      name: profName.trim() || currentEngineer.name,
      phone: profPhone.trim() || currentEngineer.phone,
      specialty: profSpecialty.trim() || currentEngineer.specialty,
      availability: profAvail,
    });
    showBanner('Engineer profile saved');
  };

  // NATIVE ANDROID PARTNER LOGIN SCREEN
  if (!currentEngineer) {
    return (
      <div className="flex h-full flex-col bg-slate-100 text-slate-900">
        <header className="bg-header-tint px-4 py-4 text-white shrink-0">
          <div className="font-display text-base font-bold tracking-tight">
            Deen Store · FieldPro
          </div>
          <div className="text-[11px] text-white/75">
            Service Engineer Partner App
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-4">
          <form
            onSubmit={handleLogin}
            className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-3.5"
          >
            <div>
              <div className="text-sm font-bold text-slate-900">
                Sign In to Your Route
              </div>
              <div className="text-[11px] text-slate-500">
                Use your Store-issued email or employee code.
              </div>
            </div>
            {loginErr && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {loginErr}
              </div>
            )}
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Engineer Email or Code
              </label>
              <input
                type="text"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="arun@deenstore.in or ENG-101"
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-xs focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-xs focus:border-brand focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand text-xs font-bold text-white shadow-sm hover:bg-brand-hover"
            >
              <LogIn className="h-4 w-4" />
              Sign In to FieldPro
            </button>
          </form>

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-3">
            <div>
              <div className="text-xs font-bold text-slate-900">
                Quick Staff Sign-In
              </div>
              <p className="text-[11px] text-slate-500">
                Tap an engineer from the Store roster to preview their shift:
              </p>
            </div>
            <div className="space-y-2">
              {state.staff.map((eng) => (
                <button
                  key={eng.id}
                  type="button"
                  onClick={() => quickLoginEngineer(eng.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl bg-slate-50 p-2.5 text-left ring-1 ring-slate-200/70 transition-colors hover:ring-brand"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {eng.photoUrl ? (
                      <img
                        src={eng.photoUrl}
                        alt={eng.name}
                        className="h-10 w-10 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft font-mono text-xs font-bold text-brand shrink-0">
                        {eng.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900">
                        {eng.name}
                      </div>
                      <div className="truncate font-mono text-[10px] text-slate-500">
                        {eng.employeeCode} · {eng.email}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const myTasks = state.serviceTasks.filter((t) => {
    if (t.status === 'pending_assignment') return false;
    if (showAll) return true;
    return t.assignedEngineerId === currentEngineer.id;
  });

  const activeJobs = myTasks.filter((t) => t.status !== 'completed');
  const inProgressCount = activeJobs.filter((t) => t.status === 'in_progress').length;
  const completedJobs = myTasks.filter((t) => t.status === 'completed');
  const totalEarned =
    currentEngineer.cashCollected + currentEngineer.upiCollected;

  const handleComplete = (taskId: string) => {
    const res = completeEngineerTask(
      taskId,
      otpInputs[taskId] || '',
      payChoices[taskId] || 'cash',
      notesInputs[taskId] || ''
    );
    if (!res.ok) {
      setErrors((prev) => ({ ...prev, [taskId]: res.error || 'Invalid OTP' }));
      return;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next[taskId];
      return next;
    });
    showBanner(`Job ${taskId} verified & settled!`);
  };

  return (
    <div className="flex h-full flex-col bg-slate-100 text-slate-900">
      {/* Native Field Partner Top App Bar */}
      <header className="bg-header-tint px-4 py-3 text-white shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            {currentEngineer.photoUrl ? (
              <img
                src={currentEngineer.photoUrl}
                alt={currentEngineer.name}
                className="h-10 w-10 rounded-full object-cover border-2 border-white/30 shrink-0"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 font-mono text-xs font-bold text-white shrink-0">
                {currentEngineer.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate font-display text-[15px] font-bold tracking-tight leading-tight">
                {currentEngineer.name}
              </div>
              <div className="font-mono text-[10px] text-white/80">
                {currentEngineer.employeeCode} ·{' '}
                {currentEngineer.availability.replace('_', ' ')}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logoutEngineer}
            aria-label="Sign out"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 shrink-0"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {banner && (
        <div className="mx-3 mt-2.5 flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-white shadow-md shrink-0">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span className="truncate">{banner}</span>
        </div>
      )}

      {/* Main Scrollable Screen */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3.5">
        {tab === 'active' && (
          <>
            {/* Quick Field Summary Strip */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70">
                <div className="text-[10px] text-slate-500">Assigned</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {activeJobs.length}
                </div>
              </div>
              <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70">
                <div className="text-[10px] text-slate-500">On-Site</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-brand tabular-nums">
                  {inProgressCount}
                </div>
              </div>
              <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70">
                <div className="text-[10px] text-slate-500">Settled</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-emerald-700 tabular-nums">
                  {formatINR(totalEarned)}
                </div>
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200/70">
              <span>Show jobs across all store engineers</span>
              <input
                type="checkbox"
                checked={showAll}
                onChange={(e) => setShowAll(e.target.checked)}
                className="h-4 w-4 rounded accent-brand"
              />
            </label>

            {activeJobs.length === 0 ? (
              <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
                <Wrench className="mx-auto h-8 w-8 text-slate-400" strokeWidth={1.5} />
                <p className="mt-2.5 text-xs font-bold text-slate-800">
                  No active jobs assigned to {currentEngineer.name}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Assign a ticket in Store Dispatch or enable "Show jobs across all store engineers".
                </p>
              </div>
            ) : (
              activeJobs.map((task) => {
                const linkedOrder = task.orderId
                  ? state.orders.find((o) => o.id === task.orderId)
                  : undefined;
                const codSubtotal =
                  linkedOrder && linkedOrder.paymentStatus === 'pending_cash'
                    ? linkedOrder.subtotal
                    : 0;
                const srvDue = task.paymentStatus === 'paid_online' ? 0 : task.serviceFee;
                const totalDue = codSubtotal + srvDue;
                const method = payChoices[task.id] || 'cash';

                return (
                  <div
                    key={task.id}
                    className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] font-semibold text-brand">
                          {task.id} ·{' '}
                          {task.type === 'installation' ? 'INSTALL' : 'SERVICE'} ·{' '}
                          {task.status === 'in_progress' ? 'ON-SITE' : 'ASSIGNED'}
                        </div>
                        <div className="mt-0.5 text-sm font-bold text-slate-900">
                          {task.businessName}
                        </div>
                        <div className="text-xs font-medium text-slate-600">
                          {task.deviceModel}
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-900 px-3 py-1.5 text-right shrink-0">
                        <div className="text-[9px] text-slate-300">Collect</div>
                        <div className="font-mono text-xs font-bold text-white tabular-nums">
                          {totalDue > 0 ? formatINR(totalDue) : 'Paid'}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-700">
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 text-brand shrink-0" />
                        <span>{task.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-brand shrink-0" />
                        <span>
                          {task.customerName} · {task.phone}
                        </span>
                      </div>
                      <div className="border-t border-slate-200/70 pt-1.5 text-slate-600">
                        {task.issueSummary}
                      </div>
                    </div>

                    {task.status === 'assigned' && (
                      <button
                        type="button"
                        onClick={() => startEngineerTask(task.id)}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 text-xs font-bold text-white shadow-sm active:scale-[0.99]"
                      >
                        <PlayCircle className="h-4 w-4" />
                        Arrived at Site · Start Work
                      </button>
                    )}

                    <div className="space-y-2.5 border-t border-slate-100 pt-3">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                        <KeyRound className="h-3.5 w-3.5 text-brand" />
                        Customer 4-Digit Verification OTP
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="••••"
                        value={otpInputs[task.id] || ''}
                        onChange={(e) =>
                          setOtpInputs((p) => ({ ...p, [task.id]: e.target.value }))
                        }
                        className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-center font-mono text-xl font-bold tracking-[0.45em] text-slate-900 focus:border-brand focus:bg-white focus:outline-none"
                      />

                      <input
                        type="text"
                        placeholder="Resolution notes (e.g. calibrated gap sensor)"
                        value={notesInputs[task.id] || ''}
                        onChange={(e) =>
                          setNotesInputs((p) => ({ ...p, [task.id]: e.target.value }))
                        }
                        className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs focus:border-brand focus:outline-none"
                      />

                      {totalDue > 0 && (
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPayChoices((p) => ({ ...p, [task.id]: 'cash' }))
                              }
                              className={`h-10 rounded-xl border text-xs font-semibold ${
                                method === 'cash'
                                  ? 'border-brand bg-brand-soft text-brand-deep'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              Cash Collected
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPayChoices((p) => ({ ...p, [task.id]: 'online_upi' }))
                              }
                              className={`h-10 rounded-xl border text-xs font-semibold ${
                                method === 'online_upi'
                                  ? 'border-brand bg-brand-soft text-brand-deep'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              UPI QR Paid
                            </button>
                          </div>

                          {method === 'online_upi' && (
                            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[11px]">
                              <QrCode className="h-8 w-8 text-slate-900 shrink-0" />
                              <div>
                                <div className="font-bold text-slate-900">
                                  UPI QR · {formatINR(totalDue)}
                                </div>
                                <div className="font-mono text-slate-500">
                                  deenstore@okicici
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {errors[task.id] && (
                        <p className="text-xs font-semibold text-red-700">
                          {errors[task.id]}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => handleComplete(task.id)}
                        className="h-11 w-full rounded-xl bg-brand text-xs font-bold text-white shadow-sm hover:bg-brand-hover active:scale-[0.99]"
                      >
                        Verify OTP &amp; Close Job
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {tab === 'history' && (
          <div className="space-y-2.5">
            {completedJobs.length === 0 ? (
              <div className="rounded-2xl bg-white p-8 text-center text-xs text-slate-500 shadow-sm">
                No completed jobs yet.
              </div>
            ) : (
              completedJobs.map((task) => (
                <div
                  key={task.id}
                  className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-slate-900">
                      {task.id}
                    </span>
                    <span className="font-mono font-semibold text-emerald-700">
                      {task.paymentStatus.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900">
                    {task.businessName} · {task.deviceModel}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {task.engineerNotes || 'Completed'} · OTP {task.otp}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'collections' && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-slate-900 p-5 text-white shadow-sm">
              <div className="text-[11px] font-medium text-slate-300">
                Total Collected &amp; Settled
              </div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums">
                {formatINR(totalEarned)}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                {currentEngineer.completedJobs} verified field visits completed
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
                <div className="text-[11px] text-slate-500">Cash Collected</div>
                <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {formatINR(currentEngineer.cashCollected)}
                </div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
                <div className="text-[11px] text-slate-500">UPI Settled</div>
                <div className="mt-1 font-mono text-lg font-bold text-emerald-700 tabular-nums">
                  {formatINR(currentEngineer.upiCollected)}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-4"
          >
            <div className="flex flex-col items-center border-b border-slate-100 pb-4 text-center">
              <div className="relative">
                {currentEngineer.photoUrl ? (
                  <img
                    src={currentEngineer.photoUrl}
                    alt={currentEngineer.name}
                    className="h-20 w-20 rounded-full object-cover border-2 border-brand-soft"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-soft font-mono text-xl font-bold text-brand">
                    {currentEngineer.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="mt-2 font-mono text-xs font-bold text-slate-900">
                {currentEngineer.employeeCode} · {currentEngineer.email}
              </div>
              <label className="mt-2 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                <Camera className="h-3.5 w-3.5 text-brand" />
                {currentEngineer.photoUrl ? 'Update Profile Photo' : 'Add Profile Photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profName}
                onChange={(e) => setProfName(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={profPhone}
                onChange={(e) => setProfPhone(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Technical Specialty
              </label>
              <input
                type="text"
                required
                value={profSpecialty}
                onChange={(e) => setProfSpecialty(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Duty Availability
              </label>
              <select
                value={profAvail}
                onChange={(e) => setProfAvail(e.target.value as EngineerAvailability)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
              >
                <option value="available">Available</option>
                <option value="on_job">On Job</option>
                <option value="off_duty">Off Duty</option>
              </select>
            </div>

            <button
              type="submit"
              className="h-11 w-full rounded-xl bg-brand text-xs font-bold text-white hover:bg-brand-hover"
            >
              Save Profile Changes
            </button>
          </form>
        )}
      </div>

      {/* Material 3 Bottom Navigation */}
      <nav className="grid grid-cols-4 border-t border-slate-200 bg-white px-2 py-1.5 shrink-0">
        {(
          [
            ['active', 'Jobs', ClipboardCheck],
            ['history', 'History', History],
            ['collections', 'Earnings', Wallet],
            ['profile', 'Profile', User],
          ] as const
        ).map(([id, label, Icon]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className="flex min-h-[48px] flex-col items-center justify-center gap-1"
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-brand-soft text-brand' : 'text-slate-500'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span
                className={`text-[10px] leading-none ${
                  active ? 'font-bold text-slate-900' : 'font-medium text-slate-500'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
