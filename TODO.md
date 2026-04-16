[x] - support high dpi
[x] -  support delta time so it's consistent across refresh rates
[] - switch from ctx.fillrect to beginPath to support multiple shapes
[] - distorted on resize
[] - intermittent flashes of shape at correct angle
[] - win state
[] - timer
[x] - cover between 2pi - 0.125  and 2pi

## Shape rendering
[x] - draw actual regular polygon using beginPath (sides param is unused — square is hardcoded via fillRect)
[x] - the win window should account for symmetry: a square looks the same every 90°, triangle every 120°, etc. (win at any multiple of 360/sides, not just 0°)

## Mobile input
[] - tap anywhere on screen to guess (replace/augment spacebar — spacebar is useless on mobile)
[] - show a visible tap/press button on screen as a touch target

## Game flow
[x] - start screen with brief instructions ("press when the shape is back to its starting position")
[x] - display a reference "ghost" or marker at the 0° position so the player knows what they're aiming for, OR briefly show the shape at rest before rotation begins
[] - multiple rounds: auto-advance to next round after each guess (win or lose)
[] - score display on canvas (e.g. correct / total guesses)
[] - visual feedback on guess: flash green for correct, red for wrong (instead of console.log)

## Difficulty / progression
[] - variable rotation speed (increase speed each round or per difficulty level)
[] - shape selection or progression: start with easier shapes (more symmetry = wider win window = easier), e.g. hexagon → square → triangle

## Polish
[x] - prevent scroll/pull-to-refresh on mobile while playing (touch-action: none on canvas)
[] - show the symmetry count to the player (e.g. "4 chances per rotation") so they understand the mechanic