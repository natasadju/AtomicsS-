export function dropPosition(event) {
  const { activatorEvent, delta, over, active } = event

  if (typeof activatorEvent?.clientX === 'number' && typeof activatorEvent?.clientY === 'number') {
    return {
      x: activatorEvent.clientX + delta.x - over.rect.left,
      y: activatorEvent.clientY + delta.y - over.rect.top,
    }
  }

  const translated = active.rect.current.translated
  const rect = translated ?? over.rect

  return {
    x: rect.left + rect.width / 2 - over.rect.left,
    y: rect.top + rect.height / 2 - over.rect.top,
  }
}
