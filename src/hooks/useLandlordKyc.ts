import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  IdentityDocumentType,
  KycStatus,
  LandlordAccountType,
  LandlordBannerDismissal,
  LandlordKycSubmission
} from '../types/models';

const BANNER_TYPE = 'kyc_reminder';
const DISMISSAL_HOURS = 24;
const LOCAL_DISMISS_KEY = (landlordId: string) => `lh_kyc_banner_dismiss_${landlordId}`;

export interface SubmitKycPayload {
  fullName: string;
  phoneNumber: string;
  accountType: LandlordAccountType;
  businessName?: string;
  identityDocumentType: IdentityDocumentType;
  identityNumber?: string;
  identityFile?: File | null;
  businessAuthFile?: File | null;
  residentialAddress: string;
  state: string;
  lga: string;
}

export function useLandlordKyc() {
  const { user, updateLandlordProfile, refreshUserSession } = useAuth();
  const landlordId = user?.landlordProfile?.id || '';
  const kycStatus: KycStatus = user?.landlordProfile?.kyc_status || 'not_started';

  const [latestSubmission, setLatestSubmission] = useState<LandlordKycSubmission | null>(null);
  const [dismissal, setDismissal] = useState<LandlordBannerDismissal | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadKycState = useCallback(async () => {
    if (!landlordId) return;

    // Load local dismissal cache first for zero-flash rendering
    try {
      const cached = localStorage.getItem(LOCAL_DISMISS_KEY(landlordId));
      if (cached) {
        setDismissal(JSON.parse(cached) as LandlordBannerDismissal);
      }
    } catch {
      // ignore
    }

    if (!isSupabaseConfigured()) return;
    setIsLoading(true);
    try {
      const [subRes, dismissRes] = await Promise.all([
        (supabase.from('landlord_kyc_submissions') as any)
          .select('*')
          .eq('landlord_id', landlordId)
          .order('submitted_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        (supabase.from('landlord_banner_dismissals') as any)
          .select('*')
          .eq('landlord_id', landlordId)
          .eq('banner_type', BANNER_TYPE)
          .maybeSingle()
      ]);

      if (subRes.data) {
        setLatestSubmission(subRes.data as LandlordKycSubmission);
      }
      if (dismissRes.data) {
        setDismissal(dismissRes.data as LandlordBannerDismissal);
        try {
          localStorage.setItem(LOCAL_DISMISS_KEY(landlordId), JSON.stringify(dismissRes.data));
        } catch {
          // ignore
        }
      }
    } catch (err: any) {
      console.warn('[LodgeHere] Failed to load KYC state:', err?.message);
    } finally {
      setIsLoading(false);
    }
  }, [landlordId]);

  useEffect(() => {
    loadKycState();
  }, [loadKycState]);

  const dismissBanner = useCallback(async () => {
    if (!landlordId) return;
    const now = new Date();
    const showAgain = new Date(now.getTime() + DISMISSAL_HOURS * 60 * 60 * 1000);
    const optimistic: LandlordBannerDismissal = {
      id: dismissal?.id || `local-${landlordId}`,
      landlord_id: landlordId,
      banner_type: BANNER_TYPE,
      dismissed_at: now.toISOString(),
      show_again_at: showAgain.toISOString()
    };

    setDismissal(optimistic);
    try {
      localStorage.setItem(LOCAL_DISMISS_KEY(landlordId), JSON.stringify(optimistic));
    } catch {
      // ignore
    }

    if (isSupabaseConfigured()) {
      const { data } = await (supabase.from('landlord_banner_dismissals') as any)
        .upsert(
          {
            landlord_id: landlordId,
            banner_type: BANNER_TYPE,
            dismissed_at: now.toISOString(),
            show_again_at: showAgain.toISOString()
          },
          { onConflict: 'landlord_id,banner_type' }
        )
        .select()
        .maybeSingle();
      if (data) {
        setDismissal(data as LandlordBannerDismissal);
      }
    }
  }, [landlordId, dismissal?.id]);

  const isBannerSnoozed = Boolean(
    dismissal?.show_again_at && new Date(dismissal.show_again_at).getTime() > Date.now()
  );

  // Banner rules:
  // - Never show when pending_review or approved
  // - Always show when rejected or resubmission_required
  // - Show when not_started unless snoozed for 24h
  const shouldShowKycBanner =
    kycStatus === 'rejected' ||
    kycStatus === 'resubmission_required' ||
    (kycStatus === 'not_started' && !isBannerSnoozed);

  const uploadPrivateDoc = async (file: File, prefix: string): Promise<string> => {
    if (!user?.id) throw new Error('Not authenticated');
    const ext = file.name.split('.').pop()?.toLowerCase() || 'pdf';
    const path = `${user.id}/kyc/${prefix}-${Date.now()}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from('landlord-verification-docs')
      .upload(path, file, { upsert: true });

    if (uploadErr) {
      throw new Error(uploadErr.message || 'Failed to upload verification document.');
    }
    return path;
  };

  const submitKyc = useCallback(
    async (payload: SubmitKycPayload): Promise<LandlordKycSubmission> => {
      if (!user) {
        throw new Error('You must be signed in to submit verification.');
      }
      if (kycStatus === 'pending_review') {
        throw new Error('Your verification is already under review. Duplicate submissions are not permitted.');
      }
      if (kycStatus === 'approved') {
        throw new Error('Your account is already verified.');
      }

      setError(null);
      setIsSubmitting(true);

      try {
        // 1. Update basic profile details on landlord_profiles (creates row if missing)
        await updateLandlordProfile({
          full_name: payload.fullName.trim(),
          phone: payload.phoneNumber.trim(),
          account_type: payload.accountType,
          relationship_type: payload.accountType === 'individual' ? 'owner' : 'agent',
          business_name: payload.accountType !== 'individual' ? payload.businessName?.trim() || null : null,
          profile_completed: true
        });

        let resolvedLandlordId = landlordId;
        if (isSupabaseConfigured() && !resolvedLandlordId) {
          const { data: lpRow } = await (supabase.from('landlord_profiles') as any)
            .select('id')
            .eq('user_id', user.id)
            .maybeSingle();
          if (lpRow?.id) {
            resolvedLandlordId = lpRow.id;
          } else {
            const { data: createdLp, error: createLpErr } = await (supabase.from('landlord_profiles') as any)
              .upsert(
                {
                  user_id: user.id,
                  display_name: payload.fullName.trim() || user.full_name || 'Landlord',
                  full_name: payload.fullName.trim() || user.full_name || 'Landlord',
                  phone: payload.phoneNumber.trim() || user.phone || '',
                  phone_number: payload.phoneNumber.trim() || user.phone || '',
                  account_type: payload.accountType,
                  relationship_type: payload.accountType === 'individual' ? 'owner' : 'agent',
                  business_name:
                    payload.accountType !== 'individual' ? payload.businessName?.trim() || null : null,
                  declaration_agreed: true,
                  verification_status: 'unverified',
                  profile_completed: true
                },
                { onConflict: 'user_id' }
              )
              .select('id')
              .maybeSingle();
            if (createLpErr || !createdLp?.id) {
              throw new Error(createLpErr?.message || 'Unable to locate or create your landlord profile.');
            }
            resolvedLandlordId = createdLp.id;
          }
        }
        if (!resolvedLandlordId) {
          resolvedLandlordId = `lp-${user.id}`;
        }

        let identityDocPath: string | null = null;
        let businessAuthPath: string | null = null;
        let verificationRef = `LH-KYC-${Date.now().toString(36).toUpperCase()}`;

        if (isSupabaseConfigured()) {
          if (payload.identityFile) {
            identityDocPath = await uploadPrivateDoc(payload.identityFile, 'gov-id');
          }
          if (payload.businessAuthFile) {
            businessAuthPath = await uploadPrivateDoc(payload.businessAuthFile, 'business-auth');
          }

          // Optional Edge Function call to external KYC provider
          if (payload.identityNumber?.trim()) {
            try {
              const { data: fnData } = await supabase.functions.invoke('verify-kyc-identity', {
                body: {
                  documentType: payload.identityDocumentType,
                  idNumber: payload.identityNumber.trim(),
                  fullName: payload.fullName.trim()
                }
              });
              if (fnData?.reference) {
                verificationRef = String(fnData.reference);
              } else {
                const last4 = payload.identityNumber.trim().slice(-4);
                verificationRef = `${payload.identityDocumentType.toUpperCase()}-****${last4}-${Date.now().toString(36).toUpperCase()}`;
              }
            } catch {
              const last4 = payload.identityNumber.trim().slice(-4);
              verificationRef = `${payload.identityDocumentType.toUpperCase()}-****${last4}-${Date.now().toString(36).toUpperCase()}`;
            }
          }

          const { data: inserted, error: insertErr } = await (
            supabase.from('landlord_kyc_submissions') as any
          )
            .insert({
              landlord_id: resolvedLandlordId,
              identity_document_type: payload.identityDocumentType,
              identity_verification_reference: verificationRef,
              identity_document_path: identityDocPath,
              business_auth_document_path: businessAuthPath,
              residential_address: payload.residentialAddress.trim(),
              state: payload.state.trim(),
              lga: payload.lga.trim(),
              verification_status: 'pending_review'
            })
            .select()
            .single();

          if (insertErr) {
            throw new Error(insertErr.message || 'Failed to submit KYC application.');
          }

          const submission = inserted as LandlordKycSubmission;
          setLatestSubmission(submission);
          await refreshUserSession();
          return submission;
        }

        // Local fallback when Supabase is not configured
        const mockSub: LandlordKycSubmission = {
          id: `kyc-${Date.now()}`,
          landlord_id: landlordId,
          identity_document_type: payload.identityDocumentType,
          identity_verification_reference: verificationRef,
          identity_document_path: identityDocPath,
          business_auth_document_path: businessAuthPath,
          residential_address: payload.residentialAddress.trim(),
          state: payload.state.trim(),
          lga: payload.lga.trim(),
          verification_status: 'pending_review',
          submitted_at: new Date().toISOString()
        };
        setLatestSubmission(mockSub);
        return mockSub;
      } catch (err: any) {
        const msg = err?.message || 'Unable to submit verification.';
        setError(msg);
        throw new Error(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
    [user, landlordId, kycStatus, updateLandlordProfile, refreshUserSession]
  );

  return {
    kycStatus,
    latestSubmission,
    dismissal,
    shouldShowKycBanner,
    isLoading,
    isSubmitting,
    error,
    dismissBanner,
    submitKyc,
    refreshKyc: loadKycState
  };
}
