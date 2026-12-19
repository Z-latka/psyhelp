import { useEffect, useState } from 'react';

export function categoryFor(id) {
  return ({ stress: 'anxiety', relationships: 'relations' })[id] || id;
}

export function Requests({ direction, mine = false, english = false }) {
  const [items, setItems] = useState([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/site/requests', { signal: controller.signal })
      .then(response => response.json())
      .then(setItems)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);
  const query = direction ? '?category=' + categoryFor(direction) : '';
  const shown = items.filter(item => (!mine || item.mine)
    && (!direction || item.category === categoryFor(direction)));
  const statuses = english
    ? { open: 'Open', scheduled: 'Scheduled', closed: 'Closed' }
    : { open: 'Открыто', scheduled: 'Встреча назначена', closed: 'Закрыто' };

  return (
    <section className="home-catalog">
      <h2>{mine ? (english ? 'My requests' : 'Мои обращения') : (english ? 'Requests' : 'Обращения')}</h2>
      {failed && <p role="alert">{english ? 'Unable to load requests.' : 'Не удалось загрузить обращения.'}</p>}
      <ul className="topics">
        {shown.slice(0, 4).map(item => (
          <li key={item.id}><a href={'/item/' + item.id}>{item.title}</a> · {statuses[item.status]}</li>
        ))}
      </ul>
      <div className="actions">
        <a className="button primary" href={'/add' + query}>{english ? 'New request' : 'Новое обращение'}</a>
        <a className="button secondary" href={mine ? '/my' : '/consultations' + query}>
          {english ? 'View list' : 'Весь список'}
        </a>
      </div>
    </section>
  );
}
