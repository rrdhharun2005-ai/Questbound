# ?? CODEX — 3D Effect Scrolling Animated Web App

An interactive, WebGL/Three.js-powered 3D scrolling landing page and full-stack gamified academic RPG tracker application.

---

## ?? Project Structure

```
codex-3d-landing/
+-- index.html              # Main modular entry point
+-- standalone.html         # Zero-dependency single-file standalone bundle
+-- package.json            # NPM scripts for local development & deployment
+-- .gitignore              # Standard git ignore rules
+-- README.md               # Documentation & architecture
+-- css/
¦   +-- styles.css          # Core design system, RPG UI, and tracker views
¦   +-- landing-3d.css      # 3D transforms, card glare, and landing layout
+-- js/
¦   +-- app.js              # State manager, Audio synthesizer, and router
¦   +-- landing-controller.js # Card tilt, Boss Battle sim, and class matrix
¦   +-- three-engine.js     # WebGL 3D scene, orbiting gems, and particle cloud
+-- assets/                 # Static media and icons
```

---

## ?? Key Features

### 1. Three.js / WebGL 3D Background Engine
- **Floating Codex Core**: Dual-layer icosahedron with reflective void core and golden wireframe cage.
- **Dual Runic Rings**: Orbiting gold and blue toruses.
- **5 Orbiting Stat Crystals**: Real-time gemstones for **INT** (Sapphire), **STR** (Ruby), **AGI** (Emerald), **RES** (Amethyst), and **DEX** (Topaz).
- **1,200 Particle Cloud**: Starfield with additive color blending and mouse gyroscopic parallax.
- **Scroll Choreography**: Smoothly transitions camera angles and depth across 7 chapters.

### 2. 7 Interactive Narrative Chapters
- **Chapter 1: The Hero Realm** — Floating 3D HUD badges and primary actions.
- **Chapter 2: The 5 Stat Pillars** — 3D tilt cards + live **Archetype Simulator**.
- **Chapter 3: Gamified Academic Warfare** — Tactical cards for Boss Exam Raids and GPA Calculators.
- **Chapter 4: Dual Hybrid Class Matrix** — Interactive constellation tree + 3D Codex Dossier.
- **Chapter 5: Playable Boss Battle Simulator** — Interactive battle minigame with live HP, damage numbers, and Level Up fanfare.
- **Chapter 6: Student Guild Hall of Fame** — 3D testimonial depth cards.
- **Chapter 7: Grand Runic Portal & CTA** — Particle vortex portal into character initiation.

### 3. Integrated Audio & App Shell
- **Web Audio API Synth**: Sound effects toggleable from the navigation bar.
- **1-Click Demo Mode**: Boots directly into Level 12 Battlemage Aria Whitfield.
- **Showcase Button**: Switch between the tracker dashboard and the 3D landing page anytime.

---

## ?? Getting Started

### Method 1: Instant Local Server (Recommended)
```bash
# Install / Run local server on port 3000
npm run dev

# Or with npx directly:
npx serve .
```

### Method 2: Direct File Open
Open `index.html` or `standalone.html` directly in any web browser.

---

## ??? Technology Stack
- **3D Graphics**: Three.js (WebGL)
- **Styling**: Vanilla CSS (CSS 3D perspective, matrix transforms, CSS variables)
- **Audio**: Web Audio API Synthesizer
- **Typography**: Google Fonts (Luckiest Guy, Titan One, Manrope, JetBrains Mono)

