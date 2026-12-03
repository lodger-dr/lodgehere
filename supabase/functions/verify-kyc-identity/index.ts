// LodgeHere Edge Function: verify-kyc-identity
// Proxies identity verification to a trusted KYC provider (e.g., Dojah / VerifyMe)
// without exposing provider secrets or storing raw sensitive identity numbers.
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

const jsonResponse = (body: Record<string, unknown>, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 1. Authenticate caller via Supabase JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Missing or invalid authorization header.' }, 401);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    if (!supabaseUrl || !supabaseAnonKey) {
      return jsonResponse({ error: 'Server authentication configuration is incomplete.' }, 500);
    }

    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const {
      data: { user },
      error: authError
    } = await supabaseClient.auth.getUser();

    if (authError || !user) {
      return jsonResponse({ error: 'Unauthorized: invalid or expired session.' }, 401);
    }

    // 2. Authorize caller role (only landlords or admins may invoke KYC verification)
    const { data: userRow, error: roleError } = await supabaseClient
      .from('users')
      .select('role, account_status')
      .eq('id', user.id)
      .maybeSingle();

    if (roleError || !userRow) {
      return jsonResponse({ error: 'Unable to verify user permissions.' }, 403);
    }

    if (userRow.account_status !== 'active') {
      return jsonResponse({ error: 'Account is suspended.' }, 403);
    }

    if (userRow.role !== 'landlord' && userRow.role !== 'admin') {
      return jsonResponse({ error: 'Forbidden: landlord or admin role required.' }, 403);
    }

    // 3. Validate request payload
    const { documentType, idNumber, fullName } = await req.json();
    if (!documentType || !idNumber || !fullName) {
      return jsonResponse({ error: 'documentType, idNumber, and fullName are required.' }, 400);
    }

    const providerApiKey = Deno.env.get('KYC_PROVIDER_API_KEY');
    const providerEndpoint = Deno.env.get('KYC_PROVIDER_ENDPOINT');

    // If an external KYC provider is configured, call it here and return only the reference
    if (providerApiKey && providerEndpoint) {
      const resp = await fetch(providerEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${providerApiKey}`
        },
        body: JSON.stringify({
          document_type: documentType,
          id_number: idNumber,
          full_name: fullName
        })
      });

      if (!resp.ok) {
        const text = await resp.text();
        console.error('KYC provider error:', resp.status, text);
        return jsonResponse({ error: 'KYC verification provider returned an error.' }, 502);
      }

      const data = await resp.json();
      return jsonResponse(
        {
          verified: Boolean(data.verified),
          reference: data.reference || `KYC-${Date.now().toString(36).toUpperCase()}`
        },
        200
      );
    }

    // Tokenized reference fallback when provider env vars are not yet configured
    const maskedLast4 = String(idNumber).trim().slice(-4);
    const reference = `${String(documentType).toUpperCase()}-****${maskedLast4}-${Date.now().toString(36).toUpperCase()}`;

    return jsonResponse({ verified: false, reference, mode: 'manual_review' }, 200);
  } catch (err) {
    console.error('verify-kyc-identity error:', err);
    return jsonResponse({ error: 'Unexpected error processing KYC verification.' }, 500);
  }
});
