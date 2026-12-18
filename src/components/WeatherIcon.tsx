import { useId } from 'react';
import { WeatherCondition } from '../types/weather';

interface WeatherIconProps {
  condition: WeatherCondition;
  isDay: boolean;
  size?: number;
  className?: string;
}

type CloudTone = 'bright' | 'soft' | 'night' | 'icy' | 'storm';

const CLOUD_STOPS: Record<CloudTone, [string, string]> = {
  bright: ['#FFFFFF', '#DCE7F3'],
  soft: ['#F2F6FA', '#B9C7D6'],
  night: ['#CBD5E6', '#7F8FA8'],
  icy: ['#ECFAFF', '#A7D8EE'],
  storm: ['#949EAE', '#50596A'],
};

const CLOUD_PATH =
  'M 26 70 H 71 C 80.39 70 88 62.61 88 53.5 C 88 45.14 81.59 38.22 73.24 37.15 C 70.11 26.64 60.27 19 48.6 19 C 34.46 19 23 30.19 23 44 C 23 44.57 23.02 45.13 23.06 45.69 C 16.21 47.06 11 53.03 11 60.2 C 11 65.61 17.72 70 26 70 Z';

function SunDisc({
  uid,
  cx = 50,
  cy = 50,
  r = 21,
}: {
  uid: string;
  cx?: number;
  cy?: number;
  r?: number;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.95} fill={`url(#wi-sun-halo-${uid})`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#wi-sun-core-${uid})`} />
    </g>
  );
}

function MoonCrescent({
  uid,
  cx = 50,
  cy = 50,
  r = 21,
}: {
  uid: string;
  cx?: number;
  cy?: number;
  r?: number;
}) {
  const maskId = `wi-moon-mask-${uid}-${cx}-${cy}`;
  return (
    <g>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="100" height="100" fill="white" />
          <circle cx={cx + r * 0.62} cy={cy - r * 0.3} r={r * 0.92} fill="black" />
        </mask>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.8} fill={`url(#wi-moon-halo-${uid})`} />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={`url(#wi-moon-core-${uid})`}
        mask={`url(#${maskId})`}
      />
    </g>
  );
}

function CloudShape({
  uid,
  tone,
  tx = 0,
  ty = 0,
  scale = 1,
  opacity = 1,
}: {
  uid: string;
  tone: CloudTone;
  tx?: number;
  ty?: number;
  scale?: number;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${tx} ${ty}) scale(${scale})`} opacity={opacity}>
      <path d={CLOUD_PATH} fill={`url(#wi-cloud-${tone}-${uid})`} />
      <path
        d={CLOUD_PATH}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={tone === 'storm' ? 0.16 : 0.35}
        strokeWidth={1.6}
      />
    </g>
  );
}

function RainStreaks({
  xs,
  y1,
  len,
  icy = false,
  width = 4.6,
}: {
  xs: number[];
  y1: number;
  len: number;
  icy?: boolean;
  width?: number;
}) {
  const color = icy ? '#BAE6FD' : '#67D1FF';
  return (
    <g stroke={color} strokeWidth={width} strokeLinecap="round">
      {xs.map((x, idx) => {
        const dropOffset = idx % 2 === 1 ? 5 : 0;
        return (
          <line
            key={x}
            x1={x}
            y1={y1 + dropOffset}
            x2={x - len * 0.28}
            y2={y1 + len + dropOffset}
          />
        );
      })}
    </g>
  );
}

function SnowDots({ icy = false }: { icy?: boolean }) {
  const items = [
    { x: 31, y: 76, r: 3.4 },
    { x: 50, y: 81, r: 4.1 },
    { x: 69, y: 75, r: 3.4 },
    { x: 40, y: 88, r: 2.3 },
    { x: 61, y: 88, r: 2.3 },
  ];
  return (
    <g fill={icy ? '#E0F2FE' : '#FFFFFF'} fillOpacity={0.94}>
      {items.map((dot, idx) => (
        <circle key={idx} cx={dot.x} cy={dot.y} r={dot.r} />
      ))}
    </g>
  );
}

function LightningBolt({ withHail = false }: { withHail?: boolean }) {
  return (
    <g>
      <path
        d="M 55 58 L 39 77 H 50 L 44 95 L 64 72 H 53 Z"
        fill="#F6C453"
        stroke="#FFF7D6"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      {withHail && (
        <g fill="#E0F2FE">
          <circle cx="30" cy="81" r="3.1" />
          <circle cx="71" cy="82" r="3.1" />
        </g>
      )}
    </g>
  );
}

