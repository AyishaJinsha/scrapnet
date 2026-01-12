import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { 
  Shield, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ArrowRight,
  FileCheck,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { ScrapRequest } from '@/types/database';
import { StatusBadge } from '@/components/shared/StatusBadge';

export function RTODashboard() {
  const [requests, setRequests] = useState<ScrapRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    
    const { data } = await supabase
      .from('scrap_requests')
      .select(`
        *,
        vehicle:vehicles(*),
        profile:profiles!scrap_requests_user_id_fkey(*)
      `)
      .in('status', ['pending_rto_verification', 'rto_approved', 'rto_rejected', 'certificate_issued', 'completed'])
      .order('created_at', { ascending: false });

    if (data) setRequests(data as any);
    setLoading(false);
  };

  const pendingVerification = requests.filter(r => r.status === 'pending_rto_verification');
  const approved = requests.filter(r => ['rto_approved', 'certificate_issued', 'completed'].includes(r.status));
  const rejected = requests.filter(r => r.status === 'rto_rejected');

  const stats = [
    {
      title: 'Pending Verification',
      value: pendingVerification.length,
      icon: <Clock className="h-5 w-5" />,
      color: 'text-warning',
      href: '/rto/verifications',
    },
    {
      title: 'Approved',
      value: approved.length,
      icon: <CheckCircle2 className="h-5 w-5" />,
      color: 'text-success',
      href: '/rto/approved',
    },
    {
      title: 'Rejected',
      value: rejected.length,
      icon: <XCircle className="h-5 w-5" />,
      color: 'text-destructive',
      href: '/rto/approved',
    },
    {
      title: 'Total Processed',
      value: requests.length,
      icon: <TrendingUp className="h-5 w-5" />,
      color: 'text-primary',
      href: '/rto/stats',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold">RTO Dashboard</h1>
        <p className="text-muted-foreground">Verify and approve vehicle de-registration requests</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.title} to={stat.href}>
            <Card className="transition-all hover:shadow-card hover:border-primary/30">
              <CardContent className="flex items-center gap-4 p-6">
                <div className={`flex h-12 w-12 items-center justify-center rounded-lg bg-muted ${stat.color}`}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Pending Verifications - Priority */}
      <Card className="border-accent/30">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10">
              <Shield className="h-4 w-4 text-accent" />
            </div>
            <div>
              <CardTitle>Pending Verifications</CardTitle>
              <CardDescription>Requests awaiting RTO verification</CardDescription>
            </div>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/rto/verifications">
              Verify All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : pendingVerification.length === 0 ? (
            <div className="flex h-32 flex-col items-center justify-center text-center">
              <CheckCircle2 className="mb-2 h-8 w-8 text-success" />
              <p className="text-muted-foreground">No pending verifications</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingVerification.slice(0, 5).map((request: any) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                      <FileCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{request.vehicle?.registration_number}</p>
                      <p className="text-sm text-muted-foreground">
                        {request.profile?.full_name} • Damage: {request.damage_level || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {request.predicted_price && (
                      <span className="text-sm font-medium">
                        ₹{request.predicted_price.toLocaleString()}
                      </span>
                    )}
                    <Button size="sm" asChild>
                      <Link to={`/rto/verify/${request.id}`}>
                        <Shield className="mr-2 h-4 w-4" />
                        Verify
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Decisions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Decisions</CardTitle>
            <CardDescription>Latest verification decisions</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/rto/approved">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...approved, ...rejected].slice(0, 5).map((request: any) => (
              <div
                key={request.id}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-medium">{request.vehicle?.registration_number}</p>
                    <p className="text-sm text-muted-foreground">
                      {request.profile?.full_name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge status={request.status} />
                  <Button variant="ghost" size="sm" asChild>
                    <Link to={`/rto/verify/${request.id}`}>View</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
