export class UserAPI {
  async getUser(userId) {
    const response = await fetch('/api/users/' + encodeURIComponent(userId));
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.json();
  }
}
export async function getUserStatus(userId, api = new UserAPI()) {
  const user = await api.getUser(userId);
  if (user === null) throw new Error('User not found');
  const age = user?.age;
  if (!Number.isFinite(age) || age < 0) throw new TypeError('Invalid age');
  return age < 18 ? 'ребёнок' : age < 65 ? 'взрослый' : 'пожилой';
}
