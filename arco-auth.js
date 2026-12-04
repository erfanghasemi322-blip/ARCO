(() => {
  'use strict';
  const cfg = window.ARCO_SUPABASE_CONFIG;
  const $ = (id) => document.getElementById(id);
  if (!cfg || !window.supabase?.createClient) return;
  const client = window.supabase.createClient(cfg.url, cfg.publishableKey);
  let pendingPhone = '';
  let selectedAvatar = '🧬';
  let activeProfile = null;

  const digits = (value) => String(value || '')
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

  function normalizePhone(value) {
    let phone = digits(value).replace(/[\s()-]/g, '');
    if (phone.startsWith('0098')) phone = '+98' + phone.slice(4);
    else if (phone.startsWith('98')) phone = '+' + phone;
    else if (phone.startsWith('09')) phone = '+98' + phone.slice(1);
    else if (phone.startsWith('9') && phone.length === 10) phone = '+98' + phone;
    // ARCO accounts are restricted to Iranian mobile numbers.
    if (!/^\+989\d{9}$/.test(phone)) return '';
    return phone;
  }

  function message(text, bad = false) {
    const el = $('arcoAuthMessage');
    if (!el) return;
    el.textContent = text;
    el.style.color = bad ? '#ff9baf' : '#72e4c2';
  }

  function renderSignedOut() {
    activeProfile = null;
    $('arcoSignedProfile').hidden = true;
    $('arcoSignedProfile').innerHTML = '';
    $('arcoAuthBox').hidden = false;
    $('arcoOtpArea').hidden = !pendingPhone;
    $('arcoProfileBtn').innerHTML = '👤 <span>ورود</span>';
  }

  async function renderSignedIn(user) {
    if (!user) return renderSignedOut();
    const { data, error } = await client.from('profiles')
      .select('id,display_name,avatar')
      .eq('id', user.id)
      .maybeSingle();
    if (error) {
      message('ورود انجام شد، اما دریافت پروفایل با خطا روبه‌رو شد. دوباره صفحه را باز کن.', true);
      return;
    }
    if (!data) {
      const { data: created, error: createError } = await client.from('profiles')
        .upsert({ id: user.id, display_name: '', avatar: selectedAvatar }, { onConflict: 'id' })
        .select('id,display_name,avatar')
        .single();
      if (createError) {
        message('حساب ساخته شد، اما ذخیره پروفایل انجام نشد. دوباره تلاش کن.', true);
        return;
      }
      activeProfile = created;
    } else {
      activeProfile = data;
    }
    $('arcoAuthBox').hidden = true;
    const profile = $('arcoSignedProfile');
    profile.hidden = false;
    const avatar = activeProfile.avatar || '🧬';
    const name = activeProfile.display_name || 'کاربر ARCO';
    profile.innerHTML =
      '<div class="arco-profile-card"><div class="arco-profile-avatar"></div>' +
      '<div><strong></strong><small>حساب تأییدشده با شماره موبایل</small></div></div>' +
      '<div class="arco-auth-fields" style="margin-top:14px"><div><label for="arcoDisplayName">نام نمایشی</label><input id="arcoDisplayName" maxlength="30" placeholder="نام دلخواهت"></div></div>' +
      '<div class="arco-avatar-grid" id="arcoProfileAvatarGrid">' +
      ['🧬','🔬','🧫','🦠','🧪','🧠','🦋','🌱','🪸','🐬','🦉','🌌'].map(a =>
        '<button class="arco-avatar-choice ' + (a===avatar?'selected':'') + '" type="button" data-profile-avatar="' + a + '">' + a + '</button>'
      ).join('') + '</div>' +
      '<div class="arco-auth-actions"><button class="arco-hub-btn primary" id="arcoSaveProfileBtn">ذخیره پروفایل</button><button class="arco-hub-btn" id="arcoLogoutBtn">خروج از حساب</button></div>' +
      '<div class="arco-auth-message" id="arcoProfileMessage" aria-live="polite"></div>';
    profile.querySelector('.arco-profile-avatar').textContent = avatar;
    profile.querySelector('.arco-profile-card strong').textContent = name;
    $('arcoDisplayName').value = activeProfile.display_name || '';
    selectedAvatar = avatar;
    $('arcoProfileAvatarGrid').addEventListener('click', event => {
      const btn = event.target.closest('[data-profile-avatar]');
      if (!btn) return;
      selectedAvatar = btn.dataset.profileAvatar;
      profile.querySelectorAll('[data-profile-avatar]').forEach(x => x.classList.toggle('selected', x === btn));
    });
    $('arcoSaveProfileBtn').addEventListener('click', async () => {
      const display_name = $('arcoDisplayName').value.trim().slice(0,30);
      const { data: saved, error: saveError } = await client.from('profiles')
        .upsert({ id: user.id, display_name, avatar: selectedAvatar }, { onConflict: 'id' })
        .select('id,display_name,avatar').single();
      const status = $('arcoProfileMessage');
      if (saveError) { status.textContent = 'ذخیره تغییرات انجام نشد.'; status.style.color='#ff9baf'; return; }
      activeProfile = saved;
      profile.querySelector('.arco-profile-card strong').textContent = display_name || 'کاربر ARCO';
      profile.querySelector('.arco-profile-avatar').textContent = selectedAvatar;
      $('arcoProfileBtn').textContent = selectedAvatar + ' ' + (display_name || 'حساب من');
      status.textContent = 'پروفایل ذخیره شد.';
      status.style.color = '#72e4c2';
    });
    $('arcoLogoutBtn').addEventListener('click', async () => {
      const { error: signOutError } = await client.auth.signOut();
      if (signOutError) message('خروج با خطا روبه‌رو شد.', true);
      else { pendingPhone=''; renderSignedOut(); message('با موفقیت از حساب خارج شدی.'); }
    });
    $('arcoProfileBtn').textContent = avatar + ' ' + (activeProfile.display_name || 'حساب من');
  }

  async function requestOtp() {
    const phone = normalizePhone($('arcoPhone').value);
    if (!phone) { message('فقط شماره موبایل ایران معتبر است؛ مثلاً 09123456789 یا +989123456789.', true); return; }
    pendingPhone = phone;
    const btn = $('arcoSendOtpBtn');
    btn.disabled = true;
    const { error } = await client.auth.signInWithOtp({ phone, options: { shouldCreateUser: true } });
    btn.disabled = false;
    if (error) {
      message('ارسال کد انجام نشد. ممکن است سرویس پیامکی هنوز تنظیم نشده باشد. ' + error.message, true);
      return;
    }
    $('arcoOtpArea').hidden = false;
    message('کد تأیید ارسال شد. پیامک را بررسی کن.');
    $('arcoOtp').focus();
  }

  async function verifyOtp() {
    const token = digits($('arcoOtp').value).replace(/\D/g,'');
    if (!pendingPhone || !/^\d{6}$/.test(token)) { message('کد ۶ رقمی را درست وارد کن.', true); return; }
    const btn = $('arcoVerifyOtpBtn');
    btn.disabled = true;
    const { data, error } = await client.auth.verifyOtp({ phone: pendingPhone, token, type: 'sms' });
    btn.disabled = false;
    if (error) { message('کد تأیید نشد: ' + error.message, true); return; }
    message('ورود با موفقیت انجام شد.');
    await renderSignedIn(data.user);
  }

  $('arcoSendOtpBtn').addEventListener('click', requestOtp);
  $('arcoResendOtpBtn').addEventListener('click', requestOtp);
  $('arcoVerifyOtpBtn').addEventListener('click', verifyOtp);
  $('arcoOtp').addEventListener('keydown', e => { if (e.key === 'Enter') verifyOtp(); });
  $('arcoPhone').addEventListener('keydown', e => { if (e.key === 'Enter') requestOtp(); });
  $('arcoAvatarGrid').addEventListener('click', event => {
    const btn = event.target.closest('[data-avatar]');
    if (!btn) return;
    selectedAvatar = btn.dataset.avatar;
    document.querySelectorAll('#arcoAvatarGrid .arco-avatar-choice').forEach(x => x.classList.toggle('selected', x === btn));
  });

  client.auth.onAuthStateChange((_event, session) => {
    if (session?.user) renderSignedIn(session.user);
    else if (!pendingPhone) renderSignedOut();
  });
  client.auth.getSession().then(({ data, error }) => {
    if (error) message('بررسی نشست کاربری انجام نشد.', true);
    if (data.session?.user) renderSignedIn(data.session.user);
    else renderSignedOut();
  });
  window.addEventListener('arco:account-open', () => {
    client.auth.getUser().then(({ data }) => { if (data.user) renderSignedIn(data.user); });
  });
  window.ARCO_AUTH = client.auth;
})();
