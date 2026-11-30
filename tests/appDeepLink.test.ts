import test from 'node:test';
import assert from 'node:assert/strict';
import { yakkuSchemeUrl } from '../src/lib/appDeepLink.ts';

test('vote deep link uses the yakku:///vote scheme', () => {
  assert.equal(yakkuSchemeUrl('vote', 'ABC123'), 'yakku:///vote?share_code=ABC123');
});

test('personality deep link uses the yakku:///personality scheme', () => {
  assert.equal(yakkuSchemeUrl('personality', 'ABC123'), 'yakku:///personality?share_code=ABC123');
});

test('share code is URL-encoded so it cannot inject extra query params or paths', () => {
  const url = yakkuSchemeUrl('vote', 'a b&x=1/#?');
  assert.equal(url, 'yakku:///vote?share_code=a%20b%26x%3D1%2F%23%3F');
  assert.equal(new URL(url).searchParams.get('share_code'), 'a b&x=1/#?');
});
