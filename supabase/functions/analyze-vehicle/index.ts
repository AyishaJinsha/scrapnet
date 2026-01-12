import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AnalysisRequest {
  imageUrls: string[];
  vehicleInfo: {
    make: string;
    model: string;
    year: number;
    mileage: number;
    fuel_type: string;
    vehicle_type: string;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const { imageUrls, vehicleInfo }: AnalysisRequest = await req.json();

    console.log('Analyzing vehicle:', vehicleInfo);
    console.log('Image count:', imageUrls.length);

    // Build the message content with images
    const content: any[] = [
      {
        type: 'text',
        text: `You are an expert vehicle damage assessor for a government vehicle scrapping program. Analyze the following vehicle images and provide a detailed assessment.

Vehicle Information:
- Make: ${vehicleInfo.make}
- Model: ${vehicleInfo.model}
- Year: ${vehicleInfo.year}
- Mileage: ${vehicleInfo.mileage || 'Unknown'} km
- Fuel Type: ${vehicleInfo.fuel_type || 'Unknown'}
- Vehicle Type: ${vehicleInfo.vehicle_type}

Please analyze the vehicle images and provide:
1. Damage Level: One of (minor, moderate, severe, total_loss)
2. Damage Description: A detailed description of visible damage
3. Predicted Scrap Value in INR (Indian Rupees): Based on the vehicle condition, age, and current scrap metal prices

IMPORTANT: Your response MUST be valid JSON in exactly this format:
{
  "damage_level": "minor|moderate|severe|total_loss",
  "damage_description": "Detailed description of damage observed...",
  "predicted_price": 50000
}

Consider the following factors:
- Visible rust, dents, scratches
- Frame/body condition
- Glass condition
- Tire condition
- Overall structural integrity
- Age depreciation
- Salvageable parts value
- Current scrap metal market rates (approximately ₹25-35 per kg for steel)

Average vehicle weights for reference:
- Car: 1000-1500 kg
- Motorcycle: 150-250 kg
- SUV: 1500-2500 kg
- Truck: 3000-8000 kg
- Bus: 8000-15000 kg
- Van: 1500-2500 kg
- Auto Rickshaw: 300-500 kg`
      }
    ];

    // Add images to the content
    for (const imageUrl of imageUrls.slice(0, 4)) { // Limit to 4 images
      content.push({
        type: 'image_url',
        image_url: {
          url: imageUrl
        }
      });
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'user',
            content: content
          }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI credits exhausted. Please add more credits.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const responseText = aiResponse.choices?.[0]?.message?.content;
    
    console.log('AI Response:', responseText);

    // Parse the JSON response
    let analysisResult;
    try {
      // Try to extract JSON from the response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      // Provide default values if parsing fails
      analysisResult = {
        damage_level: 'moderate',
        damage_description: 'Unable to fully analyze vehicle. Manual inspection recommended.',
        predicted_price: 30000,
      };
    }

    // Validate and normalize the response
    const validDamageLevels = ['minor', 'moderate', 'severe', 'total_loss'];
    if (!validDamageLevels.includes(analysisResult.damage_level)) {
      analysisResult.damage_level = 'moderate';
    }

    // Ensure price is a reasonable number
    if (typeof analysisResult.predicted_price !== 'number' || analysisResult.predicted_price < 5000) {
      analysisResult.predicted_price = 25000;
    }
    if (analysisResult.predicted_price > 500000) {
      analysisResult.predicted_price = 500000;
    }

    return new Response(
      JSON.stringify(analysisResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in analyze-vehicle function:', error);
    const message = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
