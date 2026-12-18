
insert into public.settings (id, company_name, tagline, email, whatsapp, locations,
  validity_days, late_payment_days, referral_discount_pct, rush_surcharge_pct, ai_usage_markup_pct, fx_rates)
values (true, 'Beacon Originals', 'Illuminating ideas and building digital solutions.',
  'contact@beaconoriginals.com', '+234 705 710 4879', 'Benin City & Lagos, Nigeria',
  30, 14, 5, 20, 30, '{"USD": 1500, "GBP": 1900}'::jsonb);

insert into public.client_types (slug, name, description, currency, tax_rate, tax_label, show_wht, show_po_number, payment_terms, payment_schedule, billing, sort) values
('simple', 'Simple', 'Small businesses and individuals', 'NGN', 0.075, 'VAT (7.5%)', false, false,
  '50% to start, 50% at launch',
  '[{"label":"Deposit to start","pct":50,"when":"When you accept"},{"label":"Balance at launch","pct":50,"when":"Before the site goes live"}]', 'one_off', 1),
('formal', 'Formal', 'Companies, government and NGOs', 'NGN', 0.075, 'VAT (7.5%)', true, true,
  'Invoices due within 30 days',
  '[{"label":"Mobilisation","pct":50,"when":"On purchase order"},{"label":"Final payment","pct":50,"when":"At launch, net 30"}]', 'one_off', 2),
('international', 'International', 'Clients outside Nigeria', 'USD', 0, null, false, false,
  '50% to start, 50% at launch, by card or wire',
  '[{"label":"Deposit to start","pct":50,"when":"When you accept"},{"label":"Balance at launch","pct":50,"when":"Before the site goes live"}]', 'one_off', 3),
('ongoing', 'Ongoing', 'Support plans, retainers and SaaS', 'NGN', 0.075, 'VAT (7.5%)', false, false,
  'Billed monthly in advance',
  '[{"label":"Monthly fee","pct":100,"when":"1st of each month"}]', 'monthly', 4);

insert into public.service_categories (name, sort) values
('Digital experiences', 1), ('Software & platforms', 2), ('Automation & integrations', 3),
('Growth & support', 4), ('Support plans', 5);

with c as (select id, name from public.service_categories)
insert into public.services (category_id, name, client_description, deliverables, unit, price, cost, is_from_price, sort)
select c.id, s.name, s.descr, s.deliv, s.unit, s.price, 0, s.from_price, s.sort
from (values
  ('Digital experiences', 'Websites & apps', 'A website or app for your business.',
    array['Works on phones, tablets and laptops','Web and mobile apps','An editor for changing text, images and pages','Speed and search checks before launch'], 'one_off', 0::numeric, false, 1),
  ('Digital experiences', 'UI/UX design', 'Planning how your site or app looks and works.',
    array['Customer research and user-flow mapping','Page sketches and a clickable preview','Finished brand-matched screens and a style kit','Usability and readability checks'], 'one_off', 0, false, 2),
  ('Software & platforms', 'Custom builds', 'Software made for how your business works.',
    array['Staff dashboards and tools','Customer pages for booking, paying and tracking progress','New features for existing software'], 'one_off', 0, false, 3),
  ('Automation & integrations', 'APIs & databases', 'Connecting your website, app and tools so they share data.',
    array['Data connections','An organised, fast database','Payment and third-party integrations','Documentation so any developer can continue'], 'one_off', 0, false, 4),
  ('Automation & integrations', 'AI automations', 'Add-ons that handle routine work for you.',
    array['A customer-question assistant','Automated orders, bookings and invoices','Automated follow-ups and reminders','Testing, training and support'], 'one_off', 0, false, 5),
  ('Growth & support', 'SEO & AEO', 'Getting found on Google and in AI answers.',
    array['Site health check with a fix list','Keyword research and answer pages','Structured labels for search and AI tools','Monthly plain-English report'], 'one_off', 0, false, 6),
  ('Growth & support', 'Business email', 'Email on your own business domain.',
    array['Individual and shared addresses (e.g. sales@)','Spam and impersonation protection','Set up on all your phones and laptops'], 'one_off', 0, false, 7),
  ('Growth & support', 'Consultation', 'A talk to plan the work before you commit to design or build.',
    array[]::text[], 'one_off', 0, false, 8),
  ('Support plans', 'Care plan', 'Keeps your site safe, backed up and up to date.',
    array['Up to 2 hours of small edits a month','Reply within 2 business days','Monthly site-health report','Hosting setup, uptime monitoring, security updates, weekly backups'], 'monthly', 50000, true, 9),
  ('Support plans', 'Grow plan', 'Everything in Care, plus steady improvements and search monitoring.',
    array['Up to 6 hours of improvements a month','Reply within 1 business day','Monthly health, performance and search report','SEO/AEO monitoring'], 'monthly', 150000, true, 10),
  ('Support plans', 'Partner plan', 'A dedicated block of design and development time each month.',
    array['Fixed block of hours agreed upfront','Same-day reply for urgent issues','Monthly health, performance and search report','Priority fixes'], 'monthly', 400000, true, 11),
  ('Support plans', 'Extra hours', 'Work beyond your plan''s hours, quoted and approved first.',
    array[]::text[], 'hourly', 0, false, 12)
) as s(cat, name, descr, deliv, unit, price, from_price, sort)
join c on c.name = s.cat;

insert into public.timeline_phases (name, duration_text, description, client_approves, sort) values
('Discover', '1–2 weeks', 'We agree goals, customers, budget, scope, timeline and price.', 'You approve the proposal and price.', 1),
('Design', '2–4 weeks', 'We map the flows and design every screen.', 'You approve the designs before we build.', 2),
('Build', '3–8 weeks', 'We develop and test on real devices, with previews as we go.', 'You approve the finished build.', 3),
('Launch & grow', 'About 1 week', 'We launch, hand everything over and show you how to run it.', 'You go live.', 4);

insert into public.text_blocks (kind, title, body, sort) values
('included', null, '30 days of free fixes on anything we build', 1),
('included', null, 'A handover session and a how-to guide', 2),
('included', null, 'Full ownership of every file, account and line of code', 3),
('excluded', null, 'Hosting, domain and other provider fees (paid directly by you)', 1),
('excluded', null, 'New pages, features or redesigns after launch (quoted separately)', 2),
('excluded', null, 'Content changes after launch, unless you have a support plan', 3),
('terms', 'Scope changes', 'Anything outside this quote is quoted separately and starts only with your approval.', 1),
('terms', 'Ownership', 'Once paid in full, you own the final designs, code and content. We may show the work in our portfolio unless you ask us not to.', 2),
('terms', 'Late payment', 'Work may pause if an invoice is more than 14 days overdue.', 3),
('terms', 'Ending the project', 'Either side can end the project with written notice. You pay for work completed up to that point.', 4),
('terms', 'Liability', 'Our total liability is limited to the amount you paid for the project.', 5),
('terms', 'Validity', 'This quote is valid for 30 days from the date it is sent.', 6),
('payment_note', null, 'Pay by bank transfer or card. Every payment gets a receipt by email.', 1);;
