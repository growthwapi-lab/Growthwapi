const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');
const trialCheck = require('../middleware/trialCheck');
const { supabaseAdmin } = require('../config/supabase');
const { handleIncomingAiReply } = require('../utils/aiAutoReply');

const router = express.Router();

// Helper to resolve WhatsApp credentials for a given user
async function getUserWhatsAppConfig(userId, userEmail) {
  const { data: userProfile } = await supabaseAdmin
    .from('users')
    .select('whatsapp_phone_number_id, whatsapp_waba_id, email, whatsapp_access_token')
    .eq('id', userId)
    .maybeSingle();

  const phoneId = userProfile?.whatsapp_phone_number_id;
  const wabaId = userProfile?.whatsapp_waba_id;
  const accessToken = userProfile?.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN;
  const email = (userProfile?.email || userEmail || '').toLowerCase();

  // 1. If user has connected their own WhatsApp Business account
  if (phoneId) {
    return {
      phoneId,
      wabaId: wabaId || process.env.WHATSAPP_WABA_ID,
      accessToken,
      isConnected: true,
    };
  }

  // 2. Fallback for system admin accounts
  if ((email === 'sauravrai8757@gmail.com' || email === 'growthwapi@gmail.com') && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    return {
      phoneId: process.env.WHATSAPP_PHONE_NUMBER_ID,
      wabaId: process.env.WHATSAPP_WABA_ID,
      accessToken: process.env.WHATSAPP_ACCESS_TOKEN,
      isConnected: true,
      isAdminDefault: true,
    };
  }

  // 3. User has NOT connected WhatsApp
  return {
    phoneId: null,
    wabaId: null,
    accessToken: null,
    isConnected: false,
  };
}

// Send single message
router.post('/send', auth, trialCheck, async (req, res) => {
  const { to, type, template, text } = req.body;
  const user = req.user;

  try {
    const waConfig = await getUserWhatsAppConfig(user.id, user.email);
    if (!waConfig.isConnected) {
      return res.status(400).json({
        error: 'Please connect your WhatsApp Business account first from the Dashboard or Settings to send messages.'
      });
    }

    const waUrl = `https://graph.facebook.com/v18.0/${waConfig.phoneId}/messages`;
    const waHeaders = {
      Authorization: `Bearer ${waConfig.accessToken}`,
      'Content-Type': 'application/json',
    };

    let data = {
      messaging_product: 'whatsapp',
      to: to,
      type: type,
    };

    if (type === 'template') {
      data.template = template;
    } else if (type === 'text') {
      data.text = text;
    } else if (type === 'interactive' && req.body.interactive) {
      data.interactive = req.body.interactive;
    }

    const response = await axios.post(waUrl, data, { headers: waHeaders });
    const waMsgId = response.data?.messages?.[0]?.id || null;

    // Store in DB with Meta Message ID for real-time delivery/read tracking
    const { data: insertedMsg } = await supabaseAdmin.from('messages').insert({
      user_id: user.id,
      wa_account_id: waConfig.wabaId,
      from_number: waConfig.phoneId,
      to_number: to,
      message_type: type,
      direction: 'outbound',
      content: data,
      billing_category: req.body.messageCategory || 'utility',
      status: 'sent',
      whatsapp_message_id: waMsgId,
      sent_at: new Date().toISOString()
    }).select().maybeSingle();

    res.json({ success: true, data: response.data, message: insertedMsg });
  } catch (error) {
    console.error('Send message error:', error.response?.data || error.message);
    res.status(500).json({ error: error.response?.data?.error?.message || 'Failed to send message' });
  }
});

