import { APP_CONFIG } from '../config/appConfig';
import { supabase } from './supabaseClient';

function formatRuDate(isoString) {
  if (!isoString) return new Date().toLocaleDateString('ru-RU');
  return new Date(isoString).toLocaleDateString('ru-RU');
}

function mapAuthUser(authUser, profile = null) {
  if (!authUser) return null;
  const email = (authUser.email || '').trim().toLowerCase();
  const isAdmin =
    profile?.role === 'admin' || email === APP_CONFIG.adminEmail.toLowerCase();
  const name =
    profile?.name?.trim() ||
    authUser.user_metadata?.name?.trim() ||
    (isAdmin ? 'Администратор' : email.split('@')[0] || 'Пользователь');
  return {
    id: authUser.id,
    name,
    email,
    role: isAdmin ? 'admin' : 'user',
  };
}

function mapPreorderRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    email: row.email,
    ipadModel: row.ipad_model,
    hasApplePencil: Boolean(row.has_apple_pencil),
    status: row.status,
    createdAt: formatRuDate(row.created_at),
  };
}

function mapDonationRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    email: row.email,
    amount: Number(row.amount),
    comment: row.comment || 'Поддержка проекта',
    paymentMethod: row.payment_method || 'Банковская карта',
    receiptId: row.receipt_id || '',
    createdAt: formatRuDate(row.created_at),
  };
}

function translateAuthError(message) {
  const text = String(message || '').toLowerCase();
  if (text.includes('invalid login credentials')) {
    return 'Неверный email или пароль.';
  }
  if (text.includes('user already registered')) {
    return 'Пользователь с таким email уже зарегистрирован.';
  }
  if (text.includes('email not confirmed')) {
    return 'Подтвердите email по ссылке из письма, чтобы войти.';
  }
  if (text.includes('password should be at least')) {
    return 'Пароль должен содержать минимум 6 символов.';
  }
  return message || 'Ошибка авторизации в Supabase.';
}

export const cloudApi = {
  async getCurrentUser() {
    if (!supabase) return null;
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('name, role')
      .eq('id', user.id)
      .maybeSingle();

    return mapAuthUser(user, profile);
  },

  async signUpWithEmail({ email, password, name }) {
    if (!supabase) throw new Error('Supabase не настроен.');
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim() || cleanEmail.split('@')[0];

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { name: cleanName },
      },
    });
    if (error) {
      throw new Error(translateAuthError(error.message));
    }

    const needsEmailConfirm = Boolean(data.user && !data.session);
    return {
      user: data.session ? mapAuthUser(data.user) : null,
      needsEmailConfirm,
    };
  },

  async signInWithEmail({ email, password }) {
    if (!supabase) throw new Error('Supabase не настроен.');
    const cleanEmail = email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error) {
      throw new Error(translateAuthError(error.message));
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('name, role')
      .eq('id', data.user.id)
      .maybeSingle();

    return {
      user: mapAuthUser(data.user, profile),
      needsEmailConfirm: false,
    };
  },

  async signOutCloud() {
    if (!supabase) return;
    await supabase.auth.signOut();
  },

  async fetchCloudPreorders() {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('preorders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapPreorderRow);
  },

  async upsertCloudPreorder({ userId, fullName, email, ipadModel, hasApplePencil }) {
    if (!supabase) throw new Error('Supabase не настроен.');
    const cleanEmail = email.trim().toLowerCase();

    const { data: existing } = await supabase
      .from('preorders')
      .select('id')
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle();

    if (existing?.id) {
      const { data, error } = await supabase
        .from('preorders')
        .update({
          full_name: fullName.trim(),
          email: cleanEmail,
          ipad_model: ipadModel,
          has_apple_pencil: Boolean(hasApplePencil),
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select('*')
        .single();
      if (error) throw error;
      return mapPreorderRow(data);
    }

    const { data, error } = await supabase
      .from('preorders')
      .insert({
        user_id: userId,
        full_name: fullName.trim(),
        email: cleanEmail,
        ipad_model: ipadModel,
        has_apple_pencil: Boolean(hasApplePencil),
        status: 'active',
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapPreorderRow(data);
  },

  async updateCloudPreorder(id, patch) {
    if (!supabase) throw new Error('Supabase не настроен.');
    const dbPatch = {
      updated_at: new Date().toISOString(),
    };
    if (patch.ipadModel !== undefined) dbPatch.ipad_model = patch.ipadModel;
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.hasApplePencil !== undefined) dbPatch.has_apple_pencil = patch.hasApplePencil;

    const { data, error } = await supabase
      .from('preorders')
      .update(dbPatch)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return mapPreorderRow(data);
  },

  async fetchCloudDonations() {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('donations')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapDonationRow);
  },

  async createCloudDonation({ userId, name, email, amount, comment, paymentMethod, receiptId }) {
    if (!supabase) throw new Error('Supabase не настроен.');
    const { data, error } = await supabase
      .from('donations')
      .insert({
        user_id: userId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        amount: Number(amount),
        comment: comment.trim() || 'Поддержка проекта',
        payment_method: paymentMethod || 'Банковская карта',
        receipt_id: receiptId || '',
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapDonationRow(data);
  },
};
