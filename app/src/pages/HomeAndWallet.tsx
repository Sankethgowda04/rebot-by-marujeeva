import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Recycle, Send, ShieldCheck, Sparkles, Copy, Camera, ArrowDownLeft, Users } from 'lucide-react';
import { ACCOUNT_TIER_CONFIGS, isOwnerAdminEmail, useReBot } from '../context/ReBotContext';
import { QrScannerModal } from '../components/QrScannerModal';
import { TabKey, UserType } from '../types/rebot';

const ACCOUNT_TYPES: UserType[] = ['Admin', 'Normal', 'Advertisement', 'Bin Management'];

export const HomeAndWallet: React.FC<{ onNavigate: (tab: TabKey) => void }> = ({ onNavigate }) => {
  const {
    user,
    accountTier,
    switchAccountType,
    quickContacts,
    transactions,
    lookupRecipient,
    sendPoints,
    applyReferralCode,
    referralCount,
  } = useReBot();

  const defaultContactToken = quickContacts[0]?.qrToken ?? 'RBT_QR_4421B9';
  const [recipientInput, setRecipientInput] = useState(defaultContactToken);
  const [amount, setAmount] = useState('25');
  const [note, setNote] = useState('Quick QR pay');
  const [pendingConfirm, setPendingConfirm] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [referralInput, setReferralInput] = useState('');
  const [scanPayOpen, setScanPayOpen] = useState(false);

  const resolvedRecipient = lookupRecipient(recipientInput);

  const handleConfirmTransfer = async () => {
    const res = await sendPoints(
      recipientInput,
      Number(amount),
      note,
      `transfer-${Date.now()}-${recipientInput}-${amount}`
    );
    setStatusMsg(res.message);
    setPendingConfirm(false);
    if (res.ok) setAmount('');
  };

  const inviteLink = `${window.location.origin}/?ref=${encodeURIComponent(user.referralCode)}`;

  return (
    <div className="space-y-6">
      <QrScannerModal
        isOpen={scanPayOpen}
        onClose={() => setScanPayOpen(false)}
        title="Scan to Pay Points"
        onScanSuccess={(decoded) => {
          setRecipientInput(decoded.trim().toUpperCase());
          setPendingConfirm(true);
          setStatusMsg(`Scanned QR: ${decoded.trim().toUpperCase()}. Review amount and pay.`);
        }}
      />

      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]">
              {user.email} · {user.rebotId} · {accountTier.label}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              Welcome back, {user.displayName}
            </h1>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-0.5">{accountTier.tagline}</p>
          </div>
          <div className="rounded-[18px] bg-[#34C759]/12 dark:bg-[#30D158]/16 px-4 py-2.5 text-right">
            <span className="block text-xs text-[#248A3D] dark:text-[#30D158] font-medium">Available Balance</span>
            <span className="text-2xl font-bold text-[#248A3D] dark:text-[#30D158]">{user.pointsBalance} pts</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-black/[0.08] dark:border-white/10">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <span className="text-xs font-semibold inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#248A3D]" /> Account Type & Tailored Features
            </span>
            <span className="text-[11px] text-[#6E6E73] dark:text-[#98989D]">
              Max single transfer: <strong>{accountTier.maxSingleTransferPts} pts</strong> · Rate:{' '}
              <strong>{accountTier.perItemMultiplier}x</strong>
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ACCOUNT_TYPES.filter((t) => t !== 'Admin' || isOwnerAdminEmail(user.email)).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => switchAccountType(t)}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                  user.userType === t
                    ? 'bg-[#34C759] text-white border-[#176B45]'
                    : 'bg-[#F2F2F7] dark:bg-white/5 border-black/[0.08] dark:border-white/10 text-[#6E6E73] dark:text-[#98989D] hover:text-[#1C1C1E] dark:hover:text-white'
                }`}
              >
                {ACCOUNT_TIER_CONFIGS[t].label}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            {accountTier.perks.map((perk) => (
              <div key={perk} className="rounded-xl bg-[#F2F2F7] dark:bg-white/5 px-3 py-2 text-[#6E6E73] dark:text-[#98989D]">
                • {perk}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setScanPayOpen(true)}
            className="flex items-center justify-center gap-2 rounded-[18px] bg-[#34C759] px-4 py-3 text-sm font-medium text-white hover:opacity-95 transition"
          >
            <Camera className="w-4 h-4" />
            Scan & Pay
          </button>
          <a
            href="#receive-qr"
            className="flex items-center justify-center gap-2 rounded-[18px] bg-[#34C759]/12 dark:bg-[#30D158]/16 text-[#248A3D] dark:text-[#30D158] px-4 py-3 text-sm font-medium transition"
          >
            <ArrowDownLeft className="w-4 h-4" />
            Receive QR
          </a>
          <button
            type="button"
            onClick={() => onNavigate('recycle')}
            className="flex items-center justify-center gap-2 rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 border border-black/[0.08] dark:border-white/10 px-4 py-3 text-sm font-medium hover:bg-[#34C759]/12/50 transition"
          >
            <Recycle className="w-4 h-4 text-[#248A3D]" />
            Scan & Recycle
          </button>
          <button
            type="button"
            onClick={() => onNavigate(accountTier.featuredTabs[0] ?? 'rewards')}
            className="flex items-center justify-center gap-2 rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 border border-black/[0.08] dark:border-white/10 px-4 py-3 text-sm font-medium hover:bg-[#34C759]/12/50 transition"
          >
            <Sparkles className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF]" />
            {accountTier.featuredTabs[0] === 'grow' ? 'Grow & Books' : 'Rewards Store'}
          </button>
        </div>
      </section>

      <section id="qr-transfer" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <QrCode className="w-5 h-5 text-[#248A3D]" />
              <h2>Scan & Pay Points</h2>
            </div>
            <button
              type="button"
              onClick={() => setScanPayOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-[#34C759]/12 dark:bg-[#30D158]/16 px-3 py-1.5 text-xs font-semibold text-[#248A3D] dark:text-[#30D158]"
            >
              <Camera className="w-3.5 h-3.5" /> Open Scanner
            </button>
          </div>
          <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#98989D]">
            Pick a contact, scan a QR code, or enter any ReBot ID to pay points instantly like PhonePe/GPay.
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {quickContacts.map((c) => (
              <button
                key={c.uid}
                type="button"
                onClick={() => {
                  setRecipientInput(c.qrToken);
                  setPendingConfirm(false);
                }}
                className={`rounded-full px-3 py-1 text-xs border transition ${
                  recipientInput.toUpperCase() === c.qrToken
                    ? 'bg-[#34C759] text-white border-[#176B45]'
                    : 'bg-[#F2F2F7] dark:bg-white/5 border-black/[0.08] dark:border-white/10'
                }`}
              >
                {c.displayName} ({c.rebotId})
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">
                Recipient QR Token or ReBot ID
              </label>
              <input
                value={recipientInput}
                onChange={(e) => {
                  setRecipientInput(e.target.value);
                  setPendingConfirm(false);
                }}
                placeholder="e.g. RBT_QR_4421B9 or RBT-442109"
                className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3.5 py-2 text-sm font-mono focus:outline-none focus:border-[#176B45]"
              />
            </div>

            {resolvedRecipient ? (
              <div className="rounded-xl bg-[#34C759]/12 dark:bg-[#30D158]/16 px-3.5 py-2.5 text-xs text-[#248A3D] dark:text-[#30D158] flex items-center justify-between">
                <span>
                  Paying: <strong>{resolvedRecipient.displayName}</strong> ({resolvedRecipient.rebotId})
                </span>
                <ShieldCheck className="w-4 h-4 shrink-0" />
              </div>
            ) : (
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                Tip: Any email account created on the login screen gets its own unique ReBot ID & Receive QR.
              </p>
            )}

            <div className="flex flex-wrap gap-1.5">
              {[10, 25, 50, 100].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmount(String(preset));
                    setPendingConfirm(false);
                  }}
                  className="rounded-xl border border-black/[0.12] dark:border-white/15 px-3 py-1 text-xs font-medium hover:border-[#176B45]"
                >
                  +{preset} pts
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Points to Pay</label>
                <input
                  type="number"
                  min={1}
                  max={Math.min(user.pointsBalance, accountTier.maxSingleTransferPts)}
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setPendingConfirm(false);
                  }}
                  className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Note</label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            {!pendingConfirm ? (
              <button
                type="button"
                disabled={
                  !resolvedRecipient ||
                  Number(amount) <= 0 ||
                  Number(amount) > user.pointsBalance ||
                  Number(amount) > accountTier.maxSingleTransferPts
                }
                onClick={() => setPendingConfirm(true)}
                className="w-full rounded-[18px] bg-[#34C759] disabled:opacity-40 py-2.5 text-sm font-medium text-white transition flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Pay {amount || 0} pts
              </button>
            ) : (
              <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 border border-[#176B45]/30 p-3.5 space-y-2.5">
                <p className="text-xs">
                  Confirm paying <strong>{amount} pts</strong> to{' '}
                  <strong>{resolvedRecipient?.displayName}</strong>?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmTransfer}
                    className="flex-1 rounded-xl bg-[#34C759] py-2 text-xs font-medium text-white"
                  >
                    Confirm & Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingConfirm(false)}
                    className="rounded-xl border border-black/[0.12] dark:border-white/15 px-3 py-2 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {statusMsg && <p className="text-xs font-medium text-[#248A3D]">{statusMsg}</p>}
          </div>
        </div>

        <div id="receive-qr" className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-semibold">Receive QR & Referral</h2>
            <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#98989D]">
              Let someone scan your QR code below to receive points directly. Referral rewards unlock after a referred user’s first verified recycling.
            </p>
            <div className="mt-4 rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4 flex items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs text-[#6E6E73] dark:text-[#98989D]">Personal Receive QR Token</div>
                <div className="font-mono text-sm font-semibold">{user.qrToken}</div>
                <div className="text-xs text-[#6E6E73] dark:text-[#98989D]">ReBot ID: <strong className="font-mono">{user.rebotId}</strong></div>
                <div className="pt-2 border-t border-black/[0.08] dark:border-white/10 text-xs">
                  <span className="text-[#6E6E73] dark:text-[#98989D]">Referral Code: <strong>{user.referralCode}</strong></span>
                </div>
                <div className="flex items-center gap-3 text-xs text-[#6E6E73] dark:text-[#98989D]">
                  <span>Verified referrals: {referralCount}</span>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(inviteLink)}
                    className="inline-flex items-center gap-1 text-[#007AFF] dark:text-[#0A84FF] font-medium"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Link
                  </button>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded-[18px] border border-black/[0.08] shrink-0">
                <QRCodeSVG value={user.qrToken} size={92} />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-black/[0.08] dark:border-white/10 flex gap-2">
            <input
              value={referralInput}
              onChange={(e) => setReferralInput(e.target.value)}
              placeholder="Have a referral code?"
              className="flex-1 rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                const r = applyReferralCode(referralInput);
                setStatusMsg(r.message);
                if (r.ok) setReferralInput('');
              }}
              className="rounded-xl bg-[#202822] dark:bg-[#34C759] px-4 py-2 text-xs font-medium text-white"
            >
              Link Code
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <h2 className="font-semibold mb-3">Wallet Transaction Ledger</h2>
        <div className="divide-y divide-[#202822]/10 dark:divide-white/10">
          {transactions.map((tx) => (
            <div key={tx.id} className="py-3 flex items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-medium">{tx.note}</p>
                <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">{new Date(tx.createdAt).toLocaleString()}</p>
              </div>
              <span className={`font-semibold ${tx.delta >= 0 ? 'text-[#248A3D]' : ''}`}>
                {tx.delta >= 0 ? `+${tx.delta}` : tx.delta} pts
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
