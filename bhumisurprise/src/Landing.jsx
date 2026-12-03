import { useEffect, useState } from "react";
import QRCode from "qrcode";
import Hearts from "./Hearts.jsx";

export default function Landing() {
  const [qr, setQr] = useState(null);
  const origin = window.location.origin;
  const isLocal = /localhost|127\.0\.0\.1/.test(origin);

  useEffect(() => {
    QRCode.toDataURL(`${origin}/surprise`, {
      width: 360, margin: 2, color: { dark: "#a3225a", light: "#fff0f6" },
    }).then(setQr).catch(() => {});
  }, [origin]);

  return (
    <main className="landing">
      <Hearts interval={600} />
      <div className="card">
        <p className="small">for someone special</p>
        <h1 className="script">Hey Bhumi 💗</h1>
        <a className="btn" href="/surprise">Surprise for you 🌸</a>
        <div className="divider"><span>or scan</span></div>
        {qr ? <img className="qr" src={qr} alt="QR code to the surprise" /> : <div className="qr ph" />}
        <p className="small">Scan with Google Lens or your camera</p>
        {isLocal && (
          <p className="small warn">Testing locally: a phone can't open "localhost". Use the Vercel link, or open this page via your PC's Wi-Fi IP (shown by <code>npm run dev</code>).</p>
        )}
      </div>
    </main>
  );
}
