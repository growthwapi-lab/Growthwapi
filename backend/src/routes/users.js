const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');
const { supabaseAdmin } = require('../config/supabase');
const {
  getTrialUsage,
  TRIAL_CAPS,
  PLAN_QUOTAS,
  isUserAdmin,
  getActiveSubscription,
  hasActiveSubscription,
  getMonthlyUsage,
  checkTrialEligibility
} = require('../utils/trialLimits');
const { registerClientReferral } = require('../utils/affiliateEngine');
const { sendWelcomeWhatsAppMessage } = require('../utils/welcomeMessenger');

const router = express.Router();

// Helper to safely get or create user record in Supabase users table
async function getOrCreateUser(reqUser) {
  let { data: user } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', reqUser.id)
    .maybeSingle();

  if (!user) {
    const trialStart = new Date();
    const trialEnd = new Date(trialStart.getTime() + 7 * 24 * 60 * 60 * 1000);

    const newProfile = {
      id: reqUser.id,
      email: reqUser.email,
      name: reqUser.user_metadata?.name || reqUser.email?.split('@')[0] || 'User',
      business_name: reqUser.user_metadata?.business_name || '',
      phone: reqUser.user_metadata?.phone || '',
      package_type: 'trial',
      trial_start_date: trialStart.toISOString(),
      trial_end_date: trialEnd.toISOString(),
      account_status: 'trial',
      created_at: new Date().toISOString()
    };

    const { data: upsertedUser, error: upsertErr } = await supabaseAdmin
      .from('users')
      .upsert(newProfile, { onConflict: 'id' })
      .select()
      .single();

    if (upsertErr) {
      console.error('Error auto-creating user profile:', upsertErr);
      return newProfile;
    }
    user = upsertedUser;

    // Send automated WhatsApp welcome message
    const targetPhone = user.phone || reqUser.user_metadata?.phone;
    if (targetPhone) {
      sendWelcomeWhatsAppMessage(targetPhone, user.name).catch(e => {
        console.error('Failed to trigger WhatsApp welcome:', e.message);
      });
    }

    // Check if referral code was provided in user metadata during signup
    const refCode = reqUser.user_metadata?.referral_code;
    if (refCode) {
      registerClientReferral(reqUser.id, refCode).catch(e => {
        console.error('Failed to link referral during profile creation:', e);
      });
    }
  }

  return user;
}

