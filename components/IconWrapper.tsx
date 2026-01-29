import React from 'react';
import { LucideIcon } from 'lucide-react';

interface IconWrapperProps {
  icon: LucideIcon;
  color?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'flat' | 'gradient' | '3d';
  isCompleted?: boolean;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
  animate?: boolean;
}

export const IconWrapper: React.FC<IconWrapperProps> = ({
  icon: Icon,
  color = '#2196F3',
  size = 'md',
  variant = 'gradient',
  isCompleted = false,
  isActive = false,
  onClick,
  className = '',
  animate = true,
}) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-20 h-20',
    xl: 'w-24 h-24',
  };

  const iconSizes = {
    sm: 20,
    md: 28,
    lg: 36,
    xl: 44,
  };

  const getGradientStyle = () => {
    const rgbColor = hexToRgb(color);
    if (!rgbColor) return {};

    const lighterColor = `rgba(${rgbColor.r + 30}, ${rgbColor.g + 30}, ${rgbColor.b + 30}, 0.9)`;
    const darkerColor = `rgba(${rgbColor.r - 20}, ${rgbColor.g - 20}, ${rgbColor.b - 20}, 1)`;

    return {
      background: `radial-gradient(circle at 30% 30%, ${lighterColor} 0%, ${color} 60%, ${darkerColor} 100%)`,
    };
  };

  const getShadowStyle = () => {
    const rgbColor = hexToRgb(color);
    if (!rgbColor) return {};

    return {
      boxShadow: `
        0 4px 12px rgba(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b}, 0.3),
        0 2px 4px rgba(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b}, 0.2),
        inset 0 -2px 4px rgba(0, 0, 0, 0.1),
        inset 0 2px 4px rgba(255, 255, 255, 0.3)
      `,
    };
  };

  const get3dStyle = () => {
    const rgbColor = hexToRgb(color);
    if (!rgbColor) return {};

    const lighterColor = `rgb(${Math.min(rgbColor.r + 40, 255)}, ${Math.min(rgbColor.g + 40, 255)}, ${Math.min(rgbColor.b + 40, 255)})`;
    const darkerColor = `rgb(${Math.max(rgbColor.r - 30, 0)}, ${Math.max(rgbColor.g - 30, 0)}, ${Math.max(rgbColor.b - 30, 0)})`;

    return {
      background: `linear-gradient(145deg, ${lighterColor} 0%, ${color} 50%, ${darkerColor} 100%)`,
      boxShadow: `
        0 6px 16px rgba(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b}, 0.4),
        0 3px 6px rgba(0, 0, 0, 0.2),
        inset 0 1px 2px rgba(255, 255, 255, 0.4),
        inset 0 -3px 6px rgba(0, 0, 0, 0.15)
      `,
    };
  };

  const getVariantStyle = () => {
    switch (variant) {
      case 'flat':
        return {
          backgroundColor: color,
          boxShadow: `0 2px 8px rgba(0, 0, 0, 0.1)`,
        };
      case 'gradient':
        return {
          ...getGradientStyle(),
          ...getShadowStyle(),
        };
      case '3d':
        return get3dStyle();
      default:
        return {
          backgroundColor: color,
          ...getShadowStyle(),
        };
    }
  };

  return (
    <div
      className={`
        ${sizeClasses[size]}
        rounded-full
        flex items-center justify-center
        relative
        transition-all duration-300
        ${onClick ? 'cursor-pointer' : ''}
        ${animate ? 'hover:scale-110 active:scale-95' : ''}
        ${isCompleted ? 'animate-bounce-once' : ''}
        ${isActive && animate ? 'animate-pulse-slow' : ''}
        ${className}
      `}
      style={getVariantStyle()}
      onClick={onClick}
    >
      {isCompleted && (
        <div
          className="absolute inset-0 rounded-full animate-ping-once"
          style={{
            backgroundColor: color,
            opacity: 0.3,
          }}
        />
      )}

      {isActive && (
        <div
          className="absolute -inset-1 rounded-full opacity-40 animate-pulse-ring"
          style={{
            border: `2px solid ${color}`,
          }}
        />
      )}

      <Icon
        size={iconSizes[size]}
        className="text-white relative z-10 drop-shadow-lg"
        strokeWidth={2.5}
      />

      {isCompleted && (
        <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
          <svg
            className="w-4 h-4 text-white"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}

      <div
        className="absolute inset-0 rounded-full opacity-0 hover:opacity-100 transition-opacity duration-300"
        style={{
          background: 'radial-gradient(circle at center, rgba(255, 255, 255, 0.15) 0%, transparent 70%)',
        }}
      />
    </div>
  );
};

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}
