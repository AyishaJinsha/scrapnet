import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Car, FileText, Clock, CheckCircle2, AlertCircle, Plus, ArrowRight } from 'lucide-react';
import { ScrapRequest, Vehicle } from '@/types/database';
import { StatusBadge } from '@/components/shared/StatusBadge';

export function UserDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<ScrapRequest[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    
    const [requestsRes, vehiclesRes] = await Promise.all([
      supabase
        .from('scrap_requests')
        .select('*, vehicle:vehicles(*)')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('vehicles')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false }),
    ]);

    if (requestsRes.data) setRequests(requestsRes.data as any);
    if (vehiclesRes.data) setVehicles(vehiclesRes.data as Vehicle[]);
    setLoading(false);
  };

  const stats = [
    {
      title: 'Total Vehicles',
      value: vehicles.length,
      icon: <Car className="h-5 w-5" />,
      color: 'text-primary',
    },
    {
      title: 'Active Requests',
      value: requests.filter(r => !['completed', 'rto_rejected', 'user_rejected'].includes(r.status)).length,
      icon: <Clock className="h-5 w-5" />,
      color: 'text-warning',
    },
    {
      title: 'Completed',
      value: requests.filter(r => r.status === 'completed').length,
      icon: <CheckCircle2 className="h-5 w-5" />,
      color: 'text-success',
    },
    {
      title: 'Pending Action',
      value: requests.filter(r => r.status === 'price_quoted').length,
      icon: <AlertCircle className="h-5 w-5" />,
      color: 'text-info',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Manage your vehicle scrapping requests</p>
        </div>
        <Button asChild>
          <Link to="/vehicles/new">
            <Plus className="mr-2 h-4 w-4" />
            Submit Vehicle
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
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
        ))}
      </div>

      {/* Recent Requests */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Requests</CardTitle>
            <CardDescription>Your latest scrapping requests</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/requests">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : requests.length === 0 ? (
            <div className="flex h-32 flex-col items-center justify-center text-center">
              <FileText className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-muted-foreground">No requests yet</p>
              <Button variant="link" asChild className="mt-2">
                <Link to="/vehicles/new">Submit your first vehicle</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                      <Car className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {(request.vehicle as Vehicle)?.registration_number || 'Unknown Vehicle'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {(request.vehicle as Vehicle)?.make} {(request.vehicle as Vehicle)?.model}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusBadge status={request.status} />
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={`/requests/${request.id}`}>View</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* My Vehicles */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>My Vehicles</CardTitle>
            <CardDescription>Vehicles registered for scrapping</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/vehicles">
              Manage
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {vehicles.length === 0 ? (
            <div className="flex h-32 flex-col items-center justify-center text-center">
              <Car className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-muted-foreground">No vehicles registered</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {vehicles.slice(0, 6).map((vehicle) => (
                <div key={vehicle.id} className="rounded-lg border p-4">
                  <p className="font-medium">{vehicle.registration_number}</p>
                  <p className="text-sm text-muted-foreground">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </p>
                  <Badge variant="secondary" className="mt-2">
                    {vehicle.vehicle_type}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
