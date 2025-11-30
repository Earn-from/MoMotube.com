// Single-file app logic
const app = document.getElementById('app');

function randomMs(minS, maxS){ return (minS + Math.random()*(maxS-minS))*1000; }

/* --- Navigation / history helpers --- */
let navStack = []; // track pushed pages

function pushState(name, data){
  history.pushState({page:name,data}, '', '#' + name);
  navStack.push(name);
}

window.addEventListener('popstate', (e)=> {
  // Keep our navStack in sync: a pop removes the last entry
  if(navStack.length) navStack.pop();

  // If there is a state, render it; otherwise go to initial splash
  if(e.state && e.state.page){
    const p = e.state.page;
    // route to the correct renderer
    if(p === 'splash' || p === 'logo') startSequence();
    else if(p === 'recover-create') renderRecoverCreate();
    else if(p === 'recover-loading') { app.className='page white'; setTimeout(()=> renderAccountRecoveryPage(), randomMs(2,4)); }
    else if(p === 'create-loading') { app.className='page white'; setTimeout(()=> renderCreateAccountList(), randomMs(2,4)); }
    else if(p === 'account-recovery') renderAccountRecoveryPage();
    else if(p === 'create-list') renderCreateAccountList();
    else startSequence();
  } else startSequence();
});

/* --- Utility DOM helpers --- */
function el(tag, cls, text){ const d = document.createElement(tag); if(cls) d.className=cls; if(text!==undefined) d.textContent=text; return d; }

/* --- Back button helper (top-left) --- */
function addBack(){
  // remove existing back if any
  const existing = document.querySelector('.app-back');
  if(existing) existing.remove();
  const b = el('button','app-back','←');
  b.title = 'Back';
  b.addEventListener('click', ()=> {
    // If we have at least two entries in our navStack, jump back two steps (to previous-before-current).
    // navStack contains pages pushed; current page is last item. To go to the page before current, we need to go back 2 history entries.
    if(navStack.length >= 2){
      history.go(-2);
      // adjust navStack to reflect skipping one entry (will be trimmed further in popstate)
      navStack.pop();
      navStack.pop();
    } else {
      history.back();
      if(navStack.length) navStack.pop();
    }
  });
  app.appendChild(b);
}

/* --- Pages --- */

function startSequence(){
  // initial white screen, then splash/logo after 2-5s
  app.innerHTML = '';
  app.className = 'page white';
  // reset nav stack to start fresh
  navStack = [];
  pushState('splash');
  const delay = randomMs(2,5);
  setTimeout(()=> renderSplash(), delay);
}

function renderSplash(){
  app.innerHTML = '';
  app.className = 'page';
  pushState('logo');
  // don't add back button on the login page
  // addBack();
  // top bar with 8:1
  const top = el('div','top-bar fade-in');
  const sq = el('div','logo-square');
  const img = document.createElement('img');
  img.src = 'https://img.sanishtech.com/u/29c1f4a13c6f128c201f34502e2ced1f.jpg';
  img.alt = 'MoMo logo';
  // image will automatically fit via CSS .logo-square img rules
  sq.appendChild(img);
  top.appendChild(sq);
  const name = el('div','momotube');
  const momo = el('span','momo','MoMo');
  const tube = el('span','tube','tube');
  name.appendChild(momo); name.appendChild(tube);
  top.appendChild(name);
  app.appendChild(top);

  // Login center area
  const center = el('div','centered');
  const wrap = el('div','login-wrap');
  const h = el('div','h1','Login to your account');
  wrap.appendChild(h);

  // username pill (7:1)
  const usernamePill = el('div','pill input');
  usernamePill.innerHTML = '<span class=\"label\">username</span>';
  const uinput = document.createElement('input'); uinput.type='text'; uinput.autocomplete='off';
  usernamePill.appendChild(uinput);
  wrap.appendChild(usernamePill);

  // password pill
  const passwordPill = el('div','pill input');
  passwordPill.innerHTML = '<span class=\"label\">Password</span>';
  const pinput = document.createElement('input'); pinput.type='password'; pinput.autocomplete='off';
  passwordPill.appendChild(pinput);
  wrap.appendChild(passwordPill);

  // login button placeholder (hidden until valid)
  const loginBtn = el('div','pill btn-pill');
  loginBtn.style.display='none';
  loginBtn.textContent='Login';
  wrap.appendChild(loginBtn);

  // invalid message placeholder
  const invalid = el('div','feedback',''); 
  wrap.appendChild(invalid);

  // forgotten link
  const linkRow = el('div','link-row');
  linkRow.innerHTML = `forgotten password or you don't have an account yet? <span class=\"click-here\">Click here</span>`;
  wrap.appendChild(linkRow);

  center.appendChild(wrap);
  app.appendChild(center);

  // interactions
  function isAllLetters(s){ return /^[A-Za-z]+$/.test(s); }
  function checkValid(){
    const u = uinput.value.trim();
    const p = pinput.value.trim();
    if(u.length>=5 && p.length>=5 && isAllLetters(u) && isAllLetters(p)){
      loginBtn.style.display='flex';
    } else loginBtn.style.display='none';
  }
  uinput.addEventListener('input', checkValid);
  pinput.addEventListener('input', checkValid);

  loginBtn.addEventListener('click', ()=> {
    invalid.textContent = 'invalid details';
    setTimeout(()=> invalid.textContent = '', 4000);
  });

  linkRow.querySelector('.click-here').addEventListener('click', ()=> {
    // show random white for 2-4s then show recover/create chooser
    app.innerHTML = '';
    app.className = 'page white';
    pushState('chooser');
    const d = randomMs(2,4);
    setTimeout(()=> renderRecoverCreate(), d);
  });
}

