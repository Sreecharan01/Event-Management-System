import { useEffect, useRef, useState } from 'react';

export default function QRScanner({ onScan, onError }) {
  const scannerRef = useRef(null);
  const htmlScannerRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [starting, setStarting] = useState(false);

  const startScanner = async () => {
    setStarting(true);
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const scanner = new Html5Qrcode('qr-reader');
      htmlScannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          onScan?.(decodedText);
        },
        () => {} // ignore frame errors
      );
      setStarted(true);
    } catch (err) {
      onError?.('Camera access denied or not available. ' + err.message);
    } finally {
      setStarting(false);
    }
  };

  const stopScanner = async () => {
    if (htmlScannerRef.current && started) {
      try { await htmlScannerRef.current.stop(); } catch {}
      htmlScannerRef.current = null;
    }
    setStarted(false);
  };

  useEffect(() => {
    return () => { stopScanner(); };
  }, []);

  return (
    <div ref={scannerRef}>
      <div id="qr-reader" style={{ width: '100%', minHeight: started ? 300 : 0 }} />
      {!started && (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', minHeight: 220, gap: 16,
          background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--border)',
        }}>
          <div style={{ fontSize: '3rem' }}>📷</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Camera scanner ready
          </div>
          <button
            className="btn btn-primary"
            onClick={startScanner}
            disabled={starting}
          >
            {starting ? 'Starting camera…' : '▶ Start Scanner'}
          </button>
        </div>
      )}
      {started && (
        <button
          className="btn btn-outline"
          style={{ marginTop: 16, width: '100%' }}
          onClick={stopScanner}
        >
          ⏹ Stop Scanner
        </button>
      )}
    </div>
  );
}
