-- Growthwapi Ready-Made Template Library (52 Industry Templates)
-- Run in Supabase Dashboard -> SQL Editor

create table if not exists public.template_library (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  title text not null,
  category text not null default 'UTILITY' check (category in ('MARKETING', 'UTILITY', 'AUTHENTICATION')),
  business_type text not null default 'General',
  language text not null default 'en_US',
  header_type text not null default 'none',
  header_content text,
  body_text text not null,
  footer_text text,
  buttons jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.template_library enable row level security;

insert into public.template_library (name, title, category, business_type, language, header_type, header_content, body_text, footer_text, buttons)
values
-- E-COMMERCE (7)
('gw_ecom_order_confirmed', 'Order Confirmation', 'UTILITY', 'E-commerce', 'en_US', 'text', 'Order Confirmed', 'Hi {{1}}, your order {{2}} of {{3}} has been confirmed! We are packing your items and will share tracking details soon.', 'Thank you for shopping with us', '[{"type":"QUICK_REPLY","text":"Track Order"}]'::jsonb),
('gw_ecom_order_shipped', 'Shipping & Tracking Update', 'UTILITY', 'E-commerce', 'en_US', 'text', 'Order Dispatched', 'Great news {{1}}! Your order {{2}} has been shipped via {{3}}. Tracking ID: {{4}}. Expected delivery by {{5}}.', 'Reply for delivery support', '[{"type":"QUICK_REPLY","text":"Need Help"}]'::jsonb),
('gw_ecom_cod_verify', 'COD Order Verification', 'UTILITY', 'E-commerce', 'en_US', 'text', 'Confirm Cash on Delivery', 'Hi {{1}}, please confirm your Cash on Delivery order {{2}} of {{3}} for dispatch. Tap below to confirm or cancel.', 'Quick confirmation speeds up delivery', '[{"type":"QUICK_REPLY","text":"Confirm Order"},{"type":"QUICK_REPLY","text":"Cancel Order"}]'::jsonb),
('gw_ecom_abandoned_cart', 'Abandoned Cart Recovery', 'MARKETING', 'E-commerce', 'en_US', 'text', 'You Left Something Behind', 'Hey {{1}}, items in your cart at {{2}} are waiting! Complete your order today and use code {{3}} for {{4}} OFF.', 'Reply STOP to opt out', '[{"type":"QUICK_REPLY","text":"Complete Order"}]'::jsonb),
('gw_ecom_flash_sale', 'Flash Sale Alert', 'MARKETING', 'E-commerce', 'en_US', 'text', '24-Hour Flash Sale Live', 'Hello {{1}}, our biggest sale at {{2}} is LIVE! Enjoy up to {{3}} OFF on bestsellers until {{4}}. Limited stock available.', 'Reply STOP to unsubscribe', '[{"type":"QUICK_REPLY","text":"Shop Sale"},{"type":"QUICK_REPLY","text":"STOP"}]'::jsonb),
('gw_ecom_delivered_feedback', 'Delivery & Review Request', 'UTILITY', 'E-commerce', 'en_US', 'text', 'Order Delivered', 'Hi {{1}}, your order {{2}} has been delivered! We hope you love it. How would you rate your experience with {{3}}?', 'Your feedback means a lot', '[{"type":"QUICK_REPLY","text":"5 Stars"},{"type":"QUICK_REPLY","text":"Report Issue"}]'::jsonb),
('gw_ecom_back_in_stock', 'Back In Stock Alert', 'MARKETING', 'E-commerce', 'en_US', 'text', 'Back In Stock!', 'Hi {{1}}, good news! {{2}} is back in stock at {{3}}. Grab yours before it sells out again.', 'Reply STOP to opt out', '[{"type":"QUICK_REPLY","text":"Buy Now"}]'::jsonb),

-- EDUCATION (5)
('gw_edu_demo_class', 'Live Demo Class Reminder', 'UTILITY', 'Education', 'en_US', 'text', 'Demo Class Starting Soon', 'Hello {{1}}, your free demo class for {{2}} with {{3}} is scheduled on {{4}} at {{5}}. Be ready 5 minutes early!', 'Reply if you need the joining link', '[{"type":"QUICK_REPLY","text":"I Will Attend"},{"type":"QUICK_REPLY","text":"Reschedule"}]'::jsonb),
('gw_edu_admission_open', 'New Batch Admission Open', 'MARKETING', 'Education', 'en_US', 'text', 'Admissions Open', 'Hi {{1}}, admissions are now open for {{2}} at {{3}}! Batch starts {{4}}. Enroll before {{5}} for early-bird scholarship.', 'Reply STOP to unsubscribe', '[{"type":"QUICK_REPLY","text":"Get Brochure"},{"type":"QUICK_REPLY","text":"Talk to Counselor"}]'::jsonb),
('gw_edu_fee_reminder', 'Fee Payment Reminder', 'UTILITY', 'Education', 'en_US', 'text', 'Fee Due Notice', 'Dear {{1}}, this is a reminder that the installment of {{2}} for {{3}} is due on {{4}}. Please ignore if already paid.', 'Accounts Team', '[{"type":"QUICK_REPLY","text":"Share Payment Link"}]'::jsonb),
('gw_edu_application_followup', 'Application Drop-off Follow-up', 'UTILITY', 'Education', 'en_US', 'none', null, 'Hi {{1}}, we noticed your application for {{2}} at {{3}} is incomplete. Need help with documents or eligibility?', 'Our team is happy to help', '[{"type":"QUICK_REPLY","text":"Yes, Help Me"},{"type":"QUICK_REPLY","text":"Not Interested"}]'::jsonb),
('gw_edu_exam_schedule', 'Exam & Result Notification', 'UTILITY', 'Education', 'en_US', 'text', 'Important Academic Update', 'Dear {{1}}, the schedule for {{2}} has been published. Exam Date: {{3}}, Reporting Time: {{4}}. Best of luck!', 'Student Support Desk', '[{"type":"QUICK_REPLY","text":"Download Admit Card"}]'::jsonb),

-- HEALTHCARE (5)
('gw_health_appt_confirm', 'Appointment Confirmation', 'UTILITY', 'Healthcare', 'en_US', 'text', 'Appointment Confirmed', 'Hello {{1}}, your appointment with {{2}} at {{3}} is confirmed for {{4}} at {{5}}. Please arrive 10 mins early.', 'Reply below to manage booking', '[{"type":"QUICK_REPLY","text":"Confirm"},{"type":"QUICK_REPLY","text":"Reschedule"}]'::jsonb),
('gw_health_appt_reminder', 'Appointment Reminder (1 Day Prior)', 'UTILITY', 'Healthcare', 'en_US', 'text', 'Appointment Reminder', 'Hi {{1}}, gentle reminder for your visit with {{2}} tomorrow at {{3}}. Location: {{4}}.', 'Clinic Care Team', '[{"type":"QUICK_REPLY","text":"On My Way"}]'::jsonb),
('gw_health_lab_report', 'Lab Report Ready Alert', 'UTILITY', 'Healthcare', 'en_US', 'text', 'Lab Report Ready', 'Dear {{1}}, your diagnostic report for {{2}} (ID: {{3}}) is now ready. Reply below if you want us to send the PDF here.', 'Confidential Patient Update', '[{"type":"QUICK_REPLY","text":"Send Report PDF"}]'::jsonb),
('gw_health_checkup_camp', 'Health Checkup Package Offer', 'MARKETING', 'Healthcare', 'en_US', 'text', 'Full Body Checkup Camp', 'Hello {{1}}, book a comprehensive {{2}} health checkup at {{3}} for just {{4}} (valid until {{5}}). Free doctor consultation included!', 'Reply STOP to unsubscribe', '[{"type":"QUICK_REPLY","text":"Book Checkup"},{"type":"QUICK_REPLY","text":"STOP"}]'::jsonb),
('gw_health_followup', 'Post-Visit Follow-up', 'UTILITY', 'Healthcare', 'en_US', 'none', null, 'Hi {{1}}, checking in after your recent visit with {{2}}. How are you feeling today? Reply if you have any questions about your prescription.', 'We care about your recovery', '[{"type":"QUICK_REPLY","text":"Feeling Better"},{"type":"QUICK_REPLY","text":"Need Doctor Call"}]'::jsonb),

-- EVENTS & WEBINARS (5)
('gw_event_reg_confirm', 'Webinar / Event Registration', 'UTILITY', 'Events & Webinars', 'en_US', 'text', 'Seat Reserved!', 'Hi {{1}}, your seat for "{{2}}" on {{3}} at {{4}} is confirmed! We will send the joining link 30 minutes before we go live.', 'Add to your calendar', '[{"type":"QUICK_REPLY","text":"Get Event Details"}]'::jsonb),
('gw_event_live_reminder', 'Going Live in 30 Mins', 'UTILITY', 'Events & Webinars', 'en_US', 'text', 'Starting in 30 Minutes', 'Hey {{1}}, "{{2}}" with {{3}} starts at {{4}}! Join on time so you do not miss the live Q&A.', 'See you inside', '[{"type":"QUICK_REPLY","text":"Send Joining Link"}]'::jsonb),
('gw_event_invite', 'VIP Webinar Invitation', 'MARKETING', 'Events & Webinars', 'en_US', 'text', 'You Are Invited!', 'Hello {{1}}, join our exclusive live workshop on {{2}} happening on {{3}} at {{4}}. Limited seats available — reserve yours free!', 'Reply STOP to opt out', '[{"type":"QUICK_REPLY","text":"Reserve My Seat"},{"type":"QUICK_REPLY","text":"STOP"}]'::jsonb),
('gw_event_recording', 'Replay & Resources Share', 'UTILITY', 'Events & Webinars', 'en_US', 'text', 'Session Replay Ready', 'Hi {{1}}, thank you for registering for {{2}}! Missed the live session or want the slides? Tap below to get the recording.', 'Available for 48 hours', '[{"type":"QUICK_REPLY","text":"Send Recording"}]'::jsonb),
('gw_event_feedback', 'Post-Event Feedback', 'UTILITY', 'Events & Webinars', 'en_US', 'none', null, 'Hi {{1}}, thanks for attending {{2}}! How useful was the session for you?', 'Takes 5 seconds', '[{"type":"QUICK_REPLY","text":"Very Helpful"},{"type":"QUICK_REPLY","text":"Good"}]'::jsonb),

-- FINANCE (5)
('gw_fin_payment_receipt', 'Payment Receipt Confirmation', 'UTILITY', 'Finance', 'en_US', 'text', 'Payment Received', 'Dear {{1}}, we have received your payment of {{2}} towards {{3}}. Reference ID: {{4}}. Thank you!', 'Automated Transaction Alert', '[{"type":"QUICK_REPLY","text":"Download Receipt"}]'::jsonb),
('gw_fin_emi_reminder', 'EMI / Due Date Reminder', 'UTILITY', 'Finance', 'en_US', 'text', 'Upcoming Payment Reminder', 'Hello {{1}}, your installment of {{2}} for {{3}} is due on {{4}}. Please ensure sufficient balance or pay early to avoid late fees.', 'Ignore if already paid', '[{"type":"QUICK_REPLY","text":"Pay Now"}]'::jsonb),
('gw_fin_kyc_pending', 'KYC / Document Pending', 'UTILITY', 'Finance', 'en_US', 'text', 'Action Required: KYC', 'Hi {{1}}, your {{2}} application is almost complete! Please upload {{3}} to activate your account quickly.', '100% Secure Verification', '[{"type":"QUICK_REPLY","text":"Complete KYC"}]'::jsonb),
('gw_fin_loan_approved', 'Pre-Approved Offer Alert', 'MARKETING', 'Finance', 'en_US', 'text', 'Pre-Approved Limit', 'Hi {{1}}, you are eligible for a pre-approved {{2}} up to {{3}} at low interest rates with {{4}}. Zero hidden charges!', 'Reply STOP to opt out', '[{"type":"QUICK_REPLY","text":"Check Eligibility"},{"type":"QUICK_REPLY","text":"STOP"}]'::jsonb),
('gw_fin_policy_renewal', 'Insurance Policy Renewal', 'UTILITY', 'Finance', 'en_US', 'text', 'Policy Renewal Due', 'Dear {{1}}, your {{2}} policy ({{3}}) expires on {{4}}. Renew now to keep uninterrupted coverage.', 'Instant digital policy copy', '[{"type":"QUICK_REPLY","text":"Renew Policy"}]'::jsonb),

-- TRAVEL (5)
('gw_travel_booking_confirm', 'Hotel / Trip Booking Confirmed', 'UTILITY', 'Travel', 'en_US', 'text', 'Booking Confirmed', 'Hi {{1}}, your booking at {{2}} (Ref: {{3}}) is confirmed! Check-in: {{4}}, Check-out: {{5}}. Have a wonderful stay!', 'Need airport pickup? Reply here', '[{"type":"QUICK_REPLY","text":"View Itinerary"}]'::jsonb),
('gw_travel_checkin_reminder', 'Check-In & Boarding Reminder', 'UTILITY', 'Travel', 'en_US', 'text', 'Ready For Your Trip?', 'Hello {{1}}, your trip to {{2}} is tomorrow! Check-in opens at {{3}}. Carry a valid ID proof for smooth boarding.', '24/7 Travel Desk', '[{"type":"QUICK_REPLY","text":"Get Location Pin"}]'::jsonb),
('gw_travel_holiday_deal', 'Holiday Package Offer', 'MARKETING', 'Travel', 'en_US', 'text', 'Holiday Escape Deal', 'Hi {{1}}, plan your dream getaway to {{2}}! {{3}} packages starting at just {{4}} per person. Book before {{5}}!', 'Reply STOP to unsubscribe', '[{"type":"QUICK_REPLY","text":"Get Itinerary"},{"type":"QUICK_REPLY","text":"STOP"}]'::jsonb),
('gw_travel_itinerary_update', 'Schedule / Gate Update', 'UTILITY', 'Travel', 'en_US', 'text', 'Trip Schedule Update', 'Dear {{1}}, please note an update for your booking {{2}}: new departure/pickup time is {{3}} from {{4}}.', 'Reply for instant assistance', '[{"type":"QUICK_REPLY","text":"Acknowledge"}]'::jsonb),
('gw_travel_review', 'Post-Trip Review', 'UTILITY', 'Travel', 'en_US', 'none', null, 'Welcome back {{1}}! We hope you enjoyed your trip with {{2}}. Could you spare a moment to rate your experience?', 'Thank you for travelling with us', '[{"type":"QUICK_REPLY","text":"Loved It!"},{"type":"QUICK_REPLY","text":"Share Feedback"}]'::jsonb),

-- AUTOMOBILE (5)
('gw_auto_test_drive', 'Test Drive Confirmation', 'UTILITY', 'Automobile', 'en_US', 'text', 'Test Drive Booked', 'Hi {{1}}, your test drive for {{2}} is confirmed on {{3}} at {{4}} at {{5}}. Carry your driving license!', 'See you at the showroom', '[{"type":"QUICK_REPLY","text":"Confirm"},{"type":"QUICK_REPLY","text":"Reschedule"}]'::jsonb),
('gw_auto_service_reminder', 'Vehicle Service Due Reminder', 'UTILITY', 'Automobile', 'en_US', 'text', 'Service Due Alert', 'Hello {{1}}, your {{2}} ({{3}}) is due for periodic servicing on {{4}}. Book a slot for express 90-minute service!', 'Free pickup & drop available', '[{"type":"QUICK_REPLY","text":"Book Service"}]'::jsonb),
('gw_auto_vehicle_ready', 'Vehicle Ready For Delivery', 'UTILITY', 'Automobile', 'en_US', 'text', 'Vehicle Ready', 'Hi {{1}}, servicing for your {{2}} is complete! Total invoice: {{3}}. You can pick up your vehicle anytime before {{4}}.', 'Service Center Team', '[{"type":"QUICK_REPLY","text":"Request Home Drop"}]'::jsonb),
('gw_auto_exchange_offer', 'Festive Exchange & Upgrade Offer', 'MARKETING', 'Automobile', 'en_US', 'text', 'Upgrade Your Ride', 'Hello {{1}}, get up to {{2}} exchange bonus + zero down payment on the new {{3}} at {{4}} this month!', 'Reply STOP to unsubscribe', '[{"type":"QUICK_REPLY","text":"Book Test Drive"},{"type":"QUICK_REPLY","text":"STOP"}]'::jsonb),
('gw_auto_insurance_due', 'Motor Insurance Renewal', 'UTILITY', 'Automobile', 'en_US', 'text', 'Motor Insurance Due', 'Hi {{1}}, insurance for vehicle {{2}} expires on {{3}}. Renew with {{4}} for cashless garage benefits.', 'Instant quote on WhatsApp', '[{"type":"QUICK_REPLY","text":"Get Quote"}]'::jsonb),

-- SALON & SPA (5)
('gw_salon_booking_confirm', 'Salon Appointment Confirmed', 'UTILITY', 'Salon & Spa', 'en_US', 'text', 'Booking Confirmed', 'Hi {{1}}, your {{2}} session at {{3}} is booked for {{4}} at {{5}} with {{6}}. We look forward to pampering you!', 'Reply to reschedule', '[{"type":"QUICK_REPLY","text":"Confirm"},{"type":"QUICK_REPLY","text":"Reschedule"}]'::jsonb),
('gw_salon_weekday_offer', 'Weekday Pamper Discount', 'MARKETING', 'Salon & Spa', 'en_US', 'text', 'Weekday Glow Offer', 'Hey {{1}}, treat yourself! Enjoy {{2}} OFF on {{3}} every Tue-Thu at {{4}}. Valid until {{5}}.', 'Reply STOP to opt out', '[{"type":"QUICK_REPLY","text":"Book Slot"},{"type":"QUICK_REPLY","text":"STOP"}]'::jsonb),
('gw_salon_membership', 'VIP Membership Renewal', 'MARKETING', 'Salon & Spa', 'en_US', 'text', 'VIP Salon Perks', 'Hi {{1}}, unlock {{2}} FREE services + flat {{3}} OFF all year with {{4}} VIP Membership!', 'Reply STOP to unsubscribe', '[{"type":"QUICK_REPLY","text":"Know More"}]'::jsonb),
('gw_salon_revisit', 'Monthly Grooming Reminder', 'MARKETING', 'Salon & Spa', 'en_US', 'none', null, 'Hi {{1}}, it has been a while since your last visit to {{2}}! Ready for a fresh haircut or relaxing spa?', 'Reply STOP to opt out', '[{"type":"QUICK_REPLY","text":"Book Now"}]'::jsonb),
('gw_salon_birthday', 'Birthday Special Gift', 'MARKETING', 'Salon & Spa', 'en_US', 'text', 'Happy Birthday Gift!', 'Happy Birthday {{1}}! Celebrate with a complimentary {{2}} or {{3}} OFF at {{4}} all week long.', 'Reply STOP to opt out', '[{"type":"QUICK_REPLY","text":"Claim Gift"}]'::jsonb),

-- REAL ESTATE (5)
('gw_re_site_visit', 'Site Visit Confirmation', 'UTILITY', 'Real Estate', 'en_US', 'text', 'Site Visit Confirmed', 'Hello {{1}}, your site visit for {{2}} is confirmed on {{3}} at {{4}}. Our relationship manager {{5}} will assist you.', 'Reply for exact Google Maps pin', '[{"type":"QUICK_REPLY","text":"Send Location"},{"type":"QUICK_REPLY","text":"Reschedule"}]'::jsonb),
('gw_re_new_launch', 'New Project Launch Alert', 'MARKETING', 'Real Estate', 'en_US', 'text', 'New Launch Alert', 'Hi {{1}}, introducing {{2}} at {{3}} — spacious {{4}} starting at {{5}}. Pre-launch benefits open till {{6}}!', 'Reply STOP to unsubscribe', '[{"type":"QUICK_REPLY","text":"Get Brochure"},{"type":"QUICK_REPLY","text":"Book Site Visit"}]'::jsonb),
('gw_re_inquiry_reply', 'Property Inquiry Follow-up', 'UTILITY', 'Real Estate', 'en_US', 'none', null, 'Hi {{1}}, thank you for inquiring about {{2}} in {{3}}. Would you like floor plans, price sheet, or a quick call?', 'Dedicated Property Advisor', '[{"type":"QUICK_REPLY","text":"Share Price Sheet"},{"type":"QUICK_REPLY","text":"Call Me"}]'::jsonb),
('gw_re_rent_reminder', 'Rent / Maintenance Reminder', 'UTILITY', 'Real Estate', 'en_US', 'text', 'Monthly Payment Notice', 'Dear {{1}}, your monthly rent/maintenance of {{2}} for {{3}} is due on {{4}}. Please ignore if already paid.', 'Property Management Desk', '[{"type":"QUICK_REPLY","text":"Share Receipt"}]'::jsonb),
('gw_re_handover', 'Possession & Handover Update', 'UTILITY', 'Real Estate', 'en_US', 'text', 'Handover Update', 'Congratulations {{1}}! Your unit {{2}} at {{3}} is ready for inspection and handover from {{4}}.', 'Customer Relations Team', '[{"type":"QUICK_REPLY","text":"Schedule Inspection"}]'::jsonb),

-- GENERAL (5)
('gw_welcome_customer', 'Welcome Message', 'UTILITY', 'General', 'en_US', 'text', 'Welcome!', 'Hello {{1}}, thank you for connecting with {{2}}. We are happy to assist you. Reply anytime if you need help with our products or services.', 'Powered by Growthwapi', '[{"type":"QUICK_REPLY","text":"Need Help"}]'::jsonb),
('gw_payment_reminder', 'Invoice & Payment Reminder', 'UTILITY', 'General', 'en_US', 'text', 'Payment Update', 'Dear {{1}}, a payment of {{2}} for {{3}} is due on {{4}}. Please complete the payment at your earliest convenience. Ignore if already paid.', 'Thank you for your business', '[{"type":"QUICK_REPLY","text":"Send Payment Link"}]'::jsonb),
('gw_lead_followup', 'Lead Inquiry Follow-up', 'UTILITY', 'General', 'en_US', 'none', null, 'Hi {{1}}, we noticed your recent inquiry about {{2}}. Would you like our team to share complete details and pricing on WhatsApp?', 'Reply STOP to opt out', '[{"type":"QUICK_REPLY","text":"Yes, Share Details"},{"type":"QUICK_REPLY","text":"Call Me"}]'::jsonb),
('gw_customer_feedback', 'Customer Feedback Request', 'UTILITY', 'General', 'en_US', 'text', 'How Was Your Experience?', 'Hi {{1}}, thank you for choosing {{2}}! We would love to know how your experience was. Please reply with a quick rating.', 'Your feedback helps us improve', '[{"type":"QUICK_REPLY","text":"5 - Excellent"},{"type":"QUICK_REPLY","text":"Need Support"}]'::jsonb),
('gw_festival_greeting', 'Festival Greeting & Wishes', 'MARKETING', 'General', 'en_US', 'text', 'Warm Festival Wishes', 'Hello {{1}}, wishing you and your family a joyful and prosperous {{2}}! As a token of gratitude, visit {{3}} for our festive specials.', 'Reply STOP to unsubscribe', '[{"type":"QUICK_REPLY","text":"View Offers"},{"type":"QUICK_REPLY","text":"STOP"}]'::jsonb)
on conflict (name) do nothing;