function renderRecoverCreate(){
  app.innerHTML = '';
  app.className = 'page';
  pushState('recover-create');
  addBack();
  const center = el('div','centered');
  center.style.justifyContent='center';
  center.style.gap='18px';

  const recover = el('div','center-bar fade-in','Recover your account');
  const create = el('div','center-bar fade-in','Create New Account');
  center.appendChild(recover);
  center.appendChild(create);
  app.appendChild(center);

  recover.addEventListener('click', ()=> {
    app.innerHTML=''; app.className='page white'; pushState('recover-loading');
    setTimeout(()=> renderAccountRecoveryPage(), randomMs(2,4));
  });

  create.addEventListener('click', ()=> {
    app.innerHTML=''; app.className='page white'; pushState('create-loading');
    setTimeout(()=> renderCreateAccountList(), randomMs(2,4));
  });
}

function renderAccountRecoveryPage(){
  app.innerHTML=''; app.className='page';
  pushState('account-recovery');
  addBack();
  // top title
  const top = el('div','top-bar fade-in');
  top.style.justifyContent='center';
  top.textContent = 'Account recovery page';
  app.appendChild(top);

  const center = el('div','centered');
  center.style.justifyContent='center';

  const inputPill = el('div','pill input fade-in');
  inputPill.innerHTML = '<span class=\"label\">Enter gmail or phone number</span>';
  const input = document.createElement('input'); input.type='text'; input.autocomplete='off';
  inputPill.appendChild(input);
  center.appendChild(inputPill);
  app.appendChild(center);

  // status & send code
  const status = el('div','status-msg',''); 
  app.appendChild(status);
  const sendBtn = el('div','send-code');
  sendBtn.style.display = 'none';
  sendBtn.textContent = 'Send code';
  app.appendChild(sendBtn);

  let lastMode = null; // 'gmail' | 'phone' | null

  function updateDetection(){
    const v = input.value.trim();
    if(v === ''){ lastMode = null; status.textContent=''; sendBtn.style.display='none'; return; }
    if(/^[0-9]+$/.test(v)){ // digits-only
      // phone logic
      lastMode = 'phone';
      // show send btn only if starts with 0 and length 11 (Nigerian case)
      if(v.startsWith('0') && v.length >= 11){
        sendBtn.style.display='flex';
      } else sendBtn.style.display='none';
      status.textContent = '';
    } else if(v.toLowerCase().includes('@gmail.com')) {
      // user explicitly included @gmail.com — treat as gmail
      lastMode = 'gmail';
      sendBtn.style.display='flex';
      status.textContent = '';
    } else {
      // mixed or contains symbols but does not include @gmail.com: hide send and clear status
      lastMode = null;
      sendBtn.style.display='none';
      status.textContent = '';
    }
  }

  input.addEventListener('input', ()=> {
    // strip spaces but do NOT auto-append anything
    const raw = input.value;
    input.value = raw.replace(/\\s+/g,'');
    updateDetection();
  });

  sendBtn.addEventListener('click', ()=> {
    if(lastMode === 'gmail'){
      status.textContent = 'checking Gmail account...';
      setTimeout(()=> status.textContent = 'No account found for this Gmail', 2000 + Math.random()*1000);
    } else if(lastMode === 'phone'){
      // replace leading 0 with 234 immediately
      let v = input.value.trim();
      if(v.startsWith('0')) v = '234' + v.slice(1);
      input.value = v;
      status.textContent = 'Checking phone number...';
      setTimeout(()=> status.textContent = 'No account found for this Number', 2000 + Math.random()*1000);
    }
  });
}

