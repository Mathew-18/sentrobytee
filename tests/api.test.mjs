import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { handleAPI, validateContact } from '../server/api.mjs'
import { httpsOrigin, apiRequestURL } from '../server/origins.mjs'
import { createProductionHeaders } from '../server/headers.mjs'

const backend = 'https://api.example.test'
const frontend = 'https://account.github.io'
const env = {
  ALLOWED_ORIGIN: frontend,
  AI_BASE_URL: 'https://model.example.test/v1/',
  AI_MODEL: 'fixture-model',
  AI_API_KEY: 'test-provider-token',
  CONTACT_WEBHOOK_URL: 'https://receiver.example.test/enquiries',
  CONTACT_WEBHOOK_TOKEN: 'test-receiver-token',
}
const enquiry = {
  name: 'Example User',
  business: 'Example Business',
  email: 'person@example.test',
  phone: '+91 98765 43210',
  service: 'network',
  preferred: 'Email',
  message: 'We are planning the network for an office move.',
}
const question = {
  messages: [{ role: 'user', content: 'How can we plan a network?' }],
}
let sequence = 0

function request(action, { method = 'GET', body, wire, headers = {} } = {}) {
  const content =
    wire ?? (body === undefined ? undefined : JSON.stringify(body))
  const init = {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: content,
  }
  if (content instanceof ReadableStream) init.duplex = 'half'
  return new Request(backend + '/api/' + action, init)
}

function run(
  req,
  settings = env,
  transport = () => assert.fail('Unexpected upstream request'),
  client = 'test-' + ++sequence,
) {
  return handleAPI(req, settings, client, transport)
}

function posted(action, body, origin = frontend) {
  return request(action, { method: 'POST', body, headers: { Origin: origin } })
}

function preflight(
  action,
  method,
  origin = frontend,
  requestedHeaders = 'Content-Type',
) {
  return request(action, {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': method,
      'Access-Control-Request-Headers': requestedHeaders,
    },
  })
}

async function expectError(response, status) {
  assert.equal(response.status, status)
  const result = await response.json()
  assert.equal(typeof result.error, 'string')
  assert.equal(result.accepted, undefined)
  assert.equal(result.answer, undefined)
  return result.error
}

test('status reports only independent, valid configuration switches', async () => {
  const cases = [
    [{}, { ai: false, contact: false }],
    [env, { ai: true, contact: true }],
    [
      {
        ...env,
        AI_API_KEY: ' ',
        CONTACT_WEBHOOK_URL: 'http://receiver.example.test',
      },
      { ai: false, contact: false },
    ],
    [
      {
        ...env,
        AI_MODEL: '',
        CONTACT_WEBHOOK_URL:
          'https://receiver.example.test/inbox?key=server-only',
      },
      { ai: false, contact: true },
    ],
    [
      { ...env, AI_BASE_URL: 'https://name:pass@provider.example.test/v1' },
      { ai: false, contact: true },
    ],
    [
      { ...env, AI_BASE_URL: 'https://provider.example.test/v1?secret=test' },
      { ai: false, contact: true },
    ],
  ]
  for (const [config, expected] of cases) {
    const response = await run(request('status'), config)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await response.json(), expected)
  }
})

test('exact source origin is required for cross-origin reads and POSTs', async () => {
  for (const origin of [
    'null',
    'http://account.github.io',
    frontend + '.other.test',
    'https://sub.account.github.io',
    frontend + ':8443',
  ]) {
    for (const req of [
      request('status', { headers: { Origin: origin } }),
      posted('contact', enquiry, origin),
      preflight('chat', 'POST', origin),
    ]) {
      const response = await run(req)
      await expectError(response, 403)
      assert.equal(response.headers.get('access-control-allow-origin'), null)
    }
  }
  for (const origin of [frontend, backend]) {
    const response = await run(
      request('status', { headers: { Origin: origin } }),
    )
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('access-control-allow-origin'), origin)
    assert.equal(response.headers.get('vary'), 'Origin')
    assert.equal(response.headers.get('access-control-allow-credentials'), null)
  }
  const invalid = await run(
    request('status', { headers: { Origin: frontend } }),
    { ALLOWED_ORIGIN: frontend + '/repo' },
  )
  await expectError(invalid, 403)
})

