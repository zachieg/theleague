import { cn } from '@/lib/utils';

type StatusType = 'live' | 'final' | 'upcoming' | 'pending' | 'yes' | 'no';

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  live: { label: 'LIVE', className: 'bg-live/20 text-live border-live/30 animate-pulse' },
  final: { label: 'Final', className: 'bg-muted/20 text-muted-foreground border-muted/30' },
  upcoming: { label: 'Upcoming', className: 'bg-primary/20 text-primary-foreground border-primary/30' },
  pending: { label: 'Pending', className: 'bg-gold/20 text-gold border-gold/30' },
  yes: { label: 'Hit ✓', className: 'bg-success/20 text-success border-success/30' },
  no: { label: 'Miss ✗', className: 'bg-destructive/20 text-destructive border-destructive/30' },
};

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