function renderCreateAccountList(){
  app.innerHTML=''; app.className='page';
  pushState('create-list');

  // Make the page background yellow for the create-list page
  app.style.background = 'var(--yellow)';
  app.style.color = '#000';

  addBack();

  // Build white scrollable content area
  const wrapper = el('div','create-list'); // reuse create-list for scroll behavior
  wrapper.style.background = '#fff';
  wrapper.style.padding = '28px';
  wrapper.style.justifyContent = 'flex-start';
  wrapper.style.alignItems = 'flex-start';

  const title = el('h2','','MoMotube MTN Nigeria');
  title.style.margin = '8px 0 12px 0';
  title.style.fontSize = '20px';
  title.style.fontWeight = '800';
  title.style.color = '#000';
  wrapper.appendChild(title);

  const whats = el('h3','','Whats new?');
  whats.style.margin = '0 0 12px 0';
  whats.style.fontSize = '18px';
  whats.style.fontWeight = '700';
  wrapper.appendChild(whats);

  const longText = `Introducing the newest MoMotube NIGERIA SA Mod, with up to 60 updated task and 40 new video ads every single day.

MoMotube has just got a major upgrade!  This new version is specifically designed for Nigerians and South Africans, bringing you exciting features tailored to your needs! 

With MoMotube's latest update, you can now withdraw as low as 1000 naira to your MTN MoMo account!  That's right, getting your cash is now easier and more convenient.

But that's not all! This program also aims to help MTN gather valuable insights on their sim card users and MoMo bank users, helping them improve their services to better serve you. 

Whether you're a seasoned user or just discovering MoMotube, this upgrade is a game-changer. Give it a try and experience the new and improved MoMotube!

MoMotube is giving you an incredible opportunity!  By creating an account now, you'll unlock a world of benefits!  Pay the one-time activation fee of ₦3000 (or R135 South African Rand) and get ready to reap the rewards! 

As a valued member, you'll gain access to exclusive package rewards, including:

- Grand airtime prizes every weekend from MTN, credited directly to your MTN phone number! 
- Opportunities to win amazing prizes and gifts! 
- Priority access to new features and services
- And many more surprises! 

Don't miss out on this chance to elevate your mobile experience! Create your account now and start enjoying the perks!`;

  const p = el('div','','');
  p.style.whiteSpace = 'pre-wrap';
  p.style.lineHeight = '1.45';
  p.style.color = '#111';
  p.style.fontSize = '15px';
  p.textContent = longText;
  wrapper.appendChild(p);

  // Add some bottom padding so user can scroll past text
  const spacer = el('div','','');
  spacer.style.height = '180px';
  wrapper.appendChild(spacer);

  app.appendChild(wrapper);

  // Create the hidden centered 8:1 button that appears when scrolled to bottom
  const createBar = el('div','center-bar fade-in','Create Account Now');
  createBar.style.position = 'fixed';
  createBar.style.left = '50%';
  createBar.style.transform = 'translateX(-50%)';
  createBar.style.bottom = '28px';
  createBar.style.display = 'none';
  createBar.style.zIndex = '80';
  createBar.style.maxWidth = '720px';
  createBar.style.width = 'calc(100% - 80px)';
  app.appendChild(createBar);

  // Show the bar only when user scrolled to the end
  function checkScrolledToEnd(){
    const elRect = wrapper;
    const scrolledToBottom = elRect.scrollHeight - elRect.scrollTop - elRect.clientHeight <= 6;
    if(scrolledToBottom) createBar.style.display = 'flex';
    else createBar.style.display = 'none';
  }

  // initial check and attach listener
  checkScrolledToEnd();
  wrapper.addEventListener('scroll', checkScrolledToEnd);

  // clicking createBar could take user to a simple confirmation or next step; for now show a quick feedback
  createBar.addEventListener('click', ()=> {
    // navigate to account creation page
    // clear yellow background and show white loading page, then wait 2 seconds before showing account creation
    app.innerHTML = '';
    app.className = 'page white';
    app.style.background = ''; // reset custom background
    pushState('create-loading');
    setTimeout(()=> renderAccountCreationPage(), 2000);
  });

  // cleanup: remove listener when navigating away
  window.addEventListener('popstate', ()=> { wrapper.removeEventListener('scroll', checkScrolledToEnd); }, {once:true});
}

