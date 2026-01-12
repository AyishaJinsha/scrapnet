import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { 
  ClipboardCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  Sparkles,
  Users,
  TrendingUp
} from 'lucide-react';
import { ScrapRequest } from '@/types/database';
import { StatusBadge } from '@/components/shared/StatusBadge';

export function AgencyDashboard() {
  const { user } = useAuth();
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
      .order('created_at', { ascending: false });

    if (data) setRequests(data as any);
    setLoading(false);
  };

  const pendingReview = requests.filter(r => r.status === 'pending_agency_review');
  const inProgress = requests.filter(r => ['damage_assessed', 'price_quoted', 'user_accepted'].includes(r.status));
  const completed = requests.filter(r => ['rto_approved', 'certificate_issued', 'completed'].includes(r.status));

  const stats = [
    {
      title: 'Pending Reviews',
      value: pendingReview.length,
      icon: <Clock className="h-5 w-5" />,
      color: 'text-warning',
      href: '/agency/reviews',
    },
    {
      title: 'In Progress',
      value: inProgress.length,
      icon: <Sparkles className="h-5 w-5" />,
      color: 'text-info',
      href: '/agency/requests',
    },
    {
      title: 'Completed',
      value: completed.length,
      icon: <CheckCircle2 className="h-5 w-5" />,
      color: 'text-success',
      href: '/agency/requests',
    },
    {
      title: 'Total Requests',
      value: requests.length,
      icon: <TrendingUp className="h-5 w-5" />,
      color: 'text-primary',
      href: '/agency/requests',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold">Agency Dashboard</h1>
        <p className="text-muted-foreground">Manage vehicle assessments and scrapping requests</p>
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

      {/* Pending Reviews - Priority */}
      <Card className="border-warning/30">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-warning/10">
              <AlertCircle className="h-4 w-4 text-warning" />
            </div>
            <div>
              <CardTitle>Pending Reviews</CardTitle>
              <CardDescription>Vehicles waiting for AI assessment</CardDescription>
            </div>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/agency/reviews">
              Review All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : pendingReview.length === 0 ? (
            <div className="flex h-32 flex-col items-center justify-center text-center">
              <CheckCircle2 className="mb-2 h-8 w-8 text-success" />
              <p className="text-muted-foreground">All caught up! No pending reviews.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingReview.slice(0, 5).map((request: any) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                      <ClipboardCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{request.vehicle?.registration_number}</p>
                      <p className="text-sm text-muted-foreground">
                        {request.profile?.full_name} • {request.vehicle?.make} {request.vehicle?.model}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusBadge status={request.status} />
                    <Button size="sm" asChild>
                      <Link to={`/agency/review/${request.id}`}>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Analyze
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest processed requests</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/agency/requests">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {requests.slice(0, 5).map((request: any) => (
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
                    <Link to={`/agency/review/${request.id}`}>View</Link>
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
