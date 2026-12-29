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
  const storageKey = 'clipped-site-demo-v4';
  const sampleImage = 'assets__demo__design-review.png';
  const appIcon = 'assets__favicon.png';
  const sourceIcons = {
    'Google Chrome': 'chrome.png', Notes: 'notes.png', Pages: 'pages.png',
    Safari: 'safari.png', Finder: 'finder.png', 'This browser': 'chrome.png'
  };
  const textTypes = ['Text', 'Links', 'Code'];
  const folderIcons = ['folder', 'book', 'briefcase', 'house', 'star', 'terminal', 'heart', 'tray'];
  const folderColors = {
    Blue: '#4f98ff', Mint: '#00cbb8', Orange: '#ff9b40', Purple: '#b57aff', Pink: '#ff75a1'
  };
  const typeIcons = { Text: 'text', Links: 'link', Code: 'code', Images: 'photo', Files: 'file' };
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
      name: 'Grace', login: false, automaticPaste: false, dock: true, menuBar: true,
      joinOcr: true, glass: true, size: 'small', rememberPosition: true, compact: false,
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
      type: 'Text', app: 'Text', time: '0 sec', createdOn: today, folderId: null, pinned: false, ...item
    }));
    return { entries, folders, theme: 'light', paused: false, prefs: defaultPreferences() };
  }

  function restoreState() {
    const fallback = sampleState();
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved) return fallback;
      if (Array.isArray(saved.entries)) {
        fallback.entries = saved.entries.filter((item) =>
          typeof item?.id === 'string' && typeof item.title === 'string' &&
          typeof item.content === 'string' && Object.hasOwn(typeIcons, item.type)
        ).map((item) => ({
          ...item,
          app: typeof item.app === 'string' ? item.app : item.type,
          createdOn: item.createdOn || dateKey(item.date === 'yesterday' ? -1 : 0)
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

  function saveLibrary() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(library));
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
    icon.src = `assets__demo__icons__${symbol}.png`;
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
    return item.image === 'assets__screens__light-preview.png' ? item.image : sampleImage;
  }

  function queryResults() {
    const fields = [];
    const phrase = search.value.replace(/(?:^|\s)(from|type|folder|pinned|date):(?:"([^"]+)"|([^\s"]+))/gi,
      (_, key, quoted, bare) => {
        fields.push([key.toLowerCase(), (quoted ?? bare).toLocaleLowerCase()]);
        return '';
      }).trim().toLocaleLowerCase();

    const visible = library.entries.filter((item) => {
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

      return matches && (!phrase || [item.title, item.content, item.ocrRaw, item.snippetName, item.app, item.bundle]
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
    return library.entries.find((item) => item.id === key);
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
    get('demo-history-footer').hidden = Boolean(inspected || choice);
    get('demo-quick-paste').disabled = !rows.length || selecting || Boolean(stack);
    list.hidden = !inspected && !rows.length;
    list.inert = Boolean(choice);
    list.classList.toggle('cd-inspecting', Boolean(inspected));
    const lastScroll = list.scrollTop;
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
    const titles = { Images: 'No images yet', Files: 'No files yet', Pinned: 'No pinned clips' };
    get('demo-empty-title').textContent = hasQuery ? 'No matches'
      : scope === 'snippets' ? 'No matching snippets'
        : scope !== 'all' ? 'No matching clips here' : titles[filter] || 'No clips yet';
    get('demo-empty-message').textContent = hasQuery ? 'Try a shorter search or switch to All.'
      : scope === 'snippets' ? 'Create a snippet from the sidebar or save a text clip.'
        : scope !== 'all' ? 'Drag a clip here from All Clips or try another filter.'
          : filter === 'Pinned' ? 'Use the pin beside a clip to keep it.'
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
      if (selecting || event.metaKey || event.ctrlKey) toggleStackMember(item);
      else togglePreview(item);
    });
    rowButton.dataset.focusKey = 'row:' + item.id;
    rowButton.setAttribute('aria-label', item.snippetName || item.title);
    rowButton.title = item.snippetName || item.title;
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
    rowTool(item.pinned ? 'Unpin' : 'Pin', item.pinned ? 'pinned' : 'pin', () => togglePin(item),
      item.pinned ? 'cd-pin-active' : '', 'pin');
    if (item.type === 'Files') {
      rowTool('Show in Finder', 'folder', () => fileAction(item, 'reveal'), '', 'reveal');
      rowTool('Copy File Path', 'link', () => fileAction(item, 'path'), '', 'path');
    } else if (item.ocrRaw) {
      rowTool('Copy Text from Image', 'ocr', () => stageClip(item, library.prefs.joinOcr ? 'joined' : 'raw', 'Copied'), '', 'ocr');
    }
    rowTool(copyLabel(item), 'copy', () => stageClip(item, 'original', 'Copied'), '', 'copy');
    rowTool('Delete from history (⌘⌫)', 'trash', () => confirmClipDeletion(item), 'cd-trash', 'delete');

    head.append(rowButton, tools);
    row.append(head);
    if (inspected) row.append(renderPreview(item));
    supportContext(head, (x, y) => showClipMenu(item, x, y, rowButton));
    row.addEventListener('dragstart', (event) => {
      if (!event.dataTransfer || inspected) return;
      event.dataTransfer.setData('application/x-clipped-demo', item.id);
      event.dataTransfer.effectAllowed = 'move';
    });
    return row;
  }

  function clipIcon(item) {
    const tile = node('span', 'cd-clip-icon');
    tile.setAttribute('aria-hidden', 'true');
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
      badge.append(image('assets__demo__source-icons__safari.png'));
    } else if (item.app === 'Screenshot') {
      badge.append(glyph('photo'));
    } else if (sourceIcons[item.app]) {
      badge.append(image('assets__demo__source-icons__' + sourceIcons[item.app]));
    } else {
      badge.append(glyph(item.app === 'Text' ? 'copy' : item.app === 'Xcode' ? 'code' : 'file'));
    }
    tile.append(badge);
    return tile;
  }

  function clipText(item, index, inspected) {
    const text = node('span', 'cd-clip-text');
    const title = node('span', `cd-clip-name${item.type === 'Code' ? ' cd-code-name' : ''}`, item.snippetName || item.title);
    const meta = node('span', 'cd-clip-meta');
    if (index < 9 && !inspected && !selecting && !stack) meta.append(node('b', 'cd-q-number', '⌘' + (index + 1)));
    let source = item.app;
    if (item.type === 'Images') source = item.image === sampleImage ? 'PNG · 27 KB' : 'PNG';
    if (item.type === 'Files') source = item.content.slice(0, item.content.lastIndexOf('/')) || '/';
    const time = item.createdOn === dateKey(-1) && item.usedOn !== dateKey() ? 'Yesterday' : item.time || '0 sec';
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
    region.setAttribute('aria-label', 'Clip preview');

    const toolbar = node('div', 'cd-preview-tools');
    const back = action('Back', 'cd-small-button', () => togglePreview(item));
    const copy = action(item.type === 'Images' ? 'Copy image' : 'Copy', 'cd-small-button',
      () => stageClip(item, 'original', 'Copied'));
    const prepare = action(item.type === 'Files' ? 'File Actions…' : 'Prepare', 'cd-small-button cd-primary',
      (event) => chooseClip(item, event.currentTarget));
    const more = iconAction('Clip actions', 'ellipsis', (event) => {
      const origin = event.currentTarget;
      const bounds = origin.getBoundingClientRect();
      showClipMenu(item, bounds.left, bounds.bottom, origin);
    }, 'cd-preview-more');
    more.setAttribute('aria-haspopup', 'menu');
    toolbar.append(back, node('span'), more, copy, prepare);

    const contents = node('div', 'cd-preview-content');
    if (item.type === 'Images') {
      contents.append(image(imageSource(item), 'Sample image with text'));
      if (item.ocrRaw) contents.append(node('b', 'cd-ocr-label', 'Recognized text · sample OCR'), node('p', '', item.ocrRaw));
    } else if (item.type === 'Files') {
      contents.append(node('h4', '', item.title), node('p', '', item.content));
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
    region.append(toolbar, contents);
    return region;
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

  function output(item, mode) {
    if (item.type === 'Images') {
      if (mode === 'original') return { item, kind: 'image', text: '[' + item.title + ']' };
      return { item, kind: 'text', text: (mode === 'raw' ? item.ocrRaw : item.ocrJoined) || item.content };
    }
    if (item.type === 'Files') {
      if (mode === 'path') return { item, kind: 'text', text: item.content };
      return { item, kind: 'file', text: '[File: ' + item.content + ']' };
    }
    return { item, kind: item.rich && mode === 'original' ? 'rich' : 'text', text: item.content };
  }

  function markUsed(item) {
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
    copy.hidden = !prepared || Boolean(stack) || ['image', 'file'].includes(prepared.kind);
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
    if (current.kind === 'image') {
      showDestinationObject(image(imageSource(current.item), 'Pasted sample image'));
    } else if (current.kind === 'file') {
      showDestinationObject(node('b', '', current.item.title), node('p', '', 'Simulated file reference'));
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
        node('p', '', 'Sample brief: review the latest mockups before the design check-in.'));
      note('Open File was simulated. This preview uses a sample document.');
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
    menuPoint = { x, y };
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
      if (!itemById(clipId)) return;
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

  function sampleSize(item) {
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
    const clip = {
      id: id('clip'), title: content.split('\n')[0].slice(0, 100), content, type: classify(content), app: source,
      time: '0 sec', createdOn: dateKey(), pinned: false, folderId: folderById(scope)?.id || null
    };
    library.entries.unshift(clip);
    enforceSampleLimits();
    saveLibrary();
    return itemById(clip.id) ? '' : 'The sample storage limit did not leave room for this clip.';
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
    const previous = library.prefs;
    const lastPrepared = prepared;
    library = sampleState();
    if (!restoreSamples) {
      library.entries = [];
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
      [`⌘${index + 1}  ${item.snippetName || item.title}`, typeIcons[item.type], () => stageClip(item)]
    ), bounds.left, bounds.top - 70, trigger);
  });
  get('paste-prepared').addEventListener('click', pastePrepared);
  get('demo-copy-sample').addEventListener('click', async () => {
    if (prepared && !['image', 'file'].includes(prepared.kind)) {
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
    if (event.target === document) closeMenu();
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

  allowWindowDrag(get('demo-window-grip'), panel);
  allowWindowDrag(get('demo-stack-grip'), get('demo-stack-panel'));
  setTheme();
  render();
  if (!narrow.matches && library.prefs.rememberPosition) restoreWindowPosition();
})();
