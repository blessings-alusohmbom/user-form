 // Footer year
 document.getElementById('year').textContent = new Date().getFullYear();

 // Theme toggle: remembers preference
 const root = document.documentElement;
 const switchBtn = document.getElementById('themeSwitch');
 const storedTheme = localStorage.getItem('theme');
 if (storedTheme) {
   root.setAttribute('data-theme', storedTheme);
   switchBtn.setAttribute('aria-checked', storedTheme === 'dark' ? 'true' : 'false');
 } else {
   // Prefer system
   const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
   root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
   switchBtn.setAttribute('aria-checked', prefersDark ? 'true' : 'false');
 }
 switchBtn.addEventListener('click', () => {
   const isDark = root.getAttribute('data-theme') === 'dark';
   const next = isDark ? 'light' : 'dark';
   root.setAttribute('data-theme', next);
   switchBtn.setAttribute('aria-checked', next === 'dark' ? 'true' : 'false');
   localStorage.setItem('theme', next);
 });

 // Country dialing info
 const PHONE_RULES = {
   "1":   { min:10, max:10, name:"United States / Canada", example:"+1 4155551234" },
   "33":  { min:9,  max:9,  name:"France", example:"+33 612345678" },
   "39":  { min:9,  max:10, name:"Italy", example:"+39 3123456789" },
   "44":  { min:10, max:10, name:"United Kingdom", example:"+44 7123456789" },
   "49":  { min:10, max:11, name:"Germany", example:"+49 15123456789" },
   "61":  { min:9,  max:9,  name:"Australia", example:"+61 412345678" },
   "65":  { min:8,  max:8,  name:"Singapore", example:"+65 61234567" },
   "81":  { min:9,  max:9,  name:"Japan", example:"+81 901234567" },
   "82":  { min:9,  max:9,  name:"South Korea", example:"+82 101234567" },
   "86":  { min:11, max:11, name:"China", example:"+86 13123456789" },
   "91":  { min:10, max:10, name:"India", example:"+91 9123456789" },
   "234": { min:10, max:10, name:"Nigeria", example:"+234 8012345678" },
   "353": { min:9,  max:9,  name:"Ireland", example:"+353 861234567" },
   "358": { min:9,  max:9,  name:"Finland", example:"+358 401234567" },
   "971": { min:9,  max:9,  name:"United Arab Emirates", example:"+971 501234567" },
   "237": { min:9,  max:9,  name:"Cameroon", example:"+237 679234567" },
 };

 // Elements
 const form = document.getElementById('userForm');
 const nameEl = document.getElementById('name');
 const emailEl = document.getElementById('email');
 const countryEl = document.getElementById('country');
 const phoneEl = document.getElementById('phone');
 const locationEl = document.getElementById('location');
 const passwordEl = document.getElementById('password');

 const errName = document.getElementById('error-name');
 const errEmail = document.getElementById('error-email');
 const errCountry = document.getElementById('error-country');
 const errPhone = document.getElementById('error-phone');
 const errLocation = document.getElementById('error-location');
 const errPassword = document.getElementById('error-password');

 const fieldName = document.getElementById('field-name');
 const fieldEmail = document.getElementById('field-email');
 const fieldCountry = document.getElementById('field-country');
 const fieldPhone = document.getElementById('field-phone');
 const fieldLocation = document.getElementById('field-location');
 const fieldPassword = document.getElementById('field-password');

 const togglePasswordBtn = document.getElementById('togglePassword');
 const genPasswordBtn = document.getElementById('genPassword');

 const bars = [document.getElementById('bar1'), document.getElementById('bar2'), document.getElementById('bar3'), document.getElementById('bar4')];
 const strengthLabel = document.getElementById('strengthLabel');

 // Populate country select
 const sortedCodes = Object.keys(PHONE_RULES).sort((a,b)=>PHONE_RULES[a].name.localeCompare(PHONE_RULES[b].name));
 for (const code of sortedCodes){
   const opt = document.createElement('option');
   opt.value = code;
   opt.textContent = `${PHONE_RULES[code].name} (+${code})`;
   countryEl.appendChild(opt);
 }

 // Helpers
 const setError = (fieldContainer, errEl, msg) => {
   fieldContainer.classList.add('invalid');
   errEl.textContent = msg || '';
 };
 const setValid = (fieldContainer, errEl) => {
   fieldContainer.classList.remove('invalid');
   errEl.textContent = '';
 };

 // Validations
 function validateName(){
   const v = nameEl.value.trim();
   if (!v){ setError(fieldName, errName, 'Name cannot be empty.'); return false; }
   if (!/^[\p{L}\p{M}.' -]{2,}$/u.test(v)){ setError(fieldName, errName, 'Enter a valid name.'); return false; }
   setValid(fieldName, errName); return true;
 }
 function validateEmail(){
   const v = emailEl.value.trim();
   if (!v){ setError(fieldEmail, errEmail, 'Email cannot be empty.'); return false; }
   if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){ setError(fieldEmail, errEmail, 'Enter a valid email like username@domain.com'); return false; }
   setValid(fieldEmail, errEmail); return true;
 }
 function validateCountry(){
   if (!countryEl.value){ setError(fieldCountry, errCountry, 'Please choose your country.'); return false; }
   setValid(fieldCountry, errCountry); return true;
 }
 function validatePhone(){
   const raw = phoneEl.value;
   const compact = raw.replace(/[\s-().]/g, '');
   if (!compact){ setError(fieldPhone, errPhone, 'Telephone cannot be empty.'); return false; }
   if (!/^\+?\d+$/.test(compact)){ setError(fieldPhone, errPhone, 'Digits only (you may include a leading +).'); return false; }
   if (!compact.startsWith('+')){ setError(fieldPhone, errPhone, 'Include a leading +country code.'); return false; }
   const digits = compact.slice(1);
   let cc = null;
   for (const code of Object.keys(PHONE_RULES).sort((a,b)=>b.length-a.length)){
     if (digits.startsWith(code)){ cc = code; break; }
   }
   if (!cc){ setError(fieldPhone, errPhone, 'Unknown or unsupported country code.'); return false; }
   const nsn = digits.slice(cc.length);
   if (!/^\d*$/.test(nsn)){ setError(fieldPhone, errPhone, 'Digits only after the country code.'); return false; }
   const rule = PHONE_RULES[cc];
   if (nsn.length < rule.min || nsn.length > rule.max){
     setError(fieldPhone, errPhone, `Length must be ${rule.min===rule.max?rule.min:rule.min+'–'+rule.max} digits after +${cc}. Example: ${rule.example}`);
     return false;
   }
   setValid(fieldPhone, errPhone);
   if (countryEl.value !== cc) countryEl.value = cc;
   return true;
 }
 function validateLocation(){
   const v = locationEl.value.trim();
   if (!v){ setError(fieldLocation, errLocation, 'Location cannot be empty.'); return false; }
   const parts = v.split(',').map(p=>p.trim()).filter(Boolean);
   if (parts.length !== 4 || parts.some(p=>p.length<2) || parts.some(p=>!/[A-Za-z]/.test(p))){
     setError(fieldLocation, errLocation, 'Use: street, city, state, country');
     return false;
   }
   setValid(fieldLocation, errLocation); return true;
 }
 function evaluatePassword(pw){
   const lengthOK = pw.length >= 12;
   const lower=/[a-z]/.test(pw), upper=/[A-Z]/.test(pw), digit=/\d/.test(pw), special=/[^A-Za-z0-9]/.test(pw);
   let score = (lengthOK?1:0) + (lower?1:0) + (upper?1:0) + (digit?1:0) + (special?1:0);
   let label='weak', filled=1;
   if (score<=2){ label='weak'; filled=1; }
   else if (score===3){ label='fair'; filled=2; }
   else if (score===4){ label='good'; filled=3; }
   else { label='strong'; filled=4; }
   return { label, filled, ok: lengthOK && lower && upper && digit && special };
 }
 function updateStrengthUI(pw){
   const { label, filled } = evaluatePassword(pw);
   document.getElementById('strengthLabel').textContent = label;
   bars.forEach((b,i)=>{
     b.className='bar';
     if (i<filled) b.classList.add(
       filled<=1?'fill-weak':filled===2?'fill-fair':filled===3?'fill-good':'fill-strong'
     );
   });
 }
 function validatePassword(){
   const pw = passwordEl.value;
   if (!pw){ setError(fieldPassword, errPassword, 'Password cannot be empty.'); updateStrengthUI(''); return false; }
   const res = evaluatePassword(pw);
   updateStrengthUI(pw);
   if (!res.ok){ setError(fieldPassword, errPassword, 'Use ≥12 chars with upper, lower, number, special.'); return false; }
   setValid(fieldPassword, errPassword); return true;
 }

 // Country change -> update phone prefix
 countryEl.addEventListener('change', () => {
   const cc = countryEl.value;
   if (!cc) return;
   const current = phoneEl.value.replace(/[\s-().]/g,'');
   let rest = '';
   if (current.startsWith('+')){
     const digits = current.slice(1);
     let found = null;
     for (const c of Object.keys(PHONE_RULES).sort((a,b)=>b.length-a.length)){
       if (digits.startsWith(c)){ found = c; break; }
     }
     rest = found ? digits.slice(found.length) : digits.replace(/\D/g,'');
   } else {
     rest = current.replace(/\D/g,'');
   }
   phoneEl.value = `+${cc}${rest ? ' ' + rest : ''}`;
   phoneEl.focus();
   validatePhone();
 });

 // Events
 nameEl.addEventListener('input', validateName);
 emailEl.addEventListener('input', validateEmail);
 phoneEl.addEventListener('input', validatePhone);
 locationEl.addEventListener('input', validateLocation);
 passwordEl.addEventListener('input', validatePassword);

 togglePasswordBtn.addEventListener('click', () => {
   const isPw = passwordEl.type === 'password';
   passwordEl.type = isPw ? 'text' : 'password';
   togglePasswordBtn.textContent = isPw ? 'Hide' : 'Show';
   passwordEl.focus();
 });

 function generatePassword(len=18){
   const L='abcdefghijklmnopqrstuvwxyz', U=L.toUpperCase(), D='0123456789', S='!@#$%^&*()-_=+[]{};:,.?/|~';
   const all=L+U+D+S;
   const pick = s => s[Math.floor(Math.random()*s.length)];
   const required=[pick(L), pick(U), pick(D), pick(S)];
   const remaining=Math.max(12, Math.min(64, len))-required.length;
   const rnd = (n)=> (window.crypto?.getRandomValues(new Uint32Array([0]))[0] ?? Math.floor(Math.random()*0xffffffff)) % n;
   const rest = Array.from({length:remaining}, ()=> all[rnd(all.length)]);
   const arr = required.concat(rest);
   for (let i=arr.length-1;i>0;i--){ const j=rnd(i+1); [arr[i],arr[j]]=[arr[j],arr[i]]; }
   return arr.join('');
 }
 genPasswordBtn.addEventListener('click', () => {
   const pw = generatePassword(18);
   passwordEl.value = pw;
   updateStrengthUI(pw);
   validatePassword();
   passwordEl.focus();
   passwordEl.setSelectionRange(pw.length, pw.length);
 });

 document.getElementById('resetBtn').addEventListener('click', () => {
   [fieldName, fieldEmail, fieldCountry, fieldPhone, fieldLocation, fieldPassword].forEach(fc => fc.classList.remove('invalid'));
   [errName, errEmail, errCountry, errPhone, errLocation, errPassword].forEach(e => e.textContent='');
   updateStrengthUI('');
   strengthLabel.textContent = 'weak';
   bars.forEach(b => b.className='bar');
   countryEl.value='';
 });

 form.addEventListener('submit', (e) => {
   e.preventDefault();
   const ok = [validateName(), validateEmail(), validateCountry(), validatePhone(), validateLocation(), validatePassword()].every(Boolean);
   if (ok) {
     alert('WELCOME! ()');
     form.reset();
     document.getElementById('resetBtn').click();
   } else {
     const firstInvalid = document.querySelector('.invalid input, .invalid select');
     if (firstInvalid) firstInvalid.focus();
   }
 });

 // Sync country when phone loses focus
 phoneEl.addEventListener('blur', ()=>{
   const v = phoneEl.value.replace(/[\s-().]/g,'');
   if (!v.startsWith('+')) return;
   const digits = v.slice(1);
   let cc = null;
   for (const code of Object.keys(PHONE_RULES).sort((a,b)=>b.length-a.length)){
     if (digits.startsWith(code)){ cc = code; break; }
   }
   if (cc) countryEl.value = cc;
 });

 // Initialize strength UI
 updateStrengthUI('');