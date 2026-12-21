import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { compareArticles, ValidationError, isStrongPassword, calculateMortgagePayment } from './articles.mjs';
import { getUserStatus, UserAPI } from './user-status.mjs';

const article = (title, rating, date = '2025-01-01') => ({ title, rating, publishedAt: new Date(date) });
test('article ordering', () => {
  const items = [article('Б', 5), article('А', 5), article('В', 5, '2025-02-01'), article('Г', 10)];
  assert.deepEqual(items.sort(compareArticles).map(x => x.title), ['Г', 'В', 'А', 'Б']);
  assert.equal(compareArticles(items[0], items[0]), 0);
});
test('article invalid inputs', () => {
  const valid = article('А', 5);
  for (const bad of [null, 1, {...valid, rating: '5'}, {...valid, rating: NaN}, {...valid, publishedAt: new Date('bad')}])
    assert.throws(() => compareArticles(bad, valid), TypeError);
  for (const bad of [{}, {...valid, title: ''}, {...valid, rating: null}])
    assert.throws(() => compareArticles(valid, bad), ValidationError);
});
for (const value of ['Password1', 'А1234567', 'A1' + 'x'.repeat(14)]) test('valid password ' + value, () => assert.equal(isStrongPassword(value), true));
for (const value of ['password1', 'Password', 'abcdefgh']) test('invalid password ' + value, () => assert.equal(isStrongPassword(value), false));
for (const value of ['A1xxxxx', 'A1' + 'x'.repeat(15), '', null, 12345678]) test('password boundary ' + value, () => assert.throws(() => isStrongPassword(value)));
test('mortgage examples', () => {
  assert.equal(calculateMortgagePayment(1200, 0, 12), 100);
  assert.equal(calculateMortgagePayment(100000, 12, 12), 8884.88);
  assert.throws(() => calculateMortgagePayment(0, 12, 12), RangeError);
});
test('database mock', async () => {
  const db = {fetchUser: mock.fn(async id => ({id, name: 'Тестовый пользователь'}))};
  assert.deepEqual(await db.fetchUser(7), {id: 7, name: 'Тестовый пользователь'});
  assert.equal(db.fetchUser.mock.calls[0].arguments[0], 7);
});
for (const [age, status] of [[0,'ребёнок'],[17,'ребёнок'],[18,'взрослый'],[40,'взрослый'],[64,'взрослый'],[65,'пожилой'],[90,'пожилой']]) {
  test('age ' + age, async () => {
    const api = new UserAPI();
    api.getUser = mock.fn(async id => ({id, age}));
    assert.equal(await getUserStatus(7, api), status);
    assert.deepEqual(api.getUser.mock.calls[0].arguments, [7]);
  });
}
for (const age of [-1, '18', NaN, undefined, Infinity]) test('invalid age ' + age, async () => {
  await assert.rejects(getUserStatus(1, {getUser: async () => ({age})}), TypeError);
});
test('missing user', async () => assert.rejects(getUserStatus(1, {getUser: async () => null}), /not found/));
