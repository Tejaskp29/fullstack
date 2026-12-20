import test from 'node:test';
import assert from 'node:assert/strict';
import {validateEnvironment} from '../src/config/env.js';
import {isValidEmail, isValidPassword} from '../src/utils/validation.js';
import {escapeRegex} from '../src/utils/regex.js';
import {errorHandler} from '../src/middleware/errors.js';
import {createCsrfProtection} from '../src/middleware/csrf.js';

test('JWT configuration rejects missing, placeholder, and weak secrets', () => {
  for (const secret of [undefined, 'replace_with_a_long_random_secret', 'short-secret', `${'A'.repeat(30)}1!`]) {
    assert.throws(() => validateEnvironment({JWT_SECRET: secret}), /JWT_SECRET/);
  }
});

test('JWT configuration accepts a long unique secret', () => {
  assert.doesNotThrow(() => validateEnvironment({
    JWT_SECRET: 'Q7v!kL2@pM9#xR4$wT6%zB8^nC3&hF5*',
  }));
});

test('email validation accepts normalized email and rejects malformed values', () => {
  assert.equal(isValidEmail('person@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('a@b.c'.repeat(60)), false);
  assert.equal(isValidEmail({}), false);
});

test('password validation enforces minimum and bcrypt-safe UTF-8 maximum', () => {
  assert.equal(isValidPassword('12345678'), true);
  assert.equal(isValidPassword('short'), false);
  assert.equal(isValidPassword('a'.repeat(73)), false);
  assert.equal(isValidPassword('é'.repeat(37)), false);
  assert.equal(isValidPassword(null), false);
});

test('search regex escaping preserves plain-text matching semantics', () => {
  assert.equal(escapeRegex('literal.*[task]'), 'literal\\.\\*\\[task\\]');
});

test('production error responses hide internal server messages', () => {
  const previousEnvironment = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  const response = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  const originalConsoleError = console.error;

  try {
    console.error = () => {};
    errorHandler(new Error('database connection string leaked'), {}, response, () => {});
    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.body, {message: 'Internal server error'});
  } finally {
    console.error = originalConsoleError;
    if (previousEnvironment === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnvironment;
  }
});

test('CSRF protection rejects cross-origin mutations without a valid token', () => {
  const protect = createCsrfProtection(['https://app.example']);
  const request = {
    method: 'POST',
    headers: {},
    cookies: {},
    get(name) {
      return this.headers[name.toLowerCase()];
    },
  };
  let statusCode;
  let body;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(value) {
      body = value;
      return this;
    },
  };
  let calledNext = false;

  protect(request, response, () => { calledNext = true; });
  assert.equal(statusCode, 403);
  assert.deepEqual(body, {message: 'CSRF token missing or invalid'});
  assert.equal(calledNext, false);

  request.headers.origin = 'https://attacker.example';
  protect(request, response, () => { calledNext = true; });
  assert.equal(statusCode, 403);
  assert.deepEqual(body, {message: 'Origin not allowed'});
});

test('CSRF protection accepts a matching token from an allowed origin', () => {
  const protect = createCsrfProtection(['https://app.example']);
  const request = {
    method: 'POST',
    headers: {'origin': 'https://app.example', 'x-csrf-token': 'matching-token'},
    cookies: {taskflow_csrf: 'matching-token'},
    get(name) {
      return this.headers[name.toLowerCase()];
    },
  };
  let calledNext = false;
  protect(request, {status() { return this; }, json() {}}, () => { calledNext = true; });
  assert.equal(calledNext, true);
});