function FogBands({ uid }: { uid: string }) {
  const lines = [
    { x1: 18, x2: 82, y: 36, o: 0.72 },
    { x1: 12, x2: 88, y: 50, o: 0.94 },
    { x1: 22, x2: 78, y: 64, o: 0.78 },
  ];
  return (
    <g>
      {lines.map((line, i) => (
        <line
          key={i}
          x1={line.x1}
          y1={line.y}
          x2={line.x2}
          y2={line.y}
          stroke={`url(#wi-fog-${uid})`}
          strokeOpacity={line.o}
          strokeWidth={6.5}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

/**
 * Refined, minimal multi-tone luminous SVG weather glyphs covering all 13 WMO
 * condition families across daytime and nighttime with seamless cloud geometry.
 */
export function WeatherIcon({ condition, isDay, size = 36, className = '' }: WeatherIconProps) {
  const uid = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <radialGradient id={`wi-sun-halo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE18C" stopOpacity="0.42" />
          <stop offset="65%" stopColor="#F6C453" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#F6C453" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`wi-sun-core-${uid}`} x1="20%" y1="10%" x2="80%" y2="90%">
          <stop offset="0%" stopColor="#FFF4CC" />
          <stop offset="48%" stopColor="#FFD166" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <radialGradient id={`wi-moon-halo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E2E8F5" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E2E8F5" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`wi-moon-core-${uid}`} x1="20%" y1="10%" x2="80%" y2="90%">
          <stop offset="0%" stopColor="#FBF8EC" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        {(Object.keys(CLOUD_STOPS) as CloudTone[]).map((tone) => (
          <linearGradient key={tone} id={`wi-cloud-${tone}-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={CLOUD_STOPS[tone][0]} />
            <stop offset="100%" stopColor={CLOUD_STOPS[tone][1]} />
          </linearGradient>
        ))}
        <linearGradient id={`wi-fog-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="22%" stopColor="#F1F5F9" stopOpacity="0.95" />
          <stop offset="78%" stopColor="#F1F5F9" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {condition === WeatherCondition.CLEAR &&
        (isDay ? <SunDisc uid={uid} r={22} /> : <MoonCrescent uid={uid} r={22} />)}

      {condition === WeatherCondition.MOSTLY_CLEAR && (
        <>
          {isDay ? (
            <SunDisc uid={uid} cx={44} cy={43} r={20} />
          ) : (
            <MoonCrescent uid={uid} cx={44} cy={43} r={19} />
          )}
          <CloudShape
            uid={uid}
            tone={isDay ? 'bright' : 'night'}
            tx={34}
            ty={38}
            scale={0.56}
            opacity={0.94}
          />
        </>
      )}

      {condition === WeatherCondition.PARTLY_CLOUDY && (
        <>
          {isDay ? (
            <SunDisc uid={uid} cx={37} cy={38} r={17} />
          ) : (
            <MoonCrescent uid={uid} cx={37} cy={38} r={16.5} />
          )}
          <CloudShape uid={uid} tone={isDay ? 'bright' : 'night'} tx={14} ty={19} scale={0.82} />
        </>
      )}

      {condition === WeatherCondition.OVERCAST && (
        <>
          <CloudShape uid={uid} tone={isDay ? 'soft' : 'night'} tx={4} ty={10} scale={0.68} opacity={0.86} />
          <CloudShape uid={uid} tone={isDay ? 'bright' : 'night'} tx={14} ty={20} scale={0.82} />
        </>
      )}

      {condition === WeatherCondition.FOG && <FogBands uid={uid} />}

      {condition === WeatherCondition.DRIZZLE && (
        <>
          <CloudShape uid={uid} tone={isDay ? 'soft' : 'night'} tx={8} ty={4} scale={0.84} />
          <RainStreaks xs={[36, 51, 66]} y1={72} len={10} width={4.2} />
        </>
      )}

      {condition === WeatherCondition.RAIN && (
        <>
          <CloudShape uid={uid} tone={isDay ? 'soft' : 'night'} tx={8} ty={3} scale={0.84} />
          <RainStreaks xs={[31, 45, 59, 72]} y1={71} len={15} width={4.4} />
        </>
      )}

      {condition === WeatherCondition.RAIN_SHOWERS && (
        <>
          {isDay ? (
            <SunDisc uid={uid} cx={34} cy={30} r={14} />
          ) : (
            <MoonCrescent uid={uid} cx={34} cy={30} r={13.5} />
          )}
          <CloudShape uid={uid} tone={isDay ? 'bright' : 'night'} tx={12} ty={9} scale={0.78} />
          <RainStreaks xs={[38, 52, 66]} y1={73} len={13} width={4.3} />
        </>
      )}

      {condition === WeatherCondition.FREEZING_RAIN && (
        <>
          <CloudShape uid={uid} tone="icy" tx={8} ty={3} scale={0.84} />
          <RainStreaks xs={[35, 51, 67]} y1={71} len={13} icy width={4.4} />
          <circle cx="43" cy="89" r="2.4" fill="#E0F2FE" />
          <circle cx="59" cy="89" r="2.4" fill="#E0F2FE" />
        </>
      )}

      {condition === WeatherCondition.SNOW && (
        <>
          <CloudShape uid={uid} tone="bright" tx={8} ty={3} scale={0.84} />
          <SnowDots />
        </>
      )}

      {condition === WeatherCondition.SNOW_SHOWERS && (
        <>
          {isDay ? (
            <SunDisc uid={uid} cx={34} cy={30} r={14} />
          ) : (
            <MoonCrescent uid={uid} cx={34} cy={30} r={13.5} />
          )}
          <CloudShape uid={uid} tone="bright" tx={12} ty={9} scale={0.78} />
          <SnowDots icy />
        </>
      )}

      {condition === WeatherCondition.THUNDERSTORM && (
        <>
          <CloudShape uid={uid} tone="storm" tx={8} ty={1} scale={0.84} />
          <LightningBolt />
        </>
      )}

      {condition === WeatherCondition.THUNDERSTORM_HAIL && (
        <>
          <CloudShape uid={uid} tone="storm" tx={8} ty={1} scale={0.84} />
          <LightningBolt withHail />
        </>
      )}
    </svg>
  );
}
