// LodgeHere Edge Function: verify-kyc-identity
// Proxies identity verification to a trusted KYC provider (e.g., Dojah / VerifyMe)
// without exposing provider secrets or storing raw sensitive identity numbers.
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { documentType, idNumber, fullName } = await req.json();
    if (!documentType || !idNumber || !fullName) {
      return new Response(
        JSON.stringify({ error: 'documentType, idNumber, and fullName are required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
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
        return new Response(
          JSON.stringify({ error: `KYC provider error: ${text}` }),
          { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const data = await resp.json();
      return new Response(
        JSON.stringify({
          verified: Boolean(data.verified),
          reference: data.reference || `KYC-${Date.now().toString(36).toUpperCase()}`
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Tokenized reference fallback when provider env vars are not yet configured
    const maskedLast4 = String(idNumber).trim().slice(-4);
    const reference = `${String(documentType).toUpperCase()}-****${maskedLast4}-${Date.now().toString(36).toUpperCase()}`;

    return new Response(
      JSON.stringify({ verified: false, reference, mode: 'manual_review' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
