import { categoryFor } from './Requests';
import { memo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDirections } from './directions';
import { usePlan, usePlanDispatch } from './planContext';
import { MAX_SESSIONS } from './planReducer';
import { usePreferences } from './preferences';

export function PlanLabel() {
  const { copy } = usePreferences();
  const count = usePlan().length;
  return <>{copy.plan}{count > 0 && <span className="nav-count"> {count}</span>}</>;
}

export function PlanToggle({ id }) {
  const { copy } = usePreferences();
  const dispatch = usePlanDispatch();
  const saved = usePlan().some((item) => item.id === id);
  return (
    <button className="button secondary" type="button" aria-pressed={saved}
      onClick={() => dispatch({ type: saved ? 'REMOVE_DIRECTION' : 'ADD_DIRECTION', id })}>
      {saved ? copy.inPlan : copy.addToPlan}
    </button>
  );
}

// Этот компонент отправляет действие, а состояние плана не читает.
const RemoveButton = memo(function RemoveButton({ id, label }) {
  const dispatch = usePlanDispatch();
  const { copy } = usePreferences();
  return (
    <button className="button secondary plan-remove" type="button" aria-label={copy.remove + ': ' + label}
      onClick={() => dispatch({ type: 'REMOVE_DIRECTION', id })}>
      {copy.remove}
    </button>
  );
});

export function PlanPage() {
  const { language, copy } = usePreferences();
  const plan = usePlan();
  const dispatch = usePlanDispatch();
  const directions = getDirections(language);
  const total = plan.reduce((sum, item) => sum + item.sessions, 0);

  useEffect(() => { document.title = copy.plan + ' — ' + copy.brand; }, [copy]);

  return (
    <section className="narrow">
      <div className="page-intro">
        <h1>{copy.plan}</h1>
        <p>{copy.planIntro}</p>
        <p>{copy.planNotice}</p>
      </div>
      {plan.length === 0 ? (
        <div className="surface detail">
          <p>{copy.emptyPlan}</p>
          <Link className="button primary" to="/catalog">{copy.toCatalog}</Link>
        </div>
      ) : (
        <div className="plan-list">
          {plan.map(({ id, sessions }) => {
            const { title } = directions.find((item) => item.id === id);
            return (
              <article className="surface plan-row" key={id}>
                <div className="plan-direction">
                  <h2><Link to={'/catalog/' + id}>{title}</Link></h2>
                  <a href={'/add?category=' + categoryFor(id)}>
                    {language === 'en' ? 'New request' : 'Создать обращение'}
                  </a>
                </div>
                <div className="quantity">
                  <button type="button" className="button secondary" disabled={sessions === 1}
                    aria-label={copy.less} onClick={() => dispatch({ type: 'CHANGE_SESSIONS', id, delta: -1 })}>−</button>
                  <output aria-label={copy.sessions}>{sessions}</output>
                  <button type="button" className="button secondary" disabled={sessions === MAX_SESSIONS}
                    aria-label={copy.more} onClick={() => dispatch({ type: 'CHANGE_SESSIONS', id, delta: 1 })}>+</button>
                </div>
                <RemoveButton id={id} label={title} />
              </article>
            );
          })}
          <p className="plan-total">{copy.total} <strong>{total}</strong></p>
        </div>
      )}
    </section>
  );
}
