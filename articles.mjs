export class ValidationError extends Error {}
function validate(article) {
  if (article == null || typeof article !== 'object') throw new TypeError('Expected article object');
  for (const field of ['title', 'rating', 'publishedAt']) {
    if (article[field] == null || article[field] === '') throw new ValidationError('Missing ' + field);
  }
  if (typeof article.title !== 'string' || !Number.isFinite(article.rating) ||
      !(article.publishedAt instanceof Date) || !Number.isFinite(article.publishedAt.getTime())) {
    throw new TypeError('Invalid article fields');
  }
}
export function compareArticles(a, b) {
  validate(a);
  validate(b);
  return Math.sign(b.rating - a.rating || b.publishedAt - a.publishedAt || a.title.localeCompare(b.title, 'ru'));
}
export function isStrongPassword(password) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 16) {
    throw new Error('Invalid password length');
  }
  return /\d/.test(password) && /[A-ZА-Я]/.test(password);
}
/**
 * Computes a fixed monthly annuity payment, rounded to two decimal places.
 * @param {number} creditSum Positive principal.
 * @param {number} rate Nonnegative annual percentage rate.
 * @param {number} term Positive integer repayment period in months.
 * @returns {number} Monthly payment.
 * @throws {RangeError} If inputs are outside their allowed ranges.
 * @example calculateMortgagePayment(1200, 0, 12) // 100
 */
export function calculateMortgagePayment(creditSum, rate, term) {
  if (!Number.isFinite(creditSum) || creditSum <= 0 || !Number.isFinite(rate) || rate < 0 ||
      !Number.isSafeInteger(term) || term <= 0) throw new RangeError('Invalid input');
  const monthlyRate = rate / 1200;
  const payment = monthlyRate === 0 ? creditSum / term :
    creditSum * monthlyRate / -Math.expm1(-term * Math.log1p(monthlyRate));
  return Number(payment.toFixed(2));
}
