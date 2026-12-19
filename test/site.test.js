const { test } = require('node:test');
const assert = require('node:assert/strict');

test('Обращение API появляется на сайте, меняет статус и исчезает после удаления', async () => {
  const base = new URL(process.env.PSYHELP_TEST_BASE_URL || 'http://127.0.0.1:3000/api/v1');
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
  const headers = {
    Authorization: 'Bearer ' + process.env.PSYHELP_API_TOKEN,
    'Content-Type': 'application/json',
  };
  const path = base.href + '/consultations';
  const topics = await (await fetch(base.href + '/topics', { headers })).json();
  const response = await fetch(path, {
    method: 'POST', headers,
    body: JSON.stringify({ topicId: topics[0].id, title: 'Проверка сайта', status: 'open' }),
  });
  assert.equal(response.status, 201);
  const { id } = await response.json();
  const url = base.origin + '/item/' + id;
  try {
    assert.match(await (await fetch(url)).text(), /Проверка сайта/);
    const changed = await fetch(path + '/' + id, {
      method: 'PATCH', headers, body: JSON.stringify({ status: 'scheduled' }),
    });
    assert.equal(changed.status, 200);
    assert.match(await (await fetch(url)).text(), /встреча назначена/);
  } finally {
    assert.equal((await fetch(path + '/' + id, { method: 'DELETE', headers })).status, 204);
  }
  assert.equal((await fetch(url)).status, 404);
});
