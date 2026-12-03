import { createRoot } from 'react-dom/client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Dialog, Label, Switch, Tabs } from 'radix-ui';
import { BqDialog, BqInput, BqSwitch, BqTab, BqTabGroup } from '@beeq/react';
import '@beeq/core/dist/beeq/beeq.css';
import './style.css';

type Library = 'radix' | 'beeq';

function ReadingRoomContext({ label, children }: { label: string; children: ReactNode }) {
  return <div className="demo-context">
    <p className="eyebrow">{label}</p>
    <p>{children}</p>
  </div>;
}

function ShortcutKeys() {
  return <dl className="shortcut-keys">
    <div><dt><kbd>Tab</kbd></dt><dd>Move to the next control</dd></div>
    <div><dt><kbd>Shift</kbd> + <kbd>Tab</kbd></dt><dd>Move to the previous control</dd></div>
    <div><dt><kbd>Esc</kbd></dt><dd>Close and return to the opener</dd></div>
  </dl>;
}

function DialogDemo({ library }: { library: Library }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const title = 'Keyboard shortcuts';
  const details = 'These shortcuts work without a mouse.';
  if (library === 'radix') {
    return <Dialog.Root>
      <Dialog.Trigger asChild><button>Open shortcuts</button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="dialog">
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Description>{details}</Dialog.Description>
          <ShortcutKeys />
          <Dialog.Close asChild><button>Done</button></Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>;
  }
  return <BeeqDialogDemo trigger={trigger} title={title} details={details} />;
}

function BeeqDialogDemo({ trigger, title, details }: { trigger: React.RefObject<HTMLButtonElement | null>; title: string; details: string }) {
  const id = useId();
  const done = useRef<HTMLButtonElement>(null);
  const openedByUser = useRef(false);
  const element = () => document.getElementById(id) as (HTMLElement & { show(): Promise<void>; hide(): Promise<void> }) | null;
  return <>
    <button ref={trigger} onClick={() => {
      openedByUser.current = true;
      void element()?.show();
    }}>Open shortcuts</button>
    <BqDialog id={id} hideCloseButton onBqAfterOpen={() => done.current?.focus()} onBqAfterClose={() => {
      // BeeQ also reports the initial closed state while its element hydrates.
      if (openedByUser.current) trigger.current?.focus();
      openedByUser.current = false;
    }}>
      <h3 slot="title">{title}</h3>
      <p>{details}</p>
      <ShortcutKeys />
      <button slot="footer" ref={done} onKeyDown={event => { if (event.key === 'Tab') event.preventDefault(); }} onClick={() => void element()?.hide()}>Done</button>
    </BqDialog>
  </>;
}

const tabContent = {
  overview: { label: 'Visiting hours', detail: 'The reading room is open until 18:00.' },
  access: { label: 'Entrance', detail: 'Use the step-free entrance on Garden Street.' },
};
const tabNames = { overview: 'Overview', access: 'Access' };

function RoomDetails({ tab }: { tab: keyof typeof tabContent }) {
  const { label, detail } = tabContent[tab];
  return <ReadingRoomContext label={label}>{detail}</ReadingRoomContext>;
}

function TabDemo({ library }: { library: Library }) {
  const id = useId();
  const [selected, setSelected] = useState<keyof typeof tabContent>('overview');
  useEffect(() => {
    if (library !== 'beeq') return;
    let active = true;
    void customElements.whenDefined('bq-tab').then(() => requestAnimationFrame(() => {
      if (!active) return;
      for (const key of ['overview', 'access'] as const) {
        const panel = document.getElementById(id + key + '-panel');
        const button = document.getElementById(id + key + '-trigger')?.shadowRoot?.querySelector('button');
        if (button && panel && 'ariaControlsElements' in button) button.ariaControlsElements = [panel];
      }
    }));
    return () => { active = false; };
  }, [id, library, selected]);
  if (library === 'radix') {
    return <Tabs.Root defaultValue="overview">
      <Tabs.List aria-label="Reading room">
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="access">Access</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="overview"><RoomDetails tab="overview" /></Tabs.Content>
      <Tabs.Content value="access"><RoomDetails tab="access" /></Tabs.Content>
    </Tabs.Root>;
  }
  return <>
    <BqTabGroup aria-label="Reading room" value={selected} onBqChange={event => {
      const value = event.detail.value;
      if (value === 'overview' || value === 'access') setSelected(value);
    }}>
      {(['overview', 'access'] as const).map(key =>
        <BqTab key={key} id={id + key + '-trigger'} tabId={key} controls="" active={selected === key}>
          {tabNames[key]}
        </BqTab>)}
    </BqTabGroup>
    {(['overview', 'access'] as const).map(key =>
      <div key={key} id={id + key + '-panel'} role="tabpanel" aria-label={tabNames[key]} hidden={selected !== key} tabIndex={0}>
        <RoomDetails tab={key} />
      </div>)}
  </>;
}

