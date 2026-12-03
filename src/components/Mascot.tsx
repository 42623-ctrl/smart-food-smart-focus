import { ReactNode } from 'react';
import { MascotMood } from '../types/nutrition';

interface MascotProps {
  mood?: MascotMood;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-14 h-14',
  md: 'w-20 h-20',
  lg: 'w-28 h-28',
  xl: 'w-36 h-36',
};

export function Mascot({
  mood = 'greeting',
  size = 'md',
  className = '',
}: MascotProps) {
  const animClass =
    mood === 'happy'
      ? 'animate-mascot-bounce'
      : mood === 'thinking'
      ? 'animate-mascot-think'
      : 'animate-mascot-float';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${SIZE_CLASSES[size]} ${animClass} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm"
      >
        {/* Soft background aura */}
        <circle cx="80" cy="86" r="64" fill="#FFF3E0" />

        {/* Cute green sprout leaf on top ("น้องต้นกล้า") */}
        <path
          d="M80 42 C80 30, 82 22, 85 18"
          stroke="#16A34A"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M82 28 C66 24, 58 14, 64 8 C72 2, 84 12, 82 28 Z"
          fill="#4ADE80"
          stroke="#15803D"
          strokeWidth="2.5"
        />
        <path
          d="M83 24 C98 18, 108 10, 102 5 C94 0, 84 10, 83 24 Z"
          fill="#22C55E"
          stroke="#15803D"
          strokeWidth="2.5"
        />

        {/* Little left & right arms depending on mood */}
        {mood === 'happy' ? (
          <>
            <path
              d="M32 88 C18 76, 16 62, 24 56"
              stroke="#EA580C"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M128 88 C142 76, 144 62, 136 56"
              stroke="#EA580C"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </>
        ) : mood === 'greeting' ? (
          <>
            <path
              d="M32 94 C18 98, 16 108, 22 114"
              stroke="#EA580C"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M128 86 C144 74, 146 60, 138 54"
              stroke="#EA580C"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </>
        ) : mood === 'thinking' ? (
          <>
            <path
              d="M32 94 C20 100, 20 112, 28 116"
              stroke="#EA580C"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M126 92 C136 96, 130 110, 114 112"
              stroke="#EA580C"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </>
        ) : mood === 'recommend' ? (
          <>
            <path
              d="M32 94 C20 100, 18 110, 26 114"
              stroke="#EA580C"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M128 90 C142 84, 148 76, 142 70"
              stroke="#EA580C"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <path
              d="M32 94 C22 102, 22 112, 30 115"
              stroke="#EA580C"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M128 94 C138 102, 138 112, 130 115"
              stroke="#EA580C"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Cute stubby feet */}
        <ellipse cx="62" cy="134" rx="11" ry="7" fill="#C2410C" />
        <ellipse cx="98" cy="134" rx="11" ry="7" fill="#C2410C" />

        {/* Soft rounded peach-cloud brain/seed body */}
        <path
          d="M44 62 C36 62, 30 72, 31 85 C27 98, 34 116, 48 124 C56 130, 68 131, 80 128 C92 131, 104 130, 112 124 C126 116, 133 98, 129 85 C130 72, 124 62, 116 62 C113 48, 98 40, 80 42 C62 40, 47 48, 44 62 Z"
          fill="#FFBA86"
          stroke="#EA580C"
          strokeWidth="3.5"
        />

        {/* Subtle inner cream face highlight */}
        <ellipse cx="80" cy="90" rx="39" ry="32" fill="#FFE7D1" />

        {/* Subtle brain curve accents at top */}
        <path
          d="M54 57 C60 52, 68 53, 72 58"
          stroke="#F97316"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M88 58 C92 53, 100 52, 106 57"
          stroke="#F97316"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Rosy cheeks */}
        <ellipse cx="53" cy="96" rx="7" ry="4.5" fill="#FB7185" fillOpacity="0.45" />
        <ellipse cx="107" cy="96" rx="7" ry="4.5" fill="#FB7185" fillOpacity="0.45" />

        {/* Eyes */}
        {mood === 'happy' || mood === 'thanking' ? (
          <>
            <path
              d="M56 85 C59 79, 67 79, 70 85"
              stroke="#1E241E"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M90 85 C93 79, 101 79, 104 85"
              stroke="#1E241E"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="63" cy="84" r="5.5" fill="#1E241E" />
            <circle cx="97" cy="84" r="5.5" fill="#1E241E" />
            <circle cx="65" cy="82" r="2" fill="#FFFFFF" />
            <circle cx="99" cy="82" r="2" fill="#FFFFFF" />
          </>
        )}

        {/* Mouth */}
        {mood === 'thinking' ? (
          <circle cx="80" cy="100" r="3.5" fill="#9A3412" />
        ) : mood === 'encourage' ? (
          <path
            d="M72 97 C76 102, 84 102, 88 97"
            stroke="#1E241E"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M70 96 C73 105, 87 105, 90 96"
            stroke="#1E241E"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill={mood === 'happy' ? '#F43F5E' : 'none'}
          />
        )}

        {/* Mood extras */}
        {mood === 'thinking' && (
          <g>
            <circle cx="132" cy="40" r="3.5" fill="#FB923C" />
            <circle cx="140" cy="29" r="5.5" fill="#FED7AA" stroke="#EA580C" strokeWidth="2" />
            <text
              x="137"
              y="33"
              fill="#9A3412"
              fontSize="10"
              fontWeight="bold"
              fontFamily="sans-serif"
            >
              ?
            </text>
          </g>
        )}

        {mood === 'happy' && (
          <g>
            <path
              d="M22 40 L25 32 L28 40 L36 43 L28 46 L25 54 L22 46 L14 43 Z"
              fill="#FBBF24"
            />
            <path
              d="M135 36 L137 30 L139 36 L145 38 L139 40 L137 46 L135 40 L129 38 Z"
              fill="#4ADE80"
            />
          </g>
        )}

        {mood === 'thanking' && (
          <path
            d="M134 48 C134 43, 141 42, 143 47 C145 42, 152 43, 152 48 C152 54, 143 60, 143 60 C143 60, 134 54, 134 48 Z"
            fill="#FB7185"
          />
        )}

        {mood === 'encourage' && (
          <path
            d="M133 55 C133 51, 139 50, 140 54 C141 50, 147 51, 147 55 C147 60, 140 65, 140 65 C140 65, 133 60, 133 55 Z"
            fill="#FB923C"
          />
        )}
      </svg>
    </div>
  );
}

interface MascotCompanionProps {
  mood: MascotMood;
  title: string;
  message: string;
  action?: ReactNode;
  tone?: 'peach' | 'green' | 'cream';
}

export function MascotCompanion({
  mood,
  title,
  message,
  action,
  tone = 'peach',
}: MascotCompanionProps) {
  const toneStyles =
    tone === 'green'
      ? 'bg-[#ECFDF5] border-[#BBF7D0]'
      : tone === 'cream'
      ? 'bg-[#FFFFFF] border-[#F1E4D3]'
      : 'bg-[#FFF5EA] border-[#FED7AA]';

  return (
    <div
      className={`rounded-3xl border p-4 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start gap-4 ${toneStyles}`}
    >
      <Mascot mood={mood} size="md" />
      <div className="flex-1 text-center sm:text-left space-y-1">
        <p className="font-display text-sm sm:text-base font-bold text-[#1E241E]">
          {title}
        </p>
        <p className="text-xs sm:text-sm text-[#4A554A] leading-relaxed">
          {message}
        </p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