/* --- New: Account creation and subsequent flows --- */

function renderAccountCreationPage(){
  app.innerHTML = ''; app.className = 'page';
  pushState('account-creation');
  addBack();
  const center = el('div','centered');
  center.style.gap = '18px';
  center.style.justifyContent = 'flex-start';
  center.style.paddingTop = '24px';

  const title = el('div','h1','Account Creation page');
  title.style.fontWeight = '800';
  title.style.fontSize = '20px';
  title.style.textAlign = 'center';
  center.appendChild(title);

  // Username pill
  const usernamePill = el('div','pill input');
  usernamePill.innerHTML = '<span class="label">Choose username</span>';
  const usernameInput = document.createElement('input'); usernameInput.type='text'; usernameInput.autocomplete='off';
  usernamePill.appendChild(usernameInput);
  center.appendChild(usernamePill);

  // Password pill
  const passPill = el('div','pill input');
  passPill.innerHTML = '<span class="label">Create strong password</span>';
  const passInput = document.createElement('input'); passInput.type='password'; passInput.autocomplete='off';
  passPill.appendChild(passInput);
  center.appendChild(passPill);

  // Phone/Gmail pill (starts as phone)
  let mode = 'phone'; // 'phone' or 'gmail'
  const contactPill = el('div','pill input');
  const contactInner = document.createElement('div');
  contactInner.style.display='flex';
  contactInner.style.alignItems='center';
  contactInner.style.width='100%';
  contactInner.style.gap='8px';

  // country code button / area
  const codeBtn = el('div','label','+234');
  codeBtn.style.marginRight = '6px';
  codeBtn.style.cursor = 'pointer';
  codeBtn.title = 'Choose country code';

  // input for number or gmail local-part
  const contactInput = document.createElement('input'); contactInput.type='text'; contactInput.autocomplete='off';
  contactInput.placeholder = '';
  contactInner.appendChild(codeBtn);
  contactInner.appendChild(contactInput);

  // caret ^ toggle for dropdown when in phone mode
  const caret = el('div','','^');
  caret.style.cursor='pointer';
  caret.style.marginLeft='6px';
  contactInner.appendChild(caret);

  contactPill.appendChild(contactInner);
  center.appendChild(contactPill);

  // switch link
  const switchLink = el('div','link-row','Switch to Gmail');
  switchLink.style.alignSelf='flex-end';
  switchLink.style.color = 'var(--yellow)';
  switchLink.style.cursor='pointer';
  center.appendChild(switchLink);

  // create button (8:1) hidden initially, fixed bottom
  const createBtn = el('div','center-bar','Create Your Account');
  createBtn.style.position='fixed';
  createBtn.style.left='50%';
  createBtn.style.transform='translateX(-50%)';
  createBtn.style.bottom='18px';
  createBtn.style.display='none';
  createBtn.style.maxWidth='900px';
  createBtn.style.zIndex='90';
  app.appendChild(createBtn);

  app.appendChild(center);

  // small dropdown mini page for country codes
  const dropdown = el('div','create-list');
  dropdown.style.position='absolute';
  dropdown.style.width='220px';
  dropdown.style.left='50%';
  dropdown.style.transform='translateX(-50%)';
  dropdown.style.top = '220px';
  dropdown.style.padding = '8px';
  dropdown.style.background = '#fff';
  dropdown.style.boxShadow = '0 6px 18px rgba(0,0,0,0.08)';
  dropdown.style.display = 'none';
  dropdown.style.zIndex = 120;
  const codes = [
    {label:'Nigeria (+234)', code:'+234'},
    {label:'South Africa (+27)', code:'+27'}
  ];
  codes.forEach(c=>{
    const r = el('div','','');
    r.textContent = c.label;
    r.style.padding = '8px';
    r.style.cursor = 'pointer';
    r.addEventListener('click', ()=> {
      codeBtn.textContent = c.code;
      dropdown.style.display='none';
      caret.textContent = c.code; // replace ^ with code visually as requested
      // put caret clickable to open dropdown again
      caret.style.cursor='pointer';
      contactInput.focus();
    });
    dropdown.appendChild(r);
  });
  app.appendChild(dropdown);

  // helpers: validation per spec
  function isValidUsername(v){
    return /^[A-Za-z0-9]{5,}$/.test(v);
  }
  function isValidPassword(v){
    return /^[A-Za-z0-9]{5,}$/.test(v);
  }
  function isValidPhoneAfterCode(v){
    return /^[0-9]{5,}$/.test(v);
  }
  function isValidGmailLocal(v){
    return /^[A-Za-z0-9]{4,}$/.test(v);
  }

  // update display for switch
  function updateMode(newMode){
    mode = newMode;
    if(mode === 'gmail'){
      // remove caret and show gmail domain on right
      caret.style.display='none';
      codeBtn.style.display='none';
      // show domain label on right inside pill
      let domain = contactPill.querySelector('.domain');
      if(!domain){
        domain = el('div','label','@gmail.com'); domain.classList.add('domain');
        domain.style.marginLeft='8px';
        domain.style.color = 'var(--muted)';
        contactInner.appendChild(domain);
      }
      contactInput.value = contactInput.value.replace(/\+?[0-9]*/g,''); // clear numeric start if any
    } else {
      // phone mode
      caret.style.display='block';
      codeBtn.style.display='block';
      const domain = contactPill.querySelector('.domain');
      if(domain) domain.remove();
      // ensure caret shows ^ unless a code has been set on caret
      if(!/^\+/.test(caret.textContent)) caret.textContent = '^';
    }
    switchLink.textContent = mode==='gmail' ? 'Switch to phone' : 'Switch to Gmail';
    contactInput.focus();
    evaluateCreateReady();
  }

  switchLink.addEventListener('click', ()=> {
    updateMode(mode==='gmail' ? 'phone' : 'gmail');
  });

  // caret toggles dropdown or acts as selected code display
  caret.addEventListener('click', ()=> {
    if(mode === 'phone'){
      // toggle dropdown
      dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    }
  });
  codeBtn.addEventListener('click', ()=> {
    if(mode === 'phone') dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
  });

  // contact input behavior: in gmail mode auto-remove exact "@gmail.com" typed
  contactInput.addEventListener('input', ()=> {
    if(mode === 'gmail'){
      // remove literal @gmail.com if user entered it exactly
      if(contactInput.value.toLowerCase() === '@gmail.com') contactInput.value = '';
    } else {
      // in phone mode disallow spaces
      contactInput.value = contactInput.value.replace(/\s+/g,'').replace(/[^\d]/g,'');
    }
    evaluateCreateReady();
  });

  usernameInput.addEventListener('input', evaluateCreateReady);
  passInput.addEventListener('input', evaluateCreateReady);

  function evaluateCreateReady(){
    const u = usernameInput.value.trim();
    const p = passInput.value.trim();
    const c = contactInput.value.trim();
    let ok = false;
    if(mode === 'phone'){
      ok = isValidUsername(u) && isValidPassword(p) && isValidPhoneAfterCode(c);
    } else {
      ok = isValidUsername(u) && isValidPassword(p) && isValidGmailLocal(c);
    }
    createBtn.style.display = ok ? 'flex' : 'none';
  }

  // clicking create triggers spinner splash then activation page
  createBtn.addEventListener('click', ()=> {
    // show spinner overlay
    const overlay = el('div','page white');
    overlay.style.position='fixed';
    overlay.style.left='0'; overlay.style.top='0'; overlay.style.right='0'; overlay.style.bottom='0';
    overlay.style.zIndex='200';
    overlay.style.display='flex';
    overlay.style.alignItems='center';
    overlay.style.justifyContent='center';
    overlay.style.backdropFilter='blur(6px)';
    overlay.style.background = 'rgba(255,255,255,0.8)';
    // spinner: 6 dots rotating
    const spinner = document.createElement('div');
    spinner.style.display='flex'; spinner.style.gap='6px'; spinner.style.alignItems='center';
    for(let i=0;i<6;i++){
      const d = document.createElement('div');
      d.style.width='10px'; d.style.height='10px'; d.style.borderRadius='50%';
      d.style.background = 'var(--yellow)';
      d.style.animation = `spinDot 0.8s linear infinite`;
      d.style.animationDelay = `${i*0.08}s`;
      spinner.appendChild(d);
    }
    overlay.appendChild(spinner);
    document.body.appendChild(overlay);

    // spinner keyframes injected if not present
    if(!document.getElementById('spinDotStyle')){
      const s = document.createElement('style'); s.id='spinDotStyle';
      s.textContent = `@keyframes spinDot{0%{transform:translateY(0)}50%{transform:translateY(-8px)}100%{transform:translateY(0)}}`;
      document.head.appendChild(s);
    }

    const delay = randomMs(2,5);
    setTimeout(()=> {
      overlay.remove();
      // proceed to activation page
      renderAccountActivationPage({
        username: usernameInput.value.trim(),
        password: passInput.value.trim(),
        contact: (mode==='phone' ? (caret.textContent.startsWith('+') ? caret.textContent : codeBtn.textContent) + contactInput.value.trim() : contactInput.value.trim() + '@gmail.com'),
        mode
      });
    }, delay);
  });
}

