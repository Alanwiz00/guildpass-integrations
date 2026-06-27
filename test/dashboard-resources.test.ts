import { describe, test } from 'node:test'
import * as assert from 'node:assert/strict'
import { MockAccessApi } from '../lib/api/mock'

/** Maps known resource IDs to their frontend routes — mirrors app/dashboard/page.tsx. */
const RESOURCE_ROUTES: Record<string, string> = {
  alpha: '/resources/alpha',
  'demo-event': '/events/demo',
}

describe('dashboard resource loading', () => {
  test('MockAccessApi listResources returns resources with required fields', async () => {
    const api = new MockAccessApi()
    const resources = await api.listResources()

    assert.ok(Array.isArray(resources))
    assert.ok(resources.length > 0, 'mock should have at least one resource')
    for (const r of resources) {
      assert.equal(typeof r.id, 'string')
      assert.ok(r.id.length > 0, 'resource id must not be empty')
      assert.equal(typeof r.title, 'string')
      assert.ok(r.title.length > 0, 'resource title must not be empty')
      assert.ok(Array.isArray(r.roles))
    }
  })

  test('mock resources include alpha and demo-event', async () => {
    const api = new MockAccessApi()
    const resources = await api.listResources()
    const ids = resources.map((r) => r.id)

    assert.ok(ids.includes('alpha'), 'mock should include alpha resource')
    assert.ok(ids.includes('demo-event'), 'mock should include demo-event resource')
  })

  test('demo-event resource has correct metadata', async () => {
    const api = new MockAccessApi()
    const resources = await api.listResources()
    const demoEvent = resources.find((r) => r.id === 'demo-event')

    assert.ok(demoEvent, 'demo-event resource should be present')
    assert.equal(demoEvent.title, 'Demo Event')
    assert.equal(demoEvent.minTier, 'free')
  })

  test('alpha resource has standard tier requirement', async () => {
    const api = new MockAccessApi()
    const resources = await api.listResources()
    const alpha = resources.find((r) => r.id === 'alpha')

    assert.ok(alpha, 'alpha resource should be present')
    assert.equal(alpha.title, 'Alpha Docs')
    assert.equal(alpha.minTier, 'standard')
  })

  test('known resource IDs map to valid routes', () => {
    assert.equal(RESOURCE_ROUTES['alpha'], '/resources/alpha')
    assert.equal(RESOURCE_ROUTES['demo-event'], '/events/demo')
  })

  test('unknown resource IDs have no route', () => {
    assert.equal(RESOURCE_ROUTES['nonexistent-resource'], undefined)
    assert.equal(RESOURCE_ROUTES[''], undefined)
  })

  test('resources without a known route are safely detectable', async () => {
    const api = new MockAccessApi()
    const resources = await api.listResources()

    const unavailable = resources.filter((r) => !(r.id in RESOURCE_ROUTES))
    for (const r of unavailable) {
      assert.equal(typeof r.id, 'string')
      assert.equal(typeof r.title, 'string')
    }
  })

  test('all mock resources have roles array', async () => {
    const api = new MockAccessApi()
    const resources = await api.listResources()

    for (const r of resources) {
      assert.ok(Array.isArray(r.roles), `resource ${r.id} should have roles array`)
    }
  })
})