// GET Profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await getOrCreateUser(req.user);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT Profile
router.put('/profile', auth, async (req, res) => {
  const { name, phone, business_name } = req.body;
  try {
    let formattedPhone = phone ? phone.trim().replace(/[\s\-\(\)]/g, '') : '';
    if (formattedPhone) {
      if (!formattedPhone.startsWith('+')) {
        if (/^\d{10}$/.test(formattedPhone)) {
          formattedPhone = '+91' + formattedPhone;
        } else if (/^\d{11,14}$/.test(formattedPhone)) {
          formattedPhone = '+' + formattedPhone;
        }
      }
      if (!/^\+[1-9]\d{7,14}$/.test(formattedPhone)) {
        return res.status(400).json({ error: 'Please enter a valid phone number with country code (e.g. +919876543210)' });
      }

      const check = await checkTrialEligibility(formattedPhone, null, req.user.id);
      if (!check.eligible) {
        return res.status(400).json({ error: check.message });
      }
    }

    await getOrCreateUser(req.user);

    const { data, error } = await supabaseAdmin
      .from('users')
      .update({
        name: name ? name.trim() : undefined,
        phone: formattedPhone || undefined,
        business_name: business_name ? business_name.trim() : undefined
      })
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET WhatsApp Business Configuration for current user
router.get('/whatsapp-config', auth, async (req, res) => {
  try {
    const user = await getOrCreateUser(req.user);
    res.json({
      phone_number_id: user.whatsapp_phone_number_id || null,
      waba_id: user.whatsapp_waba_id || null,
      display_phone: user.whatsapp_display_phone || null,
      is_connected: Boolean(user.whatsapp_phone_number_id),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT WhatsApp Business Configuration (Manual connection or disconnect)
router.put('/whatsapp-config', auth, async (req, res) => {
  const { phone_number_id, waba_id, display_phone } = req.body;
  // Allow empty strings to disconnect; but if one is provided the other must be too
  const isDisconnect = !phone_number_id && !waba_id;
  if (!isDisconnect && (!phone_number_id || !waba_id)) {
    return res.status(400).json({ error: 'Both Phone Number ID and WABA ID are required.' });
  }
  try {
    const existingUser = await getOrCreateUser(req.user);
    const trimmedPhoneId = (phone_number_id && phone_number_id.trim()) || null;
    const trimmedWabaId = (waba_id && waba_id.trim()) || null;
    const phoneIdChanged = Boolean(trimmedPhoneId && trimmedPhoneId !== existingUser?.whatsapp_phone_number_id);

    // Auto-fetch the actual display phone number from Meta Graph API if phone_number_id is provided
    let displayPhone = (typeof display_phone === 'string' && display_phone.trim()) ? display_phone.trim() : null;
    if (trimmedPhoneId && !displayPhone) {
      const tokenToUse = existingUser?.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN;
      if (tokenToUse) {
        try {
          const metaRes = await axios.get(`https://graph.facebook.com/v18.0/${trimmedPhoneId}`, {
            headers: { Authorization: `Bearer ${tokenToUse}` }
          });
          displayPhone = metaRes.data?.display_phone_number || null;
        } catch (err) {
          console.warn('Could not auto-fetch display phone number from Meta:', err.response?.data?.error?.message || err.message);
        }
      }
    }

    // Build update object - null clears stale value on disconnect OR when phone_number_id changed and Meta lookup failed
    const updatePayload = {
      whatsapp_phone_number_id: trimmedPhoneId,
      whatsapp_waba_id: trimmedWabaId,
      ...(displayPhone !== null
        ? { whatsapp_display_phone: displayPhone }
        : (isDisconnect || phoneIdChanged ? { whatsapp_display_phone: null } : {})),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabaseAdmin
      .from('users')
      .update(updatePayload)
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, message: 'WhatsApp configuration saved successfully!', user: data });
  } catch (error) {
    console.error('whatsapp-config PUT error:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST Check Trial Eligibility
router.post('/check-eligibility', auth, async (req, res) => {
  const { phone } = req.body;
  try {
    const check = await checkTrialEligibility(phone, null, req.user.id);
    res.json(check);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper to calculate 3+3 Loyalty Rewards progress
async function calculateLoyaltyProgress(userId, activeSub, isAdmin) {
  if (isAdmin) {
    return {
      consecutiveMonths: 3,
      currentMonthInCycle: 3,
      targetMonths: 3,
      progressPercent: 100,
      isRewardUnlocked: true,
      rewardDiscountPercent: 50,
      statusText: 'Admin VIP Member — 50% Loyalty Reward Active'
    };
  }

  let count = 0;
  try {
    const { count: paidCount } = await supabaseAdmin
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .neq('payment_for', 'wallet_recharge')
      .in('plan_type', ['starter', 'growth', 'pro']);
    count = paidCount || 0;
  } catch {
    count = activeSub ? 1 : 0;
  }

  if (activeSub && count === 0) count = 1;

  const isRewardUnlocked = count >= 3;
  const currentMonthInCycle = count > 0 ? (count <= 3 ? count : ((count - 1) % 3) + 1) : 0;
  const progressPercent = Math.min(100, Math.round((Math.min(count, 3) / 3) * 100));

  let statusText = 'Stay active for 3 consecutive months to unlock flat 50% OFF for months 4, 5 & 6!';
  if (count === 1) {
    statusText = 'Month 1 completed! 2 more months to unlock flat 50% OFF.';
  } else if (count === 2) {
    statusText = 'Month 2 completed! Just 1 more month to unlock flat 50% OFF.';
  } else if (count >= 3) {
    statusText = '🎉 Milestone Achieved! 50% OFF unlocked on your next 3 renewals.';
  }

  return {
    consecutiveMonths: count,
    currentMonthInCycle,
    targetMonths: 3,
    progressPercent,
    isRewardUnlocked,
    rewardDiscountPercent: 50,
    statusText
  };
}

// GET Active Plan & Quotas info for Dashboard, Wallet, Settings & Sidebar
router.get('/active-plan', auth, async (req, res) => {
  try {
    const user = await getOrCreateUser(req.user);
    const { utilityUsed, marketingUsed } = await getMonthlyUsage(req.user.id);
    const now = new Date();

    const userEmail = (user.email || req.user.email || '').toLowerCase();
    const userPhone = (user.phone || req.user.phone || req.user.user_metadata?.phone || '').replace(/\D/g, '');
    const isAdminAccount = 
      (await isUserAdmin(req.user.id, req.user)) ||
      userEmail === 'growthwapi@gmail.com' ||
      userEmail === 'sauravrai8757@gmail.com' ||
      userEmail.includes('growthwapi') ||
      userPhone.endsWith('9122257780');

    // Admin Account: Permanent Lifetime PRO Plan (Never requires payment, never expires)
    if (isAdminAccount) {
      const proQuota = PLAN_QUOTAS.pro;
      const loyaltyProgress = await calculateLoyaltyProgress(req.user.id, null, true);
      return res.json({
        plan: 'PRO',
        planName: 'PRO (Admin Permanent)',
        packageType: 'pro',
        status: 'Active',
        price: proQuota.price,
        startDate: '2026-01-01T00:00:00.000Z',
        endDate: '2099-12-31T23:59:59.000Z',
        daysRemaining: 99999,
        utilityUsed,
        utilityQuota: proQuota.utility,
        marketingUsed,
        marketingQuota: proQuota.marketing,
        baseMarketingQuota: proQuota.marketing,
        bonusMessages: 0,
        hasReferralOffer: false,
        hasSetupSupport: true,
        isPaid: true,
        isTrial: false,
        isExpired: false,
        isHighestPlan: true,
        badgeText: 'PRO Lifetime Member',
        isAdmin: true,
        isFounderMember: false,
        founderRank: null,
        loyaltyProgress
      });
    }

    const activeSub = await getActiveSubscription(req.user.id);
    const loyaltyProgress = await calculateLoyaltyProgress(req.user.id, activeSub, false);

    if (activeSub) {
      const endDate = new Date(activeSub.end_date);
      const daysRemaining = Math.max(0, Math.ceil((endDate - now) / (1000 * 60 * 60 * 24)));
      const pkg = activeSub.plan_type || user.package_type || 'starter';
      const quota = PLAN_QUOTAS[pkg] || PLAN_QUOTAS.starter;
      const bonusMessages = Number(activeSub.bonus_messages || user.referral_bonus_messages || 0);

      // Check Founder Member rank (among first 10 paid subscriptions, excluding admin accounts)
      let isFounderMember = false;
      let founderRank = null;

      try {
        const { count: priorPaidCount } = await supabaseAdmin
          .from('subscriptions')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'active')
          .lte('created_at', activeSub.created_at || activeSub.start_date);
        
        founderRank = priorPaidCount || 1;
        isFounderMember = founderRank <= 10;
      } catch {}

      return res.json({
        plan: pkg.toUpperCase(),
        planName: pkg.toUpperCase(),
        packageType: pkg,
        status: activeSub.status === 'active' ? 'Active' : 'Expired',
        price: quota.price,
        startDate: activeSub.start_date,
        endDate: activeSub.end_date,
        daysRemaining,
        utilityUsed,
        utilityQuota: quota.utility,
        marketingUsed,
        marketingQuota: quota.marketing + bonusMessages,
        baseMarketingQuota: quota.marketing,
        bonusMessages,
        hasReferralOffer: bonusMessages > 0,
        hasSetupSupport: Boolean(user.referred_by || user.referred_code || user.referred_onboarding_support),
        isPaid: true,
        isTrial: false,
        isExpired: activeSub.status === 'expired' || now > endDate,
        isHighestPlan: pkg === 'pro',
        badgeText: `${pkg.toUpperCase()} Plan`,
        isFounderMember,
        founderRank,
        loyaltyProgress
      });
    }

    // Trial or Paused Account
    const trialEnd = user.trial_end_date ? new Date(user.trial_end_date) : new Date();
    const daysRemaining = Math.max(0, Math.ceil((trialEnd - now) / (1000 * 60 * 60 * 24)));
    const isExpired = user.account_status === 'paused' || (user.account_status === 'trial' && now > trialEnd);

    // Smart Urgency Launch Offer Logic
    const signupDate = user.created_at ? new Date(user.created_at) : new Date(user.trial_start_date || now);
    const dec15Cutoff = new Date('2026-12-15T23:59:59+05:30');
    const dec25End = new Date('2026-12-25T23:59:59+05:30');

    let launchOffer = null;
    if (now <= dec25End) {
      if (signupDate <= dec15Cutoff) {
        // 3-day personal urgency timer after trial ends
        const timerDeadline = new Date(trialEnd.getTime() + 3 * 24 * 60 * 60 * 1000);
        launchOffer = {
          active: now <= timerDeadline,
          code: 'LAUNCH50',
          discountPercent: 50,
          type: '3_day_urgency',
          deadline: timerDeadline.toISOString(),
          isExpiredTrial: isExpired,
          isUrgent: Math.max(0, timerDeadline - now) <= 24 * 60 * 60 * 1000
        };
      } else {
        // Signup Dec 16 - Dec 25: Fixed deadline Dec 25
        launchOffer = {
          active: now <= dec25End,
          code: 'LAUNCH50',
          discountPercent: 50,
          type: 'fixed_dec25',
          deadline: dec25End.toISOString(),
          isExpiredTrial: isExpired,
          isUrgent: Math.max(0, dec25End - now) <= 24 * 60 * 60 * 1000
        };
      }
    }

    return res.json({
      plan: 'Free Trial',
      planName: 'Free Trial',
      packageType: 'trial',
      status: isExpired ? 'Expired' : (user.account_status === 'paused' ? 'Paused' : 'Trial'),
      price: 0,
      startDate: user.trial_start_date,
      endDate: user.trial_end_date,
      daysRemaining,
      utilityUsed,
      utilityQuota: TRIAL_CAPS.utility,
      marketingUsed,
      marketingQuota: TRIAL_CAPS.marketing,
      hasSetupSupport: Boolean(user.referred_by || user.referred_code || user.referred_onboarding_support),
      referredCode: user.referred_code || null,
      isPaid: false,
      isTrial: !isExpired && user.account_status === 'trial',
      isExpired,
      isHighestPlan: false,
      badgeText: isExpired ? 'Expired' : `Trial (${daysRemaining}d left)`,
      launchOffer,
      loyaltyProgress
    });
  } catch (error) {
    console.error('Active plan error:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET Trial Status
router.get('/trial-status', auth, async (req, res) => {
  try {
    const user = await getOrCreateUser(req.user);
    const userEmail = (user.email || req.user.email || '').toLowerCase();
    const userPhone = (user.phone || req.user.phone || req.user.user_metadata?.phone || '').replace(/\D/g, '');
    const isAdminAccount = 
      (await isUserAdmin(req.user.id, req.user)) ||
      userEmail === 'growthwapi@gmail.com' ||
      userEmail === 'sauravrai8757@gmail.com' ||
      userEmail.includes('growthwapi') ||
      userPhone.endsWith('9122257780');

    if (isAdminAccount) {
      const { utilityUsed, marketingUsed } = await getMonthlyUsage(req.user.id);
      return res.json({
        status: 'active',
        daysRemaining: 99999,
        utilityUsed,
        utilityCap: PLAN_QUOTAS.pro.utility,
        marketingUsed,
        marketingCap: PLAN_QUOTAS.pro.marketing,
        isPaid: true,
        isTrial: false
      });
    }

    const isPaid = await hasActiveSubscription(req.user.id);
    const { utilityUsed, marketingUsed } = await getMonthlyUsage(req.user.id);

    const now = new Date();
    const end = new Date(user.trial_end_date || Date.now());
    let daysRemaining = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    if (daysRemaining < 0) daysRemaining = 0;

    res.json({
      status: isPaid ? 'active' : user.account_status,
      daysRemaining,
      utilityUsed,
      utilityCap: TRIAL_CAPS.utility,
      marketingUsed,
      marketingCap: TRIAL_CAPS.marketing,
      isPaid,
      isTrial: !isPaid && user.account_status === 'trial'
    });
  } catch (error) {
    console.error('Trial status error:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST Pause Check
router.post('/pause-check', auth, async (req, res) => {
  try {
    const user = await getOrCreateUser(req.user);

    if (user.account_status === 'paused') {
      return res.json({ paused: true });
    }

    const now = new Date();
    const trialEnd = new Date(user.trial_end_date);

    if (user.account_status === 'trial' && now > trialEnd) {
      await supabaseAdmin.from('users').update({ account_status: 'paused' }).eq('id', req.user.id);
      return res.json({ paused: true });
    }

    res.json({ paused: false });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
