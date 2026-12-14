import React from 'react';
import { Battery, Lock, RotateCw, Signal, Wifi } from 'lucide-react';

interface MonitorFrameProps {
  url: string;
  windowTitle: string;
  children: React.ReactNode;
  compact?: boolean;
}

export function MonitorFrame({
  url,
  windowTitle,
  children,
  compact = false,
}: MonitorFrameProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1260px] flex-col items-center">
      {/* Monitor Outer Bezel */}
      <div className="w-full rounded-2xl border-[10px] border-slate-900 bg-slate-900 shadow-2xl ring-1 ring-slate-800">
        {/* Top Webcam Dot */}
        <div className="flex items-center justify-center pb-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-700" aria-hidden="true" />
        </div>

        {/* Browser Window Chrome */}
        <div className="overflow-hidden rounded-lg border border-slate-800 bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-100 px-4 py-2">
            {/* Window Controls */}
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            </div>

            {/* Browser Address Bar */}
            <div className="flex max-w-md flex-1 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1 text-[11px] text-slate-600">
              <Lock className="h-3 w-3 text-emerald-700 shrink-0" />
              <span className="truncate font-mono">{url}</span>
            </div>

            <div className="hidden items-center gap-2 text-[11px] font-medium text-slate-500 sm:flex shrink-0">
              <span className="truncate max-w-[160px]">{windowTitle}</span>
              <RotateCw className="h-3 w-3 text-slate-400" />
            </div>
          </div>

          {/* Scrollable Desktop Viewport */}
          <div
            className={`w-full overflow-y-auto bg-slate-50 ${
              compact ? 'h-[620px]' : 'h-[700px]'
            }`}
          >
            {children}
          </div>
        </div>
      </div>

      {/* Monitor Chin & Stand */}
      <div className="flex flex-col items-center" aria-hidden="true">
        <div className="h-9 w-24 bg-gradient-to-b from-slate-700 to-slate-500 shadow-inner" />
        <div className="h-2.5 w-56 rounded-t-md bg-slate-400 shadow-md ring-1 ring-slate-300" />
      </div>
    </div>
  );
}

interface AndroidFrameProps {
  appLabel: string;
  children: React.ReactNode;
}

export function AndroidFrame({ appLabel, children }: AndroidFrameProps) {
  return (
    <div className="mx-auto flex flex-col items-center">
      {/* Android Phone Chassis */}
      <div className="relative w-[372px] max-w-full rounded-[42px] border-[8px] border-slate-900 bg-slate-900 p-1.5 shadow-2xl ring-1 ring-slate-700">
        {/* Right Side Hardware Buttons (Volume + Power) */}
        <div
          className="absolute -right-[11px] top-28 h-14 w-[3px] rounded-r bg-slate-700"
          aria-hidden="true"
        />
        <div
          className="absolute -right-[11px] top-48 h-9 w-[3px] rounded-r bg-slate-700"
          aria-hidden="true"
        />

        {/* Inner Screen */}
        <div className="flex h-[680px] flex-col overflow-hidden rounded-[32px] bg-white">
          {/* Android Status Bar with Punch-Hole Camera */}
          <div className="relative flex items-center justify-between bg-slate-900 px-6 py-2 text-[11px] font-medium text-white shrink-0">
            <span className="font-mono tabular-nums">09:41</span>

            {/* Punch-hole Camera */}
            <span
              className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black ring-1 ring-slate-700"
              aria-hidden="true"
            />

            <div className="flex items-center gap-1.5">
              <Signal className="h-3 w-3" />
              <Wifi className="h-3 w-3" />
              <Battery className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* App Viewport */}
          <div className="flex-1 overflow-hidden flex flex-col bg-slate-50">
            {children}
          </div>

          {/* Android Gesture Navigation Bar */}
          <div
            className="flex items-center justify-center border-t border-slate-200 bg-white py-2 shrink-0"
            aria-label={appLabel}
          >
            <div className="h-1 w-28 rounded-full bg-slate-900/80" />
          </div>
        </div>
      </div>
      <div className="mt-2.5 text-[11px] font-medium text-slate-500">
        Android App · {appLabel}
      </div>
    </div>
  );
}
