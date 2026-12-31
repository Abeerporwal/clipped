(() => {
  'use strict';

  const demo = document.querySelector('#clipped-playground');
  if (!demo) return;

  const get = (id) => document.getElementById(id);
  const panel = get('clip-demo');
  const search = get('demo-search');
  const list = get('demo-list');
  const menu = get('demo-context-menu');
  const destination = get('demo-destination');
  const destinationObject = get('demo-destination-object');
  const status = get('demo-live');
  const folderDialog = get('folder-dialog');
  const snippetDialog = get('snippet-dialog');
  const settingsDialog = get('settings-dialog');
  const settingsActionDialog = get('demo-settings-action');
  const confirmDialog = get('confirm-dialog');
  const narrow = matchMedia('(max-width: 680px)');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const storageKey = 'clipped-preview-510';
  const sampleImage = 'assets/demo/design-review.png';
  const appIcon = 'assets/favicon.png';
  const sourceIcons = {
    'Google Chrome': 'chrome.png', Notes: 'notes.png', Pages: 'pages.png',
    Safari: 'safari.png', Finder: 'finder.png', 'This browser': 'chrome.png'
  };
  const textTypes = ['Text', 'Links', 'Code'];
  const folderIcons = ['folder', 'book', 'briefcase', 'house', 'star', 'terminal', 'heart', 'tray'];
  const folderColors = {
    Blue: '#4f98ff', Mint: '#00cbb8', Orange: '#ff9b40', Purple: '#b57aff', Pink: '#ff75a1'
  };
  const typeIcons = { Text: 'text', Links: 'link', Code: 'code', Images: 'photo', Files: 'file', Videos: 'video' };
  const shortcutSymbols = {
    'option-command': '⌥⌘', 'control-command': '⌃⌘', 'control-shift': '⌃⇧',
    'option-shift-command': '⌥⇧⌘', 'control-option-command': '⌃⌥⌘'
  };
  const sampleSources = ['Google Chrome', 'Notes', 'Pages', 'Safari', 'Xcode', 'This browser'];
  const presetSizes = { small: [460, 440], medium: [510, 550], large: [600, 660] };
  const supportedChoices = {
    size: Object.keys(presetSizes), limit: ['25', '50', '100', '200', '500', '1000'],
    days: ['0', '1', '7', '14', '30', '90', '365'], mb: ['32', '64', '128', '256', '512'],
    clipboard: ['default', 'ask', 'allow', 'deny'], shortcutModifiers: Object.keys(shortcutSymbols)
  };

  function defaultPreferences() {
    return {
      name: 'Nova', login: false, automaticPaste: false, dock: true, menuBar: true,
      joinOcr: true, glass: true, size: 'medium', rememberPosition: true, compact: false,
      shortcutModifiers: 'option-command', shortcutKey: 'V', limit: '1000', days: '30', mb: '128',
      skipSecrets: false, excluded: [], clipboard: 'default', accessibility: false, inputMonitoring: true,
      position: null
    };
  }

  function restorePreferences(saved) {
    const result = defaultPreferences();
    if (!saved || typeof saved !== 'object') return result;
    for (const [key, defaults] of Object.entries(result)) {
      if (typeof defaults === 'boolean' && typeof saved[key] === 'boolean') result[key] = saved[key];
      if (supportedChoices[key]?.includes(saved[key])) result[key] = saved[key];
    }
    if (typeof saved.name === 'string') result.name = saved.name.trim().slice(0, 32);
    if (typeof saved.shortcutKey === 'string' && /^[A-Z]$/.test(saved.shortcutKey)) result.shortcutKey = saved.shortcutKey;
    if (Array.isArray(saved.excluded)) result.excluded = sampleSources.filter((source) => saved.excluded.includes(source));
    if (Array.isArray(saved.position) && saved.position.length === 2 && saved.position.every(Number.isFinite)) {
      result.position = saved.position;
    }
    return result;
  }

  function dateKey(offset = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((part) => String(part).padStart(2, '0')).join('-');
  }

  function formatClipDate(value, includeYear = false) {
    const [year, month, day] = String(value || '').split('-').map(Number);
    if (!year || !month || !day) return String(value || 'Unknown date');
    return new Intl.DateTimeFormat(undefined, {
      month: 'short', day: 'numeric', ...(includeYear ? { year: 'numeric' } : {})
    }).format(new Date(year, month - 1, day));
  }

  function clipGroupLabel(item) {
    const date = item.usedOn || item.createdOn || dateKey();
    const today = dateKey();
    const yesterday = dateKey(-1);
    const relative = date === today ? 'TODAY' : date === yesterday ? 'YESTERDAY' : '';
    const absolute = formatClipDate(date, !relative).toLocaleUpperCase();
    const day = relative ? `${relative} · ${absolute}` : absolute;
    return item.pinned ? `PINNED · ${day}` : day;
  }

  function sampleState() {
    const folders = [
      { id: 'school', name: 'School Work', icon: 'book', tint: 'Mint' },
      { id: 'work', name: 'Work', icon: 'folder', tint: 'Default' }
    ];
    const today = dateKey();
    const yesterday = dateKey(-1);
    const entries = [
      { id: 'welcome', title: 'Welcome message', content: 'Welcome to Clipped. This is your sample clipboard history.' },
      { id: 'meeting', title: 'Meeting notes', content: 'Agree on the launch date and send the notes to the team.', app: 'Google Chrome' },
      { id: 'design', title: 'Design review', content: 'Review typography and contrast before exporting the mockups.', app: 'Google Chrome' },
      { id: 'handoff', title: 'Project handoff', content: 'Send the draft to the team by Thursday.', app: 'Google Chrome' },
      { id: 'reading', title: 'Reading list', content: 'Chapter 4: take notes on the worked examples.', app: 'Notes', folderId: 'school' },
      { id: 'styled', title: 'Styled text', content: 'Styled text', rich: true, sampleStyle: 'styled', app: 'Pages' },
      {
        id: 'image', type: 'Images', title: 'Image · 700 × 428', app: 'Screenshot',
        content: 'Design review\nTuesday at 10:30\nBring the revised mockups',
        ocrRaw: 'Design review\nTuesday at 10:30\nBring the revised mockups',
        ocrJoined: 'Design review Tuesday at 10:30 Bring the revised mockups', image: sampleImage
      },
      {
        id: 'file', type: 'Files', title: 'Project brief.pdf', app: 'Finder',
        content: '/Users/demo/Documents/Project brief.pdf'
      },
      {
        id: 'link', type: 'Links', title: 'AppKit pasteboard guide', app: 'Safari', bundle: 'com.apple.Safari',
        content: 'https://developer.apple.com/documentation/appkit/nspasteboard'
      },
      {
        id: 'code', type: 'Code', title: 'func greet(name: String) → String', app: 'Xcode',
        content: 'func greet(name: String) -> String {\n    "Hello, \\(name)!"\n}'
      },
      {
        id: 'snippet', title: 'Meeting opener', snippetName: 'Meeting opener', app: 'Clipped',
        content: 'Thanks for making the time. Here is the agenda for today.', createdOn: yesterday
      },
      { id: 'lecture', title: 'Lecture notes', content: 'Bring one question to the next tutorial.', app: 'Notes', folderId: 'school', createdOn: yesterday },
      { id: 'address', title: 'Sample address', content: '12 Orchard Lane', app: 'Notes', createdOn: yesterday }
    ].map((item) => ({
      type: 'Text', app: 'Text', time: '3 min', createdOn: today, folderId: null, pinned: false, ...item
    }));
    const extra=['Gallery opening · 6 PM','Invoice MC-106','Bring a sketchbook','Cover art feedback','Call the printer','North entrance, Studio 8','Spring colour samples','Two tickets at reception','Follow up with Ari','Lunch at the studio','Logo exports · SVG','Tangerine and seafoam','Book the rehearsal room','List of speakers','Meet at platform 3','Print 24 copies','Interview outline','Final proofs due Friday','Add a closing shot','Check mobile contrast','Submit the poster','Collect badges','Email the photographer','Review the cut','Set up a tripod','Update the press kit','Blue hour · 7:40 PM','Shipping labels','Draft the newsletter','Prepare a thank you note'];
    entries[0].title=entries[0].content='Door code 0420'; entries[0].app='Notes';entries[0].pinned=true;
    entries[1].title=entries[1].content='https://example.org/moon/launch';Object.assign(entries[1],{type:'Links',app:'Safari',createdOn:yesterday,folderId:'work'});
    entries.splice(1,0,...['image','styled','link','code','file'].map(id=>entries.splice(entries.findIndex(x=>x.id===id),1)[0]));
    entries.push(...extra.map((content,i)=>({id:'sample'+i,content,title:content,type:'Text',pinned:false,app:['Safari','Google Chrome','Notes','Pages'][i%4],createdOn:dateKey(-Math.floor(i/6)-1),time:(i+2)+' hr',folderId:i%3?'work':'school'})));
    entries.forEach((a,i)=>{if(a.createdOn===today)a.time=i?(i*4)+' min':'6 sec'});
    return { entries, videos: [{id:'moon',type:'Videos',app:'Clipped',content:'Moon Club.mp4',title:'Moon Club.mp4',createdOn:today,durationLabel:'00:03',bytes:540558}], folders, theme: 'dark' , paused: false, prefs: defaultPreferences() };
  }

  function restoreState() {
    const fallback = sampleState();
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved) return fallback;
      if (Array.isArray(saved.entries)) {
        fallback.entries = saved.entries.filter((item) =>
          typeof item?.id === 'string' && typeof item.title === 'string' &&
          typeof item.content === 'string' && item.type !== 'Videos' && Object.hasOwn(typeIcons, item.type)
        ).map((item) => ({
          ...item,
          app: typeof item.app === 'string' ? item.app : item.type,
          createdOn: item.createdOn || dateKey(item.date === 'yesterday' ? -1 : 0)
        }));
      }
      if (Array.isArray(saved.videos)) {
        fallback.videos = saved.videos.filter((item) =>
          typeof item?.id === 'string' && typeof item.title === 'string' && typeof item.createdOn === 'string'
        ).map((item) => ({
          ...item, type: 'Videos', app: 'Clipped', content: 'Sample recording preview',
          customName: typeof item.customName === 'string' ? item.customName.slice(0, 80) : null,
          durationLabel: item.durationLabel||'00:03', poster: sampleImage, simulated: true
        }));
      }
      if (Array.isArray(saved.folders)) {
        fallback.folders = saved.folders.filter((folder) =>
          typeof folder?.id === 'string' && typeof folder.name === 'string'
        ).map((folder) => ({
          ...folder,
          icon: folderIcons.includes(folder.icon) ? folder.icon : 'folder',
          tint: folder.tint || ({ teal: 'Mint', blue: 'Blue' }[folder.color] || 'Default')
        }));
      }
      if (['system', 'light', 'dark'].includes(saved.theme)) fallback.theme = saved.theme;
      fallback.paused = saved.paused === true;
      fallback.prefs = restorePreferences(saved.prefs);
    } catch {
      // The same sample library works when storage is blocked or unavailable.
    }
    return fallback;
  }

  let library = restoreState();
  let scope = 'all';
  let filter = 'All';
  let selectedIndex = 0;
  let previewId = null;
  let choice = null;
  let prepared = null;
  let stackIds = [];
  let selecting = false;
  let stack = null;
  let sidebar = !narrow.matches;
  let historyOpen = true;
  let editingFolder = null;
  let folderTargets = [];
  let editingSnippet = null;
  let pendingConfirmation = null;
  let settingsTab = 'general';
  let pendingSettingsAction = null;
  let menuOrigin = null;
  let menuPoint = null;
  let rows = [];
  let captureKind = 'screenshot';
  let captureMode = 'display';
  let sampleRegionSelected = false;
  let recordingSession = null;
  let recordingTimer = null;
  let pendingRenameItem = null;
  let stopVideoPlayback = null;

  function saveLibrary() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({...library,videos:library.videos.filter(v=>!v.sessionOnly)}));
    } catch {
      // Keep the current in-page state even if the browser denies storage.
    }
  }

  function id(prefix) {
    return `${prefix}-${globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2)}`;
  }

  function note(message) {
    status.textContent = message;
  }

  function node(tag, className = '', content) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (content !== undefined) result.textContent = content;
    return result;
  }

  function setSymbol(element, symbol) {
    element.classList.add('cd-symbol');
    element.setAttribute('aria-hidden', 'true');
    const icon = document.createElement('img');
    icon.src = `assets/demo/icons/${symbol}.png`;
    icon.alt = '';
    icon.draggable = false;
    element.replaceChildren(icon);
  }

  function glyph(symbol) {
    const span = node('span');
    setSymbol(span, symbol);
    return span;
  }

  function action(label, className, callback) {
    const button = node('button', className, label);
    button.type = 'button';
    button.addEventListener('click', callback);
    return button;
  }

  function iconAction(label, symbol, callback, className = '') {
    const button = action('', `cd-icon-button ${className}`, callback);
    button.setAttribute('aria-label', label);
    button.title = label;
    button.append(glyph(symbol));
    return button;
  }

  function setTool(button, title, symbol) {
    button.setAttribute('aria-label', title);
    button.title = title;
    if (symbol) setSymbol(button.firstElementChild, symbol);
  }

  function image(source, alt = '') {
    const picture = node('img');
    picture.src = source;
    picture.alt = alt;
    picture.draggable = false;
    return picture;
  }

  function imageSource(item) {
    if(item.captureSample&&['region','window'].includes(item.view))return 'assets/demo/'+item.view+'.png';
    return item.image === 'assets/screens/light-preview.png' ? item.image : sampleImage;
  }

  function queryResults() {
    const fields = [];
    const phrase = search.value.replace(/(?:^|\s)(from|type|folder|pinned|date):(?:"([^"]+)"|([^\s"]+))/gi,
      (_, key, quoted, bare) => {
        fields.push([key.toLowerCase(), (quoted ?? bare).toLocaleLowerCase()]);
        return '';
      }).trim().toLocaleLowerCase();

    if (filter === 'Videos' && scope !== 'all') return [];
    const sourceItems = filter === 'Videos' ? library.videos : library.entries;
    const visible = sourceItems.filter((item) => {
      if (scope === 'snippets' && !item.snippetName) return false;
      if (scope !== 'all' && scope !== 'snippets' && item.folderId !== scope) return false;
      if (filter === 'Pinned' ? !item.pinned : filter !== 'All' && item.type !== filter) return false;

      const matches = fields.every(([key, value]) => {
        switch (key) {
          case 'from':
            return [item.app, item.bundle].some((source) => source?.toLocaleLowerCase().includes(value));
          case 'type': {
            const type = item.type.toLowerCase();
            if (value === 'snippet' || value === 'snippets') return Boolean(item.snippetName);
            return type === value || type === value + 's';
          }
          case 'folder':
            return library.folders.some((folder) =>
              folder.id === item.folderId && folder.name.toLocaleLowerCase() === value);
          case 'pinned':
            return (item.pinned ? ['true', 'yes', '1'] : ['false', 'no', '0']).includes(value);
          case 'date':
            if (value === 'today') return item.createdOn === dateKey();
            if (value === 'yesterday') return item.createdOn === dateKey(-1);
            return item.createdOn === value;
          default:
            return true;
        }
      });

      return matches && (!phrase || [item.customName, item.title, item.content, item.ocrRaw, item.snippetName, item.app, item.bundle]
        .some((text) => text?.toLocaleLowerCase().includes(phrase)));
    });
    const recentFirst = (a, b) =>
      (b.usedOn || b.createdOn || '').localeCompare(a.usedOn || a.createdOn || '');
    return [
      ...visible.filter((item) => item.pinned).sort(recentFirst),
      ...visible.filter((item) => !item.pinned).sort(recentFirst)
    ];
  }

  function itemById(key) {
    return library.entries.find((item) => item.id === key) || library.videos.find((item) => item.id === key);
  }

  function displayTitle(item) {
    return item.customName || item.snippetName || item.title;
  }

  function folderById(key) {
    return library.folders.find((folder) => folder.id === key);
  }

  function scopeLabel() {
    return folderById(scope)?.name || (scope === 'snippets' ? 'Snippets' : 'Search clipboard');
  }

  function focusSearch() {
    if (!search.closest('[hidden]')) search.focus({ preventScroll: true });
  }

  function browse(nextScope = 'all', focus = true) {
    scope = nextScope;
    filter = 'All';
    search.value = '';
    selectedIndex = 0;
    previewId = null;
    choice = null;
    if (narrow.matches && nextScope !== 'all') sidebar = false;
    render({ toTop: true });
    if (focus) focusSearch();
  }

  function setTheme() {
    const theme = library.theme === 'system' ? (systemDark.matches ? 'dark' : 'light') : library.theme;
    demo.dataset.theme = theme;
    demo.querySelectorAll('[data-appearance]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.appearance === library.theme));
    });
  }

  function renderSidebar() {
    const all = get('demo-all');
    const snippets = get('demo-snippets');
    all.setAttribute('aria-pressed', String(scope === 'all'));
    snippets.setAttribute('aria-pressed', String(scope === 'snippets'));
    const allCount = get('all-count');
    allCount.textContent = `${library.entries.length} / 1,000`;
    allCount.title = `${library.entries.length} of 1,000 clips`;
    allCount.setAttribute('aria-label', `${library.entries.length} of 1,000 clips`);
    get('snippet-count').textContent = library.entries.filter((item) => item.snippetName).length;
    const folderList = get('demo-folders');
    const scroll = folderList.scrollTop;
    folderList.replaceChildren();
    for (const folder of library.folders) {
      const entry = node('div', 'cd-folder-entry');
      const button = action('', 'cd-library-item', () => browse(folder.id));
      button.dataset.focusKey = 'folder:' + folder.id;
      button.setAttribute('aria-pressed', String(scope === folder.id));
      if (folderColors[folder.tint]) button.style.setProperty('--cd-folder-color', folderColors[folder.tint]);
      button.append(glyph(folder.icon), node('span', '', folder.name),
        node('small', '', library.entries.filter((item) => item.folderId === folder.id).length));
      supportContext(button, (x, y) => showFolderMenu(folder, x, y, button));
      folderDrop(button, folder.id);
      const more = iconAction(folder.name + ' actions', 'ellipsis', (event) => {
        const origin = event.currentTarget;
        const bounds = origin.getBoundingClientRect();
        showFolderMenu(folder, bounds.left, bounds.bottom, origin);
      }, 'cd-folder-more');
      more.setAttribute('aria-haspopup', 'menu');
      entry.append(button, more);
      folderList.append(entry);
    }
    if (!library.folders.length) {
      folderList.append(node('p', 'cd-folder-empty', 'Create a folder, then drag clips here.'));
    }
    folderList.scrollTop = scroll;
  }

  function render(options = {}) {
    const focusKey = document.activeElement?.dataset.focusKey;
    applySamplePreferences();
    panel.hidden = !historyOpen;
    get('demo-open').hidden = historyOpen;
    panel.classList.toggle('cd-sidebar-closed', !sidebar);
    get('demo-sidebar-scrim').hidden = !sidebar || !narrow.matches;
    const sidebarToggle = get('sidebar-toggle');
    sidebarToggle.setAttribute('aria-expanded', String(sidebar));
    setTool(sidebarToggle, sidebar ? 'Hide folders and snippets' : 'Show folders and snippets');

    const stackToggle = get('stack-toggle');
    stackToggle.setAttribute('aria-pressed', String(selecting || Boolean(stack)));
    setTool(stackToggle, selecting || stack ? 'Clear Paste Stack' : 'Paste Stack', selecting || stack ? 'stack-filled' : 'stack');
    setTool(get('monitor-toggle'), library.paused ? 'Resume monitoring' : 'Pause monitoring', library.paused ? 'play' : 'pause');
    const captureBusy = Boolean(recordingSession);
    get('demo-capture-screenshot').disabled = captureBusy;
    get('demo-capture-video').disabled = captureBusy;
    get('demo-capture-screenshot').title = captureBusy ? 'Capture is unavailable during the sample recording' : 'Take Screenshot';
    get('demo-capture-video').title = captureBusy ? 'Capture is unavailable during the sample recording' : 'Record Screen';
    renderSidebar();

    const scoped = scope !== 'all';
    get('demo-scope').hidden = !scoped;
    get('demo-scope').textContent = scoped ? scopeLabel() + ' ×' : '';
    search.placeholder = scopeLabel();
    get('demo-search-hint').hidden = Boolean(search.value);
    get('demo-clear-search').hidden = !search.value;
    get('demo-filters').querySelectorAll('button').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });

    rows = queryResults();
    selectedIndex = Math.max(0, Math.min(selectedIndex, rows.length - 1));
    const inspected = itemById(previewId);
    get('demo-filters-wrap').hidden = Boolean(inspected);
    get('demo-resume').hidden = Boolean(inspected) || !library.paused;
    get('demo-image-bar').hidden = Boolean(inspected) || filter !== 'Images' || Boolean(search.value) || !rows.length;
    const videoView = filter === 'Videos';
    const historyFooter = get('demo-history-footer');
    historyFooter.classList.toggle('cd-videos-footer', videoView);
    historyFooter.hidden = Boolean((inspected || choice) && !videoView);
    const videoCount = get('demo-video-count');
    videoCount.hidden = !videoView;
    get('clipcount').textContent=library.entries.length+'/'+library.prefs.limit+' saved';
    videoCount.textContent = `${library.videos.length} saved locally · Videos stay until you delete them`;
    get('demo-quick-paste').hidden = videoView;
    get('demo-quick-paste').disabled = !rows.length || selecting || Boolean(stack) || videoView;
    list.hidden = !inspected && !rows.length;
    list.inert = Boolean(choice);
    list.classList.toggle('cd-inspecting', Boolean(inspected));
    const lastScroll = list.scrollTop;
    if (stopVideoPlayback) { stopVideoPlayback(); stopVideoPlayback = null; }
    list.replaceChildren();
    if (inspected) {
      list.append(renderClip(inspected, selectedIndex, true));
    } else {
      let previousGroup = '';
      rows.forEach((item, index) => {
        const group = `${item.pinned ? 'pinned:' : ''}${item.usedOn || item.createdOn || dateKey()}`;
        if (group !== previousGroup) {
          const heading = node('p', 'cd-group-label', clipGroupLabel(item));
          heading.title = clipGroupLabel(item);
          list.append(heading);
          previousGroup = group;
        }
        list.append(renderClip(item, index));
      });
    }
    list.scrollTop = options.toTop || inspected ? 0 : lastScroll;
    renderEmpty(Boolean(inspected) || Boolean(rows.length));
    renderChoices();
    renderStack();
    updateDestinationControls();
    if (settingsDialog.open) syncSettingsControls();

    if (options.focusRow) {
      focusSelectedRow();
    } else if (focusKey && historyOpen && document.activeElement === document.body) {
      [...panel.querySelectorAll('[data-focus-key]')].find((element) =>
        element.dataset.focusKey === focusKey)?.focus({ preventScroll: true });
    }
    if (options.revealRow) revealSelectedRow();
  }

  function renderEmpty(hidden) {
    const empty = get('demo-empty');
    empty.hidden = hidden;
    if (hidden) return;
    const hasQuery = Boolean(search.value.trim());
    const titles = { Images: 'No images yet', Files: 'No files yet', Videos: 'No recordings yet', Pinned: 'No pinned clips' };
    get('demo-empty-title').textContent = hasQuery ? 'No matches'
      : scope === 'snippets' ? 'No matching snippets'
        : scope !== 'all' ? 'No matching clips here' : titles[filter] || 'No clips yet';
    get('demo-empty-message').textContent = hasQuery ? 'Try a shorter search or switch to All.'
      : scope === 'snippets' ? 'Create a snippet from the sidebar or save a text clip.'
        : scope !== 'all' ? 'Drag a clip here from All Clips or try another filter.'
          : filter === 'Pinned' ? 'Use the pin beside a clip to keep it.'
            : filter === 'Videos' ? 'Choose Record Screen in the toolbar to begin.'
              : 'Try another filter or add a sample clip below.';
    setSymbol(empty.firstElementChild, hasQuery ? 'search' : typeIcons[filter] || 'tray');
  }

  function renderClip(item, index, inspected = false) {
    const row = node('article', 'cd-clip');
    row.setAttribute('role', 'listitem');
    row.dataset.clipId = item.id;
    row.classList.toggle('cd-selected', inspected || index === selectedIndex);
    row.draggable = !inspected;
    const head = node('div', 'cd-clip-head');
    const rowButton = action('', 'cd-row-main', (event) => {
      if (item.type === 'Videos') togglePreview(item);
      else if (selecting || event.metaKey || event.ctrlKey) toggleStackMember(item);
      else togglePreview(item);
    });
    rowButton.dataset.focusKey = 'row:' + item.id;
    rowButton.setAttribute('aria-label', displayTitle(item));
    rowButton.title = displayTitle(item);
    rowButton.setAttribute('aria-expanded', String(inspected));
    if (inspected) rowButton.setAttribute('aria-controls', 'demo-inline-preview');

    if (selecting) {
      const order = stackIds.indexOf(item.id);
      const badge = node('span', order < 0 ? 'cd-stack-badge' : 'cd-stack-badge cd-numbered', order < 0 ? '' : String(order + 1));
      badge.setAttribute('aria-hidden', 'true');
      rowButton.setAttribute('aria-pressed', String(order >= 0));
      if (order >= 0) rowButton.setAttribute('aria-description', `Paste Stack position ${order + 1}`);
      rowButton.append(badge);
    }

    rowButton.append(clipIcon(item), clipText(item, index, inspected));
    const tools = node('div', 'cd-row-tools');
    const rowTool = (name, symbol, callback, className, key) => {
      const button = iconAction(name, symbol, callback, className);
      button.dataset.focusKey = key + ':' + item.id;
      tools.append(button);
      return button;
    };
    rowTool(inspected ? 'Collapse preview' : 'Preview', 'eye', () => togglePreview(item), 'cd-eye', 'preview');
    if (item.type !== 'Videos') {
      rowTool(item.pinned ? 'Unpin' : 'Pin', item.pinned ? 'pinned' : 'pin', () => togglePin(item),
        item.pinned ? 'cd-pin-active' : '', 'pin');
    }
    if (item.type === 'Videos') {
      rowTool('Rename display name', 'pencil', () => openRename(item), '', 'rename');
      rowTool('Copy Video','copy',()=>stageClip(item),'','copy');
      rowTool('Delete recording from sample library', 'trash', () => confirmVideoDeletion(item), 'cd-trash', 'delete');
    } else {
      if (item.type === 'Files') {
        rowTool('Show in Finder', 'folder', () => fileAction(item, 'reveal'), '', 'reveal');
        rowTool('Copy File Path', 'link', () => fileAction(item, 'path'), '', 'path');
      } else if (item.ocrRaw) {
        rowTool('Copy Text from Image', 'ocr', () => stageClip(item, library.prefs.joinOcr ? 'joined' : 'raw', 'Copied'), '', 'ocr');
      }
      rowTool('Rename display name', 'pencil', () => openRename(item), '', 'rename');
      rowTool(copyLabel(item), 'copy', () => stageClip(item, 'original', 'Copied'), '', 'copy');
      rowTool('Delete from history (⌘⌫)', 'trash', () => confirmClipDeletion(item), 'cd-trash', 'delete');
    }

    head.append(rowButton, tools);
    row.append(head);
    if (inspected) row.append(renderPreview(item));
    supportContext(head, (x, y) => showClipMenu(item, x, y, rowButton));
    row.addEventListener('dragstart', (event) => {
      if (!event.dataTransfer || inspected) return;
      event.dataTransfer.setData('application/x-clipped-demo', item.id);
      event.dataTransfer.effectAllowed = 'copyMove';
    });
    return row;
  }

  function clipIcon(item) {
    const tile = node('span', 'cd-clip-icon');
    tile.setAttribute('aria-hidden', 'true');
    if (item.type === 'Videos') {
      tile.classList.add('cd-video-icon');
      tile.append(image('assets/Poster.png'), node('span', 'cd-video-play-mark', '▶'));
      return tile;
    }
    if (item.type === 'Files') {
      tile.classList.add('cd-file-icon');
      tile.append(glyph('file'));
      return tile;
    }
    if (item.type === 'Images') {
      tile.classList.add('cd-image-icon');
      tile.append(image(imageSource(item)));
    } else {
      tile.append(glyph(typeIcons[item.type]));
    }
    const badge = node('span', 'cd-badge');
    if (item.app === 'Clipped') {
      badge.append(image(appIcon));
    } else if (item.app === 'Safari') {
      badge.append(image('assets/demo/source-icons/safari.png'));
    } else if (item.app === 'Screenshot') {
      badge.append(glyph('photo'));
    } else if (sourceIcons[item.app]) {
      badge.append(image('assets/demo/source-icons/' + sourceIcons[item.app]));
    } else {
      badge.append(glyph(item.app === 'Text' ? 'copy' : item.app === 'Xcode' ? 'code' : 'file'));
    }
    tile.append(badge);
    return tile;
  }

  function clipText(item, index, inspected) {
    const text = node('span', 'cd-clip-text');
    const title = node('span', `cd-clip-name${item.type === 'Code' ? ' cd-code-name' : ''}`, displayTitle(item));
    const meta = node('span', 'cd-clip-meta');
    if (index < 9 && !inspected && !selecting && !stack && item.type !== 'Videos') meta.append(node('b', 'cd-q-number', '⌘' + (index + 1)));
    let source = item.app;
    if (item.type === 'Videos') source = (item.filename?.endsWith('webm')?'WebM':'MP4')+' · '+Math.round((item.bytes||540558)/1000)+' KB';
    if (item.type === 'Images') source = 'PNG · '+Math.round(sampleSize(item)/1000)+' KB';
    if(item.type==='Files')source='PDF · '+pdfSize+' B';else if(textTypes.includes(item.type))source+=' · '+sampleSize(item)+' B';
    const time = item.type === 'Videos' ? item.durationLabel || '00:05'
      : item.createdOn === dateKey(-1) && item.usedOn !== dateKey() ? 'Yesterday' : item.time || '0 sec';
    meta.append(node('span', 'cd-clip-source', source), node('span', '', '·'), node('span', '', time));
    text.append(title, meta);
    return text;
  }

  function copyLabel(item) {
    if (item.type === 'Images') return 'Copy Image';
    if (item.type === 'Files') return 'Copy File';
    if (item.rich) return 'Copy with Formatting';
    return ({ Text: 'Copy Text', Code: 'Copy Code', Links: 'Copy Link' })[item.type];
  }

  function styledContent(item) {
    const paragraph = node('p', 'cd-rich-sample');
    if (item.sampleStyle === 'styled') {
      const bold = node('strong');
      const emphasis = node('em');
      emphasis.append(node('u', '', 'Styled'));
      bold.append(emphasis, document.createTextNode(' text'));
      paragraph.append(bold);
    } else {
      const [first, ...rest] = item.content.split('\n\n');
      paragraph.append(node('strong', '', first));
      if (rest.length) paragraph.append(document.createTextNode('\n\n' + rest.join('\n\n')));
    }
    return paragraph;
  }

  function renderPreview(item) {
    const region = node('div', 'cd-preview');
    region.id = 'demo-inline-preview';
    region.setAttribute('aria-label', item.type === 'Videos' ? 'Recording preview' : 'Clip preview');

    const toolbar = node('div', 'cd-preview-tools');
    const back = action('Back', 'cd-small-button', () => togglePreview(item));
    const more = iconAction('Clip actions', 'ellipsis', (event) => {
      const origin = event.currentTarget;
      const bounds = origin.getBoundingClientRect();
      showClipMenu(item, bounds.left, bounds.bottom, origin);
    }, 'cd-preview-more');
    more.setAttribute('aria-haspopup', 'menu');
    toolbar.append(back, node('span'), more);

    const contents = node('div', 'cd-preview-content');
    if (item.type === 'Videos') {
      toolbar.append(action('Rename display name', 'cd-small-button', () => openRename(item)));
      contents.append(renderVideoPreview(item));
    } else {
      const copy = action(item.type === 'Images' ? 'Copy image' : 'Copy', 'cd-small-button',
        () => stageClip(item, 'original', 'Copied'));
      const prepare = action(item.type === 'Files' ? 'File Actions…' : 'Prepare', 'cd-small-button cd-primary',
        (event) => chooseClip(item, event.currentTarget));
      toolbar.append(copy, prepare);
      if (item.type === 'Images') {
        contents.append(image(imageSource(item), 'Sample image with text'));
        if (item.ocrRaw) contents.append(node('b', 'cd-ocr-label', 'Recognized text · sample OCR'), node('p', '', item.ocrRaw));
      } else if (item.type === 'Files') {
        contents.append(node('h4', '', displayTitle(item)), node('p', '', item.content));
      } else if (item.rich) {
        contents.append(styledContent(item));
      } else if (item.type === 'Code') {
        contents.append(node('pre', '', item.content));
      } else if (item.type === 'Links' && /^https?:\/\//i.test(item.content)) {
        const link = node('a', '', item.content);
        link.href = item.content;
        link.target = '_blank';
        link.rel = 'noreferrer noopener';
        contents.append(link);
      } else {
        contents.append(node('p', '', item.content));
      }
    }
    region.append(toolbar, contents);
    return region;
  }

  function assetlink(item){
    const a=node('a','','Save sample '+(item.type==='Videos'?'video':'PDF')+' ↓'); a.href=item.type==='Videos'?(media.get(item.id)||'assets/moon.mp4'):'assets/brief.pdf';a.download=item.type==='Videos'?(item.filename||'Moon Club.mp4'):'Project brief.pdf';return a
  }
  function renderVideoPreview(item){
    const p=node('div','cd-video-preview'),v=node('video'),a=assetlink(item);v.controls=true;v.playsInline=true;v.preload='metadata';v.src=a.href;p.append(v,a);return p
  }

  function focusSelectedRow() {
    const button = list.querySelector('.cd-selected .cd-row-main');
    if (button) button.focus({ preventScroll: true });
    else focusSearch();
  }

  function revealSelectedRow() {
    const current = list.querySelector('.cd-selected');
    if (!current) return;
    const row = current.getBoundingClientRect();
    const viewport = list.getBoundingClientRect();
    if (row.top < viewport.top) list.scrollTop -= viewport.top - row.top;
    if (row.bottom > viewport.bottom) list.scrollTop += row.bottom - viewport.bottom;
  }

  function togglePreview(item) {
    if (choice) return;
    if (previewId === item.id) {
      closePreview();
      return;
    }
    previewId = item.id;
    selectedIndex = Math.max(0, rows.findIndex((row) => row.id === item.id));
    render({ focusRow: true });
  }

  function closePreview() {
    previewId = null;
    if (stopVideoPlayback) { stopVideoPlayback(); stopVideoPlayback = null; }
    render({ focusRow: true, revealRow: true });
  }

  function togglePin(item) {
    item.pinned = !item.pinned;
    selectedIndex = 0;
    saveLibrary();
    render({ toTop: !previewId });
    note(item.pinned ? `${item.title} pinned.` : `${item.title} unpinned.`);
  }

  function openHistory() {
    historyOpen = true;
    browse();
  }

  function closeHistory() {
    historyOpen = false;
    previewId = null;
    choice = null;
    closeMenu();
    render();
  }

  function pasteModes(item) {
    if (item.type !== 'Images') return [['original', 'Paste with Formatting'], ['plain', 'Paste without Formatting']];
    const joined = ['joined', 'Paste without Line Breaks'];
    const raw = ['raw', 'Paste with Line Breaks'];
    return [['original', 'Paste Image'], ...(library.prefs.joinOcr ? [joined, raw] : [raw, joined])];
  }

  function chooseClip(item, anchor, alternate = false) {
    if (!item) return;
    if (selecting) {
      toggleStackMember(item);
      return;
    }
    if(item.type==='Videos'){togglePreview(item);return}
    if (item.type === 'Files') {
      showFileMenu(item, anchor);
      return;
    }
    if (textTypes.includes(item.type) || item.ocrRaw) {
      const modes = pasteModes(item);
      choice = { item, modes, index: alternate ? 1 : 0 };
      previewId = null;
      selectedIndex = Math.max(0, rows.findIndex((row) => row.id === item.id));
      render({ revealRow: true });
      get('demo-choices').querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
      return;
    }
    stageClip(item, 'original', 'Prepared', true);
  }

  function renderChoices() {
    const chooser = get('demo-choices');
    chooser.hidden = !choice;
    chooser.replaceChildren();
    if (!choice) return;
    const first = node('div', 'cd-choice-row');
    const second = node('div', 'cd-choice-row');
    choice.modes.forEach(([mode, label], index) => {
      const option = action(label, 'cd-choice', () => stageClip(choice.item, mode, 'Prepared', true));
      option.setAttribute('aria-pressed', String(index === choice.index));
      (choice.item.type === 'Images' && index > 0 ? second : first).append(option);
    });
    first.append(iconAction('Cancel paste', 'close', cancelChoice));
    chooser.append(first);
    if (second.childElementCount) chooser.append(second);
    chooser.append(node('p', 'cd-choice-hints', 'Tab  Switch     ↩  Confirm     esc  Cancel'));
  }

  function cancelChoice() {
    choice = null;
    render({ revealRow: true });
    focusSearch();
  }

  function cycleChoice(reverse) {
    const count = choice.modes.length;
    choice.index = (choice.index + (reverse ? -1 : 1) + count) % count;
    renderChoices();
    get('demo-choices').querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  }

  function output(item, mode) {if(item.type==='Videos')return {item,kind:'video',text:'[Video: Moon Club.mp4]'};
    if (item.type === 'Images') {
      if (mode === 'original') return { item, kind: 'image', text: '[' + item.title + ']' };
      return { item, kind: 'text', text: (mode === 'raw' ? item.ocrRaw : item.ocrJoined) || item.content };
    }
    if (item.type === 'Files') {
      if (mode === 'path') return { item, kind: 'text', text: item.content };
      return { item, kind: 'file', text: '[File: ' + item.title + ']' };
    }
    return { item, kind: item.rich && mode === 'original' ? 'rich' : 'text', text: item.content };
  }

  function markUsed(item) { if(item.type==='Videos')return;
    library.entries = [item, ...library.entries.filter((entry) => entry.id !== item.id)];
    item.time = '0 sec';
    item.usedOn = dateKey();
    saveLibrary();
  }

  function stageClip(item, mode = 'original', verb = 'Prepared', prepareForPaste = false) {
    
    prepared = output(item, mode);
    markUsed(item);
    clearStack(false);
    closeHistory();
    destination.focus();
    if (prepareForPaste && library.prefs.automaticPaste && library.prefs.accessibility) {
      pastePrepared();
      note('Automatic paste placed the clip in the sample destination.');
      return;
    }
    const label = item.type === 'Files' && mode === 'path' ? 'the sample file path' : '“' + item.title + '”';
    note(`${verb} ${label}. Press ⌘V here or click Paste prepared clip.`);
  }

  function updateDestinationControls() {
    const paste = get('paste-prepared');
    paste.disabled = !prepared;
    paste.textContent = stack ? 'Paste current clip' : 'Paste prepared clip';
    const copy = get('demo-copy-sample');
    copy.hidden = !prepared || Boolean(stack) || ['image', 'file','video'].includes(prepared.kind);
    const add = get('demo-add-form');
    add.querySelector('input').disabled = library.paused;
    add.querySelector('button').disabled = library.paused;
  }

  function showDestinationObject(...children) {
    destinationObject.replaceChildren(...children);
    destinationObject.hidden = !children.length;
  }

  function pastePrepared() {
    if (!prepared) {
      note('Prepare a sample clip in Clipped first.');
      return;
    }
    const current = prepared;
    const start = destination.selectionStart;
    const end = destination.selectionEnd;
    destination.setRangeText(current.text, start, end, 'end');
    destination.focus({ preventScroll: true });
    if(current.kind==='video'){showDestinationObject(renderVideoPreview(current.item))}else if (current.kind === 'image') {
      showDestinationObject(image(imageSource(current.item), 'Pasted sample image'));
    } else if (current.kind === 'file') {
      showDestinationObject(node('b', '', current.item.title), assetlink(current.item));
    } else if (current.kind === 'rich') {
      showDestinationObject(node('b', '', 'Formatted result'), styledContent(current.item));
    } else {
      showDestinationObject();
    }
    if (stack) {
      stack.pasted.add(stack.index);
      if (library.prefs.inputMonitoring) advanceStack(true);
      else {
        renderStack();
        note('Clip pasted. Click Next to advance the sample Paste Stack.');
      }
    } else {
      note('Pasted into the sample destination.');
    }
  }

  function fileAction(item, type) {
    if (type === 'path' || type === 'copy') {
      stageClip(item, type === 'path' ? 'path' : 'original', 'Copied');
      return;
    }
    if (type === 'open') {
      showDestinationObject(node('b', '', item.title + ' · Simulated open'),
        node('p','','Review the latest mockups before the design check-in.'),assetlink(item));
      note('Open File shows a sample. Choose Save sample PDF to open the file in your own reader.');
    } else {
      showDestinationObject(node('b', '', 'Show in Finder · Simulated'), node('p', '', item.content));
      note('Show in Finder was simulated for the sample file.');
    }
    destinationObject.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  function fileMenuItems(item) {
    return [
      ['Open File', 'external', () => fileAction(item, 'open')],
      ['Show in Finder', 'folder', () => fileAction(item, 'reveal')],
      null,
      ['Copy File Path', 'link', () => fileAction(item, 'path')],
      ['Copy File', 'copy', () => fileAction(item, 'copy')]
    ];
  }

  function showFileMenu(item, anchor) {
    const point = anchor?.getBoundingClientRect() || panel.getBoundingClientRect();
    showMenu('File Actions', fileMenuItems(item), point.left, point.bottom, anchor);
  }

  function showClipMenu(item, x, y, origin) {
    if (item.type === 'Videos') {
      const items = [
        ['Copy Video','copy',()=>stageClip(item)],['Preview recording', 'eye', () => togglePreview(item)],
        ['Rename display name…', 'pencil', () => openRename(item)],
        null,
        ['Delete recording from sample library…', 'trash', () => confirmVideoDeletion(item), { danger: true }]
      ];
      showMenu('Recording actions', items, x, y, origin);
      return;
    }
    const items = item.type === 'Files' ? fileMenuItems(item) : [
      [copyLabel(item), 'copy', () => stageClip(item, 'original', 'Copied')]
    ];
    if (item.ocrRaw) {
      items.push(
        ['Copy Text with Line Breaks', 'ocr', () => stageClip(item, 'raw', 'Copied')],
        ['Copy Text without Line Breaks', 'text', () => stageClip(item, 'joined', 'Copied')]
      );
    }
    if (item.rich) items.push(['Copy Without Formatting', 'text', () => stageClip(item, 'plain', 'Copied')]);
    items.push(['Rename…','pencil',()=>openRename(item)]);
    const group = selecting && stackIds.includes(item.id) ? [...stackIds] : [item.id];
    items.push(null, [group.length > 1 ? `Move ${group.length} to Folder` : 'Move to Folder', 'folder',
      () => showMoveMenu(group, () => showClipMenu(item, x, y, origin)), { submenu: true }]);
    if (textTypes.includes(item.type)) {
      items.push([item.snippetName ? 'Edit Snippet…' : 'Save as Snippet…', 'compose', () => openSnippet(item)]);
    }
    items.push([
      previewId === item.id ? 'Collapse preview' : 'Preview', 'eye', () => togglePreview(item)
    ], [item.pinned ? 'Unpin' : 'Pin', item.pinned ? 'pinned' : 'pin', () => togglePin(item)]);
    if (!stack) {
      items.push([stackIds.includes(item.id) ? 'Remove from Paste Stack' : 'Add to Paste Stack', 'stack',
        () => toggleStackMember(item)]);
    }
    if (group.length > 1) {
      items.push(null, [`Delete ${group.length} selected clips…`, 'trash', () => confirmSelectedDeletion(), { danger: true }]);
    } else {
      items.push(null, ['Delete from History…', 'trash', () => confirmClipDeletion(item), { danger: true }]);
    }
    showMenu('Clip actions', items, x, y, origin);
  }

  function showFolderMenu(folder, x, y, origin) {
    const index = library.folders.indexOf(folder);
    const items = [
      ['Rename or Customize…', 'compose', () => openFolder(folder)],
      ['Move Up', null, () => reorderFolder(folder, -1), { disabled: index === 0 }],
      ['Move Down', null, () => reorderFolder(folder, 1), { disabled: index === library.folders.length - 1 }],
      null,
      ['Delete Folder…', 'trash', () => confirmFolderDeletion(folder), { danger: true }]
    ];
    showMenu(folder.name + ' actions', items, x, y, origin);
  }

  function showMoveMenu(ids, back = null, origin = menuOrigin) {
    const bounds = origin?.getBoundingClientRect() || panel.getBoundingClientRect();
    const point = menuPoint || { x: bounds.left, y: bounds.bottom };
    const items = library.folders.map((folder) =>
      [folder.name, folder.icon, () => moveToFolder(ids, folder.id)]
    );
    items.push(
      ['New Folder…', 'plus', () => openFolder(null, ids)],
      null,
      ['Remove from Folder', 'folder', () => moveToFolder(ids, null)]
    );
    if (back) items.unshift(['Back', null, back, { submenu: true }], null);
    showMenu('Move to Folder', items, point.x, point.y, origin);
  }

  function showMenu(label, items, x, y, origin) {
    menuOrigin = origin;
    menuPoint = { x, y, scroll: scrollY };
    menu.setAttribute('aria-label', label);
    menu.replaceChildren();
    for (const item of items) {
      if (item === null) {
        const divider = node('hr');
        divider.setAttribute('role', 'separator');
        menu.append(divider);
        continue;
      }
      const [title, symbol, callback, options = {}] = item;
      const button = action('', options.danger ? 'cd-menu-danger' : '', () => {
        if (!options.submenu) closeMenu(true);
        callback();
      });
      button.setAttribute('role', 'menuitem');
      button.tabIndex = -1;
      button.disabled = Boolean(options.disabled);
      if (symbol) button.append(glyph(symbol));
      button.append(node('span', '', title));
      if (options.submenu) {
        const arrow = glyph('chevron');
        arrow.classList.add('cd-menu-tail');
        button.append(arrow);
      }
      menu.append(button);
    }
    menu.hidden = false;
    const bounds = menu.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(x, innerWidth - bounds.width - 8)) + 'px';
    menu.style.top = Math.max(8, Math.min(y, innerHeight - bounds.height - 8)) + 'px';
    menu.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  }

  function closeMenu(restoreFocus = false) {
    if (menu.hidden) return;
    menu.hidden = true;
    if (restoreFocus) menuOrigin?.focus({ preventScroll: true });
    menuOrigin = null;
    menuPoint = null;
  }

  function supportContext(element, open) {
    let hold = 0;
    let point;
    let heldAt = 0;
    const clear = () => {
      clearTimeout(hold);
      hold = 0;
    };
    element.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      clear();
      if (performance.now() < heldAt) return;
      open(event.clientX, event.clientY);
    });
    element.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch') return;
      point = { x: event.clientX, y: event.clientY };
      hold = setTimeout(() => {
        heldAt = performance.now() + 500;
        open(point.x, point.y);
      }, 480);
    });
    element.addEventListener('pointermove', (event) => {
      if (hold && Math.hypot(event.clientX - point.x, event.clientY - point.y) > 10) clear();
    });
    for (const eventName of ['pointerup', 'pointercancel', 'pointerleave']) {
      element.addEventListener(eventName, clear);
    }
    element.addEventListener('click', (event) => {
      if (performance.now() >= heldAt) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
  }

  function folderDrop(target, folderId) {
    target.addEventListener('dragover', (event) => {
      if (!event.dataTransfer?.types.includes('application/x-clipped-demo')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      target.classList.add('cd-drop-target');
    });
    target.addEventListener('dragleave', (event) => {
      if (!target.contains(event.relatedTarget)) target.classList.remove('cd-drop-target');
    });
    target.addEventListener('drop', (event) => {
      target.classList.remove('cd-drop-target');
      const clipId = event.dataTransfer?.getData('application/x-clipped-demo');
      if (!itemById(clipId)) return;if(itemById(clipId).type==='Videos'){event.preventDefault();note('Videos have their own library. Drop into a document or message instead.');return}
      event.preventDefault();
      moveToFolder(selecting && stackIds.includes(clipId) ? [...stackIds] : [clipId], folderId);
    });
  }

  function moveToFolder(ids, folderId) {
    for (const clipId of ids) {
      const clip = itemById(clipId);
      if (clip) clip.folderId = folderId;
    }
    clearStack(false);
    previewId = null;
    selectedIndex = 0;
    saveLibrary();
    render({ toTop: true });
    note(`${ids.length === 1 ? 'Clip' : ids.length + ' clips'} moved to ${folderById(folderId)?.name || 'All Clips'}.`);
  }

  function openFolder(folder = null, targets = []) {
    editingFolder = folder ? { ...folder } : { id: id('folder'), name: '', icon: 'folder', tint: 'Default' };
    folderTargets = targets;
    get('folder-name').value = editingFolder.name;
    get('folder-color').value = editingFolder.tint;
    get('folder-error').textContent = '';
    renderFolderIcons();
    folderDialog.showModal();
  }

  function renderFolderIcons() {
    const container = get('folder-icon-options');
    container.style.setProperty('--cd-folder-color', folderColors[editingFolder.tint] || 'var(--cd-blue-ink)');
    if (!container.childElementCount) {
      for (const symbol of folderIcons) {
        const option = iconAction('Choose ' + symbol + ' icon', symbol, () => {
          editingFolder.icon = symbol;
          renderFolderIcons();
        });
        option.dataset.folderIcon = symbol;
        container.append(option);
      }
    }
    container.querySelectorAll('button').forEach((option) => {
      option.setAttribute('aria-pressed', String(editingFolder.icon === option.dataset.folderIcon));
    });
  }

  function reorderFolder(folder, direction) {
    const index = library.folders.indexOf(folder);
    const adjacent = index + direction;
    if (index < 0 || adjacent < 0 || adjacent >= library.folders.length) return;
    const folders = library.folders;
    [folders[index], folders[adjacent]] = [folders[adjacent], folders[index]];
    saveLibrary();
    render();
    note(folder.name + ' moved ' + (direction > 0 ? 'down.' : 'up.'));
  }

  function openSnippet(item = null) {
    editingSnippet = item;
    get('snippet-name').value = item?.snippetName || '';
    get('snippet-content').value = item?.content || '';
    get('snippet-note').textContent = item?.rich
      ? 'Editing the content replaces its original styling with plain text.'
      : 'Snippets stay until you delete them.';
    get('snippet-error').textContent = '';
    snippetDialog.showModal();
  }

  function classify(content) {
    if (/^https?:\/\/[^\s]+$/i.test(content)) return 'Links';
    if (/^(?:let|var|func|const|function|import|def|class)\s/m.test(content)) return 'Code';
    return 'Text';
  }

  function confirmation(title, message, label, callback, keyboard = false) {
    pendingConfirmation = callback;
    get('confirm-title').textContent = title;
    get('confirm-note').textContent = message;
    const submit = get('confirm-action');
    submit.textContent = label;
    confirmDialog.showModal();
    (keyboard ? submit : confirmDialog.querySelector('[data-dismiss-sheet]')).focus({ preventScroll: true });
  }

  function confirmClipDeletion(item, keyboard = false) {
    if (item.type === 'Videos') { confirmVideoDeletion(item, keyboard); return; }
    const title = item.snippetName ? 'Delete saved snippet?' : item.pinned ? 'Delete pinned clip?' : 'Delete this clip?';
    confirmation(title, 'This removes “' + item.title + '” from the sample history.',
      'Delete', () => {
        library.entries = library.entries.filter((entry) => entry.id !== item.id);
        if (previewId === item.id) previewId = null;
        if (choice?.item.id === item.id) choice = null;
        if (stackIds.includes(item.id) || stack?.ids.includes(item.id)) clearStack(false);
        if (prepared?.item.id === item.id) prepared = null;
        selectedIndex = 0;
        saveLibrary();
        render({ toTop: true });
        if (historyOpen) focusSearch();
        note(item.title + ' deleted.');
      }, keyboard);
  }

  function confirmSelectedDeletion(keyboard = false) {
    const ids = [...new Set(stackIds)].filter((clipId) => itemById(clipId));
    if (!ids.length) return;
    const count = ids.length;
    const noun = count === 1 ? 'clip' : 'clips';
    confirmation(`Delete ${count} selected ${noun}?`,
      `This removes ${count} selected ${noun} from the sample history.`, 'Delete', () => {
        const removed = new Set(ids);
        library.entries = library.entries.filter((entry) => !removed.has(entry.id));
        if (previewId && removed.has(previewId)) previewId = null;
        if (choice && removed.has(choice.item.id)) choice = null;
        if (prepared && removed.has(prepared.item.id)) prepared = null;
        selecting = false;
        stackIds = [];
        selectedIndex = 0;
        saveLibrary();
        render({ toTop: true });
        if (historyOpen) focusSearch();
        note(`${count} selected ${noun} deleted.`);
      }, keyboard);
  }

  function confirmVideoDeletion(item, keyboard = false) {
    confirmation('Delete sample recording?',
      'This removes the sample recording from this browser demo. The original Clipped app and your files are not changed.',
      'Delete', () => {
        library.videos = library.videos.filter((video) => video.id !== item.id);if(prepared?.item.id===item.id)prepared=null;
        if (previewId === item.id) previewId = null;
        if (stopVideoPlayback) { stopVideoPlayback(); stopVideoPlayback = null; }
        saveLibrary();
        render({ toTop: true });
        note('Sample recording deleted from the browser demo.');
      }, keyboard);
  }

  function confirmFolderDeletion(folder) {
    confirmation('Delete “' + folder.name + '”?', 'All clips and snippets will stay in your library.',
      'Delete Folder', () => {
        library.folders = library.folders.filter((current) => current.id !== folder.id);
        library.entries.forEach((item) => { if (item.folderId === folder.id) item.folderId = null; });
        saveLibrary();
        if (scope === folder.id) browse();
        else render();
        note(folder.name + ' deleted. Its clips and snippets stayed in All Clips.');
      });
  }

  function toggleStackMember(item) {
    if (!item || stack) return;
    selecting = true;
    previewId = null;
    choice = null;
    if (stackIds.includes(item.id)) stackIds = stackIds.filter((clipId) => clipId !== item.id);
    else stackIds.push(item.id);
    render();
  }

  function clearStack(redraw = true) {
    selecting = false;
    stackIds = [];
    stack = null;
    if (redraw) render();
  }

  function startStack() {
    const ids = stackIds.filter((clipId) => itemById(clipId));
    if (ids.length < 2) return;
    stack = { ids, index: 0, pasted: new Set() };
    selecting = false;
    stackIds = [];
    const first = itemById(ids[0]);
    prepared = output(first, 'original');
    markUsed(first);
    closeHistory();
    destination.focus();
    note(library.prefs.inputMonitoring
      ? 'Paste Stack started. Press ⌘V or click Paste current clip. Next moves ahead without pasting.'
      : 'Paste Stack started in manual mode. Paste each clip, then click Next.');
  }

  function advanceStack(pasted = false) {
    if (!stack) return;
    stack.index += 1;
    const next = itemById(stack.ids[stack.index]);
    if (!next) {
      const count = stack.pasted.size;
      clearStack();
      note(`Paste Stack complete. ${count} ${count === 1 ? 'clip' : 'clips'} pasted.`);
      destination.focus({ preventScroll: true });
      return;
    }
    prepared = output(next, 'original');
    markUsed(next);
    renderStack();
    note(pasted ? `Pasted a clip. Next: ${next.title}.` : `Next clip ready: ${next.title}.`);
  }

  function cancelStack() {
    clearStack();
    note('Paste Stack cancelled.');
    if (!historyOpen) destination.focus({ preventScroll: true });
  }

  function renderStack() {
    get('demo-stack-controls').hidden = !selecting;
    get('stack-selection-count').textContent = stackIds.length ? stackIds.length + ' selected' : 'Select clips in order';
    get('stack-start').disabled = stackIds.length < 2;
    get('stack-move').hidden = !stackIds.length;
    const deleteSelected = get('stack-delete');
    const deleteLabel = stackIds.length
      ? `Delete ${stackIds.length} selected ${stackIds.length === 1 ? 'clip' : 'clips'}`
      : 'Delete selected clips';
    deleteSelected.disabled = !stackIds.length;
    deleteSelected.title = deleteLabel;
    deleteSelected.setAttribute('aria-label', deleteLabel);
    const moveText = get('stack-move').firstChild;
    moveText.textContent = stackIds.length > 1 ? `Move ${stackIds.length} to Folder ` : 'Move to Folder ';
    get('demo-stack-panel').hidden = !stack;
    if (!stack) return;

    const total = stack.ids.length;
    const current = itemById(stack.ids[stack.index]);
    get('stack-progress-label').textContent = `Paste Stack  ${stack.index + 1}/${total}`;
    get('stack-current').textContent = `⌘V  ·  Next: ${current.title}`;
    get('stack-next').textContent = stack.index === total - 1 ? 'Done' : 'Next';
    const progress = get('stack-progress');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', String(total));
    progress.setAttribute('aria-valuenow', String(stack.pasted.size));
    get('stack-progress-fill').style.width = String(100 * stack.pasted.size / total) + '%';
  }

  function toggleMonitoring() {
    library.paused = !library.paused;
    saveLibrary();
    render();
    note(library.paused ? 'Sample history capture paused.' : 'Sample history capture resumed.');
  }

  function shortcutLabel() {
    return shortcutSymbols[library.prefs.shortcutModifiers] + library.prefs.shortcutKey;
  }

  function matchesHistoryShortcut(event) {
    const symbols = shortcutSymbols[library.prefs.shortcutModifiers];
    const useMeta = event.metaKey || (!symbols.includes('⌃') && event.ctrlKey);
    const useControl = event.ctrlKey && (event.metaKey || !symbols.includes('⌘') || symbols.includes('⌃'));
    const key = /^Key[A-Z]$/.test(event.code) ? event.code.slice(3) : event.key.toUpperCase();
    return key === library.prefs.shortcutKey
      && useMeta === symbols.includes('⌘') && useControl === symbols.includes('⌃')
      && event.altKey === symbols.includes('⌥') && event.shiftKey === symbols.includes('⇧');
  }

  function applySamplePreferences() {
    const prefs = library.prefs;
    const [width, height] = presetSizes[prefs.size];
    demo.style.setProperty('--cd-history-width', width + 'px');
    demo.style.setProperty('--cd-history-height', height + 'px');
    demo.dataset.compact = String(prefs.compact);
    demo.dataset.glass = String(prefs.glass);
    get('demo-greeting').textContent = prefs.name ? 'Hi, ' + prefs.name : 'Hi';
    get('demo-reopen-shortcut').textContent = shortcutLabel();
  }

  function restoreWindowPosition() {
    const position = library.prefs.position;
    const limit = Math.min(75, Math.max(0, (innerWidth - panel.getBoundingClientRect().width) / 2 - 12));
    const clamped = position ? [Math.max(-limit, Math.min(limit, position[0])),
      Math.max(-13, Math.min(13, position[1]))] : [0, 0];
    panel.style.setProperty('--cd-drag-x', clamped[0] + 'px');
    panel.style.setProperty('--cd-drag-y', clamped[1] + 'px');
  }

  function settingsStatus(text = 'Browser demo · All access states and controls here are simulated.') {
    get('demo-settings-status').textContent = text;
  }

  function syncSettingsControls() {
    settingsDialog.querySelectorAll('[data-demo-pref]').forEach((input) => {
      const key = input.dataset.demoPref;
      if (input.type === 'checkbox') input.checked = key === 'monitor' ? !library.paused : library.prefs[key];
      else input.value = library.prefs[key];
    });
    if (document.activeElement !== get('demo-setting-name')) get('demo-setting-name').value = library.prefs.name;
    get('demo-setting-menu-row').hidden = !library.prefs.dock;
    get('demo-check-clipboard').disabled = library.paused;
    get('demo-access-clipboard').textContent = clipboardAccessText(library.prefs.clipboard);
    get('demo-access-accessibility').textContent = library.prefs.accessibility ? 'Allowed' : 'Not granted';
    get('demo-access-input').textContent = library.prefs.inputMonitoring ? 'Allowed' : 'Not granted';
    get('demo-shortcut-current').textContent = shortcutLabel();
    const bytes = library.entries.reduce((count, entry) => count + sampleSize(entry), 0);
    get('demo-storage-total').textContent = `${library.entries.length} sample clips · ${new Intl.NumberFormat().format(bytes)} bytes of sample data`;
    drawExclusions();
  }

  function setSettingsTab(tab, focus = false) {
    const button = get('cd-tab-' + tab);
    if (!button) return;
    settingsTab = tab;
    settingsDialog.querySelectorAll('[data-settings-tab]').forEach((option) => {
      const selected = option === button;
      option.setAttribute('aria-selected', String(selected));
      option.tabIndex = selected ? 0 : -1;
      get(option.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) button.focus({ preventScroll: true });
  }

  function openSettings(tab = settingsTab) {
    if (settingsDialog.open) {
      setSettingsTab(tab, true);
      return;
    }
    if (stack || selecting || choice) {
      clearStack(false);
      choice = null;
      render();
    }
    get('demo-shortcut-modifiers').value = library.prefs.shortcutModifiers;
    get('demo-shortcut-key').value = library.prefs.shortcutKey;
    get('demo-setting-name').value = library.prefs.name;
    syncSettingsControls();
    settingsStatus();
    settingsDialog.showModal();
    setSettingsTab(tab, true);
  }

  function updateName(name) {
    library.prefs.name = name.trim().slice(0, 32);
    saveLibrary();
    applySamplePreferences();
    get('demo-setting-name').value = library.prefs.name;
    settingsStatus('Sample greeting updated.');
  }

  function savePreference(input) {
    const key = input.dataset.demoPref;
    if (key === 'monitor') {
      if (input.checked === library.paused) toggleMonitoring();
      settingsStatus(input.checked ? 'Sample monitoring is on.' : 'Sample monitoring is paused.');
      return;
    }
    if (input.type === 'checkbox') library.prefs[key] = input.checked;
    else if (supportedChoices[key]?.includes(input.value)) library.prefs[key] = input.value;
    else return;
    if (key === 'rememberPosition' && !input.checked) library.prefs.position = null;
    if (['limit', 'days', 'mb'].includes(key)) enforceSampleLimits();
    saveLibrary();
    render();
    settingsStatus('Sample preference saved.');
  }

  function clipboardAccessText(value) {
    return { default: 'System default', ask: 'Ask', allow: 'Allowed', deny: 'Denied' }[value];
  }

  function openSettingsAction(title, content, label, callback) {
    get('demo-settings-action-title').textContent = title;
    get('demo-settings-action-content').replaceChildren(...content);
    get('demo-settings-action-save').textContent = label;
    pendingSettingsAction = callback;
    settingsActionDialog.showModal();
  }

  function fieldSelect(label, options, value) {
    const field = node('label', '', label);
    const select = node('select');
    for (const [optionValue, text] of options) {
      const option = node('option', '', text);
      option.value = optionValue;
      select.append(option);
    }
    select.value = value;
    field.append(select);
    return { field, select };
  }

  function openSamplePermission(key) {
    const captions = {
      clipboard: ['Clipboard', 'Paste from Other Apps'],
      accessibility: ['Accessibility', 'Accessibility'],
      inputMonitoring: ['Input Monitoring', 'Input Monitoring']
    };
    const [title, pane] = captions[key];
    const isClipboard = key === 'clipboard';
    const options = isClipboard
      ? [['default', 'System default'], ['ask', 'Ask'], ['allow', 'Allow'], ['deny', 'Deny']]
      : [['allow', 'Allow'], ['deny', 'Do not grant']];
    const current = isClipboard ? library.prefs.clipboard : library.prefs[key] ? 'allow' : 'deny';
    const { field, select } = fieldSelect('Sample access', options, current);
    const path = node('p', 'cd-sheet-note', 'On a Mac: System Settings → Privacy & Security → ' + pane);
    openSettingsAction(title + ' · Sample access', [path, field,
      node('p', 'cd-sheet-note', 'This updates the sample app in your browser.')], 'Save sample setting', () => {
      if (isClipboard) library.prefs.clipboard = select.value;
      else library.prefs[key] = select.value === 'allow';
      saveLibrary();
      syncSettingsControls();
      settingsStatus(title + ' sample access updated.');
    });
  }

  function drawExclusions() {
    const list = get('demo-excluded-apps');
    const previous = document.activeElement?.dataset.removeSampleSource;
    list.replaceChildren();
    for (const source of library.prefs.excluded) {
      const row = node('div', 'cd-setting-line');
      const remove = action('Remove', 'cd-small-button', () => {
        library.prefs.excluded = library.prefs.excluded.filter((value) => value !== source);
        saveLibrary();
        drawExclusions();
        get('demo-add-excluded').focus({ preventScroll: true });
        settingsStatus(source + ' removed from sample exclusions.');
      });
      remove.dataset.removeSampleSource = source;
      remove.setAttribute('aria-label', 'Remove ' + source + ' from sample exclusions');
      row.append(node('span', '', source), remove);
      list.append(row);
      if (previous === source) remove.focus({ preventScroll: true });
    }
    get('demo-add-excluded').disabled = library.prefs.excluded.length === sampleSources.length;
  }

  function sampleSize(item) {if(item.view==='region')return 15928;if(item.view==='window')return 20946;
    return item.type === 'Images' && item.image === sampleImage ? 26923 : new TextEncoder().encode(item.content).length;
  }

  function enforceSampleLimits() {
    const prefs = library.prefs;
    const protectedEntries = library.entries.filter((item) => item.pinned || item.snippetName);
    let slots = Math.min(Number(prefs.limit), 1000 - protectedEntries.length);
    let bytes = Number(prefs.mb) * 1048576 - protectedEntries.reduce((sum, item) => sum + sampleSize(item), 0);
    const firstDay = Number(prefs.days) ? dateKey(-Number(prefs.days)) : null;
    library.entries = library.entries.filter((item) => {
      if (item.pinned || item.snippetName) return true;
      const size = sampleSize(item);
      if (slots <= 0 || size > bytes || firstDay && (item.usedOn || item.createdOn) < firstDay) return false;
      slots -= 1;
      bytes -= size;
      return true;
    });
    if (!itemById(previewId)) previewId = null;
    if (choice && !itemById(choice.item.id)) choice = null;
    if (prepared && !itemById(prepared.item.id)) prepared = null;
    if ([...stackIds, ...(stack?.ids || [])].some((clipId) => !itemById(clipId))) clearStack(false);
  }

  function addSampleClip(content, source) {
    if (library.paused) return 'Sample monitoring is paused.';
    if (library.prefs.clipboard === 'deny') return 'Sample clipboard access is denied.';
    if (library.prefs.excluded.includes(source)) return source + ' is excluded in sample Privacy settings.';
    if (library.prefs.skipSecrets && /\b(?:password|passwd|pwd|api[_ -]?key|access[_ -]?token|client[_ -]?secret)\s*[:=]\s*\S{4,}/i.test(content)) {
      return 'The sample was skipped by the likely-secret check.';
    }
    const existing=library.entries.find(x=>textTypes.includes(x.type)&&x.content===content&&!x.snippetName);
    if(existing){markUsed(existing);return ''}
    const clip = {
      id: id('clip'), title: content.split('\n')[0].slice(0, 100), content, type: classify(content), app: source,
      time: '0 sec', createdOn: dateKey(), pinned: false, folderId: folderById(scope)?.id || null
    };
    library.entries.unshift(clip);
    enforceSampleLimits();
    saveLibrary();
    return itemById(clip.id) ? '' : 'The sample storage limit did not leave room for this clip.';
  }

  function openRename(item) {
    pendingRenameItem = item;
    const field = get('demo-rename-input');
    field.value = item.customName || item.title;
    get('demo-rename-dialog').showModal();
    field.focus({ preventScroll: true });
    field.select();
  }

  function captureModeName() {
    return captureMode === 'display' ? 'Display' : captureMode === 'window' ? 'Window' : 'Region';
  }

  function updateCaptureDialog() {
    get('av').hidden=captureKind==='screenshot';get('scene').className='set '+captureMode+(captureKind==='screenshot'?' still':'');cameraUI();
    get('demo-capture-title').textContent = captureKind === 'screenshot' ? 'Take Screenshot' : 'Record Screen';
    get('demo-capture-submit').textContent = captureKind === 'screenshot' ? 'Take Screenshot' : 'Start Recording';
    get('demo-capture-save-note').textContent = captureKind === 'screenshot'
      ? 'Saved to Images and your sample Desktop.' : 'Saved to Videos and your sample Desktop.';
    get('demo-capture-target').value = captureMode;
    get('demo-capture-region').hidden = captureMode !== 'region';
    get('demo-select-region').textContent = sampleRegionSelected ? 'Change sample region' : 'Select sample region…';
    get('demo-region-status').textContent = sampleRegionSelected ? 'Sample region selected · 420 × 260 pt' : 'No region selected';
    get('demo-capture-submit').disabled = captureMode === 'region' && !sampleRegionSelected;
    demo.querySelectorAll('[data-capture-mode]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.captureMode === captureMode));
    });
  }

  function openCapture(kind) {
    if (recordingSession) return;
    if (selecting || stack || choice) {
      clearStack(false);
      choice = null;
      previewId = null;
      render();
    }
    captureKind = kind;
    captureMode = 'display';
    sampleRegionSelected = false;
    updateCaptureDialog();
    get('demo-capture-dialog').showModal();
  }

  function takeSampleScreenshot() {
    const modeName = captureModeName();
    const recognized = 'Design review\nTuesday at 10:30\nBring the revised mockups';
    const clip = {
      id: id('screenshot'), type: 'Images', title: `Screenshot · ${modeName} · Sample`,
      customName: null, content: recognized, ocrRaw: recognized,
      ocrJoined: 'Design review Tuesday at 10:30 Bring the revised mockups',
      app: 'Screenshot', time: '0 sec', createdOn: dateKey(), pinned: false, folderId: null,
      image: sampleImage, view:captureMode, captureSample: true, simulated: true
    };
    desk.push(clip);updateDesk();library.entries.unshift(clip);
    enforceSampleLimits();
    const savedInHistory = Boolean(itemById(clip.id));
    saveLibrary();
    scope = 'all'; filter = 'Images'; search.value = ''; previewId = null; choice = null; selectedIndex = 0;
    historyOpen = true;
    get('demo-capture-dialog').close();
    render({ toTop: true });
    note(savedInHistory
      ? 'Sample screenshot added to Images and the sample Desktop. No screen access was used.'
      : 'Sample screenshot could not fit in the history limit. No real screen or file was accessed.');
  }

  function recordingElapsed() {
    if (!recordingSession) return 0;
    return recordingSession.elapsedMs + (recordingSession.paused ? 0 : Date.now() - recordingSession.startedAt);
  }

  function formatCaptureClock(milliseconds) {
    const seconds = Math.max(0, Math.floor(milliseconds / 1000));
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function updateRecordingIndicator() {
    if (!recordingSession) return;
    if(recordingElapsed()>=60000){stopSampleRecording();return}const indicator = get('demo-recording-indicator');
    indicator.hidden = false;
    indicator.dataset.paused = String(recordingSession.paused);
    get('demo-recording-status').textContent = recordingSession.paused ? 'Paused' : 'Recording';
    get('demo-recording-clock').textContent = formatCaptureClock(recordingElapsed());
    get('demo-recording-toggle').textContent = recordingSession.paused ? 'Resume' : 'Pause';
  }

  function startSampleRecording() {
    startCanvas();recordingSession = { startedAt: Date.now(), elapsedMs: 0, paused: false, mode: captureMode };
    get('demo-capture-dialog').close();
    historyOpen = false;
    render();
    updateRecordingIndicator();
    if (recordingTimer) clearInterval(recordingTimer);
    recordingTimer = setInterval(updateRecordingIndicator, 250);
    note('Recording sample content. This demo does not access your screen or audio.');
  }

  function toggleSampleRecording() {
    if (!recordingSession) return;
    if (recordingSession.paused) {
      recordingSession.paused = false;if(rec?.state==='paused')rec.resume();
      recordingSession.startedAt = Date.now();
      note('Sample recording resumed.');
    } else {
      recordingSession.elapsedMs = recordingElapsed();
      recordingSession.paused = true;if(rec?.state==='recording')rec.pause();
      note('Sample recording paused.');
    }
    updateRecordingIndicator();
  }

  function stopSampleRecording() {
    if (!recordingSession) return;
    const length=formatCaptureClock(recordingElapsed());
    const modeName = recordingSession.mode === 'display' ? 'Display'
      : recordingSession.mode === 'window' ? 'Window' : 'Region';
    if (recordingTimer) clearInterval(recordingTimer);
    recordingTimer = null;
    recordingSession = null;
    get('demo-recording-indicator').hidden = true;
    clearStack(false);
    const created = new Date();
    const video = {
      id: id('recording'), type: 'Videos', title: `Recording · ${modeName} · Sample`,
      originalTitle: `Recording · ${created.toLocaleString()}`, customName: null,
      content: 'Sample recording of a generated demo window.', app: 'Clipped',
      createdOn: dateKey(), durationLabel: '00:05', time: '00:05', pinned: false,
      poster: sampleImage, simulated: true
    };
    finishCanvas(video,length);
    library.videos.unshift(video);
    scope = 'all'; filter = 'Videos'; search.value = ''; previewId = null; choice = null; selectedIndex = 0;
    historyOpen = true;
    saveLibrary();
    render({ toTop: true });
    note('Sample video saved in Videos and the session Desktop. No personal screen or audio recorded.');
  }

  function clearSampleHistory(all) {
    confirmation(all ? 'Delete all sample clips?' : 'Delete unpinned sample clips?',
      all ? 'This clears the browser demo history and prepared sample clipboard.'
        : 'Pinned clips and saved snippets stay in the sample history.',
      'Delete', () => {
        library.entries = all ? [] : library.entries.filter((item) => item.pinned || item.snippetName);
        if (prepared && !itemById(prepared.item.id)) prepared = null;
        if (all) prepared = null;
        clearStack(false);
        previewId = null;
        choice = null;
        selectedIndex = 0;
        saveLibrary();
        render({ toTop: true });
        const message = all ? 'Sample history and demo clipboard cleared.' : 'Unpinned sample clips cleared.';
        note(message);
        settingsStatus(message);
      });
  }

  function showSampleWelcome() {
    openSettingsAction('Welcome to Clipped', [
      node('p', 'cd-sheet-note', 'Use the history window to find a sample clip. Choose Prepare, then paste inside the sample destination.'),
      node('p', 'cd-sheet-note', 'Try Clipboard, Accessibility and Input Monitoring choices under General → Access. They simulate Mac permissions in this browser.')
    ], 'Done', () => settingsStatus('Sample welcome completed.'));
  }

  function resetDemo(restoreSamples = true) {
    finishCanvas(null);media.forEach(v=>URL.revokeObjectURL(v));media.clear();desk.length=0;resetPads();
    ['camera','mic','systemaudio','mirror'].forEach(k=>get(k).checked=false);get('size').value=26;cx=.03;cy=.56;
    if (recordingTimer) clearInterval(recordingTimer);
    recordingTimer = null; recordingSession = null;
    get('demo-recording-indicator').hidden = true;
    if (stopVideoPlayback) { stopVideoPlayback(); stopVideoPlayback = null; }
    const previous = library.prefs;
    const lastPrepared = prepared;
    library = sampleState();
    if (!restoreSamples) {
      library.entries = [];library.videos=[];
      library.folders = [];
      library.theme = 'system';
      library.prefs.name = '';
      library.prefs.clipboard = previous.clipboard;
      library.prefs.accessibility = previous.accessibility;
      library.prefs.inputMonitoring = previous.inputMonitoring;
    }
    sidebar = !narrow.matches;
    clearStack(false);
    prepared = restoreSamples ? null : lastPrepared;
    if (restoreSamples) destination.value = '';
    showDestinationObject();
    get('demo-add-input').value = '';
    demo.querySelector('.cd-sample-details').open = false;
    for (const element of [panel, get('demo-stack-panel')]) {
      element.style.removeProperty('--cd-drag-x');
      element.style.removeProperty('--cd-drag-y');
    }
    setTheme();
    saveLibrary();
    openHistory();
    if (restoreSamples) note('Sample clips and demo settings restored.');
    else {
      note('Sample app reset. The sample access states were kept.');
      showSampleWelcome();
    }
  }

  function allowWindowDrag(handle, movable) {
    let drag = null;
    handle.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      const from = movable.getBoundingClientRect();
      const x = Number.parseFloat(movable.style.getPropertyValue('--cd-drag-x')) || 0;
      const y = Number.parseFloat(movable.style.getPropertyValue('--cd-drag-y')) || 0;
      drag = {
        pointer: event.pointerId, startX: event.clientX, startY: event.clientY, x, y,
        limitX: Math.min(75, Math.max(0, (innerWidth - from.width) / 2 - 12))
      };
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener('pointermove', (event) => {
      if (drag?.pointer !== event.pointerId) return;
      const x = Math.max(-drag.limitX, Math.min(drag.limitX, drag.x + event.clientX - drag.startX));
      const y = Math.max(-13, Math.min(13, drag.y + event.clientY - drag.startY));
      movable.style.setProperty('--cd-drag-x', x + 'px');
      movable.style.setProperty('--cd-drag-y', y + 'px');
    });
    handle.addEventListener('lostpointercapture', () => {
      if (drag && movable === panel && library.prefs.rememberPosition && !narrow.matches) {
        library.prefs.position = ['--cd-drag-x', '--cd-drag-y'].map((key) =>
          Number.parseFloat(movable.style.getPropertyValue(key)) || 0);
        saveLibrary();
      }
      drag = null;
    });
  }

  for (const element of demo.querySelectorAll('[data-clip-symbol]')) setSymbol(element, element.dataset.clipSymbol);

  get('demo-open').addEventListener('click', openHistory);
  get('demo-close').addEventListener('click', () => {
    closeHistory();
    get('demo-open').focus({ preventScroll: true });
  });
  get('sidebar-toggle').addEventListener('click', () => {
    sidebar = !sidebar;
    render();
  });
  get('demo-sidebar-scrim').addEventListener('click', () => {
    sidebar = false;
    render();
    get('sidebar-toggle').focus({ preventScroll: true });
  });
  narrow.addEventListener('change', () => {
    sidebar = !narrow.matches;
    panel.style.removeProperty('--cd-drag-x');
    panel.style.removeProperty('--cd-drag-y');
    render();
    if (!narrow.matches && library.prefs.rememberPosition) restoreWindowPosition();
  });

  get('monitor-toggle').addEventListener('click', toggleMonitoring);
  get('demo-resume').addEventListener('click', toggleMonitoring);
  get('demo-all').addEventListener('click', () => {
    if (narrow.matches) sidebar = false;
    browse();
  });
  get('demo-snippets').addEventListener('click', () => browse('snippets'));
  get('demo-scope').addEventListener('click', () => browse());
  folderDrop(get('demo-all'), null);

  function updateQuery() {
    selectedIndex = 0;
    previewId = null;
    choice = null;
    render({ toTop: true });
  }

  search.addEventListener('input', updateQuery);
  get('demo-clear-search').addEventListener('click', () => {
    search.value = '';
    updateQuery();
    focusSearch();
  });
  get('demo-filters').addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    filter = button.dataset.filter;
    if (filter === 'Videos') { scope = 'all'; clearStack(false); }
    updateQuery();
    focusSearch();
  });

  get('new-folder').addEventListener('click', () => openFolder());
  get('folder-color').addEventListener('change', (event) => {
    editingFolder.tint = event.target.value;
    renderFolderIcons();
  });
  get('folder-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = get('folder-name').value.trim();
    if (!name || library.folders.some((folder) =>
      folder.id !== editingFolder.id && folder.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      get('folder-error').textContent = 'Use a unique, nonempty folder name.';
      return;
    }
    editingFolder.name = name;
    const index = library.folders.findIndex((folder) => folder.id === editingFolder.id);
    if (index >= 0) library.folders[index] = editingFolder;
    else library.folders.push(editingFolder);
    folderDialog.close();
    if (folderTargets.length) {
      moveToFolder(folderTargets, editingFolder.id);
    } else {
      saveLibrary();
      render();
      note(index >= 0 ? 'Folder updated.' : `${name} folder created.`);
    }
  });

  get('new-snippet').addEventListener('click', () => openSnippet());
  get('snippet-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = get('snippet-name').value.trim();
    const content = get('snippet-content').value;
    if (!name || !content.trim()) {
      get('snippet-error').textContent = 'Enter a title and content.';
      return;
    }

    const original = editingSnippet && itemById(editingSnippet.id);
    if (original && original.content === content) {
      original.snippetName = name;
    } else {
      const snippet = {
        id: original?.snippetName ? original.id : id('snippet'),
        title: name, snippetName: name, content, type: classify(content), app: 'Clipped', time: '0 sec',
        pinned: Boolean(original?.snippetName && original.pinned),
        folderId: original?.folderId || folderById(scope)?.id || null,
        createdOn: original?.snippetName ? original.createdOn : dateKey()
      };
      const index = library.entries.findIndex((item) => item.id === snippet.id);
      if (index >= 0) library.entries[index] = snippet;
      else library.entries.unshift(snippet);
      if (prepared?.item.id === snippet.id) prepared = null;
    }
    saveLibrary();
    snippetDialog.close();
    browse('snippets');
    note(`“${name}” saved as a snippet.`);
  });

  get('confirm-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const finish = pendingConfirmation;
    pendingConfirmation = null;
    confirmDialog.close();
    finish?.();
  });
  confirmDialog.addEventListener('close', () => { pendingConfirmation = null; });
  demo.querySelectorAll('[data-dismiss-sheet]').forEach((button) => {
    button.addEventListener('click', () => button.closest('dialog').close());
  });

  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    get('demo-shortcut-key').append(node('option', '', letter));
  }
  get('demo-capture-screenshot').addEventListener('click', () => openCapture('screenshot'));
  get('demo-capture-video').addEventListener('click', () => openCapture('video'));
  demo.querySelectorAll('[data-capture-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      captureMode = button.dataset.captureMode;
      sampleRegionSelected = false;
      updateCaptureDialog();
    });
  });
  get('demo-capture-target').addEventListener('change', (event) => {
    captureMode = event.target.value;
    sampleRegionSelected = false;
    updateCaptureDialog();
  });
  get('demo-select-region').addEventListener('click', () => {
    sampleRegionSelected = true;
    updateCaptureDialog();
  });
  get('demo-capture-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (captureMode === 'region' && !sampleRegionSelected) return;
    if (captureKind === 'screenshot') takeSampleScreenshot();
    else startSampleRecording();
  });
  get('demo-recording-toggle').addEventListener('click', toggleSampleRecording);
  get('demo-recording-stop').addEventListener('click', stopSampleRecording);
  get('demo-rename-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!pendingRenameItem) return;
    const name = get('demo-rename-input').value.trim().slice(0, 80);
    
    pendingRenameItem.customName = name||null;
    pendingRenameItem = null;
    saveLibrary();
    get('demo-rename-dialog').close();
    render();
    note('Sample display name saved. Original content is unchanged.');
  });
  get('demo-rename-dialog').addEventListener('close', () => { pendingRenameItem = null; });

  get('demo-settings').addEventListener('click', () => openSettings());
  document.querySelectorAll('[data-open-demo-settings]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      if (!historyOpen) openHistory();
      openSettings(button.dataset.openDemoSettings);
    });
  });
  settingsDialog.addEventListener('close', () => {
    if (!settingsActionDialog.open && !confirmDialog.open) get('demo-settings').focus();
  });

  const settingsTabs = [...settingsDialog.querySelectorAll('[data-settings-tab]')];
  for (const tab of settingsTabs) {
    tab.addEventListener('click', () => setSettingsTab(tab.dataset.settingsTab, true));
    tab.addEventListener('keydown', (event) => {
      const current = settingsTabs.indexOf(tab);
      const targets = {
        ArrowLeft: (current + settingsTabs.length - 1) % settingsTabs.length,
        ArrowRight: (current + 1) % settingsTabs.length, Home: 0, End: settingsTabs.length - 1
      };
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      setSettingsTab(settingsTabs[targets[event.key]].dataset.settingsTab, true);
    });
  }
  settingsDialog.querySelectorAll('[data-demo-pref]').forEach((input) => {
    input.addEventListener('change', () => savePreference(input));
  });
  get('demo-setting-name').addEventListener('change', (event) => updateName(event.target.value));
  get('demo-change-name').addEventListener('click', () => {
    const label = node('label', '', 'First Name');
    const input = node('input');
    input.maxLength = 32;
    input.value = library.prefs.name;
    input.placeholder = 'Optional';
    label.append(input);
    openSettingsAction('Change Name', [label], 'Save', () => updateName(input.value));
    input.focus();
  });
  demo.querySelectorAll('[data-appearance]').forEach((button) => {
    button.addEventListener('click', () => {
      library.theme = button.dataset.appearance;
      setTheme();
      saveLibrary();
      settingsStatus('Sample appearance updated.');
    });
  });
  systemDark.addEventListener('change', setTheme);
  get('demo-shortcut-default').addEventListener('click', () => {
    get('demo-shortcut-modifiers').value = 'option-command';
    get('demo-shortcut-key').value = 'V';
    get('demo-shortcut-apply').click();
  });
  get('demo-shortcut-apply').addEventListener('click', () => {
    library.prefs.shortcutModifiers = get('demo-shortcut-modifiers').value;
    library.prefs.shortcutKey = get('demo-shortcut-key').value;
    applySamplePreferences();
    saveLibrary();
    syncSettingsControls();
    settingsStatus(shortcutLabel() + ' applied within the browser demo.');
  });
  get('demo-settings-action-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const callback = pendingSettingsAction;
    pendingSettingsAction = null;
    settingsActionDialog.close();
    callback?.();
  });
  settingsActionDialog.addEventListener('close', () => {
    if (!settingsActionDialog.open) pendingSettingsAction = null;
  });
  settingsDialog.querySelectorAll('[data-mock-permission]').forEach((button) => {
    button.addEventListener('click', () => openSamplePermission(button.dataset.mockPermission));
  });
  get('demo-check-clipboard').addEventListener('click', () => {
    if (['deny', 'ask'].includes(library.prefs.clipboard)) {
      openSamplePermission('clipboard');
      return;
    }
    const result = addSampleClip('Sample clipboard check from Clipped settings.', 'This browser');
    settingsStatus(result || 'Saved a sample clipboard item to the browser demo.');
    render({ toTop: true });
  });
  get('demo-replay-welcome').addEventListener('click', showSampleWelcome);
  get('demo-add-excluded').addEventListener('click', () => {
    const options = sampleSources.filter((source) => !library.prefs.excluded.includes(source));
    const { field, select } = fieldSelect('Sample application', options.map((source) => [source, source]), options[0]);
    openSettingsAction('Exclude a sample application', [field], 'Add', () => {
      library.prefs.excluded.push(select.value);
      saveLibrary();
      drawExclusions();
      settingsStatus(select.value + ' added to the sample exclusions.');
    });
  });
  settingsDialog.querySelectorAll('[data-demo-clear]').forEach((button) => {
    button.addEventListener('click', () => clearSampleHistory(button.dataset.demoClear === 'all'));
  });
  get('demo-factory-reset').addEventListener('click', () => {
    confirmation('Factory Reset Clipped?',
      'This deletes the sample clips and folders, resets the browser demo preferences, and opens Sample Welcome.',
      'Factory Reset', () => {
        settingsDialog.close();
        resetDemo(false);
      });
  });
  get('demo-reset').addEventListener('click', () => {
    settingsDialog.close();
    confirmation('Reset sample history?', 'This restores the original sample clips, folders and appearance.',
      'Reset Demo', resetDemo);
  });

  get('stack-toggle').addEventListener('click', () => {
    if (selecting || stack) {
      clearStack();
      return;
    }
    selecting = true;
    choice = null;
    previewId = null;
    render();
  });
  get('stack-start').addEventListener('click', startStack);
  get('stack-clear').addEventListener('click', () => clearStack());
  get('stack-delete').addEventListener('click', () => confirmSelectedDeletion());
  get('stack-move').addEventListener('click', (event) => showMoveMenu([...stackIds], null, event.currentTarget));
  get('stack-next').addEventListener('click', () => advanceStack());
  get('stack-cancel').addEventListener('click', cancelStack);

  get('demo-quick-paste').addEventListener('click', (event) => {
    if (!rows.length) return;
    const trigger = event.currentTarget;
    const bounds = trigger.getBoundingClientRect();
    showMenu('Quick Paste', rows.slice(0, 9).map((item, index) =>
      [`⌘${index + 1}  ${displayTitle(item)}`, typeIcons[item.type], () => stageClip(item)]
    ), bounds.left, bounds.top - 70, trigger);
  });
  get('paste-prepared').addEventListener('click', pastePrepared);
  get('demo-copy-sample').addEventListener('click', async () => {
    if (prepared && !['image', 'file','video'].includes(prepared.kind)) {
      // A separate, explicit opt-in. The simulation's Copy controls use only prepared.
      await writeDemoText(prepared.text, 'Sample text copied.');
    }
  });
  destination.addEventListener('paste', (event) => {
    event.preventDefault();
    pastePrepared();
  });
  destination.addEventListener('input', () => showDestinationObject());

  get('demo-add-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (library.paused) return;
    const input = get('demo-add-input');
    const content = input.value.trim();
    if (!content) {
      input.focus();
      return;
    }
    const result = addSampleClip(content, 'This browser');
    if (result) {
      note(result);
      return;
    }
    input.value = '';
    if (!historyOpen) openHistory();
    else browse(folderById(scope)?.id || 'all');
    note('Sample clip added to history.');
  });

  document.addEventListener('pointerdown', (event) => {
    if (!menu.hidden && !menu.contains(event.target)) closeMenu();
  });
  window.addEventListener('scroll', (event) => {
    if (!menu.hidden && event.target === document && Math.abs((menuPoint?.scroll ?? scrollY) - scrollY)>3) closeMenu();
  }, { passive: true });
  window.addEventListener('resize', () => closeMenu());

  menu.addEventListener('keydown', (event) => {
    const candidates = [...menu.querySelectorAll('button:not(:disabled)')];
    const selected = candidates.indexOf(document.activeElement);
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key === 'Tab') {
      closeMenu(true);
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (selected + (event.key === 'ArrowDown' ? 1 : -1) + candidates.length) % candidates.length;
      candidates[next]?.focus({ preventScroll: true });
    }
  });

  demo.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || !menu.hidden || event.target.closest('dialog')) return;
    const key = event.key;
    const command = (event.metaKey || event.ctrlKey) && !(event.metaKey && event.ctrlKey);
    const cleanCommand = command && !event.altKey && !event.shiftKey;
    const inHistory = panel.contains(event.target);
    const onDestination = event.target === destination;

    if (matchesHistoryShortcut(event)) {
      event.preventDefault();
      if (historyOpen) {
        closeHistory();
        get('demo-open').focus({ preventScroll: true });
      } else openHistory();
      return;
    }
    if (onDestination && cleanCommand && key.toLowerCase() === 'v') {
      event.preventDefault();
      if (!event.repeat) pastePrepared();
      return;
    }
    if (stack && key === 'Escape') {
      event.preventDefault();
      cancelStack();
      return;
    }
    if (!inHistory) return;
    if(cleanCommand&&key===','){event.preventDefault();openSettings();return}
    if(event.target===search&&search.selectionStart!==search.selectionEnd&&cleanCommand&&['c','Backspace','Delete'].includes(key))return;

    if (key === 'Escape') {
      event.preventDefault();
      if (choice) cancelChoice();
      else if (selecting) clearStack();
      else if (previewId) closePreview();
      else {
        closeHistory();
        get('demo-open').focus({ preventScroll: true });
      }
      return;
    }

    const item = choice?.item || itemById(previewId) || rows[selectedIndex];
    if (cleanCommand && (key === 'Backspace' || key === 'Delete') && (item || stackIds.length)) {
      event.preventDefault();
      if (!event.repeat) {
        if (selecting && stackIds.length) confirmSelectedDeletion(true);
        else if (item) confirmClipDeletion(item, true);
      }
      return;
    }

    if (choice) {
      if (key === 'Tab' || key === 'ArrowLeft' || key === 'ArrowRight') {
        event.preventDefault();
        cycleChoice(key === 'ArrowLeft' || event.shiftKey);
      } else if (cleanCommand && key.toLowerCase() === 'v' ||
        key === 'Enter' && !event.target.closest('[aria-label="Cancel paste"]')) {
        event.preventDefault();
        if (!event.repeat) stageClip(choice.item, choice.modes[choice.index][0], 'Prepared', true);
      }
      return;
    }

    if (key === 'ContextMenu' || key === 'F10' && event.shiftKey) {
      const target = event.target.closest('.cd-library-item, .cd-clip-head');
      event.preventDefault();
      if (target?.dataset.focusKey?.startsWith('folder:')) {
        const folder = folderById(target.dataset.focusKey.slice(7));
        const rect = target.getBoundingClientRect();
        showFolderMenu(folder, rect.left, rect.bottom, target);
      } else if (item) {
        const anchor = target?.querySelector('.cd-row-main') || list.querySelector('.cd-selected .cd-row-main') || search;
        const menuItem = itemById(target?.closest('[data-clip-id]')?.dataset.clipId) || item;
        const rect = anchor.getBoundingClientRect();
        showClipMenu(menuItem, rect.left, rect.bottom, anchor);
      }
      return;
    }

    if (!previewId && !selecting && !stack && cleanCommand && /^[1-9]$/.test(key)) {
      const quick = rows[Number(key) - 1];
      if (quick) {
        event.preventDefault();
        if (!event.repeat) stageClip(quick);
      }
      return;
    }
    if (cleanCommand && key.toLowerCase() === 'f' && !previewId) {
      event.preventDefault();
      focusSearch();
      return;
    }

    const fromList = event.target === search || event.target === panel || Boolean(event.target.closest('#demo-list'));
    if (!choice && !selecting && fromList && ['ArrowUp', 'ArrowDown'].includes(key) && rows.length) {
      event.preventDefault();
      const inspectedIndex = previewId ? rows.findIndex((row) => row.id === previewId) : selectedIndex;
      selectedIndex = Math.max(0, Math.min(rows.length - 1, inspectedIndex + (key === 'ArrowDown' ? 1 : -1)));
      if (previewId) previewId = null;
      render({ focusRow: event.target !== search, revealRow: true });
      return;
    }
    if (!item) return;

    if (!selecting && key === 'Tab' && !event.shiftKey && (fromList || previewId && event.target === panel)
        && (textTypes.includes(item.type) || item.ocrRaw)) {
      event.preventDefault();
      chooseClip(item, null, true);
      return;
    }
    if (key === 'Enter' && (fromList || event.target === panel) ||
        cleanCommand && key.toLowerCase() === 'v') {
      event.preventDefault();
      if (!event.repeat) chooseClip(item, event.target);
      return;
    }
    if (cleanCommand && key.toLowerCase() === 'c' && !window.getSelection()?.toString()) {
      event.preventDefault();
      if (!event.repeat) stageClip(item, 'original', 'Copied');
    }
  });

  const pdfSize=12819,media=new Map(),desk=[],pads={},dest=destination.closest('section');
  let activePad='Document',cx=.03,cy=.56,rec=null,frameID=0;
  const board=node('div','board');dest.append(board);
  function updateDesk(){
    board.hidden=activePad!=='Desktop';board.replaceChildren();
    if(board.hidden)return;
    board.append(node('b','','Session captures'));
    if(!desk.length)board.append(node('p','','Take a sample screenshot or recording to see it here.'));
    for(const x of desk){const a=x.type==='Videos'?assetlink(x):node('a','','Save screenshot ↓');if(x.type!=='Videos'){a.href=imageSource(x);a.download='Screenshot-'+x.id+'.png'}board.append(a)}
  }
  function resetPads(){for(const k of Object.keys(pads))delete pads[k];activePad='Document';switchPad('Document',true)}
  function switchPad(next,reset=false){
    if(!reset)pads[activePad]={text:destination.value,objects:[...destinationObject.childNodes]};
    activePad=next;destination.value=pads[next]?.text||'';showDestinationObject(...(pads[next]?.objects||[]));
    dest.querySelectorAll('[data-to]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.to===next));dest.querySelector('label[for="demo-destination"]').textContent='Sample '+next.toLowerCase();updateDesk()
  }
  dest.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>switchPad(b.dataset.to));updateDesk();
  dest.ondragover=e=>{if(e.dataTransfer.types.includes('application/x-clipped-demo')){e.preventDefault();e.dataTransfer.dropEffect='copy';dest.classList.add('over')}};
  dest.ondragleave=()=>dest.classList.remove('over');
  dest.ondrop=e=>{e.preventDefault();dest.classList.remove('over');const x=itemById(e.dataTransfer.getData('application/x-clipped-demo'));if(!x)return;clearStack(false);prepared=output(x,'original');pastePrepared();render();note('Dropped into the sample '+activePad.toLowerCase()+'.')};
  const inset=get('inset'),scene=get('scene'),live=get('live'),face=new Image(),poster=new Image();
  face.src='data:image/png;base64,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';poster.src='data:image/png;base64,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llRXqfd3dZ1MPxICQkAIlBIBU7qrCAEhIASEgBAQAkJACAgBISAEhEAMBES4YqCqcwoBISAEhIAQEAJCQAgIASEgBAwBES4NAyEgBISAEBACQkAICAEhIASEQCQERLgiAavTCgEhIASEgBAQAkJACAgBISAERLg0BoSAEBACQkAICAEhIASEgBAQApEQEOGKBKxOKwSEgBAQAkJACAgBISAEhIAQEOHSGBACQkAICAEhIASEgBAQAkJACERCQIQrErA6rRAQAkJACAgBISAEhIAQEAJCQIRLY0AICAEhIASEgBAQAkJACAgBIRAJARGuSMDqtEJACAgBISAEhIAQEAJCQAgIAREujQEhIASEgBAQAkJACAgBISAEhEAkBES4IgGr0woBISAEhIAQEAJCQAgIASEgBES4NAaEgBAQAkJACAgBISAEhIAQEAKREBDhigSsTisEhIAQEAJCQAgIASEgBISAEBDh0hgQAkJACAgBISAEhIAQEAJCQAhEQkCEKxKwOq0QEAJCQAgIASEgBISAEBACQkCES2NACAgBISAEhIAQEAJCQAgIASEQCQERrkjA6rRCQAgIASEgBISAEBACQkAICAERLo0BISAEhIAQEAJCQAgIASEgBIRAJAREuCIBq9MKASEgBISAEBACQkAICAEhIAREuDQGhIAQEAJCQAgIASEgBISAEBACkRAQ4YoErE4rBISAEBACQkAICAEhIASEgBAQ4dIYEAJCQAgIASEgBISAEBACQkAIREJAhCsSsDqtEBACQkAICAEhIASEgBAQAkJAhEtjQAgIASEgBISAEBACQkAICAEhEAkBEa5IwOq0QkAICAEhIASEgBAQAkJACAgBES6NASEgBISAEBACQkAICAEhIASEQCQERLgiAavTCgEhIASEgBAQAkJACAgBISAERLg0BoSAEBACQkAICAEhIASEgBAQApEQEOGKBKxOKwSEgBAQAkJACAgBISAEhIAQEOHSGBACQkAICAEhIASEgBAQAkJACERCQIQrErA6rRAQAkJACAgBISAEhIAQEAJCQIRLY0AICAEhIASEgBAQAkJACAgBIRAJARGuSMDqtEJACAgBISAEhIAQEAJCQAgIAREujQEhIASEgBAQAkJACAgBISAEhEAkBES4IgGr0woBISAEhIAQEAJCQAgIASEgBES4NAaEgBAQAkJACAgBISAEhIAQEAKREBDhigSsTisEhIAQEAJCQAgIASEgBISAEBDh0hgQAkJACAgBISAEhIAQEAJCQAhEQkCEKxKwOq0QEAJCQAgIASEgBISAEBACQkCES2NACAgBISAEhIAQEAJCQAgIASEQCQERrkjA6rRCQAgIASEgBISAEBACQkAICAERLo0BISAEhIAQEAJCQAgIASEgBIRAJAT+f9yIQR+yOxBIAAAAAElFTkSuQmCC';
  function cameraUI(){
    let enabled=get('camera').checked&&captureKind==='video';
    inset.hidden=get('mirrorbox').hidden=!enabled;
    let w=get('size').value/100;
    cx=Math.max(0,Math.min(1-w,cx));cy=Math.max(0,Math.min(1-1.45*w,cy));
    Object.assign(inset.style,{top:cy*100+'%',left:cx*100+'%',width:w*100+'%',transform:get('mirror').checked?'scaleX(-1)':'none'})
  }
  get('av').oninput=cameraUI;
  inset.onpointerdown=e=>{inset.setPointerCapture(e.pointerId);e.preventDefault()};
  inset.onpointermove=e=>{if(!inset.hasPointerCapture(e.pointerId))return;const r=scene.getBoundingClientRect();cx=(e.clientX-r.x-inset.offsetWidth/2)/r.width;cy=(e.clientY-r.y-inset.offsetHeight/2)/r.height;cameraUI()};
  inset.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();cx+=e.key==='ArrowLeft'?-.04:e.key==='ArrowRight'?.04:0;cy+=e.key==='ArrowUp'?-.04:e.key==='ArrowDown'?.04:0;cameraUI()};
  function startCanvas(){
    live.hidden=false;const c=live.getContext('2d');let phase=0;
    const paint=()=>{frameID=requestAnimationFrame(paint);if(recordingSession?.paused)return;
      c.fillStyle='#22345f';c.fillRect(0,0,860,480);
      const border=captureMode==='window'?38:captureMode==='region'?-52:0;
      if(poster.naturalWidth)c.drawImage(poster,border,border,860-2*border,480-2*border);
      c.fillStyle='#ddff52';c.beginPath();c.arc(620+125*Math.cos(phase),236+125*Math.sin(phase),23,0,7);c.fill();phase+=.046;
      if(get('camera').checked&&face.naturalWidth){let w=get('size').value*8.6;c.save();c.translate(cx*860+w/2,cy*480);c.scale(get('mirror').checked?-1:1,1);c.drawImage(face,-w/2,0,w,w*.75);c.restore()}
      if(recordingSession&&recordingElapsed()>60000)stopSampleRecording()
    };paint();
    try{const type=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!type)return;
      const r=new MediaRecorder(live.captureStream(25),{mimeType:type}),chunks=[];
      r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      r.onstop=()=>{r.stream.getTracks().forEach(t=>t.stop());const x=r.result;if(!x||!chunks.length||!desk.includes(x))return;
        const blob=new Blob(chunks,{type:r.mimeType});x.bytes=blob.size;x.filename='Moon Club.'+(type.includes('mp4')?'mp4':'webm');x.durationLabel=r.lengthLabel;
        media.set(x.id,URL.createObjectURL(blob));render();updateDesk()};
      r.start();rec=r
    }catch{rec=null}
  }
  function finishCanvas(video,length){
    cancelAnimationFrame(frameID);live.hidden=true;
    if(video){desk.push(video);video.sessionOnly=true;video.durationLabel='00:03';updateDesk()}
    if(rec&&rec.state!=='inactive'){rec.result=video;rec.lengthLabel=length;rec.stop()}rec=null
  }
  function runTask(k){
    if(recordingSession){note('Stop the current sample recording first.');return}
    clearStack(false);historyOpen=true;browse('all',false);sidebar=!narrow.matches;
    const lookup={files:'Files',videos:'Videos',ocr:'Images',snippet:'All'};
    filter=lookup[k]||'All';if(k==='snippet')scope='snippets';
    if(k==='stack')selecting=true;
    if(k==='folders')sidebar=true;
    render({toTop:true});
    if(k==='record'||k==='screenshot')openCapture(k==='record'?'video':'screenshot');
    if(k==='rich'||k==='ocr'){const a=rows.find(v=>k==='rich'?v.rich:v.ocrRaw);if(a)chooseClip(a,null,k==='ocr');else note('Reset Demo to restore the example.')}
    if(k==='stack')note('Choose two or more rows in order, then Start Stack. Paste into the document to advance.');
    if(k==='history')focusSearch()
  }
  document.querySelectorAll('[data-task],[data-try]').forEach(b=>b.onclick=()=>runTask(b.dataset.task||b.dataset.try));
  get('reset').onclick=()=>get('demo-reset').click();

  allowWindowDrag(get('demo-window-grip'), panel);
  allowWindowDrag(get('demo-stack-grip'), get('demo-stack-panel'));
  setTheme();
  render();
  if (!narrow.matches && library.prefs.rememberPosition) restoreWindowPosition();
})();
