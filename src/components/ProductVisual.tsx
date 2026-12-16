interface ProductVisualProps {
  visualKey: string;
  view: 'front' | 'back';
  imageUrl?: string;
  name: string;
  className?: string;
}

export function ProductVisual({
  visualKey,
  view,
  imageUrl,
  name,
  className = '',
}: ProductVisualProps) {
  // Primary hero capsule uses generated studio photo on the front angle and matching rear technical spec on back angle
  if (visualKey === 'apex-shell' && view === 'front' && imageUrl) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#101216] ${className}`}>
        <img
          src={imageUrl}
          alt={`${name} — front studio angle`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const isBack = view === 'back';

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center select-none ${
        isBack
          ? 'bg-[radial-gradient(circle_at_50%_35%,#1d2027_0%,#0c0d10_72%,#08080a_100%)]'
          : 'bg-[radial-gradient(circle_at_50%_30%,#1a1d24_0%,#0d0e12_75%,#08080a_100%)]'
      } ${className}`}
      role="img"
      aria-label={`${name} — ${isBack ? 'rear technical angle' : 'front studio angle'}`}
    >
      {/* Subtle architectural technical grid on back angle */}
      {isBack && (
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(210,255,0,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(210,255,0,0.14) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      )}

      {/* Top corner view label (clean unboxed mono) */}
      <span className="absolute top-3 left-3 text-[11px] font-mono tracking-wider text-white/55">
        {isBack ? 'ANGLE 02 / REAR SPEC' : 'ANGLE 01 / STUDIO'}
      </span>

      <svg
        viewBox="0 0 360 320"
        className="w-[82%] h-[82%] drop-shadow-[0_24px_34px_rgba(0,0,0,0.75)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`fabric-${visualKey}-${view}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isBack ? '#242730' : '#2a2d36'} />
            <stop offset="55%" stopColor="#14161b" />
            <stop offset="100%" stopColor="#090a0d" />
          </linearGradient>
          <linearGradient id={`gold-${visualKey}-${view}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f3d88c" />
            <stop offset="100%" stopColor="#b08c38" />
          </linearGradient>
        </defs>

        {/* 1. APEX CARBON TRACK SHELL */}
        {visualKey === 'apex-shell' && (
          <g>
            <path
              d="M126 56 L154 44 H206 L234 56 L296 108 L266 254 L236 248 L244 148 L226 144 V268 H134 V144 L116 148 L124 248 L94 254 L64 108 Z"
              fill={`url(#fabric-${visualKey}-${view})`}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2"
            />
            <path d="M154 44 L180 62 L206 44" stroke="#D2FF00" strokeWidth="2.2" />
            {isBack ? (
              <>
                <path d="M134 94 H226" stroke="#D2FF00" strokeWidth="2" strokeDasharray="6 4" />
                <path d="M180 64 V264" stroke="#D2FF00" strokeWidth="2.4" />
                <rect x="148" y="114" width="64" height="24" rx="2" fill="#0B0C0E" stroke="#D2FF00" strokeWidth="1.2" />
                <text x="180" y="130" textAnchor="middle" fill="#D2FF00" fontSize="11" fontFamily="monospace" fontWeight="700">
                  MV3000
                </text>
                <path d="M144 176 H216 M152 192 H208 M160 208 H200" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
                <text x="180" y="246" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="monospace">
                  3L CARBON SHELL · 210 GSM
                </text>
              </>
            ) : (
              <>
                <path d="M180 62 V268" stroke="#D2FF00" strokeWidth="2.5" />
                <path d="M126 56 L234 56" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
                <path d="M145 162 L152 214 M215 162 L208 214" stroke="#D2FF00" strokeWidth="1.6" />
              </>
            )}
          </g>
        )}

        {/* 2. CARBON WEAVE AERO CAP */}
        {visualKey === 'aero-cap' && (
          <g>
            {isBack ? (
              <>
                <path
                  d="M90 198 C90 112 132 76 180 76 C228 76 270 112 270 198 Z"
                  fill={`url(#fabric-${visualKey}-${view})`}
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="2"
                />
                <path d="M180 76 V176" stroke="#D2FF00" strokeWidth="1.6" strokeDasharray="4 4" />
                <path d="M140 198 A40 34 0 0 1 220 198" fill="#08080A" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                <rect x="132" y="188" width="96" height="14" rx="4" fill="#181A20" stroke="#D2FF00" strokeWidth="1.5" />
                <rect x="166" y="185" width="28" height="20" rx="3" fill="#D2FF00" />
                <text x="180" y="144" textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="11" fontFamily="monospace" fontWeight="700">
                  MV3000 AERO
                </text>
              </>
            ) : (
              <>
                <path
                  d="M84 186 C86 108 134 72 190 72 C244 72 282 114 282 186 Z"
                  fill={`url(#fabric-${visualKey}-${view})`}
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="2"
                />
                <path
                  d="M66 188 C118 164 214 166 286 192 C248 220 132 224 66 188 Z"
                  fill="#101216"
                  stroke="#D2FF00"
                  strokeWidth="2.2"
                />
                <path d="M84 192 C142 174 214 178 268 196" stroke="#D2FF00" strokeWidth="1.2" opacity="0.65" />
                <path d="M184 74 C166 112 162 146 164 176" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
                <path d="M188 74 C216 106 232 142 238 178" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
                <rect x="128" y="128" width="44" height="18" rx="2" fill="#0B0C0E" stroke="#D2FF00" strokeWidth="1.2" />
                <text x="150" y="141" textAnchor="middle" fill="#D2FF00" fontSize="10" fontFamily="monospace" fontWeight="700">
                  MV·01
                </text>
              </>
            )}
          </g>
        )}

        {/* 3. NOCTURNE 10 MATCH JERSEY */}
        {visualKey === 'pitch-jersey' && (
          <g>
            <path
              d="M126 58 L154 46 C166 64 194 64 206 46 L234 58 L288 104 L264 156 L232 142 V272 H128 V142 L96 156 L72 104 Z"
              fill={`url(#fabric-${visualKey}-${view})`}
              stroke="rgba(232,197,110,0.35)"
              strokeWidth="2"
            />
            <path d="M72 104 L96 156 M288 104 L264 156" stroke={`url(#gold-${visualKey}-${view})`} strokeWidth="4" />
            {isBack ? (
              <>
                <text x="180" y="106" textAnchor="middle" fill="rgba(232,197,110,0.9)" fontSize="14" fontFamily="monospace" fontWeight="700" letterSpacing="4">
                  NOCTURNE
                </text>
                <text x="180" y="210" textAnchor="middle" fill={`url(#gold-${visualKey}-${view})`} fontSize="94" fontFamily="sans-serif" fontWeight="800">
                  10
                </text>
                <path d="M144 246 H216" stroke="rgba(232,197,110,0.45)" strokeWidth="1.5" />
              </>
            ) : (
              <>
                <path d="M154 46 C166 68 194 68 206 46" stroke={`url(#gold-${visualKey}-${view})`} strokeWidth="3" />
                <polygon points="205,96 218,104 214,120 196,120 192,104" fill="#0B0C0E" stroke="#E8C56E" strokeWidth="1.6" />
                <path d="M128 164 L232 132 M128 196 L232 164 M128 228 L232 196" stroke="rgba(232,197,110,0.16)" strokeWidth="2" />
                <text x="150" y="114" fill="#F8F9FA" fontSize="11" fontFamily="monospace" fontWeight="700">
                  MV3K
                </text>
              </>
            )}
          </g>
        )}

        {/* 4. HEAVYWEIGHT CREASE HOODIE */}
        {visualKey === 'crease-hoodie' && (
          <g>
            <path
              d="M140 52 C152 28 208 28 220 52 L242 66 L298 118 L272 254 L240 248 L244 150 L230 148 V272 H130 V148 L116 150 L120 248 L88 254 L62 118 L118 66 Z"
              fill={`url(#fabric-${visualKey}-${view})`}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2"
            />
            {isBack ? (
              <>
                <path d="M142 54 C156 84 204 84 218 54" fill="#101216" stroke="#D2FF00" strokeWidth="1.6" />
                <rect x="144" y="116" width="72" height="84" stroke="rgba(210,255,0,0.55)" strokeWidth="1.5" />
                <text x="180" y="150" textAnchor="middle" fill="#F8F9FA" fontSize="22" fontFamily="sans-serif" fontWeight="800">
                  18
                </text>
                <text x="180" y="172" textAnchor="middle" fill="#D2FF00" fontSize="9" fontFamily="monospace">
                  CHASE ARCHITECT
                </text>
                <text x="180" y="188" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="monospace">
                  480 GSM LOOPBACK
                </text>
              </>
            ) : (
              <>
                <path d="M150 56 C165 82 195 82 210 56" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
                <path d="M170 74 V116 M190 74 V116" stroke="#D2FF00" strokeWidth="2" strokeLinecap="round" />
                <path d="M142 194 H218 L226 248 H134 Z" fill="#101216" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                <text x="180" y="142" textAnchor="middle" fill="#F8F9FA" fontSize="13" fontFamily="monospace" fontWeight="700" letterSpacing="3">
                  MV3000
                </text>
              </>
            )}
          </g>
        )}

        {/* 5. VELOCITY COURT SLING PACK */}
        {visualKey === 'shuttle-sling' && (
          <g>
            <path d="M84 268 L138 192 M222 108 L274 44" stroke="#1E2128" strokeWidth="22" strokeLinecap="round" />
            <path d="M84 268 L138 192 M222 108 L274 44" stroke="#D2FF00" strokeWidth="1.6" strokeDasharray="8 6" />
            <rect
              x="118"
              y="78"
              width="124"
              height="174"
              rx="28"
              fill={`url(#fabric-${visualKey}-${view})`}
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="2"
            />
            {isBack ? (
              <>
                <rect x="136" y="100" width="88" height="130" rx="16" fill="#0E1014" stroke="rgba(210,255,0,0.45)" strokeWidth="1.4" />
                <path d="M146 122 H214 M146 144 H214 M146 166 H214 M146 188 H214 M146 210 H214" stroke="rgba(255,255,255,0.18)" strokeWidth="4" strokeLinecap="round" />
                <rect x="164" y="152" width="32" height="24" rx="4" fill="#D2FF00" />
              </>
            ) : (
              <>
                <path d="M138 124 L222 108" stroke="#D2FF00" strokeWidth="3" strokeLinecap="round" />
                <path d="M138 186 H222" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                <rect x="150" y="142" width="60" height="24" rx="3" fill="#090A0D" stroke="#D2FF00" strokeWidth="1.3" />
                <text x="180" y="158" textAnchor="middle" fill="#D2FF00" fontSize="10" fontFamily="monospace" fontWeight="700">
                  MV·COURT
                </text>
              </>
            )}
          </g>
        )}

        {/* 6. SIMDEGA SPRINT COMPRESSION TEE (and default for new custom drops) */}
        {(visualKey === 'turf-tee' ||
          !['apex-shell', 'aero-cap', 'pitch-jersey', 'crease-hoodie', 'shuttle-sling'].includes(visualKey)) && (
          <g>
            <path
              d="M126 60 L154 46 C168 62 192 62 206 46 L234 60 L282 104 L262 152 L228 140 V268 H132 V140 L98 152 L78 104 Z"
              fill={`url(#fabric-${visualKey}-${view})`}
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="2"
            />
            {isBack ? (
              <>
                <path d="M150 96 L180 124 L210 96" stroke="#D2FF00" strokeWidth="2" />
                <path d="M156 142 H204 M160 156 H200 M164 170 H196 M168 184 H192" stroke="#D2FF00" strokeWidth="2.2" strokeLinecap="round" />
                <text x="180" y="232" textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="10" fontFamily="monospace" letterSpacing="2">
                  CAPTAIN SERIES · IND
                </text>
              </>
            ) : (
              <>
                <path d="M126 60 L146 140 M234 60 L214 140" stroke="#D2FF00" strokeWidth="2.2" />
                <rect x="86" y="118" width="22" height="8" transform="rotate(24 86 118)" fill="#D2FF00" />
                <text x="180" y="138" textAnchor="middle" fill="#F8F9FA" fontSize="14" fontFamily="monospace" fontWeight="700" letterSpacing="3">
                  MV3000
                </text>
                <path d="M148 164 H212" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
              </>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
