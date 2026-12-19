import { Requests } from './Requests';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from './auth';
import { directions } from './directions';

function useTitle(title) {
  useEffect(() => {
    document.title = title + ' — Тихая гавань';
  }, [title]);
}

function DirectionCards({ heading: Heading = 'h2' }) {
  return (
    <div className="card-grid">
      {directions.map((direction) => (
        <Link className="direction-card" key={direction.id} to={'/catalog/' + direction.id}>
          <span className={'direction-icon ' + direction.tone} aria-hidden="true">{direction.icon}</span>
          <Heading>{direction.title}</Heading>
          <p>{direction.summary}</p>
          <span className="card-link">Подробнее <span aria-hidden="true">→</span></span>
        </Link>
      ))}
    </div>
  );
}

export function Home() {
  const en = false;
  useTitle('Главная');
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>Тихая гавань</h1>
          <p>Каталог направлений психологической поддержки. Здесь можно выбрать близкую тему и посмотреть, какие вопросы к ней относятся.</p>
          <Link className="button primary" to="/catalog">Открыть каталог <span aria-hidden="true">→</span></Link>
        </div>
        <div className="harbor" aria-hidden="true">
          <span className="sun" /><span className="shore rear" /><span className="shore front" />
          <span className="water one" /><span className="water two" /><span className="water three" />
        </div>
      </section>
      <Requests english={en} />
      <section className="home-catalog">
        <h2>Направления</h2>
        <DirectionCards heading="h3" />
      </section>
    </>
  );
}

export function Catalog() {
  useTitle('Каталог');
  return (
    <section>
      <div className="page-intro">
        <h1>Каталог направлений</h1>
        <p>Выбери тему, чтобы открыть карточку с описанием и примерами вопросов.</p>
      </div>
      <DirectionCards />
    </section>
  );
}

export function Details() {
  const en = false;
  const { id } = useParams();
  const direction = directions.find((item) => item.id === id);
  useTitle(direction?.title || 'Направление не найдено');

  if (!direction) return <NotFound heading="Направление не найдено" />;

  return (
    <section className="narrow">
      <Link className="back" to="/catalog">← Все направления</Link>
      <div className="surface detail">
        <span className={'direction-icon ' + direction.tone} aria-hidden="true">{direction.icon}</span>
        <h1>{direction.title}</h1>
        <p>{direction.description}</p>
        <h2>Темы для обсуждения</h2>
        <ul className="topics">{direction.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
      </div>
      <Requests direction={id} english={en} />
    </section>
  );
}

export function About() {
  useTitle('О проекте');
  return (
    <section className="narrow">
      <div className="surface detail">
        <h1>О проекте</h1>
        <p>«Тихая гавань» — учебный проект о психологической поддержке. Каталог знакомит с темами, которые могут стать отправной точкой для разговора.</p>
        <h2>Что доступно в приложении</h2>
        <p>Выберите направление, прочитайте обращения или создайте своё. Для входа нужны псевдоним и код доступа.</p>
        <Link className="button primary" to="/catalog">Посмотреть направления</Link>
      </div>
    </section>
  );
}

export function Login() {
  const en = false;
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
  const en = false;
  useTitle('Личный кабинет');
  const { nickname } = useAuth();
  return (
    <section className="narrow">
      <div className="surface detail">
        <h1>Личный кабинет</h1>
        <p>Привет, <strong>{nickname}</strong>!</p>
        <Link className="button primary" to="/catalog">Перейти в каталог</Link>
      </div>
      <Requests mine english={en} />
    </section>
  );
}

export function NotFound({ heading = 'Страница не найдена' }) {
  useTitle(heading);
  return (
    <section className="surface not-found">
      <p className="status-code">404</p>
      <h1>{heading}</h1>
      <p>Проверь адрес или выбери направление из каталога.</p>
      <div className="actions">
        <Link className="button primary" to="/catalog">В каталог</Link>
        <Link className="button secondary" to="/">На главную</Link>
      </div>
    </section>
  );
}
