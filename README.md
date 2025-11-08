# 🐿️ Squirrel's Winter Rush

A charming browser-based game where you play as a squirrel racing against time to collect nuts before winter arrives!

**Copyright (c) 2025 Brian Kuzdas. All rights reserved.**

## 🎮 Game Overview

**Goal:** Collect 50 nuts before the 2-minute timer ends and winter takes over!

**Time Limit:** 120 seconds (2 minutes)

As time passes, you'll experience the changing seasons:
- **Early Autumn (0-40s):** Pleasant weather, slow nut spawning
- **Mid Autumn (40-80s):** Leaves falling, increased nut spawning
- **Late Autumn (80-110s):** Brown ground, maximum nut spawning
- **Winter (110-120s):** Snow falls, no more nuts spawn - final countdown!

## 🕹️ Controls

- **Move Left:** ← Arrow or A
- **Move Right:** → Arrow or D
- **Jump:** ↑ Arrow or W or SPACE

## 🎨 Features

- ✅ Time-based season progression system
- ✅ Dynamic nut spawning rates
- ✅ Visual environment changes (colors, particles)
- ✅ Falling leaves in autumn
- ✅ Snowfall in winter
- ✅ Win/Loss conditions
- ✅ Real-time score tracking

## 🚀 How to Run

1. Simply open `index.html` in a modern web browser
2. No installation or build process required!
3. Click "START GAME" and enjoy!

## 🛠️ Technology Stack

- **HTML5 Canvas** for rendering
- **Kaboom.js** game library for physics and game logic
- **Vanilla JavaScript** for game mechanics
- **CSS3** for UI styling

## 📝 Game Design

### Season Phases

| Phase | Time | Visuals | Nut Spawn Rate |
|-------|------|---------|----------------|
| Early Autumn | 0-40s | Green grass, blue sky | 0.5 nuts/second |
| Mid Autumn | 40-80s | Yellow-green grass, leaves falling | 1.0 nuts/second |
| Late Autumn | 80-110s | Brown ground, gray sky | 1.8 nuts/second |
| Winter | 110-120s | Snow, cold atmosphere | 0 nuts/second |

### Win/Loss Conditions

- **WIN:** Collect 50+ nuts before time runs out → "WINTER SURVIVED! Cozy Burrow Achieved! 🏡"
- **LOSE:** Have less than 50 nuts when time ends → "LOST TO THE FROST! Not Enough Stockpile... 🥶"

## 🎨 Future Enhancements

Potential features to add:
- Custom pixel art sprites for squirrel and nuts
- Sound effects and background music
- Obstacles and hazards
- Power-ups (speed boost, nut magnet)
- Multiple difficulty levels
- High score system with localStorage
- Mobile touch controls
- Animated sprite sheets for squirrel movement

## 📄 Copyright and License

**Copyright (c) 2025 Brian Kuzdas. All rights reserved.**

This game and all associated files are the intellectual property of Brian Kuzdas. 
Unauthorized copying, modification, distribution, or use of this software is prohibited 
without explicit written permission from the copyright holder.

---

**Made with ❤️ and JavaScript by Brian Kuzdas**

