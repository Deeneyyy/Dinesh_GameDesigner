import React, { useEffect, useState } from 'react';

export type LoadingScreenProps = {
  progress: number; // 0..100
  stageLabel: string;
  isReady: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
};

/**
 * White Frosted Glass loading screen featuring a Medu Vada (South Indian savory donut) loading icon
 * and "Loading Deen's Workspace" styled in the exact warm terracotta-sandstone tone (#B5835A)
 * used for the room background depth gradient.
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  progress,
  isReady,
  errorMessage,
  onRetry,
}) => {
  const [shouldUnmount, setShouldUnmount] = useState(false);

  useEffect(() => {
    if (!isReady) {
      setShouldUnmount(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShouldUnmount(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isReady]);

  if (shouldUnmount && !errorMessage) {
    return null;
  }

  const clampedPercent = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div
      data-testid="workspace-loading-screen"
      data-ready={isReady ? 'true' : 'false'}
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 bg-white/80 backdrop-blur-xl backdrop-saturate-150 transition-all duration-600 ease-out ${
        isReady && !errorMessage
          ? 'opacity-0 backdrop-blur-none pointer-events-none'
          : 'opacity-100 pointer-events-auto'
      }`}
    >
      <div
        className={`relative z-10 flex flex-col items-center text-center max-w-md w-full transition-all duration-600 ease-out ${
          isReady && !errorMessage
            ? 'translate-y-3 scale-95 opacity-0'
            : 'translate-y-0 scale-100 opacity-100'
        }`}
      >
        {/* Animated Medu Vada (South Indian Savory Donut) Loading Icon */}
        <div
          className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center mb-4"
          aria-hidden="true"
        >
          <div className="absolute inset-2 rounded-full bg-[#C89F78]/25 blur-md" />

          <svg
            viewBox="0 0 120 120"
            className="w-24 h-24 sm:w-28 sm:h-28 animate-spin"
            style={{ animationDuration: '5.5s' }}
          >
            <defs>
              <radialGradient id="vadaCrustGrad" cx="46%" cy="42%" r="54%">
                <stop offset="0%" stopColor="#E9B26B" />
                <stop offset="56%" stopColor="#D48B42" />
                <stop offset="88%" stopColor="#AD6427" />
                <stop offset="100%" stopColor="#83471A" />
              </radialGradient>
            </defs>

            {/* Crispy golden-brown Medu Vada ring with classic center hole */}
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M60 14 C74 13, 88 19, 97 30 C105 40, 108 54, 105 68 C102 82, 93 95, 80 101 C67 107, 51 107, 38 101 C25 94, 16 82, 14 67 C12 52, 16 37, 26 26 C35 17, 47 15, 60 14 Z M60 45 C51 45, 44 52, 44 60 C44 68, 51 75, 60 75 C69 75, 76 68, 76 60 C76 52, 69 45, 60 45 Z"
              fill="url(#vadaCrustGrad)"
              stroke="#5A3418"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />

            {/* Inner hole rim texture */}
            <circle
              cx="60"
              cy="60"
              r="16.5"
              fill="none"
              stroke="#8B4D1E"
              strokeWidth="2.2"
              strokeDasharray="16 6"
            />

            {/* Crispy surface highlights */}
            <path
              d="M36 34 Q48 26 64 27"
              fill="none"
              stroke="#F5CC8E"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.8"
            />
            <path
              d="M82 82 Q68 93 48 90"
              fill="none"
              stroke="#743D15"
              strokeWidth="2.6"
              strokeLinecap="round"
              opacity="0.7"
            />

            {/* Black peppercorn & green curry-leaf flecks on the Vada */}
            <ellipse cx="42" cy="38" rx="3.2" ry="2.1" transform="rotate(-18 42 38)" fill="#3E5632" />
            <circle cx="76" cy="36" r="2.3" fill="#2A2019" />
            <ellipse cx="86" cy="56" rx="3.4" ry="2.0" transform="rotate(24 86 56)" fill="#3E5632" />
            <circle cx="78" cy="78" r="2.5" fill="#2A2019" />
            <ellipse cx="46" cy="83" rx="3.1" ry="1.9" transform="rotate(12 46 83)" fill="#3E5632" />
            <circle cx="31" cy="62" r="2.4" fill="#2A2019" />
            <circle cx="58" cy="28" r="2.0" fill="#2A2019" />
            <circle cx="63" cy="91" r="2.1" fill="#2A2019" />
          </svg>
        </div>

        {/* Loading Text in the same warm sandstone-terracotta color family used for the room background */}
        <h1
          className="font-sans text-2xl sm:text-3xl font-bold tracking-[-0.025em]"
          style={{ color: '#B5835A' }}
        >
          Loading Deen&apos;s Workspace
        </h1>

        {/* Subtle Progress Bar & Percentage in matching room-bg tone */}
        <div className="w-52 sm:w-60 h-1.5 rounded-full bg-[#C89F78]/25 mt-4 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-200 ease-out"
            style={{
              width: `${clampedPercent}%`,
              backgroundColor: '#B5835A',
            }}
          />
        </div>

        <span
          data-testid="workspace-loading-percent"
          className="mt-2 font-mono text-xs font-semibold tracking-widest uppercase"
          style={{ color: '#B5835A' }}
        >
          {clampedPercent}%
        </span>

        {/* Error / Retry Fallback */}
        {errorMessage && (
          <div className="w-full mt-4 pt-3 border-t border-[#C89F78]/30 flex items-center justify-between gap-4">
            <p className="type-support" style={{ color: '#9E6D45' }}>
              {errorMessage}
            </p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="rounded-md px-4 py-2 text-white type-nav uppercase cursor-pointer"
                style={{ backgroundColor: '#B5835A' }}
              >
                Continue
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
