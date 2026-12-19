import { startTransition, useEffect, useRef } from 'react';
import {
  Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate,
} from 'react-router-dom';
import { useAuth } from './auth';
import { Home, Catalog, Details, About, Login, Dashboard, NotFound } from './pages';

function Layout() {
  const { nickname, signOut } = useAuth();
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
          <Link className="brand" to="/" aria-label="Тихая гавань, главная">
            <span className="brand-mark" aria-hidden="true" />
            <span>Тихая гавань</span>
          </Link>
          <nav aria-label="Основная навигация">
            <NavLink to="/" end>Главная</NavLink>
            <NavLink to="/catalog">Каталог</NavLink>
            <NavLink to="/about">О проекте</NavLink>
            <NavLink to="/dashboard">Кабинет</NavLink>
          </nav>
          <div className="account">
            {nickname ? (
              <button className="button secondary" onClick={leave}>Выйти</button>
            ) : (
              <NavLink className="button secondary" to="/login">Войти</NavLink>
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
          <span>Тихая гавань</span>
          <Link to="/about">О проекте</Link>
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
        <Route path="login" element={<Login />} />
        <Route element={<PrivateRoute />}>
          <Route path="dashboard" element={<Dashboard />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
