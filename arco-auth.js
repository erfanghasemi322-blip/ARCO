(() => {
  'use strict';
  const cfg = window.ARCO_SUPABASE_CONFIG;
  const $ = (id) => document.getElementById(id);
  if (!cfg || !window.supabase?.createClient) return;
  const client = window.supabase.createClient(cfg.url, cfg.publishableKey);
  let selectedAvatar = '🧬';
  let activeProfile = null;
  let recoveryMode = false;

  function message(text, bad = false) {
    const el = $('arcoAuthMessage');
    if (!el) return;
    el.textContent = text;
    el.style.color = bad ? '#ff9baf' : '#72e4c2';
  }

  function renderSignedOut() {
    activeProfile = null;
    recoveryMode = false;
    $('arcoSignedProfile').hidden = true;
    $('arcoSignedProfile').innerHTML = '';
    $('arcoAuthBox').hidden = false;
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
      '<div><strong></strong><small>حساب کاربری با ایمیل</small></div></div>' +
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
      else { renderSignedOut(); message('با موفقیت از حساب خارج شدی.'); }
    });
    $('arcoProfileBtn').textContent = avatar + ' ' + (activeProfile.display_name || 'حساب من');
  }

  function emailValue() {
    return String($('arcoEmail').value || '').trim().toLowerCase();
  }
  function passwordValue() {
    return String($('arcoPassword').value || '');
  }
  function validCredentials() {
    const email = emailValue();
    const password = passwordValue();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      message('یک ایمیل معتبر وارد کن؛ مثلاً name@gmail.com', true);
      return false;
    }
    if (password.length < 8) {
      message('رمز عبور باید حداقل ۸ کاراکتر داشته باشد.', true);
      return false;
    }
    return true;
  }

  async function signInWithGoogle() {
    const btn = $('arcoGoogleSignInBtn');
    if (btn) btn.disabled = true;
    const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.href } });
    if (btn) btn.disabled = false;
    if (error) message('ورود با گوگل انجام نشد: ' + error.message, true);
  }

  async function signUp() {
    if (!validCredentials()) return;
    const btn = $('arcoSignUpBtn');
    btn.disabled = true;
    const { data, error } = await client.auth.signUp({
      email: emailValue(),
      password: passwordValue(),
      options: { data: { preferred_name: '' } }
    });
    btn.disabled = false;
    if (error) {
      const detail = error.message || '';
      message(detail.includes('email_address_not_authorized')
        ? 'سرویس رایگان ایمیل Supabase فقط به ایمیل اعضای تیم پروژه پیام می‌فرستد. برای ثبت‌نام عمومی باید سرویس ایمیل جداگانه تنظیم شود.'
        : 'ثبت‌نام انجام نشد: ' + detail, true);
      return;
    }
    if (data.session?.user) {
      message('حساب ساخته شد و وارد شدی.');
      await renderSignedIn(data.session.user);
    } else {
      message('درخواست ثبت‌نام ثبت شد. اگر ایمیل تأیید برایت ارسال شد، صندوق ورودی و پوشه هرزنامه را بررسی کن. اگر ارسال نشد، سرویس ایمیل پروژه هنوز برای کاربران عمومی فعال نیست.');
    }
  }

  async function signIn() {
    if (!validCredentials()) return;
    const btn = $('arcoSignInBtn');
    btn.disabled = true;
    const { data, error } = await client.auth.signInWithPassword({
      email: emailValue(),
      password: passwordValue()
    });
    btn.disabled = false;
    if (error) {
      message('ورود انجام نشد. ایمیل و رمز را بررسی کن. اگر حساب تازه ساخته‌ای، ممکن است هنوز ایمیلت تأیید نشده باشد.', true);
      return;
    }
    message('با موفقیت وارد شدی.');
    await renderSignedIn(data.user);
  }

  async function resetPassword() {
    const email = emailValue();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      message('ابتدا ایمیلت را در کادر ایمیل وارد کن.', true);
      return;
    }
    const btn = $('arcoForgotBtn');
    btn.disabled = true;
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + window.location.pathname
    });
    btn.disabled = false;
    if (error) {
      message('ارسال لینک بازیابی انجام نشد. ممکن است سرویس ایمیل عمومی هنوز تنظیم نشده باشد.', true);
      return;
    }
    message('اگر این حساب وجود داشته باشد، لینک بازیابی برای ایمیلت ارسال می‌شود.');
  }

  function showRecovery() {
    recoveryMode = true;
    $('arcoSignedProfile').hidden = true;
    $('arcoAuthBox').hidden = false;
    $('arcoAuthBox').innerHTML =
      '<h3>تعیین رمز عبور جدید 🔐</h3>' +
      '<p>یک رمز تازه با حداقل ۸ کاراکتر انتخاب کن.</p>' +
      '<div class="arco-auth-fields"><div><label for="arcoNewPassword">رمز عبور جدید</label><input id="arcoNewPassword" type="password" autocomplete="new-password" minlength="8" placeholder="حداقل ۸ کاراکتر"></div></div>' +
      '<div class="arco-auth-actions"><button class="arco-hub-btn primary" id="arcoUpdatePasswordBtn">ذخیره رمز جدید</button></div>' +
      '<div class="arco-auth-message" id="arcoAuthMessage" aria-live="polite"></div>';
    $('arcoUpdatePasswordBtn').addEventListener('click', async () => {
      const password = $('arcoNewPassword').value;
      if (password.length < 8) { message('رمز عبور باید حداقل ۸ کاراکتر باشد.', true); return; }
      const btn = $('arcoUpdatePasswordBtn');
      btn.disabled = true;
      const { error } = await client.auth.updateUser({ password });
      btn.disabled = false;
      if (error) { message('تغییر رمز انجام نشد. دوباره تلاش کن.', true); return; }
      recoveryMode = false;
      await renderSignedIn((await client.auth.getUser()).data.user);
      message('رمز عبور جدید ذخیره شد.');
    });
  }

  $('arcoSignUpBtn').addEventListener('click', signUp);
  $('arcoGoogleSignInBtn')?.addEventListener('click', signInWithGoogle);
  $('arcoSignInBtn').addEventListener('click', signIn);
  $('arcoForgotBtn').addEventListener('click', resetPassword);
  $('arcoPassword').addEventListener('keydown', e => { if (e.key === 'Enter') signIn(); });
  $('arcoEmail').addEventListener('keydown', e => { if (e.key === 'Enter') $('arcoPassword').focus(); });
  $('arcoAvatarGrid').addEventListener('click', event => {
    const btn = event.target.closest('[data-avatar]');
    if (!btn) return;
    selectedAvatar = btn.dataset.avatar;
    document.querySelectorAll('#arcoAvatarGrid .arco-avatar-choice').forEach(x => x.classList.toggle('selected', x === btn));
  });

  client.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') showRecovery();
    else if (!recoveryMode && session?.user) renderSignedIn(session.user);
    else if (!recoveryMode && !session?.user) renderSignedOut();
  });
  client.auth.getSession().then(({ data, error }) => {
    if (error) message('بررسی نشست کاربری انجام نشد.', true);
    if (data.session?.user) renderSignedIn(data.session.user);
    else renderSignedOut();
  });
  window.addEventListener('arco:account-open', () => {
    client.auth.getUser().then(({ data }) => { if (data.user && !recoveryMode) renderSignedIn(data.user); });
  });
  window.ARCO_AUTH = client.auth;
})();