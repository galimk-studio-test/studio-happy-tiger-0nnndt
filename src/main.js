import './styles.css';

const app = document.querySelector('#app');
const body = document.createElement('main');
body.className = 'widget-body';
body.setAttribute('aria-label', 'Studio One widget');
app.append(body);

function makePanel(name) {
    const panel = document.createElement('section');
    panel.className = 'state-panel';
    panel.dataset.state = name;
    panel.setAttribute('aria-live', name === 'data' ? 'polite' : 'off');

    if (name === 'loading') {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton-heading';
        skeleton.setAttribute('aria-label', 'Loading');
        panel.append(skeleton);
    } else if (name === 'empty') {
        addMessageAndAction(panel, 'This widget is waiting for content.', 'Try again');
    } else if (name === 'error') {
        addMessageAndAction(panel, 'The heading could not be displayed.', 'Retry');
    } else if (name === 'stale') {
        addHeading(panel);
        const note = document.createElement('p');
        note.className = 'state-copy';
        note.textContent = 'Content may be out of date.';
        panel.append(note);
    } else {
        addHeading(panel);
    }

    return panel;
}

function addHeading(panel) {
    const heading = document.createElement('h1');
    heading.className = 'studio-heading';
    heading.textContent = 'Studio One';
    panel.append(heading);
}

function addMessageAndAction(panel, message, label) {
    const copy = document.createElement('p');
    copy.className = 'state-copy';
    copy.textContent = message;
    const button = document.createElement('button');
    button.className = 'state-action';
    button.type = 'button';
    button.dataset.retry = '';
    button.textContent = label;
    panel.append(copy, button);
}

const panels = ['loading', 'empty', 'error', 'stale', 'data'].map(makePanel);
body.append(...panels);
const states = Object.fromEntries(panels.map((panel) => [panel.dataset.state, panel]));

function showState(state) {
    for (const [name, panel] of Object.entries(states)) {
        panel.classList.toggle('is-visible', name === state);
    }
}

function applyThemeColor() {
    const color = getComputedStyle(document.documentElement)
        .getPropertyValue('--brand-blue')
        .trim();
    for (const heading of document.querySelectorAll('.studio-heading')) {
        if (color) heading.style.color = color;
    }
}

for (const button of document.querySelectorAll('[data-retry]')) {
    button.addEventListener('click', () => showState('data'));
}

// A static title has no instrument or action context to publish. Register a
// guarded listener so the widget remains compatible with the platform broker.
function initFdc3() {
    if (typeof window.fdc3 === 'undefined') return;
    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                if (!context || context.type !== 'fdc3.instrument') return;
                // No instrument-dependent content in this title-only widget.
            } catch {
                // Ignore malformed context; keep the title usable.
            }
        });
    } catch {
        // Interop is optional in preview and standalone contexts.
    }
}

showState('data');
applyThemeColor();
initFdc3();

const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
colorScheme.addEventListener?.('change', applyThemeColor);
const themeObserver = new MutationObserver(applyThemeColor);
themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
});
