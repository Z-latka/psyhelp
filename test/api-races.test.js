
const assert = require('node:assert/strict');
const { test } = require('node:test');

const base = new URL(process.env.PSYHELP_TEST_BASE_URL || 'http://127.0.0.1:3000/api/v1');
const token = process.env.PSYHELP_API_TOKEN;
if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname) || !token) {
  throw new Error('Для проверки нужен локальный сервер и переменная PSYHELP_API_TOKEN.');
}

function client() {
  return async (method, path, body, authorized = true) => {
    const headers = {};
    if (authorized) headers.Authorization = 'Bearer ' + token;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(base.href.replace(/\/$/, '') + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    const text = await response.text();
    return { status: response.status, text, data: text ? JSON.parse(text) : undefined };
  };
}

function expect(result, status, code) {
  assert.equal(result.status, status);
  if (code) assert.equal(result.data.error.code, code);
  if (status === 204) assert.equal(result.text, '');
  return result.data;
}

test('Целостность записей при последовательных и одновременных запросах', async (t) => {
  const author = client();
  const remover = client();
  const cleanup = [];
  t.after(async () => {
    for (const [path, id] of cleanup.reverse()) {
      const result = await remover('DELETE', path + '/' + id);
      assert.ok([204, 404].includes(result.status), 'Не удалось убрать тестовую запись: ' + path + '/' + id);
    }
  });

  async function create(path, body) {
    const record = expect(await author('POST', path, body), 201);
    cleanup.push([path, record.id]);
    return record;
  }

  const topic = await create('/topics', { name: 'Проверка', description: 'Временные записи' });
  const createConsultation = () => create('/consultations', {
    topicId: topic.id, title: 'Проверка', status: 'open',
  });

  await t.test('После удаления обращение не принимает ранее подготовленную заметку', async () => {
    const item = await createConsultation();
    const path = '/consultations/' + item.id;
    expect(await author('GET', path), 200);
    const draft = { consultationId: item.id, text: 'Черновик заметки' };
    expect(await remover('DELETE', path), 204);
    const error = expect(await author('POST', '/notes', draft), 404, 'REFERENCE_NOT_FOUND');
    assert.ok(error.error.details.consultationId);
    expect(await author('PATCH', path, { status: 'closed' }), 404, 'NOT_FOUND');
    expect(await author('PUT', path, { topicId: topic.id, title: 'Новая тема', status: 'closed' }), 404, 'NOT_FOUND');
    expect(await remover('DELETE', path), 404, 'NOT_FOUND');
    assert.ok(expect(await author('GET', '/notes'), 200).every(note => note.consultationId !== item.id));
  });

  await t.test('После сохранения заметки удаление родителя отклоняется', async () => {
    const item = await createConsultation();
    const path = '/consultations/' + item.id;
    const note = await create('/notes', { consultationId: item.id, text: 'Сохранённая заметка' });
    expect(await remover('DELETE', path), 409, 'HAS_DEPENDENTS');
    expect(await remover('DELETE', '/topics/' + topic.id), 409, 'HAS_DEPENDENTS');
    assert.deepEqual(expect(await author('GET', path + '/notes'), 200), [note]);
  });

  await t.test('При одновременном создании и удалении не остаётся заметки без обращения', async () => {
    for (let i = 0; i < 10; i++) {
      const item = await createConsultation();
      const path = '/consultations/' + item.id;
      const add = () => author('POST', '/notes', { consultationId: item.id, text: 'Одновременный запрос' });
      const remove = () => remover('DELETE', path);
      const addFirst = i % 2 === 0;
      const results = await Promise.all(addFirst ? [add(), remove()] : [remove(), add()]);
      const [posted, deleted] = addFirst ? results : results.reverse();

      if (posted.status === 201) {
        cleanup.push(['/notes', posted.data.id]);
        expect(deleted, 409, 'HAS_DEPENDENTS');
        assert.equal(expect(await author('GET', path + '/notes'), 200)[0].id, posted.data.id);
      } else {
        expect(posted, 404, 'REFERENCE_NOT_FOUND');
        expect(deleted, 204);
        expect(await author('GET', path), 404, 'NOT_FOUND');
        assert.ok(expect(await author('GET', '/notes'), 200).every(note => note.consultationId !== item.id));
      }
    }
  });

  await t.test('Ошибки PATCH не меняют запись, а правки разных полей сохраняются', async () => {
    const item = await createConsultation();
    const path = '/consultations/' + item.id;
    expect(await author('PATCH', path, {}), 400, 'VALIDATION_ERROR');
    expect(await author('PATCH', path, { id: 8 }), 400, 'VALIDATION_ERROR');
    expect(await author('PATCH', path, { status: null }), 400, 'VALIDATION_ERROR');
    expect(await author('PATCH', path, { topicId: Number.MAX_SAFE_INTEGER }), 404, 'REFERENCE_NOT_FOUND');
    expect(await remover('DELETE', path, undefined, false), 401, 'UNAUTHORIZED');
    assert.deepEqual(expect(await author('GET', path), 200), item);

    const replies = await Promise.all([
      author('PATCH', path, { title: 'Новая тема' }),
      remover('PATCH', path, { status: 'scheduled' }),
    ]);
    replies.forEach(result => expect(result, 200));
    assert.deepEqual(expect(await author('GET', path), 200), {
      ...item, title: 'Новая тема', status: 'scheduled',
    });
  });
});
