import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { project } from './tools.mjs'
import connector from '../component/connectors/maps.json' with {type: 'json'}
import cases from './fixtures/contracts.json' with {type: 'json'}

const component = new URL('../component/', import.meta.url)

test('Only place, address and route reads are available to Chat', () => {
  assert.deepEqual(Object.keys(connector).sort(), ['operations', 'resources'])
  assert.deepEqual(connector.resources, [{id: 'apple', type: 'resource'}])
  assert.deepEqual(connector.operations.map(o => o.id), ['search', 'geocode', 'route', 'locate', 'open'])
  const closed = shape => {
    if (shape.type === 'array') return closed(shape.items)
    if (shape.type !== 'object') return
    assert.equal(shape.additionalProperties, false)
    assert.deepEqual(shape.required ?? [], Object.keys(shape.properties))
    Object.values(shape.properties).forEach(closed)
  }
  for (const op of connector.operations) {
    const viewOnly = ['open', 'locate'].includes(op.id)
    assert.deepEqual(op.resources, ['apple'])
    assert.deepEqual(op.availability, viewOnly ? ['view'] : ['view', 'agent'])
    assert.deepEqual(op.execution, {
      adapter: 'host', capability: 'apple', version: 1,
      profile: {id: 'apple.maps'}, action: viewOnly ? 'execute' : 'read'
    })
    assert.deepEqual(op.effects, op.id === 'locate' ? ['read', 'execute'] :
      op.id === 'open' ? ['execute', 'outbound'] : ['read', 'outbound'])
    closed(op.input)
    closed(op.output)
  }
})

test('Workflow cases exercise approved and blocked callers on each operation', t => {
  const {dir, run} = project(t, component)
  const fixture = new URL('fixtures/contracts.json', import.meta.url)
  assert.equal(run(['test', 'component', fileURLToPath(fixture)]).cases, cases.length)
  for (const {id, availability} of connector.operations) {
    for (const caller of ['view', 'agent', 'script', 'widget', 'automation']) {
      const expect = availability.includes(caller) ? 'accept' : 'deny'
      assert.ok(cases.some(c => c.operation === id && c.caller === caller && c.expect === expect))
    }
  }
  const source = join(dir, 'component/component.json')
  const manifest = JSON.parse(readFileSync(source, 'utf8'))
  assert.equal(manifest.minAidesVersion, '0.8.6')
  assert.equal(manifest.connectors[0].entry, 'connectors/maps.json')
  for (const minAidesVersion of ['0.8.2', '0.8.5']) {
    writeFileSync(source, JSON.stringify({...manifest, minAidesVersion}))
    assert.equal(run(['validate', 'component'], 1).ok, false)
  }
})
