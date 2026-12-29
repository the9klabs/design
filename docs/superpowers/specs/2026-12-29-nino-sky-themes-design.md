# Nino sky themes: Ramadan, spring, summer and autumn

Approved in chat on 2026-12-29.

## Intent

`I9kNinoSky` has a plain night and a winter. Add four more values for `theme`, so a site can dress
its footer for the season. The site still decides when each one shows.

## Design

Every theme is winter's recipe: the white stars become something, the land has trees in text
characters and ground in pixels, and one pixel landmark stands on it.

| Theme     | White stars                         | Land                                                      | Landmark                       |
| --------- | ----------------------------------- | --------------------------------------------------------- | ------------------------------ |
| `ramadan` | Stay stars                          | Cairo-style domes and minarets, lanterns hanging from top | A lit fanous                   |
| `spring`  | Pink petals, slow, with a wide sway | Grass with flowers, round blossom trees                   | A tulip patch with a butterfly |
| `summer`  | Some become wandering fireflies     | A beach, a strip of sea, leaning palms                    | A parasol with a beach ball    |
| `autumn`  | Orange and red leaves, sideways     | Leaf-covered ground, half-bare trees                      | A pumpkin beside a leaf pile   |

- It stays a night sky that follows the page's light or dark theme.
- Both planets stay. In Ramadan the crescent is gold and brighter.
- Ramadan is decorative and respectful: no text or calligraphy.
- Winter and night look exactly as before.

## Approaches

1. **One shared land component, each theme as artwork and colours (picked).** Winter moves into it.
2. A component per theme: simple to read, but copies about 200 lines four times.
3. One scene with only the colours changed: smallest, but the themes look alike.

## Not included

Switching by date, and any motion in the land itself.
