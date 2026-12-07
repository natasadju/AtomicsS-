import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dropPosition } from './dropPosition.js'

test('dropPosition uses pointer coordinates for pointer drags', () => {
  const position = dropPosition({
    activatorEvent: { clientX: 100, clientY: 200 },
    delta: { x: 5, y: 10 },
    over: { rect: { left: 10, top: 20 } },
    active: { rect: { current: { translated: null } } },
  })

  assert.deepEqual(position, { x: 95, y: 190 })
})

test('dropPosition uses the translated draggable center for keyboard drags', () => {
  const position = dropPosition({
    activatorEvent: { key: ' ' },
    delta: { x: 25, y: 0 },
    over: { rect: { left: 100, top: 200 } },
    active: {
      rect: {
        current: {
          translated: { left: 135, top: 220, width: 50, height: 40 },
        },
      },
    },
  })

  assert.deepEqual(position, { x: 60, y: 40 })
})

test('dropPosition falls back to the droppable center when there is no translated rect', () => {
  const position = dropPosition({
    activatorEvent: { key: ' ' },
    delta: { x: 0, y: 0 },
    over: { rect: { left: 100, top: 200, width: 300, height: 200 } },
    active: { rect: { current: { translated: null } } },
  })

  assert.deepEqual(position, { x: 150, y: 100 })
})