test('preflight allows the exact route method and JSON header without consuming write quota', async () => {
  for (const [action, method] of [
    ['status', 'GET'],
    ['contact', 'POST'],
    ['chat', 'POST'],
  ]) {
    const response = await run(preflight(action, method))
    assert.equal(response.status, 204)
    assert.equal(await response.text(), '')
    assert.equal(response.headers.get('access-control-allow-origin'), frontend)
    assert.equal(response.headers.get('access-control-allow-methods'), method)
    assert.equal(
      response.headers.get('access-control-allow-headers').toLowerCase(),
      'content-type',
    )
    assert.match(response.headers.get('vary'), /Access-Control-Request-Method/)
  }
  await expectError(await run(preflight('contact', 'GET')), 403)
  await expectError(
    await run(preflight('chat', 'POST', frontend, 'Authorization')),
    403,
  )
  await expectError(await run(request('contact', { method: 'OPTIONS' })), 403)
})

test('wrong method, unknown routes, media type and malformed body produce genuine errors', async () => {
  await expectError(await run(request('missing')), 404)
  await expectError(await run(request('constructor')), 404)
  await expectError(await run(request('status', { method: 'POST' })), 405)
  await expectError(await run(request('chat')), 405)
  await expectError(
    await run(
      request('chat', {
        method: 'POST',
        body: question,
        headers: { 'Content-Type': 'application/jsonp' },
      }),
    ),
    415,
  )
  for (const wire of ['', '{', '[]', 'null', '2']) {
    await expectError(
      await run(request('contact', { method: 'POST', wire })),
      400,
    )
  }
})

test('both announced and streamed byte limits apply', async () => {
  const declared = request('contact', {
    method: 'POST',
    body: {},
    headers: { 'Content-Length': '20000' },
  })
  await expectError(await run(declared), 413)
  const wire = new ReadableStream({
    start(c) {
      c.enqueue(new Uint8Array(9000))
      c.enqueue(new Uint8Array(9000))
      c.close()
    },
  })
  await expectError(await run(request('chat', { method: 'POST', wire })), 413)
  const malformed = new Uint8Array([0xff, 0xfe])
  await expectError(
    await run(request('chat', { method: 'POST', wire: malformed })),
    400,
  )
})

test('enquiry validation rejects invalid fields and allows an omitted business name', async () => {
  for (const changes of [
    { name: 'x' },
    { name: 'Two\nNames' },
    { phone: '000' },
    { phone: 'nine thousand' },
    { service: 'unknown' },
    { preferred: 'other' },
    { email: 'incomplete' },
    { business: 7 },
    { message: 'too short' },
    { message: 'a'.repeat(2001) },
  ]) {
    await expectError(
      await run(posted('contact', { ...enquiry, ...changes })),
      422,
    )
  }
  const { business: _unused, ...basic } = enquiry
  assert.deepEqual(validateContact(basic), { ...basic, business: '' })
})

test('incomplete setup returns actionable 503 responses without invoking providers', async () => {
  for (const [action, data] of [
    ['contact', enquiry],
    ['chat', question],
  ]) {
    const response = await run(posted(action, data), {
      ALLOWED_ORIGIN: frontend,
    })
    const message = await expectError(response, 503)
    assert.match(message, /WhatsApp/)
    assert.equal(response.headers.get('access-control-allow-origin'), frontend)
  }
})

test('contact sends a server-authenticated webhook and requires confirmed receipt', async () => {
  let payload
  const response = await run(
    posted('contact', {
      ...enquiry,
      name: '  Example User  ',
      injected: 'discard',
    }),
    env,
    async (url, init) => {
      assert.equal(url, env.CONTACT_WEBHOOK_URL)
      assert.equal(init.method, 'POST')
      assert.equal(init.redirect, 'error')
      assert.equal(
        init.headers.Authorization,
        'Bearer ' + env.CONTACT_WEBHOOK_TOKEN,
      )
      assert.equal(init.headers['Content-Type'], 'application/json')
      assert.ok(init.signal instanceof AbortSignal)
      payload = JSON.parse(init.body)
      assert.deepEqual(
        Object.keys(payload).sort(),
        [...Object.keys(enquiry), 'brand', 'id', 'receivedAt'].sort(),
      )
      assert.equal(payload.name, enquiry.name)
      assert.equal(payload.brand, 'Sentrobyte')
      assert.ok(Number.isFinite(Date.parse(payload.receivedAt)))
      assert.ok(!init.body.includes(env.CONTACT_WEBHOOK_TOKEN))
      return Response.json({
        accepted: true,
        upstreamDetails: env.CONTACT_WEBHOOK_TOKEN,
      })
    },
  )
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { accepted: true, id: payload.id })
})

