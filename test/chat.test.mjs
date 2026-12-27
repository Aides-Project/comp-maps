import assert from 'node:assert/strict'
import { test } from 'node:test'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { project } from './tools.mjs'
import page from '../component/views/maps.json' with {type: 'json'}
import connector from '../component/connectors/maps.json' with {type: 'json'}
import fixture from './fixtures/preview.json' with {type: 'json'}
import en from '../component/locales/en.json' with {type: 'json'}
import zh from '../component/locales/zh-Hans.json' with {type: 'json'}

const component = new URL('../component/', import.meta.url)

test('Chat selects only the existing three Apple map reads and their bounded native fields', () => {
  const place = ['items.name', 'items.address', 'items.point.latitude', 'items.point.longitude']
  const route = ['points.latitude', 'points.longitude', 'meters', 'seconds']
  const reads = connector.operations.filter(op => op.availability.includes('agent'))
  assert.deepEqual(reads.map(op => op.id), ['search', 'geocode', 'route'])
  assert.deepEqual(page.chat, reads.map(({id}) => ({
    mode: 'temporary', connector: 'maps', operation: id, layout: 'map', fields: id === 'route' ? route : place
  })))
  assert.equal(page.emptyState, '@l10n:maps.empty')
  assert.equal(page.errorState, '@l10n:maps.unavailable')
  for (const table of [en, zh]) {
    assert.match(table['connector.maps.name'], /Apple/)
    for (const ref of [page.title, page.emptyState, page.errorState]) {
      assert.ok(table[ref.slice('@l10n:'.length)].trim())
    }
  }
})

test('A map cannot be persisted, trigger actions, select undeclared fields or claim a View-only operation', t => {
  const {dir, run} = project(t, component)
  for (const change of [
    {mode: 'summary'}, {action: 'locate'}, {fields: ['items.point']},
    {fields: ['items.token']}, {fields: ['items[0].name']},
    {operation: 'locate', fields: ['point.latitude']}, {operation: 'open', fields: ['opened']},
    {connector: 'other'}, {ttl: 3600}, {targetDeviceID: 'Other Mac'},
    {url: 'https://example.invalid'}, {script: 'open()'}
  ]) {
    const modified = structuredClone(page)
    Object.assign(modified.chat[0], change)
    writeFileSync(join(dir, 'component/views/maps.json'), JSON.stringify(modified))
    const failure = run(['validate', 'component'], 1)
    assert.equal(failure.ok, false)
    assert.match(failure.field, /chat/)
  }
})

test('Synthetic Agent results keep empty places separate from invalid, stale or forged output', t => {
  const {dir, run} = project(t, component)
  const cases = []
  for (const {connector, operation} of page.chat) {
    const route = operation === 'route'
    const [from, to] = fixture.route.points
    const input = route ? {from, to, mode: 'walking'} : {query: 'Aster Hall'}
    const output = route ? fixture.route : fixture.search
    const request = {connector, operation, caller: 'agent', input}
    cases.push(
      {...request, output, expect: 'accept'},
      {...request, output: route ? {...output, points: []} : {items: []}, expect: route ? 'deny' : 'accept'},
      {...request, output: {...output, ttl: 0}, expect: 'deny'},
      {...request, output: {...output, attribution: 'Other provider'}, expect: 'deny'},
      {...request, input: {...input, targetDeviceID: 'Other Mac'}, expect: 'deny'},
      {...request, input: {...input, approval: true}, expect: 'deny'},
      {...request, input: {...input, resource: 'other'}, expect: 'deny'}
    )
  }
  const path = join(dir, 'chat-cases.json')
  writeFileSync(path, JSON.stringify(cases))
  assert.equal(run(['test', 'component', path]).cases, cases.length)
})
