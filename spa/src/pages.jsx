import { Requests } from './Requests';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from './auth';
import { getDirections } from './directions';
import { usePreferences } from './preferences';
import { PlanToggle } from './planPage';

function useTitle(title) {
  const { copy } = usePreferences();
  useEffect(() => {
    document.title = title + ' — ' + copy.brand;
  }, [title, copy.brand]);
}

function DirectionCards({ heading: Heading = 'h2' }) {
  const { copy, language } = usePreferences();
  const directions = getDirections(language);
  return (
    <div className="card-grid">
      {directions.map((direction) => (
        <Link className="direction-card" key={direction.id} to={'/catalog/' + direction.id}>
          <span className={'direction-icon ' + direction.tone} aria-hidden="true">{direction.icon}</span>
          <Heading>{direction.title}</Heading>
          <p>{direction.summary}</p>
          <span className="card-link">{copy.details} <span aria-hidden="true">→</span></span>
        </Link>
      ))}
    </div>
  );
}

export function Home() {
  const en = usePreferences().language === 'en';
  const { copy } = usePreferences();
  useTitle(copy.home);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>{copy.brand}</h1>
          <p>{copy.hero}</p>
          <Link className="button primary" to="/catalog">{copy.openCatalog} <span aria-hidden="true">→</span></Link>
        </div>
        <div className="harbor" aria-hidden="true">
          <span className="sun" /><span className="shore rear" /><span className="shore front" />
          <span className="water one" /><span className="water two" /><span className="water three" />
        </div>
      </section>
      <Requests english={en} />
      <section className="home-catalog">
        <h2>{copy.directions}</h2>
        <DirectionCards heading="h3" />
      </section>
    </>
  );
}

export function Catalog() {
  const { copy } = usePreferences();
  useTitle(copy.catalog);
  return (
    <section>
      <div className="page-intro">
        <h1>{copy.catalogTitle}</h1>
        <p>{copy.catalogIntro}</p>
      </div>
      <DirectionCards />
    </section>
  );
}

export function Details() {
  const en = usePreferences().language === 'en';
  const { id } = useParams();
  const { copy, language } = usePreferences();
  const direction = getDirections(language).find((item) => item.id === id);
  useTitle(direction?.title || copy.directionNotFound);

  if (!direction) return <NotFound heading={copy.directionNotFound} />;

  return (
    <section className="narrow">
      <Link className="back" to="/catalog">← {copy.allDirections}</Link>
      <div className="surface detail">
        <span className={'direction-icon ' + direction.tone} aria-hidden="true">{direction.icon}</span>
        <h1>{direction.title}</h1>
        <p>{direction.description}</p>
        <h2>{copy.discussionTopics}</h2>
        <ul className="topics">{direction.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
        <PlanToggle id={id} />
      </div>
      <Requests direction={id} english={en} />
    </section>
  );
}

export function About() {
  const { copy } = usePreferences();
  useTitle(copy.about);
  return (
    <section className="narrow">
      <div className="surface detail">
        <h1>{copy.about}</h1>
        <p>{copy.aboutIntro}</p>
        <h2>{copy.aboutFeatures}</h2>
        <p>{copy.aboutExplanation}</p>
        <div className="actions">
          <Link className="button primary" to="/catalog">{copy.toCatalog}</Link>
          <Link className="button secondary" to="/state-demo">{copy.stateDemo}</Link>
        </div>
      </div>
    </section>
  );
}

export function Login() {
  const en = usePreferences().language === 'en';
  const { nickname } = useAuth();
  const navigate = useNavigate();
  const { setNickname } = useAuth();
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    const body = new URLSearchParams(new FormData(event.currentTarget));
    try {
      const response = await fetch('/login', {
        method: 'POST', headers: { Accept: 'application/json' }, body,
      });
      if (response.status === 422) {
        setError(en ? 'Check your nickname and code.' : 'Проверьте псевдоним и код.');
        return;
      }
      if (!response.ok) throw new Error();
      const session = await response.json();
      setNickname(session.nickname);
    } catch {
      setError(en ? 'Please try again later.' : 'Вход временно недоступен. Повторите позже.');
    }
  }
  useTitle(en ? 'Sign in' : 'Вход');
  useEffect(() => {
    if (nickname) navigate('/dashboard', { replace: true });
  }, [nickname, navigate]);

  return (
    <section className="surface auth-panel">
      <h1>{en ? 'Sign in' : 'Вход в кабинет'}</h1>
      <form method="post" action="/login" onSubmit={submit}>
          {error && <p role="alert">{error}</p>}
        <input type="hidden" name="next" value="/dashboard" />
        <label htmlFor="nickname">{en ? 'Nickname' : 'Псевдоним'}</label>
        <input id="nickname" name="nickname" autoComplete="username" required maxLength={30} />
        <label htmlFor="code">{en ? 'Access code' : 'Код доступа'}</label>
        <input id="code" name="code" type="password" autoComplete="current-password" required maxLength={9} />
        <button className="button primary">{en ? 'Sign in' : 'Войти'}</button>
        <a href="/account?next=/dashboard">{en ? 'Register' : 'Получить псевдоним и код'}</a>
      </form>
    </section>
  );
}

export function Dashboard() {
  const en = usePreferences().language === 'en';
  const { copy } = usePreferences();
  useTitle(copy.dashboardTitle);
  const { nickname } = useAuth();
  return (
    <section className="narrow">
      <div className="surface detail">
        <h1>{copy.dashboardTitle}</h1>
        <p>{copy.hello} <strong>{nickname}</strong>!</p>
        <Link className="button primary" to="/plan">{copy.plan}</Link>
      </div>
      <Requests mine english={en} />
    </section>
  );
}

export function NotFound({ heading }) {
  const { copy } = usePreferences();
  const title = heading ?? copy.notFound;
  useTitle(title);
  return (
    <section className="surface not-found">
      <p className="status-code">404</p>
      <h1>{title}</h1>
      <p>{copy.notFoundHelp}</p>
      <div className="actions">
        <Link className="button primary" to="/catalog">{copy.toCatalog}</Link>
        <Link className="button secondary" to="/">{copy.toHome}</Link>
      </div>
    </section>
  );
}