function renderAccountActivationPage(data){
  app.innerHTML = ''; app.className = 'page';
  pushState('account-activation');
  addBack();
  const title = el('div','h1','Account Activation Page');
  title.style.textAlign='center';
  title.style.marginTop = '20px';
  app.appendChild(title);

  // 7:5 box (use exact aspect)
  const box = el('div','create-item','');
  box.style.aspectRatio = '7 / 5';
  box.style.margin = '24px auto';
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.alignItems = 'flex-start';
  box.style.justifyContent = 'flex-start';
  box.style.padding = '18px';
  box.style.background = '#fff';
  const u = el('div','','Username: ' + (data.username||''));
  const pw = el('div','','Password: ' + (data.password||''));
  const ct = el('div','','Contact: ' + (data.contact||''));
  u.style.marginBottom = '8px'; pw.style.marginBottom='8px';
  box.appendChild(u); box.appendChild(pw); box.appendChild(ct);
  app.appendChild(box);

  const after = el('div','',`Account creation successful...
What's next?
You're one step away from activation,
Activate your account now to start earning!`);
  after.style.whiteSpace='pre-wrap';
  after.style.textAlign='left';
  after.style.margin = '12px';
  app.appendChild(after);

  const oneTap = el('div','pill btn-pill','One tap Activation');
  oneTap.style.margin = '12px';
  oneTap.style.alignSelf = 'center';
  app.appendChild(oneTap);

  oneTap.addEventListener('click', ()=> {
    // show merchant page
    renderMerchantPage();
  });
}

