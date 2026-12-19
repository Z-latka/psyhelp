import { startTransition, useEffect, useRef } from 'react';
import {
  Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate,
} from 'react-router-dom';
import { useAuth } from './auth';
import { Home, Catalog, Details, About, Login, Dashboard, NotFound } from './pages';
import { usePreferences } from './preferences';
import { PlanLabel, PlanPage } from './planPage';
import { StateDemo } from './StateDemo';

function PreferencesControls() {
  const { theme, language, toggleTheme, setLanguage, copy } = usePreferences();
  return (
    <div className="preferences">
      <button className="button secondary" type="button" aria-pressed={theme === 'dark'} onClick={toggleTheme}>
        {copy.dark}
      </button>
      <select aria-label={copy.language} value={language} onChange={(event) => setLanguage(event.target.value)}>
        <option value="ru">Русский</option>
        <option value="en">English</option>
      </select>
    </div>
  );
}

function Layout() {
  const { nickname, signOut } = useAuth();
  const { copy } = usePreferences();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const content = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    content.current?.focus({ preventScroll: true });
  }, [pathname]);

  function leave() {
    // Меняем сессию и маршрут вместе, чтобы защита кабинета не перебила выход.
    startTransition(() => {
      signOut();
      navigate('/', { replace: true });
    });
  }

  return (
    <div className="shell">
      <header className="site-header">
        <div className="container header-row">
          <Link className="brand" to="/" aria-label={copy.brand + ', ' + copy.home}>
            <span className="brand-mark" aria-hidden="true" />
            <span>{copy.brand}</span>
          </Link>
          <nav aria-label={copy.navigation}>
            <NavLink to="/" end>{copy.home}</NavLink>
            <NavLink to="/catalog">{copy.catalog}</NavLink>
            <NavLink to="/plan"><PlanLabel /></NavLink>
            <NavLink to="/about">{copy.about}</NavLink>
            <NavLink to="/dashboard">{copy.dashboard}</NavLink>
          </nav>
          <div className="account">
            <PreferencesControls />
            {nickname ? (
              <button className="button secondary" onClick={leave}>{copy.logout}</button>
            ) : (
              <NavLink className="button secondary" to="/login">{copy.login}</NavLink>
            )}
          </div>
        </div>
      </header>
      {/* Вложенные страницы заменяют содержимое, сохраняя общую навигацию. */}
      <main className="container main" ref={content} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container footer-row">
          <span>{copy.brand}</span>
          <Link to="/about">{copy.about}</Link>
        </div>
      </footer>
    </div>
  );
}

function PrivateRoute() {
  const { nickname } = useAuth();
  const { pathname } = useLocation();

  // Запоминаем адрес для формы входа и заменяем закрытую запись в истории.
  return nickname ? <Outlet /> : (
    <Navigate to="/login" replace state={{ from: pathname }} />
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        {/* Общий префикс каталога и динамический сегмент карточки. */}
        <Route path="catalog">
          <Route index element={<Catalog />} />
          <Route path=":id" element={<Details />} />
        </Route>
        <Route path="about" element={<About />} />
        <Route path="plan" element={<PlanPage />} />
        <Route path="state-demo" element={<StateDemo />} />
        <Route path="login" element={<Login />} />
        <Route element={<PrivateRoute />}>
          <Route path="dashboard" element={<Dashboard />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
