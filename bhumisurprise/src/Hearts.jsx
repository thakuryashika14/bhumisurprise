import { useEffect, useState } from "react";
const EMOJI = ["❤", "💗", "💖", "💕", "🤍"];

export default function Hearts({ interval = 350 }) {
  const [hs, setHs] = useState([]);
  useEffect(() => {
    const id = setInterval(() => {
      setHs((h) => [
        ...h.slice(-35),
        {
          id: Math.random(),
          left: Math.random() * 100,
          size: 12 + Math.random() * 28,
          dur: 6 + Math.random() * 6,
          drift: (Math.random() - 0.5) * 140,
          e: EMOJI[Math.floor(Math.random() * EMOJI.length)],
        },
      ]);
    }, interval);
    return () => clearInterval(id);
  }, [interval]);
  return (
    <div className="hearts">
      {hs.map((h) => (
        <span key={h.id} className="heart"
          style={{ left: `${h.left}%`, fontSize: h.size, animationDuration: `${h.dur}s`, "--drift": `${h.drift}px` }}>
          {h.e}
        </span>
      ))}
    </div>
  );
}