// Send media file (photo, document, audio, video) from Inbox
router.post('/send-media', auth, trialCheck, async (req, res) => {
  const { to, base64, filename, mimeType, caption } = req.body;
  const user = req.user;

  if (!to || !base64) {
    return res.status(400).json({ error: 'Recipient number and media file are required.' });
  }

  try {
    const waConfig = await getUserWhatsAppConfig(user.id, user.email);
    if (!waConfig.isConnected) {
      return res.status(400).json({
        error: 'Please connect your WhatsApp Business account first from Dashboard or Settings.'
      });
    }

    // 1. Convert base64 data to buffer
    const base64Data = base64.includes('base64,') ? base64.split('base64,')[1] : base64;
    const buffer = Buffer.from(base64Data, 'base64');
    const safeMime = mimeType || 'image/jpeg';
    const safeFilename = filename || (safeMime.startsWith('image/') ? 'photo.jpg' : 'file.pdf');

    // 2. Upload to Meta Cloud API Media endpoint
    const formData = new FormData();
    formData.append('messaging_product', 'whatsapp');
    formData.append('file', new Blob([buffer], { type: safeMime }), safeFilename);
    formData.append('type', safeMime);

    const uploadRes = await axios.post(
      `https://graph.facebook.com/v18.0/${waConfig.phoneId}/media`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${waConfig.accessToken}`,
        }
      }
    );

    const mediaId = uploadRes.data?.id;
    if (!mediaId) {
      throw new Error('Failed to obtain media ID from Meta.');
    }

    // 3. Determine WhatsApp media type
    let waType = 'document';
    if (safeMime.startsWith('image/')) waType = 'image';
    else if (safeMime.startsWith('audio/')) waType = 'audio';
    else if (safeMime.startsWith('video/')) waType = 'video';

    const mediaPayload = {
      messaging_product: 'whatsapp',
      to: to.trim().replace(/[\+\s\-]/g, ''),
      type: waType,
      [waType]: {
        id: mediaId,
        ...(caption ? { caption } : {}),
        ...(waType === 'document' ? { filename: safeFilename } : {})
      }
    };

    // 4. Send message with uploaded media ID
    const sendRes = await axios.post(
      `https://graph.facebook.com/v18.0/${waConfig.phoneId}/messages`,
      mediaPayload,
      {
        headers: {
          Authorization: `Bearer ${waConfig.accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const waMsgId = sendRes.data?.messages?.[0]?.id || null;

    // 5. Store in Supabase
    const { data: insertedMsg } = await supabaseAdmin.from('messages').insert({
      user_id: user.id,
      wa_account_id: waConfig.wabaId,
      from_number: waConfig.phoneId,
      to_number: to,
      message_type: waType,
      direction: 'outbound',
      content: mediaPayload,
      billing_category: 'utility',
      status: 'sent',
      whatsapp_message_id: waMsgId,
      sent_at: new Date().toISOString()
    }).select().maybeSingle();

    res.json({ success: true, mediaId, message: insertedMsg });
  } catch (error) {
    console.error('Send media error:', error.response?.data || error.message);
    res.status(500).json({ error: error.response?.data?.error?.message || error.message || 'Failed to send media file.' });
  }
});

// Proxy media from Meta (photos, audio, documents received in WhatsApp)
router.get('/media-proxy/:mediaId', async (req, res) => {
  try {
    const { mediaId } = req.params;
    if (!mediaId) return res.status(400).send('Missing mediaId');

    let token = process.env.WHATSAPP_ACCESS_TOKEN;
    if (!token) {
      const { data: userRow } = await supabaseAdmin
        .from('users')
        .select('whatsapp_access_token')
        .not('whatsapp_access_token', 'is', null)
        .limit(1)
        .maybeSingle();
      token = userRow?.whatsapp_access_token;
    }

    if (!token) {
      return res.status(500).send('WhatsApp access token not configured');
    }

    // 1. Get binary URL from Meta Graph API
    const metaRes = await axios.get(`https://graph.facebook.com/v18.0/${mediaId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const mediaUrl = metaRes.data?.url;
    const mimeType = metaRes.data?.mime_type || 'image/jpeg';

    if (!mediaUrl) {
      return res.status(404).send('Media URL not found on Meta');
    }

    // 2. Fetch the binary stream
    const fileRes = await axios.get(mediaUrl, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: 'arraybuffer'
    });

    res.set('Content-Type', mimeType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(Buffer.from(fileRes.data));
  } catch (err) {
    console.error('Media proxy error:', err.response?.data || err.message);
    res.status(500).send('Failed to fetch media file');
  }
});

// Shared broadcast executor used by both immediate and scheduled broadcasts
async function executeBroadcast({ userId, userEmail, body, existingBroadcastId = null }) {
  const { numbers, type, template, text, name, useTemplate, templateName, languageCode, components, variableMappings, headerMedia } = body;

  const waConfig = await getUserWhatsAppConfig(userId, userEmail);
  if (!waConfig.isConnected) {
    const err = new Error('Please connect your WhatsApp Business account first from Dashboard or Settings before sending broadcasts.');
    err.statusCode = 400;
    throw err;
  }

  const msgCategory = (body.messageCategory || 'utility').toLowerCase();

  // Load saved contacts once to personalize {{1}} / {{name}} and check OPTED_OUT status
  const contactNameByDigits = {};
  const contactNameByLast10 = {};
  const optedOutDigits = new Set();
  const optedOutLast10 = new Set();
  try {
    const { data: userContacts } = await supabaseAdmin
      .from('contacts')
      .select('name, phone, tags')
      .eq('user_id', userId);

    (userContacts || []).forEach((c) => {
      const digits = String(c.phone || '').replace(/\D/g, '');
      const cleanName = String(c.name || '').trim();
      if (!digits) return;
      if (cleanName) {
        contactNameByDigits[digits] = cleanName;
        if (digits.length >= 10) {
          contactNameByLast10[digits.slice(-10)] = cleanName;
        }
      }
      if (Array.isArray(c.tags) && c.tags.some((t) => String(t).toUpperCase() === 'OPTED_OUT')) {
        optedOutDigits.add(digits);
        if (digits.length >= 10) optedOutLast10.add(digits.slice(-10));
      }
    });
  } catch (cErr) {
    console.warn('Could not load contacts for broadcast personalization:', cErr.message);
  }

  const resolveContactName = (phoneStr, fallback = 'Customer') => {
    const digits = String(phoneStr || '').replace(/\D/g, '');
    const found =
      contactNameByDigits[digits] ||
      (digits.length >= 10 ? contactNameByLast10[digits.slice(-10)] : null);
    return found || fallback || 'Customer';
  };

  const isOptedOut = (phoneStr) => {
    const digits = String(phoneStr || '').replace(/\D/g, '');
    if (!digits) return false;
    return optedOutDigits.has(digits) || (digits.length >= 10 && optedOutLast10.has(digits.slice(-10)));
  };

  // If template has a media header (image/video/document), resolve link or upload base64 once to Meta
  let resolvedHeaderComponent = null;
  if ((useTemplate || type === 'template') && headerMedia?.type && headerMedia?.url) {
    const hType = String(headerMedia.type).toLowerCase();
    const hUrl = String(headerMedia.url).trim();
    if (['image', 'video', 'document'].includes(hType) && hUrl) {
      if (hUrl.startsWith('data:')) {
        try {
          const mimeMatch = hUrl.match(/^data:([^;]+);base64,/);
          const safeMime = mimeMatch?.[1] || (hType === 'image' ? 'image/jpeg' : hType === 'video' ? 'video/mp4' : 'application/pdf');
          const base64Data = hUrl.split('base64,')[1];
          const buffer = Buffer.from(base64Data, 'base64');
          const safeFilename = hType === 'image' ? 'header.jpg' : hType === 'video' ? 'header.mp4' : 'header.pdf';

          const formData = new FormData();
          formData.append('messaging_product', 'whatsapp');
          formData.append('file', new Blob([buffer], { type: safeMime }), safeFilename);
          formData.append('type', safeMime);

          const uploadRes = await axios.post(
            `https://graph.facebook.com/v18.0/${waConfig.phoneId}/media`,
            formData,
            { headers: { Authorization: `Bearer ${waConfig.accessToken}` } }
          );
          if (uploadRes.data?.id) {
            resolvedHeaderComponent = {
              type: 'header',
              parameters: [{ type: hType, [hType]: { id: uploadRes.data.id } }]
            };
          }
        } catch (mediaErr) {
          console.warn('Broadcast header media upload warning:', mediaErr.response?.data || mediaErr.message);
        }
      } else if (/^https?:\/\//i.test(hUrl)) {
        resolvedHeaderComponent = {
          type: 'header',
          parameters: [{ type: hType, [hType]: { link: hUrl } }]
        };
      }
    }
  }

  const waUrl = `https://graph.facebook.com/v18.0/${waConfig.phoneId}/messages`;
  const waHeaders = {
    Authorization: `Bearer ${waConfig.accessToken}`,
    'Content-Type': 'application/json',
  };

  const results = [];
  let sentCount = 0;
  let failedCount = 0;
  let skippedCount = 0;

  for (const to of numbers) {
    if (msgCategory === 'marketing' && isOptedOut(to)) {
      results.push({ number: to, success: false, skipped: true, error: 'Skipped: Contact opted out (STOP)' });
      skippedCount++;
      continue;
    }

    try {
      let data = {
        messaging_product: 'whatsapp',
        to: to,
      };

      if (useTemplate || type === 'template') {
        let finalComponents = Array.isArray(components) ? [...components] : [];

        if (resolvedHeaderComponent) {
          finalComponents = [
            resolvedHeaderComponent,
            ...finalComponents.filter((c) => c.type !== 'header')
          ];
        }

        if (variableMappings && typeof variableMappings === 'object') {
          const sortedKeys = Object.keys(variableMappings).sort((a, b) => Number(a) - Number(b));
          if (sortedKeys.length > 0) {
            const parameters = sortedKeys.map((k) => {
              const cfg = variableMappings[k] || {};
              const val = cfg.mode === 'contact_name'
                ? resolveContactName(to, cfg.fallback || 'Customer')
                : String(cfg.value || '').trim();
              return { type: 'text', text: val || cfg.fallback || 'Customer' };
            });
            finalComponents = [
              ...finalComponents.filter((c) => c.type !== 'body'),
              { type: 'body', parameters }
            ];
          }
        }

        data.type = 'template';
        data.template = template || {
          name: templateName,
          language: { code: languageCode || 'en_US' },
          ...(finalComponents.length > 0 ? { components: finalComponents } : {})
        };
      } else {
        data.type = 'text';
        const rawBody = typeof text === 'string' ? text : (text?.body || '');
        const personalizedBody = rawBody.includes('{{name}}')
          ? rawBody.replace(/\{\{name\}\}/g, resolveContactName(to, 'Customer'))
          : rawBody;
        data.text = typeof text === 'object' && text !== null ? { ...text, body: personalizedBody } : { body: personalizedBody };
      }

      const response = await axios.post(waUrl, data, { headers: waHeaders });
      const waMsgId = response.data?.messages?.[0]?.id || null;

      await supabaseAdmin.from('messages').insert({
        user_id: userId,
        wa_account_id: waConfig.wabaId,
        from_number: waConfig.phoneId,
        to_number: to,
        message_type: data.type,
        direction: 'outbound',
        content: data,
        billing_category: body.messageCategory || 'utility',
        status: 'sent',
        whatsapp_message_id: waMsgId,
        sent_at: new Date().toISOString()
      });

      results.push({ number: to, success: true, data: response.data });
      sentCount++;
    } catch (error) {
      results.push({ number: to, success: false, error: error.response?.data || error.message });
      failedCount++;
    }

    // Periodically persist live progress for large queued broadcasts
    if (existingBroadcastId && (sentCount + failedCount) % 20 === 0) {
      try {
        await supabaseAdmin
          .from('broadcasts')
          .update({ sent_count: sentCount, failed_count: failedCount })
          .eq('id', existingBroadcastId);
      } catch {}
    }
  }

  // Save or update campaign in broadcasts table
  try {
    if (existingBroadcastId) {
      await supabaseAdmin
        .from('broadcasts')
        .update({
          sent_count: sentCount,
          failed_count: failedCount,
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', existingBroadcastId);
    } else {
      await supabaseAdmin.from('broadcasts').insert({
        user_id: userId,
        name: name || `Broadcast - ${new Date().toLocaleDateString()}`,
        message_text: useTemplate ? `Template: ${templateName}` : (typeof text === 'string' ? text : (text?.body || 'Template message')),
        message_type: body.messageCategory || 'utility',
        recipient_count: numbers.length,
        sent_count: sentCount,
        failed_count: failedCount,
        status: 'completed',
        completed_at: new Date().toISOString()
      });
    }
  } catch (err) {
    console.warn('Failed to log broadcast record:', err.message);
  }

  return { results, sentCount, failedCount, skippedCount };
}

// Broadcast (Supports immediate send + Scheduled future send)
router.post('/broadcast', auth, trialCheck, async (req, res) => {
  const { numbers, scheduledAt, name, useTemplate, templateName, text } = req.body;

  if (!Array.isArray(numbers) || numbers.length === 0) {
    return res.status(400).json({ error: 'At least one recipient number is required.' });
  }

  // Schedule for future execution if scheduledAt is in the future
  if (scheduledAt) {
    const schedDate = new Date(scheduledAt);
    if (isNaN(schedDate.getTime()) || schedDate.getTime() <= Date.now() + 30 * 1000) {
      return res.status(400).json({ error: 'Please choose a scheduled time at least 1 minute in the future.' });
    }
    try {
      const { data: scheduledRow, error } = await supabaseAdmin
        .from('broadcasts')
        .insert({
          user_id: req.user.id,
          name: name || `Scheduled - ${schedDate.toLocaleString()}`,
          message_text: useTemplate ? `Template: ${templateName}` : (typeof text === 'string' ? text : (text?.body || 'Template message')),
          message_type: req.body.messageCategory || 'utility',
          recipient_count: numbers.length,
          sent_count: 0,
          failed_count: 0,
          status: 'scheduled',
          scheduled_at: schedDate.toISOString(),
          payload: req.body
        })
        .select()
        .single();

      if (error) throw error;
      return res.json({ success: true, scheduled: true, scheduledAt: schedDate.toISOString(), broadcast: scheduledRow });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Failed to schedule broadcast. Run step5_migrations.sql in Supabase.' });
    }
  }

  // Large campaigns (> 25 recipients) run in background queue to prevent HTTP timeouts
  if (numbers.length > 25 || req.body.background === true) {
    try {
      const waConfig = await getUserWhatsAppConfig(req.user.id, req.user.email);
      if (!waConfig.isConnected) {
        return res.status(400).json({ error: 'Please connect your WhatsApp Business account first from Dashboard or Settings before sending broadcasts.' });
      }

      const { data: queuedRow, error } = await supabaseAdmin
        .from('broadcasts')
        .insert({
          user_id: req.user.id,
          name: name || `Campaign (${numbers.length} contacts)`,
          message_text: useTemplate ? `Template: ${templateName}` : (typeof text === 'string' ? text : (text?.body || 'Template message')),
          message_type: req.body.messageCategory || 'utility',
          recipient_count: numbers.length,
          sent_count: 0,
          failed_count: 0,
          status: 'queued',
          payload: req.body
        })
        .select()
        .single();

      if (error) throw error;

      const userId = req.user.id;
      const userEmail = req.user.email;
      const payloadCopy = req.body;
      setImmediate(async () => {
        try {
          await supabaseAdmin
            .from('broadcasts')
            .update({ status: 'processing' })
            .eq('id', queuedRow.id);
          await executeBroadcast({
            userId,
            userEmail,
            body: payloadCopy,
            existingBroadcastId: queuedRow.id
          });
        } catch (bgErr) {
          console.error('Background broadcast queue error:', bgErr.message);
          await supabaseAdmin
            .from('broadcasts')
            .update({ status: 'failed' })
            .eq('id', queuedRow.id);
        }
      });

      return res.json({
        success: true,
        queued: true,
        broadcast: queuedRow,
        sentCount: 0,
        failedCount: 0,
        skippedCount: 0
      });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Failed to queue broadcast.' });
    }
  }

  try {
    const outcome = await executeBroadcast({
      userId: req.user.id,
      userEmail: req.user.email,
      body: req.body
    });
    res.json(outcome);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
});

// Cancel / Delete a scheduled broadcast
router.delete('/broadcasts/:id', auth, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('broadcasts')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Lightweight background scheduler for due scheduled broadcasts (runs every 30s)
if (!global.__gwBroadcastSchedulerStarted) {
  global.__gwBroadcastSchedulerStarted = true;
  setInterval(async () => {
    try {
      const nowIso = new Date().toISOString();
      const { data: dueJobs, error } = await supabaseAdmin
        .from('broadcasts')
        .select('*')
        .eq('status', 'scheduled')
        .lte('scheduled_at', nowIso)
        .limit(5);

      if (error || !dueJobs || dueJobs.length === 0) return;

      for (const job of dueJobs) {
        // Claim job atomically
        const { data: claimed } = await supabaseAdmin
          .from('broadcasts')
          .update({ status: 'processing' })
          .eq('id', job.id)
          .eq('status', 'scheduled')
          .select()
          .maybeSingle();

        if (!claimed || !job.payload) continue;

        try {
          await executeBroadcast({
            userId: job.user_id,
            userEmail: '',
            body: job.payload,
            existingBroadcastId: job.id
          });
        } catch (execErr) {
          console.error(`Scheduled broadcast ${job.id} failed:`, execErr.message);
          await supabaseAdmin
            .from('broadcasts')
            .update({ status: 'failed' })
            .eq('id', job.id);
        }
      }
    } catch {
      // Silently ignore if scheduled_at column not yet migrated
    }
  }, 30000);
}

// GET user broadcasts
router.get('/broadcasts', auth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('broadcasts')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// TEMPLATE MANAGEMENT ENDPOINTS
// ==========================================

// Helper to parse Meta template components into local format
function parseMetaComponents(components) {
  let header_type = 'none';
  let header_content = null;
  let body_text = '';
  let footer_text = null;
  let buttons = [];

  if (Array.isArray(components)) {
    for (const comp of components) {
      if (comp.type === 'HEADER') {
        header_type = (comp.format || 'text').toLowerCase();
        header_content = comp.text || comp.url || null;
      } else if (comp.type === 'BODY') {
        body_text = comp.text || '';
      } else if (comp.type === 'FOOTER') {
        footer_text = comp.text || null;
      } else if (comp.type === 'BUTTONS' && Array.isArray(comp.buttons)) {
        buttons = comp.buttons;
      }
    }
  }

  return { header_type, header_content, body_text, footer_text, buttons };
}

// 1. GET User Templates from DB
router.get('/templates', auth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('templates')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      // If table doesn't exist yet in Supabase, return empty array gracefully
      return res.json([]);
    }
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper to build Meta template components & submit to a user's own WABA
async function submitTemplateToMeta({ waConfig, userId, templateData }) {
  const { name, category, language, header_type, header_content, body_text, footer_text, buttons, carousel_cards } = templateData;
  const formattedName = String(name || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
  if (!formattedName || !/^[a-z0-9_]+$/.test(formattedName)) {
    const err = new Error('Template name can only contain lowercase letters, numbers, and underscores.');
    err.statusCode = 400;
    throw err;
  }

  const wabaId = waConfig.wabaId;
  const metaUrl = `https://graph.facebook.com/v20.0/${wabaId}/message_templates`;
  const components = [];

  // Header
  if (header_type && header_type !== 'none') {
    if (header_type === 'text') {
      const hText = String(header_content || '').trim();
      if (hText) {
        const headerComp = { type: 'HEADER', format: 'TEXT', text: hText };
        const headerVars = [...hText.matchAll(/\{\{(\d+)\}\}/g)];
        if (headerVars.length > 0) {
          headerComp.example = {
            header_text: headerVars.map((m) => `Sample${m[1]}`)
          };
        }
        components.push(headerComp);
      }
    } else {
      const sampleMediaUrl = header_content || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809';
      components.push({
        type: 'HEADER',
        format: header_type.toUpperCase(), // IMAGE, VIDEO, DOCUMENT
        example: {
          header_handle: [sampleMediaUrl]
        }
      });
    }
  }

  // Body (automatically attach example.body_text when {{1}}, {{2}} variables exist — required by Meta)
  const cleanBody = String(body_text || '').trim();
  const bodyComp = {
    type: 'BODY',
    text: cleanBody
  };
  const bodyVarNums = [...new Set([...cleanBody.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
  if (bodyVarNums.length > 0) {
    bodyComp.example = {
      body_text: [bodyVarNums.map((num) => `Sample Value ${num}`)]
    };
  }
  components.push(bodyComp);

  // Footer
  if (footer_text && String(footer_text).trim()) {
    components.push({
      type: 'FOOTER',
      text: String(footer_text).trim()
    });
  }

  // Buttons
  if (buttons && Array.isArray(buttons) && buttons.length > 0) {
    const formattedButtons = buttons.map((b) => {
      if (b.type === 'QUICK_REPLY') {
        return { type: 'QUICK_REPLY', text: b.text };
      } else if (b.type === 'URL') {
        return { type: 'URL', text: b.text, url: b.url };
      } else if (b.type === 'PHONE_NUMBER') {
        return { type: 'PHONE_NUMBER', text: b.text, phone_number: b.phone_number };
      }
      return b;
    });
    components.push({
      type: 'BUTTONS',
      buttons: formattedButtons
    });
  }

  // Carousel / Multi-Card Component (Meta Marketing Carousel)
  if (Array.isArray(carousel_cards) && carousel_cards.length >= 2) {
    components.push({
      type: 'CAROUSEL',
      cards: carousel_cards.slice(0, 10).map((card) => ({
        components: [
          {
            type: 'HEADER',
            format: 'IMAGE',
            example: {
              header_handle: [card.header_url || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809']
            }
          },
          {
            type: 'BODY',
            text: String(card.body_text || 'Check out this product!').trim()
          },
          ...(card.button_text
            ? [{
                type: 'BUTTONS',
                buttons: [
                  card.button_url
                    ? { type: 'URL', text: String(card.button_text).trim(), url: String(card.button_url).trim() }
                    : { type: 'QUICK_REPLY', text: String(card.button_text).trim() }
                ]
              }]
            : [])
        ]
      }))
    });
  }

  const payload = {
    name: formattedName,
    category: String(category || 'MARKETING').toUpperCase(),
    language: language || 'en_US',
    components
  };

  // Call Meta API using THIS user's resolved access token (falls back to env token only for admin/shared)
  const metaRes = await axios.post(metaUrl, payload, {
    headers: {
      Authorization: `Bearer ${waConfig.accessToken}`,
      'Content-Type': 'application/json'
    }
  });

  const metaTemplateId = metaRes.data.id;
  const metaStatus = metaRes.data.status || 'PENDING';

  // Store or Upsert into Supabase templates table
  const templateRecord = {
    user_id: userId,
    name: formattedName,
    category: payload.category,
    language: payload.language,
    header_type: header_type || 'none',
    header_content: header_content || null,
    body_text: cleanBody,
    footer_text: footer_text ? String(footer_text).trim() : null,
    buttons: Array.isArray(buttons) ? buttons : [],
    meta_template_id: metaTemplateId,
    status: metaStatus,
    rejection_reason: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const { data: savedTemplate, error: dbError } = await supabaseAdmin
    .from('templates')
    .upsert(templateRecord, { onConflict: 'user_id, name' })
    .select()
    .maybeSingle();

  if (dbError) {
    console.warn('Database save warning (template submitted to Meta):', dbError.message);
  }

  return savedTemplate || templateRecord;
}

// 2. CREATE Template and Submit to Meta Graph API
router.post('/templates', auth, async (req, res) => {
  const { name, category, language, header_type, header_content, body_text, footer_text, buttons, carousel_cards } = req.body;

  if (!name || !category || !body_text) {
    return res.status(400).json({ error: 'Template name, category, and body text are required.' });
  }

  try {
    const waConfig = await getUserWhatsAppConfig(req.user.id, req.user.email);
    if (!waConfig.isConnected || !waConfig.wabaId) {
      return res.status(400).json({ error: 'Please connect your WhatsApp Business Account (WABA) before creating templates.' });
    }

    const savedTemplate = await submitTemplateToMeta({
      waConfig,
      userId: req.user.id,
      templateData: { name, category, language, header_type, header_content, body_text, footer_text, buttons, carousel_cards }
    });

    res.json({
      success: true,
      message: '🎉 Template submitted to Meta for approval!',
      template: savedTemplate
    });
  } catch (error) {
    const metaErr = error.response?.data?.error?.message || error.message;
    console.error('Create template Meta error:', error.response?.data || error.message);
    res.status(error.statusCode || 400).json({ error: `Meta Error: ${metaErr}` });
  }
});

// 2b. GET Ready-to-Use Template Library (Active master templates managed by Super Admin)
router.get('/template-library', auth, async (req, res) => {
  try {
    const { data: library, error } = await supabaseAdmin
      .from('template_library')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      // Gracefully return empty list if table hasn't been created yet
      console.warn('template_library fetch warning:', error.message);
      return res.json([]);
    }

    // Attach user's existing submission status if they already used a template
    const { data: userTemplates } = await supabaseAdmin
      .from('templates')
      .select('name, status')
      .eq('user_id', req.user.id);

    const statusByName = {};
    (userTemplates || []).forEach((t) => {
      statusByName[t.name] = t.status;
    });

    const enriched = (library || []).map((tpl) => ({
      ...tpl,
      user_status: statusByName[tpl.name] || null,
    }));

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2c. USE a Library Template (1-Click submit to client's own Meta WABA)
router.post('/template-library/:id/use', auth, async (req, res) => {
  try {
    const waConfig = await getUserWhatsAppConfig(req.user.id, req.user.email);
    if (!waConfig.isConnected || !waConfig.wabaId) {
      return res.status(400).json({ error: 'Please connect your WhatsApp Business Account (WABA) first before using a template.' });
    }

    const { data: libTemplate, error: fetchErr } = await supabaseAdmin
      .from('template_library')
      .select('*')
      .eq('id', req.params.id)
      .eq('is_active', true)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!libTemplate) {
      return res.status(404).json({ error: 'Library template not found or inactive.' });
    }

    const savedTemplate = await submitTemplateToMeta({
      waConfig,
      userId: req.user.id,
      templateData: {
        name: libTemplate.name,
        category: libTemplate.category,
        language: libTemplate.language || 'en_US',
        header_type: libTemplate.header_type || 'none',
        header_content: libTemplate.header_content || '',
        body_text: libTemplate.body_text,
        footer_text: libTemplate.footer_text || '',
        buttons: libTemplate.buttons || [],
      }
    });

    res.json({
      success: true,
      message: '🎉 Template submitted to your Meta WABA for approval!',
      template: savedTemplate,
    });
  } catch (error) {
    const metaErr = error.response?.data?.error?.message || error.message;
    console.error('Use library template error:', error.response?.data || error.message);
    res.status(error.statusCode || 400).json({ error: `Meta Error: ${metaErr}` });
  }
});

// 3. SYNC / IMPORT Templates from Meta WABA
router.post('/templates/sync', auth, async (req, res) => {
  try {
    const waConfig = await getUserWhatsAppConfig(req.user.id, req.user.email);
    if (!waConfig.isConnected || !waConfig.wabaId) {
      return res.status(400).json({ error: 'Please connect your WhatsApp Business Account (WABA) before syncing templates.' });
    }
    const wabaId = waConfig.wabaId;
    const metaUrl = `https://graph.facebook.com/v20.0/${wabaId}/message_templates?limit=100`;

    const metaRes = await axios.get(metaUrl, {
      headers: { Authorization: `Bearer ${waConfig.accessToken}` }
    });

    const metaTemplates = metaRes.data?.data || [];
    const syncedTemplates = [];

    for (const item of metaTemplates) {
      const { header_type, header_content, body_text, footer_text, buttons } = parseMetaComponents(item.components);

      const record = {
        user_id: req.user.id,
        name: item.name,
        category: (item.category || 'MARKETING').toUpperCase(),
        language: item.language || 'en_US',
        header_type,
        header_content,
        body_text: body_text || `Template: ${item.name}`,
        footer_text,
        buttons,
        meta_template_id: item.id,
        status: item.status || 'APPROVED',
        rejection_reason: item.rejected_reason || null,
        updated_at: new Date().toISOString()
      };

      const { data: upserted } = await supabaseAdmin
        .from('templates')
        .upsert(record, { onConflict: 'user_id, name' })
        .select()
        .maybeSingle();

      syncedTemplates.push(upserted || record);
    }

    res.json({
      success: true,
      count: syncedTemplates.length,
      templates: syncedTemplates
    });
  } catch (error) {
    console.error('Sync templates error:', error.response?.data || error.message);
    res.status(500).json({ error: error.response?.data?.error?.message || 'Failed to sync templates from Meta WABA.' });
  }
});

// 4. DELETE Template from Meta & DB
router.delete('/templates/:name', auth, async (req, res) => {
  const templateName = req.params.name;
  try {
    const waConfig = await getUserWhatsAppConfig(req.user.id, req.user.email);
    const wabaId = waConfig.wabaId || process.env.WHATSAPP_WABA_ID;
    const metaUrl = `https://graph.facebook.com/v20.0/${wabaId}/message_templates?name=${templateName}`;

    try {
      await axios.delete(metaUrl, {
        headers: { Authorization: `Bearer ${waConfig.accessToken || process.env.WHATSAPP_ACCESS_TOKEN}` }
      });
    } catch (metaErr) {
      console.warn('Meta delete warning:', metaErr.response?.data || metaErr.message);
    }

    await supabaseAdmin
      .from('templates')
      .delete()
      .eq('user_id', req.user.id)
      .eq('name', templateName);

    res.json({ success: true, message: 'Template deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Webhook verification
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Receive incoming messages & Template Status Webhooks
router.post('/webhook', async (req, res) => {
  try {
    const body = req.body;
    if (body.object) {
      if (body.entry && body.entry[0].changes && body.entry[0].changes[0]) {
        const change = body.entry[0].changes[0];
        const value = change.value;

        // Handle Template Status Update Webhook
        if (change.field === 'message_template_status_update' || value.event) {
          const statusMap = {
            APPROVED: 'APPROVED',
            REJECTED: 'REJECTED',
            PENDING: 'PENDING',
            PAUSED: 'PAUSED',
            DISABLED: 'REJECTED'
          };
          const newStatus = statusMap[value.event || value.status] || value.event || 'APPROVED';
          await supabaseAdmin
            .from('templates')
            .update({
              status: newStatus,
              rejection_reason: value.reason || null,
              updated_at: new Date().toISOString()
            })
            .or(`meta_template_id.eq.${value.message_template_id},name.eq.${value.message_template_name}`);
        }

        // Handle Message Delivery & Read Status Updates from Meta (Single tick, Double tick, Blue tick)
        if (value.statuses && value.statuses[0]) {
          const statusObj = value.statuses[0];
          const waMsgId = statusObj.id;
          const newStatus = statusObj.status; // 'sent', 'delivered', 'read', 'failed'
          if (waMsgId && ['sent', 'delivered', 'read', 'failed'].includes(newStatus)) {
            await supabaseAdmin
              .from('messages')
              .update({ status: newStatus })
              .eq('whatsapp_message_id', waMsgId);
          }
        }

        // Handle incoming messages
        if (value.messages && value.messages[0]) {
          const message = value.messages[0];

          // Deduplicate incoming Meta webhook deliveries by message.id to prevent double replies
          if (!global.__gwProcessedWebhookMsgIds) {
            global.__gwProcessedWebhookMsgIds = new Map();
          }
          if (message.id) {
            const now = Date.now();
            if (global.__gwProcessedWebhookMsgIds.has(message.id)) {
              return res.sendStatus(200);
            }
            global.__gwProcessedWebhookMsgIds.set(message.id, now);
            // Prune entries older than 10 minutes
            if (global.__gwProcessedWebhookMsgIds.size > 500) {
              for (const [k, ts] of global.__gwProcessedWebhookMsgIds.entries()) {
                if (now - ts > 10 * 60 * 1000) global.__gwProcessedWebhookMsgIds.delete(k);
              }
            }
          }

          const toNumber = value.metadata ? value.metadata.display_phone_number : 'unknown';
          const metaPhoneId = value.metadata ? value.metadata.phone_number_id : null;

          // Find the exact user who owns this phone_number_id
          let matchedUser = null;
          if (metaPhoneId) {
            const { data: userByPhone } = await supabaseAdmin
              .from('users')
              .select('id, whatsapp_phone_number_id, whatsapp_waba_id')
              .eq('whatsapp_phone_number_id', metaPhoneId)
              .maybeSingle();
            matchedUser = userByPhone;
          }

          // Fallback to admin if metaPhoneId matches default ENV number
          if (!matchedUser && metaPhoneId === process.env.WHATSAPP_PHONE_NUMBER_ID) {
            const { data: adminUser } = await supabaseAdmin
              .from('users')
              .select('id, whatsapp_phone_number_id, whatsapp_waba_id')
              .eq('email', 'sauravrai8757@gmail.com')
              .maybeSingle();
            matchedUser = adminUser;
          }

          // Last fallback: first user in DB if still unmatched (for initial setup)
          if (!matchedUser) {
            const { data: fallbackUser } = await supabaseAdmin
              .from('users')
              .select('id, whatsapp_phone_number_id, whatsapp_waba_id')
              .limit(1)
              .maybeSingle();
            matchedUser = fallbackUser;
          }

          if (matchedUser) {
            // Also guard against duplicate delivery across server restarts via DB check
            if (message.id) {
              const { data: existingInbound } = await supabaseAdmin
                .from('messages')
                .select('id')
                .eq('whatsapp_message_id', message.id)
                .maybeSingle();
              if (existingInbound) {
                return res.sendStatus(200);
              }
            }

            const sentAtIso = message.timestamp
              ? new Date(parseInt(message.timestamp) * 1000).toISOString()
              : new Date().toISOString();

            const { error: insErr } = await supabaseAdmin.from('messages').insert({
              user_id: matchedUser.id,
              wa_account_id: matchedUser.whatsapp_waba_id || process.env.WHATSAPP_WABA_ID,
              from_number: message.from,
              to_number: toNumber,
              message_type: message.type || 'text',
              direction: 'inbound',
              content: message,
              status: 'delivered',
              whatsapp_message_id: message.id || null,
              sent_at: sentAtIso
            });

            if (insErr) {
              console.error('Failed to insert incoming message into Supabase:', insErr);
            }

            // Auto-save sender's WhatsApp profile name & handle STOP/Unsubscribe opt-out
            const waProfileName = value.contacts?.[0]?.profile?.name?.trim();

            // Capture Click-to-WhatsApp Ads (CTWA) referral attribution if present
            if (message.referral && message.from) {
              try {
                await supabaseAdmin.from('ctwa_leads').insert({
                  user_id: matchedUser.id,
                  phone: message.from,
                  contact_name: waProfileName || null,
                  source_type: message.referral.source_type || 'ad',
                  source_id: message.referral.source_id || null,
                  source_url: message.referral.source_url || null,
                  headline: message.referral.headline || null,
                  body: message.referral.body || null,
                });
              } catch {}
            }
            const incomingBodyText = (
              message.text?.body ||
              message.button?.text ||
              message.interactive?.button_reply?.title ||
              ''
            ).trim().toUpperCase();
            const isOptOutKeyword = ['STOP', 'UNSUBSCRIBE', 'STOP MESSAGES', 'OPT OUT', 'OPTOUT'].includes(incomingBodyText);

            if ((waProfileName || isOptOutKeyword) && message.from) {
              (async () => {
                try {
                  const normalizedFrom = String(message.from).replace(/\D/g, '');
                  const last10 = normalizedFrom.length >= 10 ? normalizedFrom.slice(-10) : normalizedFrom;
                  const { data: existingContacts } = await supabaseAdmin
                    .from('contacts')
                    .select('id, phone, tags')
                    .eq('user_id', matchedUser.id);

                  const existingContact = (existingContacts || []).find(c => {
                    const p = String(c.phone || '').replace(/\D/g, '');
                    return p === normalizedFrom || (last10.length === 10 && p.endsWith(last10));
                  });

                  if (!existingContact) {
                    await supabaseAdmin.from('contacts').insert({
                      user_id: matchedUser.id,
                      name: waProfileName || `Contact ${last10.slice(-4)}`,
                      phone: message.from,
                      tags: isOptOutKeyword ? ['WhatsApp', 'OPTED_OUT'] : ['WhatsApp'],
                    });
                  } else if (isOptOutKeyword) {
                    const currentTags = Array.isArray(existingContact.tags) ? existingContact.tags : [];
                    if (!currentTags.some(t => String(t).toUpperCase() === 'OPTED_OUT')) {
                      await supabaseAdmin
                        .from('contacts')
                        .update({ tags: [...currentTags, 'OPTED_OUT'] })
                        .eq('id', existingContact.id);
                    }
                  }
                } catch (contactErr) {
                  console.warn('Auto-save/opt-out contact warning:', contactErr.message);
                }
              })();
            }

            // Check No-Code Keyword Menu Bot rules first; fall back to AI Auto-Reply if no keyword matches
            let handledByKeyword = false;
            if (incomingBodyText && !isOptOutKeyword) {
              try {
                const { data: kwRules } = await supabaseAdmin
                  .from('keyword_flows')
                  .select('*')
                  .eq('user_id', matchedUser.id)
                  .eq('is_active', true);

                const lowerIncoming = incomingBodyText.toLowerCase();
                const matchedRule = (kwRules || []).find((r) => {
                  const kw = String(r.keyword || '').trim().toLowerCase();
                  if (!kw) return false;
                  return r.match_type === 'exact'
                    ? lowerIncoming === kw
                    : lowerIncoming.includes(kw);
                });

                if (matchedRule && matchedRule.reply_text) {
                  handledByKeyword = true;
                  const waCfg = await getUserWhatsAppConfig(matchedUser.id, '');
                  if (waCfg.isConnected && waCfg.accessToken) {
                    const replyPayload = {
                      messaging_product: 'whatsapp',
                      to: message.from,
                      type: 'text',
                      text: { body: matchedRule.reply_text }
                    };
                    const sendRes = await axios.post(
                      `https://graph.facebook.com/v18.0/${waCfg.phoneId}/messages`,
                      replyPayload,
                      { headers: { Authorization: `Bearer ${waCfg.accessToken}`, 'Content-Type': 'application/json' } }
                    );
                    await supabaseAdmin.from('messages').insert({
                      user_id: matchedUser.id,
                      wa_account_id: waCfg.wabaId,
                      from_number: waCfg.phoneId,
                      to_number: message.from,
                      message_type: 'text',
                      direction: 'outbound',
                      content: replyPayload,
                      billing_category: 'utility',
                      status: 'sent',
                      whatsapp_message_id: sendRes.data?.messages?.[0]?.id || null,
                      sent_at: new Date().toISOString()
                    });
                  }
                }
              } catch (kwErr) {
                console.warn('Keyword flow check warning:', kwErr.message);
              }
            }

            // Non-blocking trigger for AI Agent Auto-Reply (only if not already answered by Keyword Bot)
            if (!handledByKeyword && !isOptOutKeyword) {
              handleIncomingAiReply(matchedUser.id, message, metaPhoneId).catch((err) => {
                console.error('AI Auto-reply background error:', err);
              });
            }
          }
        }
      }
      res.sendStatus(200);
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    console.error('Webhook error:', error);
    res.sendStatus(500);
  }
});

// GET user messages
router.get('/messages', auth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('user_id', req.user.id)
      .order('sent_at', { ascending: false });

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark needs_human as resolved for a phone number or specific message ID
router.patch('/messages/resolve-number', auth, async (req, res) => {
  try {
    const { number } = req.body;
    const { data, error } = await supabaseAdmin
      .from('messages')
      .update({ needs_human: false })
      .eq('user_id', req.user.id)
      .or(`from_number.eq.${number},to_number.eq.${number}`);

    if (error) throw error;
    res.json({ success: true, message: 'Conversation marked as resolved.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/messages/:id/resolve', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('messages')
      .update({ needs_human: false })
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true, message: 'Message marked as resolved.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE single message (text, photo, audio, video, document)
router.delete('/messages/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin
      .from('messages')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true, message: 'Message deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST batch delete selected messages
router.post('/messages/batch-delete', auth, async (req, res) => {
  try {
    const { messageIds } = req.body;
    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      return res.status(400).json({ error: 'No message IDs provided' });
    }

    const { error } = await supabaseAdmin
      .from('messages')
      .delete()
      .eq('user_id', req.user.id)
      .in('id', messageIds);

    if (error) throw error;
    res.json({ success: true, count: messageIds.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE entire conversation with a contact
router.delete('/conversations/:phone', auth, async (req, res) => {
  try {
    const { phone } = req.params;
    const { error } = await supabaseAdmin
      .from('messages')
      .delete()
      .eq('user_id', req.user.id)
      .or(`from_number.eq.${phone},to_number.eq.${phone}`);

    if (error) throw error;
    res.json({ success: true, message: 'Conversation deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// GET analytics summary
router.get('/analytics', auth, async (req, res) => {
  try {
    const { data: messages, error } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('user_id', req.user.id);

    if (error) throw error;

    const outboundMsgs = (messages || []).filter(m => m.direction === 'outbound');
    const totalSent = outboundMsgs.length;
    const delivered = outboundMsgs.filter(m => m.status === 'delivered' || m.status === 'sent' || m.status === 'read').length;
    const readCount = outboundMsgs.filter(m => m.status === 'read').length;
    const inboundReplies = (messages || []).filter(m => m.direction === 'inbound').length;

    const utilityCount = outboundMsgs.filter(m => m.billing_category === 'utility').length;
    const marketingCount = outboundMsgs.filter(m => m.billing_category === 'marketing').length;

    res.json({
      totalSent,
      delivered,
      readRate: totalSent > 0 ? Math.round((readCount / totalSent) * 100) : 0,
      replyRate: totalSent > 0 ? Math.round((inboundReplies / totalSent) * 100) : 0,
      utilityCount,
      marketingCount,
      totalMessages: totalSent
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Embedded Signup Callback
router.post('/embedded-signup-callback', auth, async (req, res) => {
  const { code, waba_id, phone_number_id } = req.body;
  const user = req.user;

  try {
    // 1. Fetch existing user record so we don't accidentally overwrite with null
    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('whatsapp_phone_number_id, whatsapp_waba_id, whatsapp_display_phone')
      .eq('id', user.id)
      .maybeSingle();

    const incomingPhoneId = (phone_number_id && String(phone_number_id).trim()) || null;
    const incomingWabaId = (waba_id && String(waba_id).trim()) || null;
    const phoneIdChanged = Boolean(incomingPhoneId && incomingPhoneId !== existingUser?.whatsapp_phone_number_id);

    let finalPhoneId = incomingPhoneId || existingUser?.whatsapp_phone_number_id || null;
    let finalWabaId = incomingWabaId || existingUser?.whatsapp_waba_id || null;
    // Never keep stale old display phone when a new Phone Number ID is connected
    let displayPhoneNumber = phoneIdChanged ? '' : (existingUser?.whatsapp_display_phone || '');
    let userToken = null;

    // 2. Exchange code for user access token if code was returned
    if (code) {
      try {
        const tokenRes = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
          params: {
            client_id: process.env.WHATSAPP_APP_ID || '1206845112011971',
            client_secret: process.env.WHATSAPP_APP_SECRET || '',
            code: code,
          }
        });
        userToken = tokenRes.data.access_token;

        if (userToken && !finalWabaId) {
          const debugRes = await axios.get('https://graph.facebook.com/v18.0/debug_token', {
            params: { input_token: userToken, access_token: userToken }
          });
          const targetIds = debugRes.data.data?.target_ids || [];
          if (targetIds.length > 0) finalWabaId = targetIds[0];
        }
      } catch (err) {
        console.warn('Token exchange warning (continuing with returned IDs):', err.response?.data || err.message);
      }
    }

    // 3. If we have WABA ID but no phone ID, auto-fetch phone numbers from WABA
    const tokenToUse = userToken || process.env.WHATSAPP_ACCESS_TOKEN;
    if (finalWabaId && !finalPhoneId && tokenToUse) {
      try {
        const phoneListRes = await axios.get(`https://graph.facebook.com/v18.0/${finalWabaId}/phone_numbers`, {
          headers: { Authorization: `Bearer ${tokenToUse}` }
        });
        const phones = phoneListRes.data?.data || [];
        if (phones.length > 0) {
          finalPhoneId = phones[0].id;
          displayPhoneNumber = phones[0].display_phone_number || '';
        }
      } catch (phoneErr) {
        console.warn('Could not auto-fetch phone numbers from WABA:', phoneErr.response?.data || phoneErr.message);
      }
    }

    // 4. If we have phoneId but missing display phone number, fetch display phone
    if (finalPhoneId && !displayPhoneNumber && tokenToUse) {
      try {
        const phoneRes = await axios.get(`https://graph.facebook.com/v18.0/${finalPhoneId}`, {
          headers: { Authorization: `Bearer ${tokenToUse}` }
        });
        displayPhoneNumber = phoneRes.data.display_phone_number || '';
      } catch (e) {
        // ignore
      }
    }

    // 5. Ensure at least one valid credential is found before updating
    if (!finalPhoneId && !finalWabaId) {
      return res.status(400).json({
        error: 'Could not retrieve WhatsApp Phone Number ID or WABA ID from Meta. Please enter them manually in Settings.'
      });
    }

    // Build update payload
    const updatePayload = {
      whatsapp_phone_number_id: finalPhoneId || null,
      whatsapp_waba_id: finalWabaId || null,
      updated_at: new Date().toISOString(),
    };

    // First attempt includes display phone (explicitly clear stale phone if phone ID changed); fallback without it
    let updatedUser;
    {
      const firstPayload = displayPhoneNumber
        ? { ...updatePayload, whatsapp_display_phone: displayPhoneNumber }
        : phoneIdChanged
          ? { ...updatePayload, whatsapp_display_phone: null }
          : updatePayload;

      const { data, error } = await supabaseAdmin
        .from('users')
        .update(firstPayload)
        .eq('id', user.id)
        .select()
        .single();

      if (error && (displayPhoneNumber || phoneIdChanged)) {
        // Retry without the optional column
        console.warn('Retrying update without whatsapp_display_phone:', error.message);
        const { data: data2, error: error2 } = await supabaseAdmin
          .from('users')
          .update(updatePayload)
          .eq('id', user.id)
          .select()
          .single();
        if (error2) throw error2;
        updatedUser = data2;
      } else {
        if (error) throw error;
        updatedUser = data;
      }
    }

    res.json({
      success: true,
      message: 'WhatsApp Business account connected successfully!',
      user: updatedUser
    });
  } catch (error) {
    console.error('Embedded signup callback error:', error);
    res.status(500).json({ error: error.message || 'Failed to complete Embedded Signup connection' });
  }
});

// ==========================================
// KEYWORD & MENU BOT FLOWS (NO-CODE)
// ==========================================
router.get('/keyword-flows', auth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('keyword_flows')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.json([]);
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/keyword-flows', auth, async (req, res) => {
  const { keyword, match_type, reply_text } = req.body;
  if (!keyword || !reply_text) {
    return res.status(400).json({ error: 'Trigger keyword and reply text are required.' });
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('keyword_flows')
      .insert({
        user_id: req.user.id,
        keyword: String(keyword).trim(),
        match_type: match_type === 'exact' ? 'exact' : 'contains',
        reply_text: String(reply_text).trim(),
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, rule: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/keyword-flows/:id', auth, async (req, res) => {
  try {
    const { is_active, keyword, match_type, reply_text } = req.body;
    const updatePayload = { updated_at: new Date().toISOString() };
    if (is_active !== undefined) updatePayload.is_active = Boolean(is_active);
    if (keyword !== undefined) updatePayload.keyword = String(keyword).trim();
    if (match_type !== undefined) updatePayload.match_type = match_type === 'exact' ? 'exact' : 'contains';
    if (reply_text !== undefined) updatePayload.reply_text = String(reply_text).trim();

    const { data, error } = await supabaseAdmin
      .from('keyword_flows')
      .update(updatePayload)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, rule: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/keyword-flows/:id', auth, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('keyword_flows')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// CRM: AGENT CHAT ASSIGNMENT & INTERNAL TEAM NOTES
// ============================================================================
router.get('/conversation-meta', auth, async (req, res) => {
  try {
    const [assignRes, notesRes] = await Promise.all([
      supabaseAdmin
        .from('conversation_metadata')
        .select('*')
        .eq('user_id', req.user.id),
      supabaseAdmin
        .from('internal_notes')
        .select('*')
        .eq('user_id', req.user.id)
        .order('created_at', { ascending: false }),
    ]);

    res.json({
      assignments: assignRes.error ? [] : (assignRes.data || []),
      notes: notesRes.error ? [] : (notesRes.data || []),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/conversation-meta/assign', auth, async (req, res) => {
  const { phone, assigned_to, assigned_name } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone number is required.' });

  try {
    const cleanPhone = String(phone).trim();
    const { data, error } = await supabaseAdmin
      .from('conversation_metadata')
      .upsert({
        user_id: req.user.id,
        phone: cleanPhone,
        assigned_to: assigned_to || null,
        assigned_name: assigned_name || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,phone' })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, assignment: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/conversation-meta/notes', auth, async (req, res) => {
  const { phone, note } = req.body;
  if (!phone || !note || !String(note).trim()) {
    return res.status(400).json({ error: 'Phone and note text are required.' });
  }

  try {
    const authorName = req.user.user_metadata?.name || req.user.user_metadata?.full_name || req.user.email?.split('@')[0] || 'Team Member';
    const { data, error } = await supabaseAdmin
      .from('internal_notes')
      .insert({
        user_id: req.user.id,
        phone: String(phone).trim(),
        author_name: authorName,
        author_email: req.user.email || '',
        note: String(note).trim(),
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, note: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/conversation-meta/notes/:id', auth, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('internal_notes')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// DRIP / AUTOMATED FOLLOW-UP SEQUENCES + 60s BACKGROUND RUNNER
// ============================================================================
router.get('/drip-sequences', auth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('drip_sequences')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.json([]);
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/drip-sequences', auth, async (req, res) => {
  const { name, trigger_tag, steps } = req.body;
  if (!name || !Array.isArray(steps) || steps.length === 0) {
    return res.status(400).json({ error: 'Sequence name and at least one follow-up step are required.' });
  }

  const sanitizedSteps = steps
    .map((s) => ({
      delay_hours: Math.max(0, Number(s.delay_hours) || 0),
      message_text: String(s.message_text || '').trim(),
    }))
    .filter((s) => s.message_text.length > 0);

  if (sanitizedSteps.length === 0) {
    return res.status(400).json({ error: 'Each step must have a non-empty message.' });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('drip_sequences')
      .insert({
        user_id: req.user.id,
        name: String(name).trim(),
        trigger_tag: trigger_tag ? String(trigger_tag).trim() : null,
        steps: sanitizedSteps,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, sequence: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/drip-sequences/:id', auth, async (req, res) => {
  try {
    const updatePayload = { updated_at: new Date().toISOString() };
    if (req.body.is_active !== undefined) updatePayload.is_active = Boolean(req.body.is_active);
    if (req.body.name !== undefined) updatePayload.name = String(req.body.name).trim();

    const { data, error } = await supabaseAdmin
      .from('drip_sequences')
      .update(updatePayload)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, sequence: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/drip-sequences/:id', auth, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('drip_sequences')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/drip-sequences/:id/enroll', auth, async (req, res) => {
  try {
    const { data: seq, error: seqErr } = await supabaseAdmin
      .from('drip_sequences')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (seqErr || !seq) return res.status(404).json({ error: 'Drip sequence not found.' });

    const steps = Array.isArray(seq.steps) ? seq.steps : [];
    if (steps.length === 0) return res.status(400).json({ error: 'Sequence has no steps.' });

    let targets = [];
    if (Array.isArray(req.body.phones) && req.body.phones.length > 0) {
      targets = req.body.phones
        .map((p) => {
          let clean = String(p).trim().replace(/[\s\-\(\)\+]/g, '');
          if (clean.length === 10) clean = '91' + clean;
          return { phone: clean, name: 'Customer' };
        })
        .filter((t) => t.phone.length >= 8);
    } else if (req.body.tag) {
      const { data: tagContacts } = await supabaseAdmin
        .from('contacts')
        .select('name, phone, tags')
        .eq('user_id', req.user.id)
        .contains('tags', [String(req.body.tag).trim()]);

      targets = (tagContacts || []).map((c) => ({
        phone: String(c.phone).replace(/\D/g, ''),
        name: c.name || 'Customer',
      }));
    }

    if (targets.length === 0) {
      return res.status(400).json({ error: 'No valid contacts found to enroll.' });
    }

    const firstDelayHours = Math.max(0, Number(steps[0]?.delay_hours) || 0);
    const nextRun = new Date(Date.now() + firstDelayHours * 3600 * 1000).toISOString();

    const rows = targets.map((t) => ({
      user_id: req.user.id,
      sequence_id: seq.id,
      phone: t.phone,
      contact_name: t.name,
      current_step: 0,
      next_run_at: nextRun,
      status: 'active',
    }));

    const { error: enrollErr } = await supabaseAdmin
      .from('drip_enrollments')
      .upsert(rows, { onConflict: 'sequence_id,phone' });

    if (enrollErr) throw enrollErr;
    res.json({ success: true, enrolledCount: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

if (!global.__gwDripRunnerStarted) {
  global.__gwDripRunnerStarted = true;
  setInterval(async () => {
    try {
      const nowIso = new Date().toISOString();
      const { data: dueEnrollments, error } = await supabaseAdmin
        .from('drip_enrollments')
        .select('*, drip_sequences(id, is_active, steps)')
        .eq('status', 'active')
        .lte('next_run_at', nowIso)
        .limit(20);

      if (error || !dueEnrollments || dueEnrollments.length === 0) return;

      for (const enr of dueEnrollments) {
        const seq = enr.drip_sequences;
        if (!seq || !seq.is_active || !Array.isArray(seq.steps)) continue;

        const stepIdx = enr.current_step || 0;
        const step = seq.steps[stepIdx];
        if (!step) {
          await supabaseAdmin
            .from('drip_enrollments')
            .update({ status: 'completed', updated_at: nowIso })
            .eq('id', enr.id);
          continue;
        }

        try {
          const waConfig = await getUserWhatsAppConfig(enr.user_id, '');
          if (waConfig.isConnected) {
            const msgText = String(step.message_text || '').replace(
              /\{\{name\}\}/g,
              enr.contact_name || 'Customer'
            );
            const payload = {
              messaging_product: 'whatsapp',
              to: enr.phone,
              type: 'text',
              text: { body: msgText },
            };
            const sendRes = await axios.post(
              `https://graph.facebook.com/v18.0/${waConfig.phoneId}/messages`,
              payload,
              { headers: { Authorization: `Bearer ${waConfig.accessToken}`, 'Content-Type': 'application/json' } }
            );
            await supabaseAdmin.from('messages').insert({
              user_id: enr.user_id,
              wa_account_id: waConfig.wabaId,
              from_number: waConfig.phoneId,
              to_number: enr.phone,
              message_type: 'text',
              direction: 'outbound',
              content: payload,
              billing_category: 'utility',
              status: 'sent',
              whatsapp_message_id: sendRes.data?.messages?.[0]?.id || null,
              sent_at: new Date().toISOString(),
            });
          }

          const nextStepIdx = stepIdx + 1;
          if (nextStepIdx >= seq.steps.length) {
            await supabaseAdmin
              .from('drip_enrollments')
              .update({ current_step: nextStepIdx, status: 'completed', updated_at: new Date().toISOString() })
              .eq('id', enr.id);
          } else {
            const nextDelay = Math.max(0, Number(seq.steps[nextStepIdx]?.delay_hours) || 24);
            const nextRun = new Date(Date.now() + nextDelay * 3600 * 1000).toISOString();
            await supabaseAdmin
              .from('drip_enrollments')
              .update({ current_step: nextStepIdx, next_run_at: nextRun, updated_at: new Date().toISOString() })
              .eq('id', enr.id);
          }
        } catch (stepErr) {
          console.error('Drip step execution error:', stepErr.response?.data || stepErr.message);
        }
      }
    } catch {
      // Silent if drip tables not migrated yet
    }
  }, 60 * 1000);
}

// ============================================================================
// META WHATSAPP FLOWS & PRODUCT CATALOG DISCOVERY
// ============================================================================
router.get('/flows', auth, async (req, res) => {
  try {
    const waConfig = await getUserWhatsAppConfig(req.user.id, req.user.email);
    if (!waConfig.isConnected || !waConfig.wabaId) return res.json([]);
    const metaRes = await axios.get(`https://graph.facebook.com/v20.0/${waConfig.wabaId}/flows`, {
      headers: { Authorization: `Bearer ${waConfig.accessToken}` },
    });
    res.json(metaRes.data?.data || []);
  } catch (err) {
    res.json([]);
  }
});

router.get('/catalogs', auth, async (req, res) => {
  try {
    const waConfig = await getUserWhatsAppConfig(req.user.id, req.user.email);
    if (!waConfig.isConnected || !waConfig.wabaId) return res.json([]);
    const metaRes = await axios.get(`https://graph.facebook.com/v20.0/${waConfig.wabaId}/product_catalogs`, {
      headers: { Authorization: `Bearer ${waConfig.accessToken}` },
    });
    res.json(metaRes.data?.data || []);
  } catch (err) {
    res.json([]);
  }
});

module.exports = router;
