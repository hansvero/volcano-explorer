import { Vector3 } from 'three'

export function lerpFocus(
  current: Vector3,
  target: Vector3,
  alpha: number,
): Vector3 {
  return current.clone().lerp(target, Math.max(0, Math.min(1, alpha)))
}

export function isFocusComplete(
  current: Vector3,
  target: Vector3,
  epsilon = 0.004,
): boolean {
  return current.distanceToSquared(target) <= epsilon * epsilon
}

export interface FloatingCalloutLayout {
  cardLeft: number
  cardTop: number
  lineEndX: number
  lineEndY: number
}

export function calculateFloatingCalloutLayout(
  pinX: number,
  pinY: number,
  cardWidth: number,
  cardHeight: number,
  viewportWidth: number,
  viewportHeight: number,
  padding = 16,
): FloatingCalloutLayout {
  const safeWidth = Math.max(0, viewportWidth - padding * 2)
  const safeHeight = Math.max(0, viewportHeight - padding * 2)
  const width = Math.min(Math.max(0, cardWidth), safeWidth)
  const height = Math.min(Math.max(0, cardHeight), safeHeight)
  const rightSpace = viewportWidth - padding - (pinX + 28)
  const leftSpace = pinX - 28 - padding
  const placeRight = rightSpace >= width || rightSpace >= leftSpace
  const preferredLeft = placeRight
    ? pinX + 28
    : pinX - 28 - width
  const cardLeft = Math.max(
    padding,
    Math.min(viewportWidth - padding - width, preferredLeft),
  )
  const preferredTop = pinY - height * 0.5
  const cardTop = Math.max(
    padding,
    Math.min(viewportHeight - padding - height, preferredTop),
  )

  const cardRight = cardLeft + width
  const cardBottom = cardTop + height
  const edgeCandidates = [
    { x: cardLeft, y: Math.max(cardTop, Math.min(cardBottom, pinY)) },
    { x: cardRight, y: Math.max(cardTop, Math.min(cardBottom, pinY)) },
    { x: Math.max(cardLeft, Math.min(cardRight, pinX)), y: cardTop },
    { x: Math.max(cardLeft, Math.min(cardRight, pinX)), y: cardBottom },
  ]
  let nearest = edgeCandidates[0]
  let nearestDistance = Number.POSITIVE_INFINITY
  for (const point of edgeCandidates) {
    const distance = (point.x - pinX) ** 2 + (point.y - pinY) ** 2
    if (distance < nearestDistance) {
      nearestDistance = distance
      nearest = point
    }
  }

  return {
    cardLeft,
    cardTop,
    lineEndX: nearest.x,
    lineEndY: nearest.y,
  }
}
