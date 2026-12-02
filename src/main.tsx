import { createRoot } from 'react-dom/client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Dialog, Label, Switch, Tabs } from 'radix-ui';
import { BqDialog, BqInput, BqSwitch, BqTab, BqTabGroup } from '@beeq/react';
import '@beeq/core/dist/beeq/beeq.css';
import './style.css';

type Library = 'radix' | 'beeq';

function DialogDemo({ library }: { library: Library }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const title = 'Keyboard shortcuts';
  const details = 'Use Tab to move forward or Shift+Tab to move back. Press Escape to close.';
  if (library === 'radix') {
    return <Dialog.Root>
      <Dialog.Trigger asChild><button>Open shortcuts</button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="dialog">
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Description>{details}</Dialog.Description>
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
  const element = () => document.getElementById(id) as (HTMLElement & { show(): Promise<void>; hide(): Promise<void> }) | null;
  return <>
    <button ref={trigger} onClick={() => void element()?.show()}>Open shortcuts</button>
    <BqDialog id={id} hideCloseButton onBqAfterOpen={() => done.current?.focus()} onBqAfterClose={() => trigger.current?.focus()}>
      <h3 slot="title">{title}</h3>
      <p>{details}</p>
      <button slot="footer" ref={done} onKeyDown={event => { if (event.key === 'Tab') event.preventDefault(); }} onClick={() => void element()?.hide()}>Done</button>
    </BqDialog>
  </>;
}

const tabContent = { overview: 'The reading room is open until 18:00.', access: 'Use the step-free entrance on Garden Street.' };
const tabNames = { overview: 'Overview', access: 'Access' };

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
      <Tabs.Content value="overview">{tabContent.overview}</Tabs.Content>
      <Tabs.Content value="access">{tabContent.access}</Tabs.Content>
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
        {tabContent[key]}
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
    <p className="state" role="status">{enabled ? 'Reminders on' : 'Reminders off'}</p>
  </>;
}

function FieldDemo({ library }: { library: Library }) {
  const id = useId();
  const [name, setName] = useState('');
  const [state, setState] = useState<'idle' | 'error' | 'saved'>('idle');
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
    setState(name.trim() ? 'saved' : 'error');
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
    <p className="state" role="status">{state === 'saved' ? 'Display name saved for this example.' : state === 'error' ? error : ''}</p>
  </form>;
}

const criteria = 'https://www.w3.org/TR/WCAG22/';

function Pattern({ id, title, input, result, children, note, link, criterion }: {
  id: string; title: string; input: string; result: string; children: (library: Library) => ReactNode; note: string; link: string; criterion: string;
}) {
  return <section id={id} aria-labelledby={id + '-title'}>
    <header className="pattern-header">
      <h2 id={id + '-title'}>{title}</h2>
      <a href={criteria + '#' + link}>{criterion}</a>
    </header>
    <div className="implementations">
      {(['radix', 'beeq'] as const).map(library => <div key={library} className="example" role="group" aria-labelledby={id + '-' + library}>
        <h3 id={id + '-' + library}>{library === 'radix' ? 'Radix' : 'BeeQ'}</h3>
        {children(library)}
      </div>)}
    </div>
    <div className="verification">
      <p><strong>{input}</strong><span aria-hidden="true"> → </span> {result}</p>
      <p>{note}</p>
    </div>
  </section>;
}

function App() {
  return <>
    <a className="skip" href="#main">Skip to examples</a>
    <header className="hero">
      <div className="shell">
        <h1>Accessible UI patterns</h1>
        <p>Try the same four controls in Radix and BeeQ. Use your keyboard to compare how they handle focus, state and errors.</p>
        <nav aria-label="Examples"><a href="#dialog">Dialog</a><a href="#tabs">Tabs</a><a href="#switch">Switch</a><a href="#field">Form field</a></nav>
      </div>
    </header>
    <main id="main" className="shell" tabIndex={-1}>
      <Pattern id="dialog" title="Modal dialog" input="Open → Tab → Escape" result="Focus returns to the opener."
        note="The primitives handle modal focus. Verify the dialog name, useful initial focus and return focus in the page."
        criterion="2.1.2 No Keyboard Trap" link="no-keyboard-trap">{library => <DialogDemo library={library} />}</Pattern>
      <Pattern id="tabs" title="Tabs" input="Tab → Arrow keys" result="Move between views and confirm the selected panel."
        note="The libraries supply tab controls. Verify indicator contrast, focus visibility and the tab-to-panel relationship with assistive technology."
        criterion="4.1.2 Name, Role, Value" link="name-role-value">{library => <TabDemo library={library} />}</Pattern>
      <Pattern id="switch" title="Switch" input="Focus → Space" result="The setting changes and its label stays the same."
        note="The libraries expose the on/off state. The visible label and text status let people read the result without relying on color."
        criterion="2.1.1 Keyboard" link="keyboard">{library => <SwitchDemo library={library} />}</Pattern>
      <Pattern id="field" title="Form field" input="Submit an empty field → Correct it" result="A text message tells you what to enter."
        note="Radix supplies the label primitive, BeeQ supplies the input. The surrounding form owns validation and announces the result."
        criterion="3.3.1 Error Identification" link="error-identification">{library => <FieldDemo library={library} />}</Pattern>
    </main>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
