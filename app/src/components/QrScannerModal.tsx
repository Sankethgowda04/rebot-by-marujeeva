import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X } from 'lucide-react';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
  title?: string;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  title = 'Scan Fixed Kiosk QR',
}) => {
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const regionId = 'rebot-qr-reader';

  useEffect(() => {
    if (!isOpen) return;
    setError(null);

    const html5Qr = new Html5Qrcode(regionId);
    scannerRef.current = html5Qr;

    html5Qr
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          try {
            await html5Qr.stop();
            html5Qr.clear();
          } catch {
            // Ignore cleanup errors after decoding
          }
          onScanSuccess(decodedText);
          onClose();
        },
        () => {
          // Normal frame scan misses
        }
      )
      .catch(() => {
        setError('Camera permission denied or unavailable over non-HTTPS. Pick a quick contact or enter the code manually.');
      });

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [isOpen, onClose, onScanSuccess]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl p-5 space-y-4 shadow-xl border border-black/[0.08] dark:border-white/10">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1C1E] dark:text-white">
            <Camera className="w-4 h-4 text-[#248A3D]" />
            {title}
          </span>
          <button type="button" onClick={onClose} aria-label="Close scanner">
            <X className="w-5 h-5 text-[#6E6E73] dark:text-[#98989D]" />
          </button>
        </div>

        <div id={regionId} className="w-full overflow-hidden rounded-[18px] bg-black min-h-[240px]" />

        {error && (
          <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
            {error}
          </p>
        )}
      </div>
    </div>
  );
};