test('contact rejects negative, non-JSON, oversized, failed or unconfirmed deliveries without leaking details', async () => {
  const replies = [
    () => Response.json({ accepted: false }),
    () => new Response('accepted'),
    () => Response.json({ accepted: true }, { status: 502 }),
    () => new Response('a'.repeat(8200)),
    () => {
      throw new Error(env.CONTACT_WEBHOOK_TOKEN)
    },
  ]
  for (const reply of replies) {
    const error = await expectError(
      await run(posted('contact', enquiry), env, reply),
      502,
    )
    assert.ok(!error.includes(env.CONTACT_WEBHOOK_TOKEN))
  }
})

function d1Binding(run) {
  return {
    prepare(sql) {
      return {
        bind(...values) {
          return { run: () => run(sql, values) }
        },
      }
    },
  }
}

test('a bound D1 receiver enables contact and stores one validated row in the supplied schema', async () => {
  const db = new DatabaseSync(':memory:')
  try {
    db.exec(
      readFileSync(new URL('../worker/enquiries.sql', import.meta.url), 'utf8'),
    )
    const message = "Our director's office needs network setup for a new floor."
    let calls = 0
    const ENQUIRIES = d1Binding((sql, values) => {
      calls++
      assert.equal(sql.includes(message), false)
      assert.equal(values.length, 9)
      const result = db.prepare(sql).run(...values)
      return { success: true, meta: { changes: result.changes } }
    })
    const config = { ALLOWED_ORIGIN: frontend, ENQUIRIES }
    assert.deepEqual(await (await run(request('status'), config)).json(), {
      ai: false,
      contact: true,
    })
    await expectError(
      await run(posted('contact', { ...enquiry, email: '' }), config),
      422,
    )
    assert.equal(calls, 0)
    const response = await run(
      posted('contact', { ...enquiry, message }),
      config,
    )
    assert.equal(response.status, 200)
    const receipt = await response.json()
    assert.equal(receipt.accepted, true)
    assert.deepEqual(Object.keys(receipt).sort(), ['accepted', 'id'])
    assert.equal(calls, 1)
    const row = db
      .prepare('SELECT * FROM enquiries WHERE id = ?')
      .get(receipt.id)
    assert.ok(Number.isFinite(Date.parse(row.received_at)))
    const { id, received_at, ...saved } = row
    assert.equal(id, receipt.id)
    assert.deepEqual(saved, { ...enquiry, message })
    await expectError(await run(request('enquiries'), config), 404)
  } finally {
    db.close()
  }
})

test('failed or unconfirmed D1 writes never return a receipt or expose database errors', async () => {
  for (const runInsert of [
    () => {
      throw new Error('private database name')
    },
    () => ({ success: false, meta: { changes: 1 } }),
    () => ({ success: true, meta: { changes: 0 } }),
    () => null,
  ]) {
    const config = { ALLOWED_ORIGIN: frontend, ENQUIRIES: d1Binding(runInsert) }
    const error = await expectError(
      await run(posted('contact', enquiry), config),
      502,
    )
    assert.ok(!error.includes('private database name'))
  }
})

test('configured webhook is the only receiver, including on webhook failure', async () => {
  let dbWrites = 0
  const config = {
    ...env,
    ENQUIRIES: d1Binding(() => {
      dbWrites++
    }),
  }
  const accepted = await run(posted('contact', enquiry), config, () =>
    Response.json({ accepted: true }),
  )
  assert.equal(accepted.status, 200)
  const failure = await run(posted('contact', enquiry), config, () =>
    Response.json({ accepted: false }),
  )
  await expectError(failure, 502)
  await expectError(
    await run(posted('contact', enquiry), {
      ...config,
      CONTACT_WEBHOOK_URL: 'http://invalid.test',
    }),
    503,
  )
  assert.equal(dbWrites, 0)
})

test('chat validates roles, history size and final user input', async () => {
  for (const messages of [
    [],
    [{ role: 'system', content: 'x' }],
    [{ role: 'assistant', content: 'x' }],
    [{ role: 'user', content: ' ' }],
    [{ role: 'user', content: 'x'.repeat(1501) }],
    Array(9).fill({ role: 'user', content: 'x' }),
  ]) {
    await expectError(await run(posted('chat', { messages })), 422)
  }
})

