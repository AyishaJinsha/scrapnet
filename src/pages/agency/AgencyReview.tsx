import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { 
  Loader2, 
  ArrowLeft, 
  Sparkles, 
  Car, 
  User, 
  Calendar, 
  Gauge, 
  Fuel,
  AlertTriangle,
  DollarSign,
  Send
} from 'lucide-react';
import { ScrapRequest, Vehicle, Profile, VehicleImage } from '@/types/database';

export default function AgencyReview() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [request, setRequest] = useState<ScrapRequest | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [images, setImages] = useState<VehicleImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [analysis, setAnalysis] = useState({
    damage_level: '',
    damage_description: '',
    predicted_price: 0,
  });

  useEffect(() => {
    if (id) {
      fetchRequest();
    }
  }, [id]);

  const fetchRequest = async () => {
    setLoading(true);
    
    const { data } = await supabase
      .from('scrap_requests')
      .select(`*`)
      .eq('id', id)
      .single();

    if (data) {
      setRequest(data as any);
      
      // Fetch vehicle
      const { data: vehicleData } = await supabase
        .from('vehicles')
        .select('*')
        .eq('id', data.vehicle_id)
        .single();
      if (vehicleData) setVehicle(vehicleData as Vehicle);
      
      // Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', data.user_id)
        .single();
      if (profileData) setProfile(profileData as Profile);
      
      if (data.damage_level) {
        setAnalysis({
          damage_level: data.damage_level,
          damage_description: data.damage_description || '',
          predicted_price: data.predicted_price || 0,
        });
      }
      
      // Fetch images
      const { data: imageData } = await supabase
        .from('vehicle_images')
        .select('*')
        .eq('vehicle_id', data.vehicle_id);
      
      if (imageData) setImages(imageData as VehicleImage[]);
    }
    
    setLoading(false);
  };

  const handleAIAnalysis = async () => {
    if (!vehicle || images.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No images',
        description: 'Vehicle images are required for AI analysis.',
      });
      return;
    }

    setAnalyzing(true);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-vehicle', {
        body: {
          imageUrls: images.map(img => img.image_url),
          vehicleInfo: {
            make: vehicle.make,
            model: vehicle.model,
            year: vehicle.year,
            mileage: vehicle.mileage || 0,
            fuel_type: vehicle.fuel_type || '',
            vehicle_type: vehicle.vehicle_type,
          },
        },
      });

      if (error) throw error;

      setAnalysis({
        damage_level: data.damage_level,
        damage_description: data.damage_description,
        predicted_price: data.predicted_price,
      });

      // Update the request with AI analysis
      await supabase
        .from('scrap_requests')
        .update({
          damage_level: data.damage_level,
          damage_description: data.damage_description,
          predicted_price: data.predicted_price,
          agency_id: user!.id,
          status: 'damage_assessed',
        })
        .eq('id', id);

      // Update image with AI analysis
      if (images.length > 0) {
        await supabase
          .from('vehicle_images')
          .update({ ai_analysis: data.damage_description })
          .eq('id', images[0].id);
      }

      toast({
        title: 'Analysis complete',
        description: 'AI damage assessment has been completed.',
      });

      fetchRequest();

    } catch (error: any) {
      console.error('Analysis error:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis failed',
        description: error.message || 'Failed to analyze vehicle.',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSendQuote = async () => {
    if (!analysis.predicted_price || analysis.predicted_price <= 0) {
      toast({
        variant: 'destructive',
        title: 'Price required',
        description: 'Please run AI analysis or enter a price before sending quote.',
      });
      return;
    }

    setSubmitting(true);

    try {
      // Update request status
      await supabase
        .from('scrap_requests')
        .update({
          status: 'price_quoted',
          damage_level: analysis.damage_level as any,
          damage_description: analysis.damage_description,
          predicted_price: analysis.predicted_price,
          agency_id: user!.id,
        })
        .eq('id', id);

      // Notify the user
      await supabase.from('notifications').insert({
        user_id: request!.user_id,
        title: 'Price Quote Received',
        message: `Your vehicle ${vehicle?.registration_number} has been assessed. Quoted price: ₹${analysis.predicted_price.toLocaleString()}`,
        type: 'info',
        related_request_id: id,
      });

      // Add audit log
      await supabase.from('audit_logs').insert({
        request_id: id,
        user_id: user!.id,
        action: 'price_quoted',
        details: {
          damage_level: analysis.damage_level,
          predicted_price: analysis.predicted_price,
        },
      });

      toast({
        title: 'Quote sent',
        description: 'The price quote has been sent to the vehicle owner.',
      });

      navigate('/agency/reviews');

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Failed to send quote',
        description: error.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitToRTO = async () => {
    setSubmitting(true);

    try {
      await supabase
        .from('scrap_requests')
        .update({
          status: 'pending_rto_verification',
        })
        .eq('id', id);

      // Notify the user
      await supabase.from('notifications').insert({
        user_id: request!.user_id,
        title: 'Submitted to RTO',
        message: `Your vehicle ${vehicle?.registration_number} has been submitted to RTO for verification.`,
        type: 'info',
        related_request_id: id,
      });

      // Add audit log
      await supabase.from('audit_logs').insert({
        request_id: id,
        user_id: user!.id,
        action: 'submitted_to_rto',
        details: {},
      });

      toast({
        title: 'Submitted to RTO',
        description: 'The request has been forwarded to RTO for verification.',
      });

      navigate('/agency/requests');

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Submission failed',
        description: error.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!request || !vehicle) {
    return (
      <DashboardLayout>
        <div className="text-center">
          <p>Request not found</p>
          <Button asChild className="mt-4">
            <Link to="/agency/reviews">Back to Reviews</Link>
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/agency/reviews">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="font-display text-3xl font-bold">Vehicle Review</h1>
            <p className="text-muted-foreground">{vehicle.registration_number}</p>
          </div>
          <StatusBadge status={request.status} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Vehicle Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5" />
                Vehicle Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Registration</p>
                  <p className="font-medium">{vehicle.registration_number}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-medium">{vehicle.vehicle_type}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Make & Model</p>
                  <p className="font-medium">{vehicle.make} {vehicle.model}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">{vehicle.year}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">{vehicle.mileage?.toLocaleString() || 'N/A'} km</p>
                </div>
                <div className="flex items-center gap-2">
                  <Fuel className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">{vehicle.fuel_type || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Owner Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Owner Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{profile?.full_name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{profile?.email}</p>
              </div>
              {profile?.phone && (
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{profile.phone}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Vehicle Images */}
        <Card>
          <CardHeader>
            <CardTitle>Vehicle Images</CardTitle>
            <CardDescription>Photos submitted by the owner</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {images.map((image) => (
                <div key={image.id} className="overflow-hidden rounded-lg border">
                  <img
                    src={image.image_url}
                    alt="Vehicle"
                    className="h-40 w-full object-cover transition-transform hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* AI Analysis */}
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI Damage Analysis
            </CardTitle>
            <CardDescription>
              Run AI-powered analysis to assess vehicle damage and predict scrap value
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {request.status === 'pending_agency_review' && (
              <Button 
                onClick={handleAIAnalysis} 
                disabled={analyzing}
                className="w-full"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Run AI Analysis
                  </>
                )}
              </Button>
            )}

            {analysis.damage_level && (
              <div className="space-y-4 rounded-lg bg-muted/50 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-warning" />
                    <span className="font-medium">Damage Level:</span>
                  </div>
                  <span className="rounded-full bg-warning/10 px-3 py-1 text-sm font-medium capitalize text-warning">
                    {analysis.damage_level.replace('_', ' ')}
                  </span>
                </div>
                
                <div>
                  <p className="mb-2 text-sm text-muted-foreground">Damage Description:</p>
                  <Textarea
                    value={analysis.damage_description}
                    onChange={(e) => setAnalysis({ ...analysis, damage_description: e.target.value })}
                    rows={4}
                    placeholder="AI-generated damage description..."
                  />
                </div>

                <div className="flex items-center justify-between rounded-lg bg-primary/10 p-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                    <span className="font-medium">Predicted Scrap Value:</span>
                  </div>
                  <span className="text-2xl font-bold text-primary">
                    ₹{analysis.predicted_price.toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              {request.status === 'damage_assessed' && (
                <Button onClick={handleSendQuote} disabled={submitting} className="flex-1">
                  {submitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  Send Quote to Owner
                </Button>
              )}

              {request.status === 'user_accepted' && (
                <Button onClick={handleSubmitToRTO} disabled={submitting} className="flex-1">
                  {submitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  Submit to RTO
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
