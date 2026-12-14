import { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  KeyRound,
  LogIn,
  LogOut,
  MapPin,
  Phone,
  PlayCircle,
  QrCode,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/seedData';
import { EngineerAvailability } from '../types';

interface EngineerPortalProps {
  onSwitchPortal: (portal: 'customer' | 'store' | 'engineer') => void;
}

export function EngineerPortal({ onSwitchPortal }: EngineerPortalProps) {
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

  const [showAllEngineers, setShowAllEngineers] = useState(false);

  // Login state
  const [loginId, setLoginId] = useState('arun@deenstore.in');
  const [loginPass, setLoginPass] = useState('pass123');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Profile edit state
  const [profName, setProfName] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [profSpecialty, setProfSpecialty] = useState('');
  const [profAvail, setProfAvail] = useState<EngineerAvailability>('available');

  // Per-task OTP & completion state
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [notesInputs, setNotesInputs] = useState<Record<string, string>>({});
  const [paymentChoices, setPaymentChoices] = useState<
    Record<string, 'online_upi' | 'cash'>
  >({});
  const [taskErrors, setTaskErrors] = useState<Record<string, string>>({});
  const [taskSuccess, setTaskSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (currentEngineer) {
      setProfName(currentEngineer.name);
      setProfPhone(currentEngineer.phone);
      setProfSpecialty(currentEngineer.specialty);
      setProfAvail(currentEngineer.availability);
    }
  }, [currentEngineer]);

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
          updateEngineerProfile(currentEngineer.id, {
            photoUrl: canvas.toDataURL('image/jpeg', 0.85),
          });
          setTaskSuccess('Engineer profile photo updated.');
          setTimeout(() => setTaskSuccess(null), 3000);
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
    setTaskSuccess('Profile details updated.');
    setTimeout(() => setTaskSuccess(null), 3000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = loginEngineer(loginId, loginPass);
    if (!res.ok) setLoginError(res.error || 'Login failed.');
  };

  const assignedTasks = currentEngineer
    ? state.serviceTasks.filter((t) => {
        if (t.status === 'pending_assignment') return false;
        if (showAllEngineers) return true;
        return t.assignedEngineerId === currentEngineer.id;
      })
    : [];

  const activeQueue = assignedTasks.filter((t) => t.status !== 'completed');
  const completedQueue = assignedTasks.filter((t) => t.status === 'completed');

  const handleComplete = (taskId: string) => {
    const otp = otpInputs[taskId] || '';
    const method = paymentChoices[taskId] || 'cash';
    const notes = notesInputs[taskId] || '';
    const result = completeEngineerTask(taskId, otp, method, notes);

    if (!result.ok) {
      setTaskErrors((prev) => ({
        ...prev,
        [taskId]: result.error || 'OTP verification failed.',
      }));
      return;
    }

    setTaskErrors((prev) => {
      const next = { ...prev };
      delete next[taskId];
      return next;
    });
    setTaskSuccess(`Job ${taskId} verified with OTP and synced to Store Ledger.`);
    setTimeout(() => setTaskSuccess(null), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div>
            <div className="font-display text-lg font-bold tracking-tight text-slate-900">
              Deen Store · Field Engineer App
            </div>
            <p className="text-xs text-slate-500">
              On-site installation, OTP verification, Cash/UPI collection &amp; engineer profile
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => onSwitchPortal('customer')}
              className="rounded-md px-3 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Customer Store
            </button>
            <button
              type="button"
              onClick={() => onSwitchPortal('store')}
              className="rounded-md px-3 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Store &amp; Owner Portal
            </button>
            <button
              type="button"
              onClick={() => onSwitchPortal('engineer')}
              className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm whitespace-nowrap shrink-0"
            >
              Service Engineer App
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-6 py-6">
        {!currentEngineer ? (
          <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
            <form
              onSubmit={handleLogin}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Engineer Sign In
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Sign in with your Store-issued Engineer Email or Employee Code.
                </p>
              </div>
              {loginError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {loginError}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Email or Employee Code
                </label>
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-brand focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2.5 text-xs font-semibold text-white hover:bg-brand-hover"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Quick Staff Sign-In (Demo)
              </h3>
              <div className="space-y-2.5">
                {state.staff.map((eng) => (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => quickLoginEngineer(eng.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-left hover:border-brand"
                  >
                    <div className="flex items-center gap-2.5">
                      {eng.photoUrl ? (
                        <img
                          src={eng.photoUrl}
                          alt={eng.name}
                          className="h-9 w-9 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 font-mono text-xs font-bold text-slate-700">
                          {eng.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="text-xs font-semibold text-slate-900">
                          {eng.name}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {eng.employeeCode} · {eng.email}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-brand">Sign In</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Profile & Photo Editor Bar */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3.5">
                  {currentEngineer.photoUrl ? (
                    <img
                      src={currentEngineer.photoUrl}
                      alt={currentEngineer.name}
                      className="h-14 w-14 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-200 font-mono text-base font-bold text-slate-700">
                      {currentEngineer.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="text-base font-semibold text-slate-900">
                      {currentEngineer.name}{' '}
                      <span className="font-mono text-xs text-slate-500">
                        ({currentEngineer.employeeCode})
                      </span>
                    </div>
                    <label className="mt-1 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
                      <Camera className="h-3.5 w-3.5" />
                      {currentEngineer.photoUrl ? 'Update Profile Photo' : 'Add Profile Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-xs">
                  <div>
                    <div className="text-slate-500">Completed</div>
                    <div className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {currentEngineer.completedJobs}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Cash Collected</div>
                    <div className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {formatINR(currentEngineer.cashCollected)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">UPI Settled</div>
                    <div className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {formatINR(currentEngineer.upiCollected)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={logoutEngineer}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>

              <form
                onSubmit={handleSaveProfile}
                className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end"
              >
                <div className="md:col-span-3">
                  <label className="block text-[11px] font-medium text-slate-600">
                    Name
                  </label>
                  <input
                    type="text"
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-[11px] font-medium text-slate-600">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={profPhone}
                    onChange={(e) => setProfPhone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-[11px] font-medium text-slate-600">
                    Specialty
                  </label>
                  <input
                    type="text"
                    value={profSpecialty}
                    onChange={(e) => setProfSpecialty(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-600">
                    Status
                  </label>
                  <select
                    value={profAvail}
                    onChange={(e) => setProfAvail(e.target.value as EngineerAvailability)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="available">Available</option>
                    <option value="on_job">On Job</option>
                    <option value="off_duty">Off Duty</option>
                  </select>
                </div>
                <div className="md:col-span-1">
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>

            {taskSuccess && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{taskSuccess}</span>
              </div>
            )}

            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900">
                  Assigned Field Visits ({activeQueue.length})
                </h2>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={showAllEngineers}
                    onChange={(e) => setShowAllEngineers(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-brand"
                  />
                  Show jobs across all engineers
                </label>
              </div>

              {activeQueue.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                  <Wrench className="mx-auto h-8 w-8 text-slate-400" strokeWidth={1.5} />
                  <p className="mt-2 text-sm font-medium text-slate-800">
                    No active jobs assigned to {currentEngineer.name}.
                  </p>
                  <button
                    type="button"
                    onClick={() => onSwitchPortal('store')}
                    className="mt-4 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
                  >
                    Go to Store Dispatch
                  </button>
                </div>
              ) : (
                activeQueue.map((task) => {
                  const linkedOrder = task.orderId
                    ? state.orders.find((o) => o.id === task.orderId)
                    : undefined;
                  const codSubtotalDue =
                    linkedOrder && linkedOrder.paymentStatus === 'pending_cash'
                      ? linkedOrder.subtotal
                      : 0;
                  const serviceDue =
                    task.paymentStatus === 'paid_online' ? 0 : task.serviceFee;
                  const totalDueOnSite = codSubtotalDue + serviceDue;
                  const chosenCollection = paymentChoices[task.id] || 'cash';

                  return (
                    <div
                      key={task.id}
                      className="rounded-xl border border-slate-200 bg-white p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-semibold text-slate-900">
                              {task.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {task.type === 'installation'
                                ? 'Hardware Installation'
                                : 'Printer Service & Repair'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-brand">
                              {task.status === 'in_progress'
                                ? 'On-Site Work Active'
                                : 'Assigned'}
                            </span>
                          </div>
                          <h3 className="mt-1.5 text-lg font-semibold text-slate-900">
                            {task.businessName} — {task.deviceModel}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600">
                            {task.issueSummary}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-slate-400" />
                              {task.address}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5 text-slate-400" />
                              {task.customerName} ({task.phone})
                            </span>
                          </div>
                        </div>

                        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-right shrink-0">
                          <div className="text-[11px] text-slate-500">
                            Amount Due on Visit
                          </div>
                          <div className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                            {totalDueOnSite > 0
                              ? formatINR(totalDueOnSite)
                              : 'Pre-Paid Online'}
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 border-t border-slate-200 pt-5">
                        {task.status === 'assigned' && (
                          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3.5">
                            <span className="text-xs text-slate-700">
                              Confirm arrival at customer site to update live tracking.
                            </span>
                            <button
                              type="button"
                              onClick={() => startEngineerTask(task.id)}
                              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                            >
                              <PlayCircle className="h-4 w-4" />
                              Start On-Site Work
                            </button>
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                          <div className="space-y-3 md:col-span-6">
                            <div>
                              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                                <KeyRound className="h-3.5 w-3.5 text-brand" />
                                Enter 4-Digit Customer OTP
                              </label>
                              <input
                                type="text"
                                maxLength={4}
                                placeholder="4-digit OTP from customer"
                                value={otpInputs[task.id] || ''}
                                onChange={(e) =>
                                  setOtpInputs((prev) => ({
                                    ...prev,
                                    [task.id]: e.target.value,
                                  }))
                                }
                                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-base font-semibold tracking-widest text-slate-900 focus:border-brand focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-700">
                                Service / Installation Notes
                              </label>
                              <input
                                type="text"
                                placeholder="e.g., Replaced thermal roll, calibrated 203 DPI gap sensor"
                                value={notesInputs[task.id] || ''}
                                onChange={(e) =>
                                  setNotesInputs((prev) => ({
                                    ...prev,
                                    [task.id]: e.target.value,
                                  }))
                                }
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-brand focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="flex flex-col justify-between space-y-3 md:col-span-6">
                            {totalDueOnSite > 0 ? (
                              <div>
                                <span className="block text-xs font-semibold text-slate-800">
                                  Collect {formatINR(totalDueOnSite)} from Customer
                                </span>
                                <div className="mt-1.5 grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPaymentChoices((prev) => ({
                                        ...prev,
                                        [task.id]: 'cash',
                                      }))
                                    }
                                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                                      chosenCollection === 'cash'
                                        ? 'border-brand bg-brand-soft text-brand-deep'
                                        : 'border-slate-300 bg-white text-slate-700'
                                    }`}
                                  >
                                    Cash &amp; Carry
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPaymentChoices((prev) => ({
                                        ...prev,
                                        [task.id]: 'online_upi',
                                      }))
                                    }
                                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                                      chosenCollection === 'online_upi'
                                        ? 'border-brand bg-brand-soft text-brand-deep'
                                        : 'border-slate-300 bg-white text-slate-700'
                                    }`}
                                  >
                                    UPI QR Online
                                  </button>
                                </div>

                                {chosenCollection === 'online_upi' && (
                                  <div className="mt-2.5 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                                    <QrCode
                                      className="h-10 w-10 text-slate-900 shrink-0"
                                      strokeWidth={1.5}
                                    />
                                    <div>
                                      <div className="font-semibold text-slate-900">
                                        Scan Store UPI QR ({formatINR(totalDueOnSite)})
                                      </div>
                                      <div className="font-mono text-[11px] text-slate-500">
                                        deenstore@okicici
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                                Customer has already paid online via UPI. Verify OTP to close this job.
                              </div>
                            )}

                            {taskErrors[task.id] && (
                              <p className="text-xs font-medium text-red-700">
                                {taskErrors[task.id]}
                              </p>
                            )}

                            <button
                              type="button"
                              onClick={() => handleComplete(task.id)}
                              className="w-full rounded-lg bg-brand px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-hover"
                            >
                              Verify OTP &amp; Complete Job
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </section>

            {completedQueue.length > 0 && (
              <section className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-semibold text-slate-900">
                  Completed Visits ({completedQueue.length})
                </h2>
                <div className="mt-4 divide-y divide-slate-100">
                  {completedQueue.map((task) => (
                    <div
                      key={task.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">
                          <span className="font-mono">{task.id}</span> ·{' '}
                          {task.businessName} ({task.deviceModel})
                        </div>
                        <div className="mt-0.5 text-slate-500">
                          {task.engineerNotes || 'Completed'} · OTP Verified ({task.otp})
                        </div>
                      </div>
                      <div className="font-mono text-right tabular-nums">
                        <div className="font-semibold text-emerald-700">
                          {task.paymentStatus.replace('_', ' ')}
                        </div>
                        <div className="text-slate-500">{formatINR(task.serviceFee)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