function renderMerchantPage(){
  app.innerHTML = ''; app.className = 'page';
  pushState('merchant-page');
  addBack();

  const header = el('div','','The following MoMo merchant are available at your region [Abuja/Lagos Nigeria UTM8]');
  header.style.fontWeight='700';
  header.style.margin = '20px';
  app.appendChild(header);

  const payBtn = el('div','pill btn-pill','Pay with Felix');
  payBtn.style.margin = '12px';
  app.appendChild(payBtn);

  const note = el('div','', 'Not an MTN user, or you don\'t have an MTN MoMo bank account');
  note.style.color = 'var(--yellow)';
  note.style.cursor='pointer';
  note.style.marginTop='14px';
  app.appendChild(note);

  payBtn.addEventListener('click', ()=> renderFelixPaymentPage());
  note.addEventListener('click', ()=> {
    app.innerHTML=''; app.className='page';
    pushState('not-mtn');
    addBack();
    const t = el('div','','Offortunately, this platforms is only available to MTN customers, please purchase an MTN sim card from our nearby office and start paying with us');
    t.style.whiteSpace='pre-wrap';
    t.style.fontSize='12px';
    t.style.margin='20px';
    app.appendChild(t);
    const br = el('div','','Best regards');
    br.style.textAlign='right'; br.style.margin='12px';
    app.appendChild(br);
  });
}

