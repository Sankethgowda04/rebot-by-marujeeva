import React, { useState } from 'react';
import { QrCode, CheckCircle2, XCircle, Clock, Link2, PlusCircle, Camera } from 'lucide-react';
import { useReBot } from '../context/ReBotContext';
import { QrScannerModal } from '../components/QrScannerModal';
import { Adver360KioskCard } from '../components/Adver360KioskCard';

export const RecyclePage: React.FC = () => {
  const {
    user,
    accountTier,
    machines,
    submissions,
    creditMode,
    setCreditMode,
    activeSession,
    remainingSeconds,
    linkMachineByQr,
    extendMachineSession,
    submitRecycling,
  } = useReBot();

  const [qrInput, setQrInput] = useState('MARUJEEVA-MCH-01');
  const [selectedMachineId, setSelectedMachineId] = useState(machines[0]?.id ?? '');
  const [materialType, setMaterialType] = useState('Clean PET Bottles');
  const [count, setCount] = useState(5);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);

  const selectedMachine = machines.find((m) => m.id === (activeSession?.machineId ?? selectedMachineId));
  const basePtsPerItem = selectedMachine?.pointsPerItem ?? 5;
  const effectivePtsPerItem = Math.max(1, Math.round(basePtsPerItem * accountTier.perItemMultiplier));
  const computedPoints = Math.max(1, count) * effectivePtsPerItem;
  const isLinked =
    activeSession &&
    activeSession.status === 'ACTIVE' &&
    activeSession.machineId === selectedMachine?.id &&
    remainingSeconds > 0;

  const applyMachineCode = (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    setQrInput(clean);
    const res = linkMachineByQr(clean);
    setFeedback(res.message);
    const matched = machines.find((m) => m.qrCodeValue.toUpperCase() === clean);
    if (matched) setSelectedMachineId(matched.id);
  };

  const handleLink = (e: React.FormEvent) => {
    e.preventDefault();
    applyMachineCode(qrInput);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMachine) return;
    const res = submitRecycling(selectedMachine.id, materialType, count);
    setFeedback(res.message);
  };

  return (
    <div className="space-y-6">
      <QrScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={applyMachineCode}
        title="Scan Fixed Kiosk QR"
      />

      <Adver360KioskCard />

      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-block rounded-full bg-[#34C759]/12 dark:bg-[#30D158]/16 px-3 py-1 text-xs font-medium text-[#248A3D] dark:text-[#30D158]">
            {accountTier.label} · {effectivePtsPerItem} pts / item
          </span>

          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setCreditMode('INSTANT_BOTTLE_CREDIT')}
              className={`rounded-xl px-3 py-1.5 font-medium transition ${
                creditMode === 'INSTANT_BOTTLE_CREDIT'
                  ? 'bg-[#34C759] text-white'
                  : 'bg-[#F2F2F7] dark:bg-white/5 text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              Instant Bottle Credit
            </button>
            <button
              type="button"
              onClick={() => setCreditMode('ADMIN_VERIFICATION')}
              className={`rounded-xl px-3 py-1.5 font-medium transition ${
                creditMode === 'ADMIN_VERIFICATION'
                  ? 'bg-[#34C759] text-white'
                  : 'bg-[#F2F2F7] dark:bg-white/5 text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              Admin Approval
            </button>
          </div>
        </div>

        <h1 className="mt-2 text-2xl font-semibold">Recycling Zone</h1>
        <p className="text-sm text-[#6E6E73] dark:text-[#98989D]">
          Scan the machine’s fixed QR code to link your {user.userType} account for 3 minutes. Earn {effectivePtsPerItem} pts per item, get a 30-second warning, and extend if needed.
        </p>

        <form onSubmit={handleLink} className="mt-4 flex flex-wrap gap-2">
          <input
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="Fixed Kiosk QR (e.g. MARUJEEVA-MCH-01)"
            className="flex-1 min-w-[220px] rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm font-mono"
          />
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-[18px] border border-black/[0.12] dark:border-white/15 bg-[#F2F2F7] dark:bg-white/5 px-4 py-2.5 text-sm font-medium hover:bg-[#34C759]/12/60"
          >
            <Camera className="w-4 h-4 text-[#248A3D]" />
            Scan Camera
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-[18px] bg-[#34C759] px-4 py-2.5 text-sm font-medium text-white"
          >
            <Link2 className="w-4 h-4" />
            Link Machine (3 min)
          </button>
          {activeSession && activeSession.extensionsUsed < activeSession.maxExtensions && (
            <button
              type="button"
              onClick={() => {
                const r = extendMachineSession();
                setFeedback(r.message);
              }}
              className="inline-flex items-center gap-1.5 rounded-[18px] border border-[#176B45] px-4 py-2.5 text-sm font-medium text-[#248A3D]"
            >
              <PlusCircle className="w-4 h-4" />
              Extend +60s
            </button>
          )}
        </form>

        <form onSubmit={handleSubmit} className="mt-6 pt-6 border-t border-black/[0.08] dark:border-white/10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">Kiosk</label>
              <select
                value={selectedMachine?.id ?? selectedMachineId}
                onChange={(e) => {
                  setSelectedMachineId(e.target.value);
                  const m = machines.find((x) => x.id === e.target.value);
                  if (m) setQrInput(m.qrCodeValue);
                }}
                className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 px-3.5 py-2.5 text-sm bg-white dark:bg-[#000000]"
              >
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.qrCodeValue} — {m.name} ({m.locationLabel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Material Category</label>
              <select
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value)}
                className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 px-3.5 py-2.5 text-sm bg-white dark:bg-[#000000]"
              >
                {(selectedMachine?.acceptedMaterials ?? ['Clean PET Bottles']).map((mat) => (
                  <option key={mat} value={mat}>
                    {mat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Bottles / Items Inserted ({effectivePtsPerItem} pts each for {user.userType})
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={!isLinked}
              className="w-full rounded-[18px] bg-[#34C759] disabled:opacity-40 py-3 text-sm font-medium text-white hover:opacity-95 transition flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              {isLinked
                ? creditMode === 'INSTANT_BOTTLE_CREDIT'
                  ? `Record Drop-Off & Credit (+${computedPoints} pts)`
                  : `Submit Drop-Off (+${computedPoints} pts pending)`
                : 'Link to Machine QR First to Record'}
            </button>

            {feedback && (
              <p className="rounded-xl bg-[#34C759]/12 dark:bg-[#30D158]/16 p-3 text-xs font-medium text-[#248A3D] dark:text-[#30D158]">
                {feedback}
              </p>
            )}
          </div>

          {selectedMachine && (
            <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-5 space-y-4">
              <div>
                <h2 className="font-semibold">{selectedMachine.name}</h2>
                <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">{selectedMachine.locationLabel}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#248A3D] mb-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Accepted Materials
                </p>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {selectedMachine.acceptedMaterials.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold text-red-700 mb-1.5 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> Rejected Materials
                </p>
                <ul className="text-xs text-[#6E6E73] dark:text-[#98989D] space-y-1 list-disc list-inside">
                  {selectedMachine.rejectedMaterials.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </form>
      </section>

      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <h2 className="font-semibold mb-3">My Recycling Submissions</h2>
        <div className="divide-y divide-[#202822]/10 dark:divide-white/10">
          {submissions.map((s) => (
            <div key={s.id} className="py-3 flex items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-medium">
                  {s.estimatedCount} × {s.materialType} · {s.machineName}
                </p>
                <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">{new Date(s.submittedAt).toLocaleString()}</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F2F7] dark:bg-white/5 px-3 py-1 text-xs font-medium">
                <Clock className="w-3.5 h-3.5 text-[#248A3D]" />
                {s.status.replace('_', ' ')} ({s.awardedPoints} pts)
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
