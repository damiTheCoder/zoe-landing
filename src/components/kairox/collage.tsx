const tiles: Array<{
  className: string;
  style: React.CSSProperties;
}> = [
  {
    className: "left-[1.5%] top-[1%] h-[26%] w-[26%]",
    style: {
      background:
        "radial-gradient(80% 60% at 50% 110%, #2f5b34 0%, transparent 60%), linear-gradient(180deg, #152417 0%, #0c1410 100%)",
    },
  },
  {
    className: "left-[24%] top-[6%] h-[16%] w-[8%]",
    style: {
      background: "linear-gradient(145deg, #35c96a 0%, #159447 100%)",
      boxShadow: "0 10px 24px rgba(21,148,71,0.35)",
    },
  },
  {
    className: "left-[3.5%] top-[27%] h-[18%] w-[10%]",
    style: { background: "#0b0b0d" },
  },
  {
    className: "left-[3.5%] top-[58%] h-[21%] w-[13%]",
    style: {
      background:
        "radial-gradient(90% 90% at 85% 10%, #ff2d2d 0%, #991111 18%, #2a0808 48%, #0a0a0a 78%)",
    },
  },
  {
    className: "left-[11%] top-[66%] h-[40%] w-[30%]",
    style: {
      background:
        "radial-gradient(90% 90% at 20% 10%, #4c7dff 0%, #1e3fd8 45%, #0b1a66 100%)",
    },
  },
  {
    className: "left-[40%] top-[78%] h-[15%] w-[7%]",
    style: {
      background: "linear-gradient(145deg, #ff9a4d 0%, #e8641c 100%)",
      boxShadow: "0 10px 24px rgba(232,100,28,0.35)",
    },
  },
  {
    className: "right-[-4%] top-[-2%] h-[28%] w-[34%]",
    style: {
      background:
        "radial-gradient(70% 90% at 60% 50%, #f3e6d6 0%, #d8c3ae 45%, #a98d76 100%)",
    },
  },
  {
    className: "left-[45%] top-[17%] h-[10%] w-[34%]",
    style: { background: "rgba(245,245,247,0.92)" },
  },
  {
    className: "right-[4%] top-[41%] h-[15%] w-[8%]",
    style: {
      background: "linear-gradient(145deg, #ff7ab8 0%, #e63b8f 100%)",
      boxShadow: "0 10px 24px rgba(230,59,143,0.35)",
    },
  },
  {
    className: "right-[24%] top-[72%] h-[12%] w-[12%]",
    style: { background: "#101013" },
  },
  {
    className: "right-[-3%] top-[52%] h-[52%] w-[28%]",
    style: {
      background:
        "linear-gradient(115deg, #16265f 0%, #6a3bd6 18%, #18b6c9 40%, #f5c542 58%, #ef6c3b 76%, #7a2c8f 100%)",
    },
  },
];

function TileDetail({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <>
          <div className="absolute bottom-0 left-0 h-[45%] w-full bg-[#1b3a22]" />
          <div className="absolute left-[18%] top-[30%] h-[30%] w-[55%] rounded-t-full border border-white/70" />
          <div className="absolute left-1/2 top-[58%] h-[34%] w-px bg-white/70" />
        </>
      );
    case 1:
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-0 w-0 border-y-[7px] border-l-[11px] border-y-transparent border-l-white/90" />
        </div>
      );
    case 2:
      return (
        <div className="absolute inset-0 grid grid-cols-3 place-items-center gap-0.5 p-1.5">
          {Array.from({ length: 9 }).map((_, dot) => (
            <span key={dot} className="size-1 rounded-full bg-white/25" />
          ))}
        </div>
      );
    case 3:
      return (
        <>
          <span className="absolute right-1 top-1 size-2 rounded-full bg-[#ff3b30]" />
          <div className="absolute bottom-1 left-1 right-1 h-1 rounded-full bg-[linear-gradient(90deg,#ff3b30,#ffcc00,#34c759,#00c7be,#007aff,#5856d6,#ff2d55)]" />
        </>
      );
    case 4:
      return (
        <div className="absolute inset-0 p-2">
          <div className="text-[6px] font-semibold uppercase tracking-[0.2em] text-white/50">
            By anyone
          </div>
          <div className="absolute bottom-[18%] left-1/2 h-[52%] w-[34%] -translate-x-1/2 rotate-[8deg] rounded-t-[40%] bg-[#d43a2a]" />
          <div className="absolute bottom-1 left-2 text-[6px] font-semibold uppercase tracking-[0.2em] text-white/40">
            Remixed
          </div>
        </div>
      );
    case 5:
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
          <span className="h-1 w-5 rounded-full bg-white/80" />
          <span className="h-1 w-5 rounded-full bg-white/45" />
        </div>
      );
    case 6:
      return (
        <div className="absolute inset-0 flex items-center justify-center text-[44px] leading-none">
          🦀
        </div>
      );
    case 7:
      return (
        <div className="flex h-full items-center gap-2 px-2">
          <div className="text-[6px] font-medium text-black/70">
            Frame Density
          </div>
          <div className="relative h-[3px] flex-1 rounded-full bg-black/20">
            <span className="absolute left-[62%] top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-white shadow" />
          </div>
          <div className="text-[6px] font-semibold text-black/70">40%</div>
        </div>
      );
    case 8:
      return (
        <div className="flex h-full items-center justify-center text-[22px] font-bold text-white">
          T
        </div>
      );
    case 9:
      return (
        <div className="flex h-full flex-col items-center justify-center gap-1">
          <span className="text-[10px] text-white/70">Text</span>
          <span className="h-px w-5 bg-white/30" />
        </div>
      );
    default:
      return (
        <div className="absolute inset-0 flex flex-col justify-center px-3">
          <span className="text-[7px] text-white/70">Introducing</span>
          <span className="mt-0.5 text-[10px] font-medium leading-tight text-white">
            AI presentation software
          </span>
        </div>
      );
  }
}

export function Collage() {
  return (
    <section className="relative overflow-hidden bg-[#080808]">
      <div className="relative mx-auto aspect-[16/8] min-h-[280px] w-full max-w-[1280px] sm:aspect-[16/7]">
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_70%_10%,rgba(120,80,40,0.18),transparent_60%)]" />

        {tiles.map((tile, index) => (
          <div
            key={tile.className}
            aria-hidden="true"
            className={`collage-tile absolute overflow-hidden rounded-lg ${tile.className}`}
            style={{ ...tile.style, animationDelay: `${index * 0.45}s` }}
          >
            <TileDetail index={index} />
          </div>
        ))}

        <div className="absolute inset-0 flex items-center justify-center">
          <h2 className="px-6 text-center text-[clamp(1.4rem,3.4vw,2.9rem)] font-semibold leading-tight tracking-[-0.03em] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.85)]">
            AI presentation software
          </h2>
        </div>
      </div>
    </section>
  );
}