function SwitchDemo({ library }: { library: Library }) {
  const id = useId();
  const [enabled, setEnabled] = useState(false);
  return <>
    {library === 'radix' ? <div className="switch-row">
      <Switch.Root id={id} className="switch" checked={enabled} onCheckedChange={setEnabled}><Switch.Thumb /></Switch.Root>
      <Label.Root htmlFor={id}>Show reading reminders</Label.Root>
    </div> : <BqSwitch name="Show reading reminders" checked={enabled} onBqChange={event => setEnabled(event.detail.checked)}>Show reading reminders</BqSwitch>}
    <div className="demo-context">
      <p className="eyebrow">Closing-time reminder</p>
      <p role="status">{enabled ? 'Reminders on' : 'Reminders off'}</p>
      {enabled && <p className="preview-detail">The room closes at 18:00. Bring your books to the front desk by 17:45.</p>}
    </div>
  </>;
}

function FieldDemo({ library }: { library: Library }) {
  const id = useId();
  const [name, setName] = useState('');
  const [state, setState] = useState<'idle' | 'error' | 'saved'>('idle');
  const [savedName, setSavedName] = useState('');
  const error = 'Enter a display name.';
  const hint = 'Use the name you want readers to see.';
  useEffect(() => {
    if (library !== 'beeq') return;
    let active = true;
    void customElements.whenDefined('bq-input').then(() => requestAnimationFrame(() => {
      if (!active) return;
      const shadow = document.getElementById(id)?.shadowRoot;
      const field = shadow?.querySelector('input');
      const message = shadow?.querySelector('[part="helper-text"]');
      if (field && message) {
        message.id = id + '-native-help';
        field.setAttribute('aria-invalid', String(state === 'error'));
        field.setAttribute('aria-describedby', message.id);
      }
    }));
    return () => { active = false; };
  }, [id, library, state]);
  return <form noValidate onSubmit={event => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName) setSavedName(trimmedName);
    setState(trimmedName ? 'saved' : 'error');
  }}>
    {library === 'radix' ? <>
      <Label.Root htmlFor={id}>Display name</Label.Root>
      <input id={id} name="displayName" value={name} required aria-invalid={state === 'error'} aria-describedby={id + '-hint'}
        onChange={event => { setName(event.target.value); setState('idle'); }} />
      <p className="hint" id={id + '-hint'}>{state === 'error' ? error : hint}</p>
    </> : <BqInput id={id} name="Display name" value={name} required disableClear
      validationStatus={state === 'error' ? 'error' : 'none'} onBqInput={event => { setName(String(event.detail.value)); setState('idle'); }}>
      <span slot="label">Display name</span>
      <span id={id + '-hint'} slot="helper-text">{state === 'error' ? error : hint}</span>
    </BqInput>}
    <button type="submit">Save display name</button>
    <p className={state === 'error' ? 'state error-message' : 'state'} role="status">{state === 'saved' ? 'Display name saved for this example.' : state === 'error' ? error : ''}</p>
    {savedName && <ReadingRoomContext label="Reader card">{savedName}</ReadingRoomContext>}
  </form>;
}

const criteria = 'https://www.w3.org/TR/WCAG22/';

