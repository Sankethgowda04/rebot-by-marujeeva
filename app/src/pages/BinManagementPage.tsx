import React from 'react';
import { Trash2, RefreshCw, BatteryCharging, Power, SunMedium, QrCode } from 'lucide-react';
import { isOwnerAdminEmail, useReBot } from '../context/ReBotContext';

export const BinManagementPage: React.FC = () => {
  const {
    user,
    binFleet,
    emptyBinCompartments,
    toggleBinStatus,
    setBinLedMode,
    switchAccountType,
  } = useReBot();

  const canManageBins = user.userType === 'Bin Management' || isOwnerAdminEmail(user.email);

  return (
    <div className="space-y-6">
      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34C759]/12 dark:bg-[#30D158]/16 px-3 py-1 text-xs font-semibold text-[#248A3D] dark:text-[#30D158]">
              <Trash2 className="w-3.5 h-3.5" /> Smart Bin Telemetry &amp; Fleet Operations
            </span>
            <h1 className="mt-2 text-2xl font-semibold">Bin Management Console</h1>
            <p className="text-sm text-[#6E6E73] dark:text-[#98989D] mt-1">
              Monitor compartment fill levels, reset emptied bins, toggle maintenance mode, and control day-to-night LED lighting.
            </p>
          </div>
          {!canManageBins && (
            <button
              type="button"
              onClick={() => switchAccountType('Bin Management')}
              className="rounded-xl bg-[#34C759] text-white px-4 py-2 text-xs font-semibold"
            >
              Switch to Bin Management Account
            </button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {binFleet.map((bin) => (
            <div key={bin.machineId} className="rounded-[20px] border border-black/[0.08] dark:border-white/10 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-mono text-[#007AFF] dark:text-[#0A84FF] inline-flex items-center gap-1">
                    <QrCode className="w-3 h-3" /> {bin.qrCodeValue}
                  </span>
                  <h2 className="text-lg font-bold mt-0.5">{bin.name}</h2>
                  <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">{bin.locationLabel}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    bin.status === 'ACTIVE'
                      ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]'
                      : 'bg-amber-500/15 text-amber-600'
                  }`}
                >
                  {bin.status}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span>PET Bottle Bin Fill</span>
                    <strong>{bin.petFillPct}%</strong>
                  </div>
                  <div className="h-2 rounded-full bg-[#F2F2F7] dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${bin.petFillPct >= 80 ? 'bg-[#FF3B30]' : 'bg-[#34C759]'}`}
                      style={{ width: `${bin.petFillPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span>Aluminium Can Bin Fill</span>
                    <strong>{bin.canFillPct}%</strong>
                  </div>
                  <div className="h-2 rounded-full bg-[#F2F2F7] dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#007AFF]"
                      style={{ width: `${bin.canFillPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E6E73] dark:text-[#98989D]">
                <span className="inline-flex items-center gap-1">
                  <BatteryCharging className="w-3.5 h-3.5 text-[#34C759]" /> Solar/UPS: {bin.batteryPct}%
                </span>
                <span className="inline-flex items-center gap-1">
                  <SunMedium className="w-3.5 h-3.5 text-amber-500" />
                  <select
                    value={bin.dayNightLedMode}
                    onChange={(e) => setBinLedMode(bin.machineId, e.target.value as any)}
                    disabled={!canManageBins}
                    className="rounded-lg border border-black/[0.12] dark:border-white/15 bg-transparent px-2 py-1 text-xs"
                  >
                    <option value="AUTO_DAY_NIGHT">Auto Day-to-Night LED</option>
                    <option value="NIGHT_GLOW">Night Glow Max</option>
                    <option value="ECO_STANDBY">Eco Standby</option>
                  </select>
                </span>
              </div>

              {canManageBins && (
                <div className="pt-3 border-t border-black/[0.08] dark:border-white/10 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => emptyBinCompartments(bin.machineId)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#34C759] px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Empty Bin (Reset 0%)
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBinStatus(bin.machineId)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.12] dark:border-white/15 px-3.5 py-2 text-xs font-semibold"
                  >
                    <Power className="w-3.5 h-3.5" />
                    {bin.status === 'ACTIVE' ? 'Set Maintenance' : 'Activate Kiosk'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
