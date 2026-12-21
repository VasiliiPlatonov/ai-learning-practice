const { test, expect, jest: jestMock } = require('@jest/globals');
let getUserStatus, UserAPI;
beforeAll(async () => ({ getUserStatus, UserAPI } = await import('./user-status.mjs')));
test.each([[0,'ребёнок'],[17,'ребёнок'],[18,'взрослый'],[64,'взрослый'],[65,'пожилой'],[95,'пожилой']])('age %s', async (age, expected) => {
  const api = new UserAPI();
  api.getUser = jestMock.fn().mockResolvedValue({id: 1, age});
  await expect(getUserStatus(1, api)).resolves.toBe(expected);
  expect(api.getUser).toHaveBeenCalledWith(1);
  expect(api.getUser).toHaveBeenCalledTimes(1);
});
test.each([-1, NaN, '18', undefined, Infinity])('invalid age %s', async age => {
  await expect(getUserStatus(1, {getUser: jestMock.fn().mockResolvedValue({age})})).rejects.toThrow(TypeError);
});
test('not found', async () => {
  await expect(getUserStatus(1, {getUser: jestMock.fn().mockResolvedValue(null)})).rejects.toThrow('User not found');
});
test('database mock', async () => {
  const db = {fetchUser: jestMock.fn(async id => ({id, name:'Тестовый пользователь'}))};
  await expect(db.fetchUser(3)).resolves.toEqual({id:3,name:'Тестовый пользователь'});
  expect(db.fetchUser).toHaveBeenCalledWith(3);
});
