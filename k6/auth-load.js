// Prueba de carga de Auth-Backend con Grafana k6.
//
// Local:  k6 run -e BASE_URL=http://localhost:4000 k6/auth-load.js
// CI:     ver el job "load-test" en .github/workflows/ci.yml
//
// Si la base está vacía, setup() crea el administrador inicial; si ya existe,
// usa ADMIN_EMAIL / ADMIN_PASSWORD para iniciar sesión.
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:4000';
const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'admin.k6@fmat.test';
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || 'K6#Admin-Rq8z!';
const DURATION = __ENV.LOAD_DURATION || '1m';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const options = {
  scenarios: {
    // Tráfico típico de una sesión abierta: lecturas autenticadas.
    authenticated_reads: {
      executor: 'ramping-vus',
      exec: 'authenticatedReads',
      startVUs: 0,
      stages: [
        { duration: '15s', target: 20 },
        { duration: DURATION, target: 20 },
        { duration: '10s', target: 0 },
      ],
      tags: { flow: 'reads' },
    },
    // Inicios de sesión: bcrypt es costoso a propósito, así que se mide con una tasa fija.
    logins: {
      executor: 'constant-arrival-rate',
      exec: 'login',
      rate: 3,
      timeUnit: '1s',
      duration: DURATION,
      preAllocatedVUs: 10,
      maxVUs: 30,
      tags: { flow: 'login' },
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
    'http_req_duration{flow:reads}': ['p(95)<500'],
    'http_req_duration{flow:login}': ['p(95)<2000'],
  },
};

function loginRequest() {
  return http.post(
    `${BASE_URL}/api/v1/auth/login`,
    JSON.stringify({ identifier: ADMIN_EMAIL, password: ADMIN_PASSWORD, loginType: 'ADMIN' }),
    { headers: JSON_HEADERS, tags: { name: 'POST /api/v1/auth/login' } },
  );
}

export function setup() {
  const status = http.get(`${BASE_URL}/api/v1/auth/setup-status`).json();
  if (!status.configured) {
    const res = http.post(
      `${BASE_URL}/api/v1/auth/setup-admin`,
      JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD, firstName: 'Admin', lastName: 'K6' }),
      { headers: JSON_HEADERS },
    );
    if (res.status !== 201) throw new Error(`setup-admin falló: ${res.status} ${res.body}`);
  }
  const res = loginRequest();
  if (res.status !== 200) throw new Error(`login inicial falló: ${res.status} ${res.body}`);
  return { token: res.json('accessToken') };
}

export function authenticatedReads(data) {
  const auth = { headers: { Authorization: `Bearer ${data.token}` } };

  const health = http.get(`${BASE_URL}/health`, { tags: { name: 'GET /health' } });
  check(health, { 'health 200': (r) => r.status === 200 });

  const me = http.get(`${BASE_URL}/api/v1/auth/me`, { ...auth, tags: { name: 'GET /api/v1/auth/me' } });
  check(me, { 'me 200': (r) => r.status === 200 });

  const roles = http.get(`${BASE_URL}/api/v1/roles`, { ...auth, tags: { name: 'GET /api/v1/roles' } });
  check(roles, { 'roles 200': (r) => r.status === 200 });

  const staff = http.get(`${BASE_URL}/api/v1/staff`, { ...auth, tags: { name: 'GET /api/v1/staff' } });
  check(staff, { 'staff 200': (r) => r.status === 200 });

  sleep(1);
}

export function login() {
  const res = loginRequest();
  check(res, {
    'login 200': (r) => r.status === 200,
    'login devuelve accessToken': (r) => typeof r.json('accessToken') === 'string',
  });
}

export function handleSummary(data) {
  return {
    'k6-summary.json': JSON.stringify(data, null, 2),
    stdout: textSummary(data),
  };
}

// Resumen corto sin depender de librerías remotas (jslib) en CI.
function textSummary(data) {
  const m = data.metrics;
  const fmt = (v) => (v === undefined ? 'n/a' : `${v.toFixed(1)} ms`);
  const lines = [
    '',
    '=== Resumen k6 (Auth-Backend) ===',
    `Peticiones:        ${m.http_reqs.values.count}`,
    `Fallidas:          ${(m.http_req_failed.values.rate * 100).toFixed(2)} %`,
    `Checks OK:         ${(m.checks.values.rate * 100).toFixed(2)} %`,
    `p95 lecturas:      ${fmt(m['http_req_duration{flow:reads}']?.values['p(95)'])}`,
    `p95 login:         ${fmt(m['http_req_duration{flow:login}']?.values['p(95)'])}`,
    '',
  ];
  for (const [name, metric] of Object.entries(m)) {
    if (metric.thresholds) {
      for (const [expr, res] of Object.entries(metric.thresholds)) {
        lines.push(`${res.ok ? '✓' : '✗'} ${name}: ${expr}`);
      }
    }
  }
  return lines.join('\n') + '\n';
}
