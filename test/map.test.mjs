import assert from 'node:assert/strict'
import { test } from 'node:test'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { project } from './tools.mjs'
import manifest from '../component/component.json' with {type: 'json'}
import page from '../component/views/maps.json' with {type: 'json'}
import en from '../component/locales/en.json' with {type: 'json'}
import zh from '../component/locales/zh-Hans.json' with {type: 'json'}
import preview from './fixtures/preview.json' with {type: 'json'}

const component = new URL('../component/', import.meta.url)

test('Only a native map receives transient results and explicit action inputs', t => {
  const {run} = project(t, component)
  const {hostRequirements, pages, hostOperations, chatPages} = run(['inspect', 'component'])
  assert.deepEqual(hostRequirements, {apple: 1, chatSummary: 1})
  assert.deepEqual(chatPages, ['views/maps.json'])
  assert.deepEqual(pages, ['views/maps.json'])
  assert.equal(hostOperations.length, 5)
  assert.equal(manifest.id, 'maps')
  assert.deepEqual(manifest.views[0].requires, ['connector:maps'])
  assert.deepEqual(run(['validate', 'component']).files.sort(), [
    'component.json', 'connectors/maps.json', 'locales/en.json', 'locales/zh-Hans.json', 'views/maps.json'
  ])
  assert.deepEqual(Object.keys(page).sort(), ['actions', 'chat', 'emptyState', 'errorState', 'layout', 'presentationVersion', 'state', 'title'])
  assert.equal(page.presentationVersion, 4)
  assert.deepEqual(page.layout, [{type: 'map', title: '@l10n:maps.heading', accessibility: '@l10n:maps.accessibility'}])
  assert.deepEqual(page.state, {query: '', from: '', to: '', mode: ''})
  const mapping = {
    search: {query: '$state.query'}, geocode: {query: '$state.query'},
    route: {from: '$state.from', to: '$state.to', mode: '$state.mode'},
    locate: {}, open: {to: '$state.to'}
  }
  assert.deepEqual(page.actions.map(a => a.id), Object.keys(mapping))
  for (const {id, operation, input, name} of page.actions) {
    assert.equal(id, operation)
    assert.deepEqual(input, mapping[id])
    if (id === 'open' || id === 'locate') assert.equal(name, undefined)
    else assert.equal(name, '@l10n:ui.maps.' + id)
  }
})

test('Map cannot auto-load, preset coordinates, swap endpoints or feed a generic result', t => {
  const {dir, run} = project(t, component)
  for (const change of [
    p => { p.dataSources = [p.actions.shift()] },
    p => { p.state.from = 'current' },
    p => { p.actions.find(a => a.id === 'route').input.to = '$state.from' },
    p => { p.layout.push({type: 'result', action: 'search', fields: ['items']}) }
  ]) {
    const changed = structuredClone(page)
    change(changed)
    writeFileSync(join(dir, 'component/views/maps.json'), JSON.stringify(changed))
    assert.equal(run(['validate', 'component'], 1).ok, false)
  }
})

test('English and Simplified Chinese cover map controls while consent stays host-owned', t => {
  const {dir, run} = project(t, component)
  assert.equal(en['component.description'], manifest.description)
  assert.equal(en['view.maps.name'], manifest.views[0].name)
  assert.equal(en['connector.maps.name'], manifest.connectors[0].name)
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort())
  const labels = 'search geocode query from to walking driving route latitude longitude select center choose clear'.split(' ')
  assert.deepEqual(Object.keys(en).filter(k => k.startsWith('ui.')).sort(), labels.map(k => 'ui.maps.' + k).sort())
  for (const key of Object.keys(en)) {
    assert.ok(en[key].trim())
    assert.ok(zh[key].trim())
    assert.notEqual(zh[key], en[key])
  }
  writeFileSync(join(dir, 'component/locales/fr.json'), JSON.stringify({'view.maps.name': 'Cartes'}))
  const {coverage} = run(['locales', 'component']).locales
  assert.equal(coverage.fr.translated, 1)
  assert.ok(coverage.fr.missing.includes('ui.maps.route'))
  assert.equal(coverage.fr.total, Object.keys(en).length)
  assert.deepEqual(coverage['zh-Hans'].missing, [])
})

test('Keep equally named places distinct and bound every displayed projection', t => {
  const {dir, run} = project(t, component)
  const [a, b] = preview.search.items
  assert.equal(a.name, b.name)
  assert.notEqual(a.address, b.address)
  assert.notDeepEqual(a.point, b.point)
  const cases = []
  for (const count of [0, 1, 10, 11]) {
    cases.push({connector:'maps', operation:'search', caller:'view', input:{query:a.name},
      output:{items:Array(count).fill(a)}, expect:count <= 10 ? 'accept' : 'deny'})
  }
  for (const count of [1, 2, 256, 257]) {
    const input = {from: a.point, to: b.point, mode: 'walking'}
    const points = Array.from({length:count}, (_, i) => i % 2 ? b.point : a.point)
    cases.push({connector:'maps', operation:'route', caller:'view', input,
      output:{...preview.route, points}, expect:count >= 2 && count <= 256 ? 'accept' : 'deny'})
  }
  // Keep the generated fixture outside the runtime directory.
  const file = join(dir, 'cases.json')
  writeFileSync(file, JSON.stringify(cases))
  assert.equal(run(['test', 'component', file]).cases, cases.length)
})
