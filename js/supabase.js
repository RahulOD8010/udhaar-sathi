(function (global) {
  'use strict';

  let clientInstance = null;

  function getConfig() {
    return (global.UdhaarSathi && global.UdhaarSathi.config) || null;
  }

  function isConfigured() {
    const cfg = getConfig();
    return Boolean(cfg && typeof cfg.isSupabaseConfigured === 'function' && cfg.isSupabaseConfigured());
  }

  function isSdkLoaded() {
    return Boolean(global.supabase && typeof global.supabase.createClient === 'function');
  }

  function getClient() {
    if (clientInstance) return clientInstance;
    if (!isConfigured() || !isSdkLoaded()) return null;
    const cfg = getConfig();
    clientInstance = global.supabase.createClient(
      cfg.SUPABASE_URL.trim(),
      cfg.SUPABASE_PUBLISHABLE_KEY.trim(),
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }
    );
    return clientInstance;
  }

  function mapShop(row) {
    if (!row) return null;
    return {
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      ownerName: row.owner_name,
    };
  }

  function mapCustomer(row) {
    return {
      id: row.id,
      name: row.name,
      phone: row.phone || '',
    };
  }

  function mapTransaction(row) {
    return {
      id: row.id,
      customerId: row.customer_id,
      type: row.entry_type,
      amount: Math.round(Number(row.amount_paise) || 0),
      date: row.entry_date,
      due: row.expected_payment_date || '',
      items: row.items || '',
      note: row.note || '',
      mode: row.payment_mode || '',
    };
  }

  async function loadShopForUser(user) {
    const client = getClient();
    if (!client || !user) return { shop: null, customers: [], transactions: [] };

    const { data: shopRow, error: shopErr } = await client
      .from('shops')
      .select('id, owner_id, name, owner_name, created_at')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (shopErr) return { error: shopErr.message, shop: null, customers: [], transactions: [] };
    if (!shopRow) return { shop: null, customers: [], transactions: [] };

    const [custRes, txRes] = await Promise.all([
      client
        .from('customers')
        .select('id, shop_id, name, phone, created_at')
        .eq('shop_id', shopRow.id)
        .order('created_at', { ascending: true }),
      client
        .from('transactions')
        .select('id, shop_id, customer_id, entry_type, amount_paise, items, payment_mode, entry_date, expected_payment_date, note, created_at')
        .eq('shop_id', shopRow.id)
        .order('entry_date', { ascending: true })
        .order('created_at', { ascending: true }),
    ]);

    if (custRes.error) return { error: custRes.error.message, shop: null, customers: [], transactions: [] };
    if (txRes.error) return { error: txRes.error.message, shop: null, customers: [], transactions: [] };

    return {
      shop: mapShop(shopRow),
      customers: (custRes.data || []).map(mapCustomer),
      transactions: (txRes.data || []).map(mapTransaction),
    };
  }

  async function restoreSession() {
    if (!isConfigured() || !isSdkLoaded()) {
      return { configured: isConfigured(), sdkLoaded: isSdkLoaded(), user: null, shop: null, customers: [], transactions: [] };
    }
    const client = getClient();
    const { data, error } = await client.auth.getSession();
    if (error) {
      return { configured: true, sdkLoaded: true, user: null, error: error.message };
    }
    const user = data && data.session ? data.session.user : null;
    if (!user) {
      return { configured: true, sdkLoaded: true, user: null, shop: null, customers: [], transactions: [] };
    }
    const loaded = await loadShopForUser(user);
    return { configured: true, sdkLoaded: true, user, ...loaded };
  }

  async function signIn(email, password) {
    const client = getClient();
    if (!client) return { error: 'Supabase is not configured or SDK failed to load.' };

    const { data, error } = await client.auth.signInWithPassword({
      email: String(email || '').trim(),
      password: String(password || ''),
    });
    if (error) return { error: error.message };

    const loaded = await loadShopForUser(data.user);
    return { user: data.user, ...loaded };
  }

  async function signUp(email, password) {
    const client = getClient();
    if (!client) return { error: 'Supabase is not configured or SDK failed to load.' };

    const { data, error } = await client.auth.signUp({
      email: String(email || '').trim(),
      password: String(password || ''),
    });
    if (error) return { error: error.message };

    if (!data.session) {
      return { user: data.user, needsEmailConfirmation: true, shop: null, customers: [], transactions: [] };
    }

    const loaded = await loadShopForUser(data.user);
    return { user: data.user, ...loaded };
  }

  async function signOut() {
    const client = getClient();
    if (!client) return;
    await client.auth.signOut();
  }

  async function createShop(user, name, ownerName) {
    const client = getClient();
    if (!client || !user) return { error: 'Please sign in first.' };

    const { data: row, error } = await client
      .from('shops')
      .insert({
        owner_id: user.id,
        name: String(name || '').trim(),
        owner_name: String(ownerName || '').trim(),
      })
      .select('id, owner_id, name, owner_name, created_at')
      .single();

    if (error) return { error: error.message };
    return { shop: mapShop(row), customers: [], transactions: [] };
  }

  async function addCustomer(shopId, { name, phone }) {
    const client = getClient();
    if (!client || !shopId) return { error: 'Shop session missing.' };

    const { data: row, error } = await client
      .from('customers')
      .insert({
        shop_id: shopId,
        name: String(name || '').trim(),
        phone: String(phone || '').trim(),
      })
      .select('id, shop_id, name, phone, created_at')
      .single();

    if (error) return { error: error.message };
    return { customer: mapCustomer(row) };
  }

  async function addTransaction(shopId, tx) {
    const client = getClient();
    if (!client || !shopId) return { error: 'Shop session missing.' };

    const payload = {
      shop_id: shopId,
      customer_id: tx.customerId,
      entry_type: tx.type,
      amount_paise: Math.round(Number(tx.amount)),
      items: tx.type === 'credit' ? (tx.items || '') : '',
      payment_mode: tx.type === 'payment' ? (tx.mode || 'Cash') : null,
      entry_date: tx.date,
      expected_payment_date: tx.type === 'credit' ? (tx.due || tx.date) : null,
      note: tx.note || '',
    };

    const { data: row, error } = await client
      .from('transactions')
      .insert(payload)
      .select('id, shop_id, customer_id, entry_type, amount_paise, items, payment_mode, entry_date, expected_payment_date, note, created_at')
      .single();

    if (error) return { error: error.message };
    return { transaction: mapTransaction(row) };
  }

  global.UdhaarCloud = {
    isConfigured,
    isSdkLoaded,
    restoreSession,
    signIn,
    signUp,
    signOut,
    createShop,
    addCustomer,
    addTransaction,
  };
})(window);
