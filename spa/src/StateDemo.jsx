import { createContext, useContext, useEffect, useState } from 'react';
import { usePreferences } from './preferences';

const NameContext = createContext('');

function Avatar({ name }) {
  return <p className="demo-avatar"><span aria-hidden="true">{Array.from(name)[0]}</span>{name}</p>;
}

function PropsUserMenu({ name }) {
  return <div><Avatar name={name} /></div>;
}

function PropsNavigation({ name }) {
  return <div><PropsUserMenu name={name} /></div>;
}

function PropsHeader({ name }) {
  return <div><PropsNavigation name={name} /></div>;
}

function ContextUserAvatar() {
  const name = useContext(NameContext);
  return <Avatar name={name} />;
}

function ContextUserMenu() {
  return <div><ContextUserAvatar /></div>;
}

function ContextNavigation() {
  return <div><ContextUserMenu /></div>;
}

function ContextHeader() {
  return <div><ContextNavigation /></div>;
}

export function StateDemo() {
  const { copy } = usePreferences();
  const [input, setInput] = useState('');
  const name = input.trim() || copy.sampleName;
  useEffect(() => { document.title = copy.stateDemo + ' — ' + copy.brand; }, [copy]);

  return (
    <section>
      <div className="page-intro">
        <h1>{copy.stateDemo}</h1>
        <p>{copy.demoIntro}</p>
      </div>
      <div className="demo-input">
        <label htmlFor="demo-name">{copy.nickname}</label>
        <input id="demo-name" maxLength={40} value={input} placeholder={copy.sampleName}
          onChange={(event) => setInput(event.target.value)} />
      </div>
      <div className="demo-grid">
        <article className="surface detail">
          <h2>{copy.throughProps}</h2>
          <p><code>App → Header → Navigation → UserMenu → UserAvatar</code></p>
          <p>{copy.propsExplanation}</p>
          <PropsHeader name={name} />
        </article>
        <article className="surface detail">
          <h2>{copy.throughContext}</h2>
          <p><code>Provider → UserAvatar</code></p>
          <p>{copy.contextExplanation}</p>
          <NameContext.Provider value={name}><ContextHeader /></NameContext.Provider>
        </article>
      </div>
    </section>
  );
}
