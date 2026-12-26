import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { IconName } from '../types/lapify';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  filled?: boolean;
}

export function Icon({
  name,
  size = 22,
  color = '#cbd5e1',
  strokeWidth = 1.8,
  filled = false,
}: IconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  const renderPaths = () => {
    switch (name) {
      case 'arrow-left':
        return (
          <Path
            d="M19 12H5m0 0 6 6m-6-6 6-6"
            fill="none"
            {...common}
          />
        );
      case 'battery':
        return (
          <>
            <Rect x={3} y={7} width={17} height={10} rx={2} fill="none" {...common} />
            <Path d="M22 10v4M7 12h5" fill="none" {...common} />
          </>
        );
      case 'bell':
        return (
          <>
            <Path
              d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
              fill="none"
              {...common}
            />
            <Path d="M10 21h4" fill="none" {...common} />
          </>
        );
      case 'camera':
        return (
          <>
            <Path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" fill="none" {...common} />
            <Circle cx="12" cy="13" r="3.5" fill="none" {...common} />
          </>
        );
      case 'bookmark':
        return (
          <Path
            d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21Z"
            fill={filled ? color : 'none'}
            {...common}
          />
        );
      case 'check':
        return <Path d="M5 12.5 9.5 17 19 7" fill="none" {...common} />;
      case 'chevron':
        return <Path d="m9 18 6-6-6-6" fill="none" {...common} />;
      case 'close':
        return <Path d="M6 6l12 12M18 6 6 18" fill="none" {...common} />;
      case 'cloud':
        return (
          <Path
            d="M7 18h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 8.7 3.8 3.8 0 0 0 7 18Z"
            fill="none"
            {...common}
          />
        );
      case 'compass':
        return (
          <>
            <Circle cx={12} cy={12} r={9} fill="none" {...common} />
            <Path d="m15.6 8.4-2.2 5-5 2.2 2.2-5Z" fill="none" {...common} />
          </>
        );
      case 'cpu':
        return (
          <>
            <Rect x={6} y={6} width={12} height={12} rx={2} fill="none" {...common} />
            <Path
              d="M9 1v3m6-3v3M9 20v3m6-3v3M20 9h3m-3 6h3M1 9h3m-3 6h3"
              fill="none"
              {...common}
            />
            <Rect x={9} y={9} width={6} height={6} rx={1} fill="none" {...common} />
          </>
        );
      case 'database':
        return (
          <>
            <Path
              d="M5 6c0 1.7 3.1 3 7 3s7-1.3 7-3-3.1-3-7-3-7 1.3-7 3Z"
              fill="none"
              {...common}
            />
            <Path
              d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"
              fill="none"
              {...common}
            />
            <Path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" fill="none" {...common} />
          </>
        );
      case 'fan':
        return (
          <>
            <Circle cx={12} cy={12} r={2} fill="none" {...common} />
            <Path
              d="M12 10c-1-4 1-7 3.5-6.7 2.3.3 2.8 3.6 1.1 5.4-1.1 1.2-2.8 1.8-4.6 1.3ZM14 12c4-1 7 1 6.7 3.5-.3 2.3-3.6 2.8-5.4 1.1-1.2-1.1-1.8-2.8-1.3-4.6ZM12 14c1 4-1 7-3.5 6.7-2.3-.3-2.8-3.6-1.1-5.4 1.1-1.2 2.8-1.8 4.6-1.3ZM10 12c-4 1-7-1-6.7-3.5C3.6 6.2 6.9 5.7 8.7 7.4 9.9 8.5 10.5 10.2 10 12Z"
              fill="none"
              {...common}
            />
          </>
        );
      case 'heart':
        return (
          <Path
            d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
            fill={filled ? color : 'none'}
            {...common}
          />
        );
      case 'hourglass':
        return (
          <Path
            d="M6 2h12M6 22h12M8 2v5l4 5 4-5V2M8 22v-5l4-5 4 5v5"
            fill="none"
            {...common}
          />
        );
      case 'keyboard':
        return (
          <>
            <Rect x={2} y={5} width={20} height={14} rx={2} fill="none" {...common} />
            <Path
              d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M7 16h10"
              fill="none"
              {...common}
            />
          </>
        );
      case 'laptop':
        return (
          <>
            <Rect x={5} y={4} width={14} height={11} rx={1.5} fill="none" {...common} />
            <Path d="M3 19h18M7 19l1-4h8l1 4" fill="none" {...common} />
          </>
        );
      case 'logout':
        return (
          <>
            <Path
              d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
              fill="none"
              {...common}
            />
            <Path d="m16 17 5-5-5-5M21 12H9" fill="none" {...common} />
          </>
        );
      case 'monitor':
        return (
          <>
            <Rect x={3} y={4} width={18} height={13} rx={2} fill="none" {...common} />
            <Path d="M8 21h8m-4-4v4M7 8l2 2 2-2 2 2 2-2" fill="none" {...common} />
          </>
        );
      case 'moon':
        return (
          <Path
            d="M20.2 14.4A8.2 8.2 0 0 1 9.6 3.8a8.5 8.5 0 1 0 10.6 10.6Z"
            fill="none"
            {...common}
          />
        );
      case 'plus':
        return <Path d="M12 5v14M5 12h14" fill="none" {...common} />;
      case 'profile':
        return (
          <>
            <Circle cx={12} cy={8} r={4} fill="none" {...common} />
            <Path d="M4.8 21a7.2 7.2 0 0 1 14.4 0" fill="none" {...common} />
          </>
        );
      case 'refresh':
        return (
          <>
            <Path
              d="M20 11a8 8 0 0 0-14.5-4.5L3 9M4 13a8 8 0 0 0 14.5 4.5L21 15"
              fill="none"
              {...common}
            />
            <Path d="M3 4v5h5M21 20v-5h-5" fill="none" {...common} />
          </>
        );
      case 'search':
        return (
          <>
            <Circle cx={11} cy={11} r={7} fill="none" {...common} />
            <Path d="m20 20-4-4" fill="none" {...common} />
          </>
        );
      case 'shield':
        return (
          <>
            <Path
              d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10"
              fill="none"
              {...common}
            />
            <Path d="m9 12 2 2 4-4" fill="none" {...common} />
          </>
        );
      case 'sliders':
        return (
          <Path
            d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"
            fill="none"
            {...common}
          />
        );
      case 'sparkles':
        return (
          <>
            <Path
              d="m12 3 1.3 3.7L17 8l-3.7 1.3L12 13l-1.3-3.7L7 8l3.7-1.3Z"
              fill="none"
              {...common}
            />
            <Path
              d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7ZM5 14l.8 2.2L8 17l-2.2.8L5 20l-.8-2.2L2 17l2.2-.8Z"
              fill="none"
              {...common}
            />
          </>
        );
      case 'stethoscope':
        return (
          <>
            <Path
              d="M6 3v5a4 4 0 0 0 8 0V3M4 3h4m4 0h4"
              fill="none"
              {...common}
            />
            <Path d="M10 12v2a5 5 0 0 0 10 0v-1" fill="none" {...common} />
            <Circle cx={20} cy={11} r={2} fill="none" {...common} />
          </>
        );
      case 'sun':
        return (
          <>
            <Circle cx={12} cy={12} r={4} fill="none" {...common} />
            <Path
              d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
              fill="none"
              {...common}
            />
          </>
        );
      case 'thermometer':
        return (
          <>
            <Path
              d="M14 14.8V5a4 4 0 0 0-8 0v9.8a6 6 0 1 0 8 0Z"
              fill="none"
              {...common}
            />
            <Path d="M10 7v10" fill="none" {...common} />
          </>
        );
      case 'tools':
        return (
          <>
            <Path
              d="m14.7 6.3 3-3a4.2 4.2 0 0 1-5.4 5.4l-7.6 7.6a2.1 2.1 0 0 0 3 3l7.6-7.6a4.2 4.2 0 0 0 5.4-5.4l-3 3Z"
              fill="none"
              {...common}
            />
            <Path d="m5 4 4 4" fill="none" {...common} />
          </>
        );
      case 'trash':
        return (
          <Path
            d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"
            fill="none"
            {...common}
          />
        );
    }
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {renderPaths()}
    </Svg>
  );
}
