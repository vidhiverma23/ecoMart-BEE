import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!LOVABLE_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Missing required environment variables');
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { userId, currentProduct } = await req.json();

    // Get user's order history
    const { data: orders } = await supabase
      .from('orders')
      .select(`
        order_items (
          products (
            category,
            eco_badges,
            carbon_score
          )
        )
      `)
      .eq('buyer_id', userId)
      .limit(10);

    const categories = new Set<string>();
    const ecoBadges = new Set<string>();
    orders?.forEach(order => {
      order.order_items?.forEach((item: any) => {
        if (item.products) {
          categories.add(item.products.category);
          item.products.eco_badges?.forEach((badge: string) => ecoBadges.add(badge));
        }
      });
    });

    const userContext = `
      User's purchase history includes: ${Array.from(categories).join(', ')} products
      User prefers eco-badges: ${Array.from(ecoBadges).join(', ')}
      Current product: ${currentProduct || 'browsing catalog'}
    `;

    // Call Lovable AI for recommendations
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: 'You are a sustainable shopping assistant. Recommend 3-5 eco-friendly products based on user preferences. Return product suggestions in format: category name (eco-badge preferences).'
          },
          {
            role: 'user',
            content: userContext
          }
        ],
      }),
    });

    if (!aiResponse.ok) {
      console.error('AI API error:', aiResponse.status);
      throw new Error('Failed to get AI recommendations');
    }

    const aiData = await aiResponse.json();
    const recommendations = aiData.choices[0].message.content;

    return new Response(
      JSON.stringify({ recommendations }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in get-recommendations:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});