function Pattern({ id, title, scenario, steps, children, note, link, criterion }: {
  id: string; title: string; scenario: string; steps: string[]; children: (library: Library) => ReactNode; note: string; link: string; criterion: string;
}) {
  return <section id={id} aria-labelledby={id + '-title'}>
    <header className="pattern-header">
      <div>
        <h2 id={id + '-title'}>{title}</h2>
        <p>{scenario}</p>
      </div>
      <a href={criteria + '#' + link}>{criterion}</a>
    </header>
    <div className="implementations">
      {(['radix', 'beeq'] as const).map(library => <div key={library} className="example" role="group" aria-labelledby={id + '-' + library}>
        <h3 id={id + '-' + library}>{library === 'radix' ? 'Radix' : 'BeeQ'}</h3>
        {children(library)}
      </div>)}
    </div>
    <div className="verification">
      <h3>Keyboard walkthrough</h3>
      <ol className="steps">{steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p>{note}</p>
    </div>
  </section>;
}

function App() {
  useEffect(() => {
    const theme = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => document.documentElement.setAttribute('bq-mode', theme.matches ? 'dark' : 'light');
    applyTheme();
    theme.addEventListener('change', applyTheme);
    return () => theme.removeEventListener('change', applyTheme);
  }, []);
  return <>
    <a className="skip" href="#main">Skip to examples</a>
    <header className="hero">
      <div className="shell">
        <p className="eyebrow">Radix and BeeQ</p>
        <h1>Accessible UI patterns</h1>
        <p>Use a fictional reading room to compare how two component libraries handle focus, state and form errors.</p>
        <nav aria-label="Examples"><a href="#foundations">Design tokens</a><a href="#dialog">Dialog</a><a href="#tabs">Tabs</a><a href="#switch">Switch</a><a href="#field">Form field</a></nav>
      </div>
    </header>
    <main id="main" className="shell" tabIndex={-1}>
      <section id="foundations" aria-labelledby="foundations-title">
        <h2 id="foundations-title">Design tokens</h2>
        <p>Both libraries share the reading room’s layout, typography, and interaction targets. The system theme changes the colors while the controls keep the same spacing and behavior.</p>
        <div className="foundation-grid">
          <div className="foundation-card">
            <h3>Color roles</h3>
            <ul>
              <li><span className="token-swatch" data-token="surface" aria-hidden="true" />Surface</li>
              <li><span className="token-swatch" data-token="text" aria-hidden="true" />Text</li>
              <li><span className="token-swatch" data-token="focus" aria-hidden="true" />Focus</li>
              <li><span className="token-swatch" data-token="accent" aria-hidden="true" />Decorative accent</li>
            </ul>
          </div>
          <div className="foundation-card">
            <h3>Typography</h3>
            <p>System sans-serif with a 1.55 line height.</p>
            <ul className="token-samples">
              <li><span className="type-small">Small text</span><code>--ds-text-small · .85rem</code></li>
              <li><span className="type-body">Body text</span><code>--ds-text-body · 1rem</code></li>
            </ul>
          </div>
          <div className="foundation-card">
            <h3>Spacing</h3>
            <ul className="token-samples">
              <li><span className="space-sample" data-space="1" aria-hidden="true" /><code>--ds-space-1 · .35rem</code></li>
              <li><span className="space-sample" data-space="2" aria-hidden="true" /><code>--ds-space-2 · .55rem</code></li>
              <li><span className="space-sample" data-space="3" aria-hidden="true" /><code>--ds-space-3 · .75rem</code></li>
              <li><span className="space-sample" data-space="4" aria-hidden="true" /><code>--ds-space-4 · 1rem</code></li>
              <li><span className="space-sample" data-space="5" aria-hidden="true" /><code>--ds-space-5 · 1.25rem</code></li>
            </ul>
          </div>
          <div className="foundation-card">
            <h3>Controls and states</h3>
            <p><code>--ds-target-min</code> sets a 2.75rem minimum height. Focus has a visible outline, invalid fields have text errors, and selection has a visible indicator besides color.</p>
          </div>
        </div>
      </section>
      <Pattern id="dialog" title="Modal dialog" scenario="Open the reading-room keyboard guide." steps={['Open shortcuts. Focus moves to Done.', 'Press Tab or Shift+Tab. Focus stays in the dialog.', 'Press Escape. Focus returns to Open shortcuts.']}
        note="The primitives handle modal focus. Verify the dialog name, useful initial focus and return focus in the page."
        criterion="2.1.2 No Keyboard Trap" link="no-keyboard-trap">{library => <DialogDemo library={library} />}</Pattern>
      <Pattern id="tabs" title="Tabs" scenario="Switch between visiting hours and entrance information." steps={['Focus Overview.', 'Press Right Arrow to move focus to Access.', 'Press Enter and read the selected panel.']}
        note="The libraries supply tab controls. Verify indicator contrast, focus visibility and the tab-to-panel relationship with assistive technology."
        criterion="4.1.2 Name, Role, Value" link="name-role-value">{library => <TabDemo library={library} />}</Pattern>
      <Pattern id="switch" title="Switch" scenario="Turn on a sample closing-time reminder." steps={['Focus Show reading reminders.', 'Press Space. The checked state changes.', 'Read the status and the reminder preview.']}
        note="The libraries expose the on/off state. The visible label and text status let people read the result without relying on color."
        criterion="2.1.1 Keyboard" link="keyboard">{library => <SwitchDemo library={library} />}</Pattern>
      <Pattern id="field" title="Form field" scenario="Choose the name displayed on a sample reader card." steps={['Save with the name empty.', 'Read the error and enter a name.', 'Save again and verify the updated reader card.']}
        note="Radix supplies the label primitive, BeeQ supplies the input. The surrounding form owns validation and announces the result."
        criterion="3.3.1 Error Identification" link="error-identification">{library => <FieldDemo library={library} />}</Pattern>
    </main>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