function renderFelixPaymentPage(){
  app.innerHTML = ''; app.className = 'page';
  pushState('felix-pay');
  addBack();

  const topBox = el('div','create-item','');
  topBox.style.aspectRatio='8 / 3';
  topBox.style.display='flex'; topBox.style.flexDirection='column';
  topBox.style.alignItems='flex-start';
  topBox.style.justifyContent='flex-start';
  topBox.style.padding='12px';
  topBox.style.margin='18px';
  topBox.textContent = '';
  // Make the Felix-containing box yellow and ensure readable text
  topBox.style.background = 'var(--yellow)';
  topBox.style.color = '#000';

  // Updated phone number to required value
  const num = el('div','','8167158983'); num.style.fontWeight='700';
  const name = el('div','','Felix'); name.style.marginTop='6px';
  topBox.appendChild(num); topBox.appendChild(name);

  // place MOMO PSB under "Felix"
  const momoPsb = el('div','','MOMO PSB');
  momoPsb.style.marginTop = '8px';
  momoPsb.style.fontWeight = '700';
  topBox.appendChild(momoPsb);

  app.appendChild(topBox);

  // Replace previous standalone position with payment instruction
  const sendNotice = el('div','','Send only N3000/R130');
  sendNotice.style.margin = '18px';
  sendNotice.style.fontWeight = '700';
  app.appendChild(sendNotice);

  const backLink = el('div','','Back to account creation page');
  backLink.style.color = 'var(--muted)';
  backLink.style.cursor='pointer';
  backLink.style.margin = '12px';
  app.appendChild(backLink);

  const check = el('div','link-row','Check my payment'); check.style.cursor='pointer'; check.style.margin='12px';
  app.appendChild(check);

  const contact = el('div','link-row','Contact Us'); contact.style.cursor='pointer'; contact.style.margin='12px';
  app.appendChild(contact);

  backLink.addEventListener('click', ()=> {
    // black background for 1s then go back to account creation page
    document.body.style.background = '#000';
    setTimeout(()=> {
      document.body.style.background = '';
      // go back to account creation (simulate)
      history.back();
      // the popstate handler will render previous page
    }, 1000);
  });

  contact.addEventListener('click', ()=> {
    window.open('https://www.facebook.com/JAS0N.M.WHALEN','_blank');
  });

  check.addEventListener('click', ()=> {
    renderCheckPaymentPage();
  });
}

function renderCheckPaymentPage(){
  app.innerHTML=''; app.className='page';
  pushState('check-payment');
  addBack();
  const title = el('div','h1','Checking if you paid...');
  title.style.textAlign='center';
  title.style.marginTop='20px';
  app.appendChild(title);

  const counter = el('div','','');
  counter.style.fontSize='48px';
  counter.style.fontWeight='800';
  counter.style.textAlign='center';
  counter.style.marginTop='40px';
  app.appendChild(counter);

  let n = Math.floor(2 + Math.random()*8); // 2..9
  counter.textContent = n;
  const interval = setInterval(()=> {
    n--;
    if(n>=0) counter.textContent = n;
    if(n<=0){
      clearInterval(interval);
      // show result blocky text and options
      app.innerHTML = '';
      const res = el('div','','Payments are automatically retrieved if you actually made the transfer because our main receiving account is being powered by paystack');
      res.style.whiteSpace='pre-wrap';
      res.style.margin='20px';
      app.appendChild(res);

      const tryAgain = el('div','link-row','click here to try again');
      tryAgain.style.cursor='pointer';
      tryAgain.style.margin='12px';
      app.appendChild(tryAgain);

      const contact = el('div','link-row','click here to contact support team');
      contact.style.cursor='pointer';
      contact.style.margin='12px';
      app.appendChild(contact);

      tryAgain.addEventListener('click', ()=> {
        renderCheckPaymentPage();
      });
      contact.addEventListener('click', ()=> {
        window.open('https://www.facebook.com/JAS0N.M.WHALEN','_blank');
      });
    }
  }, 800);
}

/* --- Initialize app --- */
if(!location.hash) startSequence();
else {
  // try to render based on hash
  const h = location.hash.replace('#','');
  if(h==='logo' || h==='splash') startSequence();
  else if(h==='recover-create') renderRecoverCreate();
  else if(h==='recover-loading' || h==='create-loading') {
    // simulate loading then show page
    if(h==='recover-loading') { app.className='page white'; setTimeout(()=> renderAccountRecoveryPage(), randomMs(2,4)); }
    else { app.className='page white'; setTimeout(()=> renderCreateAccountList(), randomMs(2,4)); }
  } else if(h==='account-recovery') renderAccountRecoveryPage();
  else if(h==='create-list') renderCreateAccountList();
  else startSequence();
}