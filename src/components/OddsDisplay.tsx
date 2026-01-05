import { cn } from '@/lib/utils';
import { formatOdds } from '@/lib/types';

interface OddsDisplayProps {
  odds: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function OddsDisplay({ odds, className, size = 'md' }: OddsDisplayProps) {
  const isFavorite = odds < 0;
  
  const sizeClasses = {
    sm: 'text-sm px-2 py-0.5',
    md: 'text-base px-3 py-1',
    lg: 'text-lg px-4 py-1.5 font-semibold',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-lg font-mono tabular-nums',
        isFavorite 
          ? 'bg-success/20 text-success border border-success/30' 
          : 'bg-primary/20 text-primary-foreground border border-primary/30',
        sizeClasses[size],
        className
      )}
    >
      {formatOdds(odds)}
    </span>
  );
}
