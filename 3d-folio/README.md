# WORKSPACE — Dinesh A | Interactive 3D Creative Space & Game Design Portfolio

**WORKSPACE** is an interactive 3D creative studio and Virtual Game Design Operating System built for **Dinesh A** ([deendesigns.in](https://deendesigns.in) · [GitHub Repository](https://github.com/Deeneyyy/Dinesh_GameDesigner)).

---

## 1. Visual Identity & Turquoise Color System (`src/theme/designTokens.ts`)

- **Welcome Line**: `WELCOME TO THE WORKSPACE`
- **Primary Brand Wordmark**: `WORKSPACE`
- **Subtitle**: `AN INTERACTIVE CREATIVE SPACE`
- **Left-Wall Physical 3D Identity**: Sculptural 3D monogram emblem (`DA`) and `DINESH A` nameplate mounted physically on the left studio wall.
- **Color Palette**:
  - Primary Background: `#121A1E`
  - Secondary Surface: `#19252A`
  - Elevated Surface / Cards / Panels: `#202E33`
  - Hover Surface: `#28383C`
  - Primary Text: `#E9F0ED`
  - Secondary Text: `#A5B5B0`
  - Muted Metadata Text: `#748782`
  - Primary Turquoise Accent: `#45D6C6`
  - Secondary Deep Teal Accent: `#208F86`
  - Subtle Border / Hairline Divider: `#34464A`
- **Typography**:
  - Primary Display & Body: **Manrope**
  - Technical Labels, Coordinates & Station Indices: **IBM Plex Mono**

---

## 2. Dual-Mode Camera & Navigation System (`GUIDED` & `EXPLORE`)

### Guided Mode (Default)
Step through 9 authored camera stations (`00`..`08`) using the mouse wheel (1 scroll gesture = 1 station transition), arrow keys, number keys (`0`–`8`), or the left-hand station rail:

| Index | Station ID | Focus Object | Object Side | Editorial Panel Side |
| :--- | :--- | :--- | :--- | :--- |
| `00` | `overview` | Full 3D Studio Room | Center | Bottom-left welcome card |
| `01` | `monitor` | Ultrawide Studio Monitor | Left | Right (`panelSide: 'right'`) |
| `02` | `painting` | Tabletop Easel & Canvas | Left | Right (`panelSide: 'right'`) |
| `03` | `gaming` | Controller, Pro Football & Death Race Props | Right | Left (`panelSide: 'left'`) |
| `04` | `selfhosting` | 4-Bay Personal Home NAS & Drives | Left | Right (`panelSide: 'right'`) |
| `05` | `electronics` | Arduino / ESP32 & Breadboard | Right | Left (`panelSide: 'left'`) |
| `06` | `photography` | Mirrorless Camera & Telephoto Lens | Left | Right (`panelSide: 'right'`) |
| `07` | `piano` | 61-Key MIDI Keyboard | Right | Left (`panelSide: 'left'`) |
| `08` | `printing` | CoreXY 3D Printer & PLA Spools | Left | Right (`panelSide: 'right'`) |
| `AWD` | `credentials` | Framed Academic Certificates & Sculptural Brand Awards | Right | Left (`panelSide: 'left'`) |

### Explore Mode (`Tab` or Header Toggle)
- **`W / A / S / D`**: Move forward, left, backward, right across the studio
- **`Q / E`** (or `Space` / `C`): Move camera down / up vertically
- **`Shift`**: Boost movement speed
- **Mouse Drag**: Look and pan around the studio
- **Mouse Wheel**: Smooth constrained zoom in/out
- **`R`**: Reset camera back to the active station frame
- **`Tab`**: Toggle between `GUIDED` and `EXPLORE` modes
- **`Escape`**: Exit Virtual OS, Credentials inspection, or return to Overview (`00`)

---

## 3. Virtual Game Design Operating System & Deep Linking (`src/ui/VirtualOS.tsx`)

Clicking `ENTER WORKSPACE` on the focused studio monitor (or visiting `/game` directly) opens the full-screen **Virtual Game Design OS**:

- **`/`** — Full 3D interactive studio room
- **`/game`** — Virtual Game Design OS desktop featuring:
  - **4 Primary Featured Case Studies**:
    - `/game/pro-football` — *Pro Football* (3D Mobile Football Simulation)
    - `/game/death-race` — *Death Race* (Vehicular Combat & Racing Systems)
    - `/game/toyland-tussle` — *Toyland Tussle* ( Stylized Arena Action Prototype)
    - `/game/de-dust-2-analysis` — *De Dust 2 Analysis & Custom Map* (Competitive FPS Level Design)
  - **6 Secondary Repository Case Studies & Prototypes**:
    - `/game/marvel-snap-deconstruction`
    - `/game/solace-in-solitude`
    - `/game/astra-veil`
    - `/game/three-robots-cats`
    - `/game/octophase`
    - `/game/unearthed-secrets`

---

## 4. Development & Verification

```bash
# Run unit tests (Node test runner via tsx)
npx --yes tsx --test src/config/cameraStates.test.ts

# Type-check & lint
npm run lint

# Build production bundle
npm run build
```
