import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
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
        <p>Карточки направлений открываются из каталога. Для входа в учебный кабинет достаточно псевдонима. Приложение хранит его в текущей вкладке браузера.</p>
        <Link className="button primary" to="/catalog">Посмотреть направления</Link>
      </div>
    </section>
  );
}

export function Login() {
  useTitle('Вход');
  const { nickname, signIn } = useAuth();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const { state } = useLocation();
  const navigate = useNavigate();
  const fromDashboard = state?.from === '/dashboard';

  if (nickname) return <Navigate to="/dashboard" replace />;

  function submit(event) {
    event.preventDefault();
    if (!signIn(value)) {
      setError('Введи псевдоним.');
      return;
    }
    navigate('/dashboard', { replace: true });
  }

  return (
    <section className="surface auth-panel">
      <h1>Вход в кабинет</h1>
      <p>{fromDashboard ? 'Введи псевдоним, чтобы открыть личный кабинет.' : 'Для учебного входа достаточно псевдонима.'}</p>
      <form onSubmit={submit}>
        <label htmlFor="nickname">Псевдоним</label>
        <input id="nickname" autoComplete="off" maxLength={40} value={value}
          aria-invalid={Boolean(error)} aria-describedby={error ? 'nickname-error' : undefined}
          onChange={(event) => { setValue(event.target.value); setError(''); }} />
        {error && <p className="error" id="nickname-error" role="alert">{error}</p>}
        <button className="button primary">Войти</button>
      </form>
    </section>
  );
}

export function Dashboard() {
  useTitle('Личный кабинет');
  const { nickname } = useAuth();
  return (
    <section className="narrow">
      <div className="surface detail">
        <h1>Личный кабинет</h1>
        <p>Привет, <strong>{nickname}</strong>!</p>
        <p>Ты вошёл в учебный кабинет. Псевдоним сохранится при обновлении страницы в этой вкладке.</p>
        <Link className="button primary" to="/catalog">Перейти в каталог</Link>
      </div>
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
