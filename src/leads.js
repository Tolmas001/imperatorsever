// Formadan kelgan arizani tekshirish va amoCRM uchun tayyorlash
const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export function validate(b) {
  const name = clean(b.name, 100);
  const phone = clean(b.phone, 30);
  const fields = {};
  if (name.length < 2) fields.name = true;
  if (phone.replace(/\D/g, '').length < 9) fields.phone = true;
  if (!b.consent) fields.consent = true;
  return Object.keys(fields).length ? { fields } : { name, phone };
}

export function buildLead(b, { name, phone }, amo) {
  const service = clean(b.service, 200);
  const source = clean(b.source, 50);
  const page = clean(b.page, 500);
  const utm = {};
  try { new URL(page).searchParams.forEach((v, k) => { if (k.startsWith('utm_')) utm[k] = clean(v, 100); }); } catch {}

  const tags = ['sayt', source, utm.utm_source].filter(Boolean).map(t => ({ name: t }));
  const lead = {
    name: `Sayt: ${service || 'Ariza'} — ${name}`,
    _embedded: {
      contacts: [{
        first_name: name,
        custom_fields_values: [{ field_code: 'PHONE', values: [{ value: phone, enum_code: 'WORK' }] }],
      }],
      tags,
    },
  };
  if (amo.pipelineId) lead.pipeline_id = amo.pipelineId;
  if (amo.statusId) lead.status_id = amo.statusId;
  if (amo.userId) lead.responsible_user_id = amo.userId;

  const note = [
    `Ism: ${name}`,
    `Telefon: ${phone}`,
    service && `Xizmat: ${service}`,
    b.time && `Qulay vaqt: ${clean(b.time, 30)}`,
    b.message && `Xabar: ${String(b.message).trim().slice(0, 3000)}`,
    b.lang && `Til: ${clean(b.lang, 5)}`,
    `Manba: ${source || 'form'}`,
    Object.keys(utm).length && `UTM: ${Object.entries(utm).map(([k, v]) => `${k}=${v}`).join(', ')}`,
    page && `Sahifa: ${page}`,
  ].filter(Boolean).join('\n');

  return { lead, note };
}
