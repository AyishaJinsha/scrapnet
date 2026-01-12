import { Badge } from '@/components/ui/badge';
import { RequestStatus } from '@/types/database';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: RequestStatus;
  className?: string;
}

const statusConfig: Record<RequestStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; className?: string }> = {
  pending_agency_review: {
    label: 'Pending Review',
    variant: 'outline',
    className: 'border-warning text-warning bg-warning/10',
  },
  damage_assessed: {
    label: 'Assessed',
    variant: 'outline',
    className: 'border-info text-info bg-info/10',
  },
  price_quoted: {
    label: 'Price Quoted',
    variant: 'outline',
    className: 'border-info text-info bg-info/10',
  },
  user_accepted: {
    label: 'User Accepted',
    variant: 'outline',
    className: 'border-success text-success bg-success/10',
  },
  user_rejected: {
    label: 'User Rejected',
    variant: 'destructive',
  },
  pending_rto_verification: {
    label: 'RTO Pending',
    variant: 'outline',
    className: 'border-accent text-accent bg-accent/10',
  },
  rto_approved: {
    label: 'RTO Approved',
    variant: 'outline',
    className: 'border-success text-success bg-success/10',
  },
  rto_rejected: {
    label: 'RTO Rejected',
    variant: 'destructive',
  },
  certificate_issued: {
    label: 'Certificate Issued',
    variant: 'outline',
    className: 'border-success text-success bg-success/10',
  },
  completed: {
    label: 'Completed',
    variant: 'default',
    className: 'bg-success text-success-foreground',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, variant: 'secondary' as const };
  
  return (
    <Badge 
      variant={config.variant} 
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  );
}