test('chat sends the actual catalogue and model through the server-only completion contract', async () => {
  const response = await run(
    posted('chat', question),
    env,
    async (url, init) => {
      assert.equal(url, 'https://model.example.test/v1/chat/completions')
      assert.equal(init.headers.Authorization, 'Bearer ' + env.AI_API_KEY)
      assert.equal(init.method, 'POST')
      assert.equal(init.redirect, 'error')
      assert.ok(init.signal instanceof AbortSignal)
      const payload = JSON.parse(init.body)
      assert.equal(payload.model, env.AI_MODEL)
      assert.equal(payload.messages[0].role, 'system')
      assert.match(payload.messages[0].content, /Synology NAS deployment/)
      assert.match(payload.messages[0].content, /LAN and WAN design/)
      assert.ok(!init.body.includes(env.AI_API_KEY))
      assert.deepEqual(payload.messages.slice(1), question.messages)
      return Response.json({
        choices: [
          {
            message: {
              content: JSON.stringify({
                answer: 'Start with a floor plan.',
                service: 'network',
              }),
            },
          },
        ],
      })
    },
  )
  assert.deepEqual(await response.json(), {
    answer: 'Start with a floor plan.',
    service: 'network',
  })
})

test('unlisted service links are suppressed and broken completions fail cleanly', async () => {
  const provider = (content) => () =>
    Response.json({ choices: [{ message: { content } }] })
  const response = await run(
    posted('chat', question),
    env,
    provider(
      '{"answer":"Speak with the team.","service":"https://outside.test"}',
    ),
  )
  assert.deepEqual(await response.json(), {
    answer: 'Speak with the team.',
    service: null,
  })
  for (const reply of [
    provider('plain text'),
    provider('null'),
    provider('{"answer":""}'),
    () => Response.json({}),
    () => new Response(env.AI_API_KEY, { status: 401 }),
    () => {
      throw new Error(env.AI_API_KEY)
    },
  ]) {
    const error = await expectError(
      await run(posted('chat', question), env, reply),
      502,
    )
    assert.ok(!error.includes(env.AI_API_KEY))
  }
})

test('contact and chat have independent per-client limits and still return readable CORS errors', async () => {
  const client = 'rate-fixture'
  const offline = { ALLOWED_ORIGIN: frontend }
  for (const [action, limit, input] of [
    ['chat', 20, question],
    ['contact', 5, enquiry],
  ]) {
    for (let i = 0; i < limit; i++) {
      const response = await run(
        posted(action, input),
        offline,
        undefined,
        client,
      )
      assert.equal(response.status, 503)
    }
    const response = await run(
      posted(action, input),
      offline,
      undefined,
      client,
    )
    await expectError(response, 429)
    assert.ok(Number(response.headers.get('retry-after')) > 0)
    assert.equal(response.headers.get('access-control-allow-origin'), frontend)
    assert.equal(
      (await run(posted(action, input), offline, undefined, client + '-other'))
        .status,
      503,
    )
  }
})

test('receiver uses the actual backend Host and trusts protocol headers only when configured', () => {
  const headers = new Headers({
    Host: 'receiver.example.test:8443',
    'X-Forwarded-Proto': 'https',
  })
  assert.equal(
    apiRequestURL('status', headers, false, true).href,
    'https://receiver.example.test:8443/api/status',
  )
  assert.equal(
    apiRequestURL('chat', headers, false, false).href,
    'http://receiver.example.test:8443/api/chat',
  )
  assert.equal(
    apiRequestURL('contact', headers, true, false).href,
    'https://receiver.example.test:8443/api/contact',
  )
  for (const host of [
    'example.test/path',
    'evil.test@real.test',
    'x\\other.test',
    '',
  ]) {
    assert.throws(() =>
      apiRequestURL('status', new Headers({ Host: host }), false, false),
    )
  }
})

test('CSP permits only an explicit HTTPS API origin', () => {
  assert.equal(httpsOrigin(backend + '/'), backend)
  for (const value of [
    '*',
    'https://*.example.test',
    'http://example.test',
    backend + '/repo',
    backend + '?x',
    backend + '#x',
  ]) {
    assert.equal(httpsOrigin(value), null)
    assert.match(
      createProductionHeaders(value)['Content-Security-Policy'],
      /connect-src 'self';/,
    )
  }
  assert.ok(
    createProductionHeaders(backend)['Content-Security-Policy'].includes(
      "connect-src 'self' " + backend + ';',
    ),
  )
})
