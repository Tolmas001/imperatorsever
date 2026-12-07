// amoCRM / Kommo API v4 bilan ishlash
export function createAmo({ domain, token }) {
  async function post(path, body) {
    const r = await fetch(`https://${domain}/api/v4${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(`amoCRM ${path} ${r.status}: ${(await r.text()).slice(0, 300)}`);
    return r.json();
  }

  return {
    // Lid + kontakt (ism, telefon) bir so'rovda yaratiladi, keyin izoh qo'shiladi
    async createLead(lead, noteText) {
      const [created] = await post('/leads/complex', [lead]);
      if (noteText) {
        await post(`/leads/${created.id}/notes`, [{ note_type: 'common', params: { text: noteText } }])
          .catch(e => console.error('Izoh qo\'shilmadi:', e.message));
      }
      return created.id;
    },
  };
}
