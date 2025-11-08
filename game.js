/**
 * Squirrel's Winter Rush - Game Logic
 * A browser-based game where you collect nuts before winter arrives
 * 
 * Copyright (c) 2025 Brian Kuzdas
 * All rights reserved.
 * 
 * Game Features:
 * - 120-second timer with dynamic season progression
 * - Collect 50 nuts to survive the winter
 * - Realistic squirrel and acorn graphics
 * - Seasonal visual effects (falling leaves, snow)
 * - Increasing difficulty as seasons change
 */

// Wait for start button click
document.getElementById('startButton').addEventListener('click', () => {
    document.getElementById('titleScreen').classList.add('hidden');
    initGame();
});

function initGame() {
    // Initialize Kaboom
    kaboom({
        canvas: document.getElementById('game'),
        width: 800,
        height: 600,
        background: [135, 206, 235],
        clearColor: [135, 206, 235],
    });

    console.log("Kaboom initialized");

    // Game Constants
    const NUT_GOAL = 50;
    const GAME_DURATION = 120;
    const PLAYER_SPEED = 200;
    const JUMP_FORCE = 500;
    const GROUND_HEIGHT = 80;

    // Season timing
    const SEASONS = {
        EARLY_AUTUMN: { start: 0, end: 40 },
        MID_AUTUMN: { start: 40, end: 80 },
        LATE_AUTUMN: { start: 80, end: 110 },
        WINTER: { start: 110, end: 120 }
    };

    // Nut spawn rates
    const NUT_SPAWN_RATES = {
        EARLY_AUTUMN: 0.5,
        MID_AUTUMN: 1.0,
        LATE_AUTUMN: 1.8,
        WINTER: 0
    };

    // Game state
    let nutsCollected = 0;
    let timeRemaining = GAME_DURATION;
    let gameActive = true;
    let currentSeason = 'EARLY_AUTUMN';
    let nutSpawnTimer = 0;
    let carSpawnTimer = 0;
    let nextCarTime = rand(5, 15); // Random time between 5-15 seconds for next car
    let lives = 3;
    let isInvulnerable = false;
    let invulnerableTimer = 0;
    let shakeAmount = 0;
    let shakeTimer = 0;

    // Set gravity
    gravity(1200);

    // Create ground
    const ground = add([
        rect(800, 80),
        pos(0, 520),
        color(34, 139, 34),
        area(),
        solid(),
        "ground"
    ]);

    // Create player (squirrel) using draw callback - More squirrel-like!
    const player = add([
        pos(400, 495),
        area({ width: 40, height: 30, offset: vec2(0, -15) }),
        body(),
        origin("center"),
        "player",
        { facingRight: true },
        {
            draw() {
                const flip = this.facingRight ? 1 : -1;
                
                // Apply shake effect if active
                let shakeX = 0;
                let shakeY = 0;
                if (shakeAmount > 0) {
                    shakeX = rand(-shakeAmount, shakeAmount);
                    shakeY = rand(-shakeAmount, shakeAmount);
                }
                
                // Flash red when invulnerable
                const flashRed = isInvulnerable && Math.floor(time() * 10) % 2 === 0;
                
                // Big bushy tail (multiple circles for fluffiness)
                const tailColor = flashRed ? rgb(255, 100, 100) : rgb(210, 105, 30);
                drawCircle({
                    pos: vec2(-32 * flip + shakeX, -8 + shakeY),
                    radius: 16,
                    color: tailColor,
                });
                drawCircle({
                    pos: vec2(-30 * flip + shakeX, -20 + shakeY),
                    radius: 14,
                    color: tailColor,
                });
                drawCircle({
                    pos: vec2(-25 * flip + shakeX, -28 + shakeY),
                    radius: 12,
                    color: tailColor,
                });
                
                // Back leg
                const bodyColor = flashRed ? rgb(255, 100, 100) : rgb(139, 69, 19);
                const bellyColor = flashRed ? rgb(255, 200, 200) : rgb(245, 222, 179);
                const headColor = flashRed ? rgb(255, 120, 120) : rgb(160, 82, 45);
                
                drawCircle({
                    pos: vec2(-8 + shakeX, 8 + shakeY),
                    radius: 6,
                    color: bodyColor,
                });
                
                // Body (more elongated)
                drawEllipse({
                    radiusX: 18,
                    radiusY: 14,
                    pos: vec2(0 + shakeX, -8 + shakeY),
                    color: bodyColor,
                });
                
                // Belly (cream colored)
                drawEllipse({
                    radiusX: 12,
                    radiusY: 9,
                    pos: vec2(0 + shakeX, -6 + shakeY),
                    color: bellyColor,
                });
                
                // Front leg
                drawCircle({
                    pos: vec2(8 + shakeX, 6 + shakeY),
                    radius: 5,
                    color: bodyColor,
                });
                
                // Head (larger, rounder)
                drawCircle({
                    pos: vec2(14 * flip + shakeX, -16 + shakeY),
                    radius: 13,
                    color: headColor,
                });
                
                // Cheek fluff
                drawCircle({
                    pos: vec2(10 * flip + shakeX, -12 + shakeY),
                    radius: 6,
                    color: bellyColor,
                });
                
                // Pointy ear
                drawCircle({
                    pos: vec2(17 * flip + shakeX, -27 + shakeY),
                    radius: 5,
                    color: bodyColor,
                });
                drawCircle({
                    pos: vec2(17 * flip + shakeX, -26 + shakeY),
                    radius: 3,
                    color: rgb(210, 180, 140),
                });
                
                // Eye (bigger, more expressive)
                drawCircle({
                    pos: vec2(15 * flip + shakeX, -18 + shakeY),
                    radius: 4,
                    color: rgb(0, 0, 0),
                });
                drawCircle({
                    pos: vec2(16 * flip + shakeX, -19 + shakeY),
                    radius: 1.5,
                    color: rgb(255, 255, 255),
                });
                
                // Small nose
                drawCircle({
                    pos: vec2(22 * flip + shakeX, -13 + shakeY),
                    radius: 2,
                    color: rgb(0, 0, 0),
                });
                
                // Whisker dots
                drawCircle({
                    pos: vec2(20 * flip + shakeX, -11 + shakeY),
                    radius: 0.8,
                    color: rgb(0, 0, 0),
                });
                drawCircle({
                    pos: vec2(20 * flip + shakeX, -15 + shakeY),
                    radius: 0.8,
                    color: rgb(0, 0, 0),
                });
            }
        }
    ]);

    // Player movement
    keyDown("left", () => {
        if (gameActive && player.pos) {
            player.pos.x -= PLAYER_SPEED * dt();
            player.facingRight = false;
        }
    });

    keyDown("right", () => {
        if (gameActive && player.pos) {
            player.pos.x += PLAYER_SPEED * dt();
            player.facingRight = true;
        }
    });

    keyDown("a", () => {
        if (gameActive && player.pos) {
            player.pos.x -= PLAYER_SPEED * dt();
            player.facingRight = false;
        }
    });

    keyDown("d", () => {
        if (gameActive && player.pos) {
            player.pos.x += PLAYER_SPEED * dt();
            player.facingRight = true;
        }
    });

    // Jump
    keyPress("up", () => {
        if (gameActive && player.grounded && player.grounded()) {
            player.jump(JUMP_FORCE);
        }
    });

    keyPress("w", () => {
        if (gameActive && player.grounded && player.grounded()) {
            player.jump(JUMP_FORCE);
        }
    });

    keyPress("space", () => {
        if (gameActive && player.grounded && player.grounded()) {
            player.jump(JUMP_FORCE);
        }
    });

    // Keep player in bounds
    action(() => {
        if (player && player.pos) {
            if (player.pos.x < 30) player.pos.x = 30;
            if (player.pos.x > 770) player.pos.x = 770;
        }
    });

    // Spawn a nut (acorn)
    function spawnNut() {
        const x = rand(30, 770);
        const nut = add([
            pos(x, -20),
            area({ width: 12, height: 12 }),
            body(),
            origin("center"),
            "nut",
            { 
                collected: false,
                groundTimer: 0,
                onGround: false
            },
            {
                draw() {
                    // Stem (top)
                    drawRect({
                        width: 2,
                        height: 3,
                        pos: vec2(-1, -14),
                        color: rgb(101, 67, 33),
                    });
                    
                    // Acorn cap
                    drawRect({
                        width: 12,
                        height: 6,
                        pos: vec2(-6, -11),
                        color: rgb(101, 67, 33),
                    });
                    
                    // Acorn body (round)
                    drawCircle({
                        pos: vec2(0, 0),
                        radius: 7,
                        color: rgb(210, 105, 30),
                    });
                    
                    // Highlight
                    drawCircle({
                        pos: vec2(-2, -2),
                        radius: 2.5,
                        color: rgb(244, 164, 96),
                    });
                }
            }
        ]);

        // Track when acorn lands
        nut.action(() => {
            if (nut.pos.y > 600) {
                destroy(nut);
                return;
            }
            
            if (nut.grounded && nut.grounded()) {
                if (!nut.onGround) {
                    nut.onGround = true;
                }
                
                nut.groundTimer += dt();
                
                if (nut.groundTimer >= 3) {
                    destroy(nut);
                }
            }
        });
    }

    // Nut collection
    player.collides("nut", (nut) => {
        if (!nut.collected) {
            nut.collected = true;
            nutsCollected++;
            destroy(nut);
        }
    });

    // Spawn a car
    function spawnCar() {
        const fromLeft = choose([true, false]); // Random direction
        const startX = fromLeft ? -100 : width() + 100;
        const direction = fromLeft ? 1 : -1;
        const speed = rand(250, 400);
        
        const car = add([
            pos(startX, height() - GROUND_HEIGHT - 20), // Fixed alignment with ground
            area({ width: 80, height: 35 }),
            origin("center"),
            "car",
            {
                speed: speed * direction,
                fromLeft: fromLeft
            },
            {
                draw() {
                    // Car body
                    drawRect({
                        width: 80,
                        height: 30,
                        pos: vec2(-40, -15),
                        color: rgb(200, 50, 50),
                    });
                    
                    // Car roof
                    drawRect({
                        width: 40,
                        height: 20,
                        pos: vec2(-20, -35),
                        color: rgb(180, 40, 40),
                    });
                    
                    // Windows
                    drawRect({
                        width: 15,
                        height: 12,
                        pos: vec2(-15, -32),
                        color: rgb(150, 200, 255),
                    });
                    drawRect({
                        width: 15,
                        height: 12,
                        pos: vec2(0, -32),
                        color: rgb(150, 200, 255),
                    });
                    
                    // Wheels
                    drawCircle({
                        pos: vec2(-25, 0),
                        radius: 8,
                        color: rgb(40, 40, 40),
                    });
                    drawCircle({
                        pos: vec2(25, 0),
                        radius: 8,
                        color: rgb(40, 40, 40),
                    });
                    
                    // Headlights
                    if (this.fromLeft) {
                        drawCircle({
                            pos: vec2(38, -8),
                            radius: 3,
                            color: rgb(255, 255, 200),
                        });
                    } else {
                        drawCircle({
                            pos: vec2(-38, -8),
                            radius: 3,
                            color: rgb(255, 255, 200),
                        });
                    }
                }
            }
        ]);

        // Move car across screen
        car.action(() => {
            car.pos.x += car.speed * dt();
            
            // Remove when off screen
            if ((car.fromLeft && car.pos.x > width() + 100) || 
                (!car.fromLeft && car.pos.x < -100)) {
                destroy(car);
            }
        });
    }

    // Car collision - lose a life
    player.collides("car", (car) => {
        if (gameActive && !isInvulnerable) {
            lives--;
            livesText.text = `Lives: ${lives}`;
            
            if (lives <= 0) {
                gameActive = false;
                showGameOver(false, "Hit by a car!");
            } else {
                // Shake effect and temporary invulnerability
                shakeAmount = 10;
                shakeTimer = 0.5;
                isInvulnerable = true;
                invulnerableTimer = 2; // 2 seconds of invulnerability
            }
        }
    });

    // Get current season
    function getCurrentSeason(timeLeft) {
        const elapsed = GAME_DURATION - timeLeft;
        
        if (elapsed >= SEASONS.WINTER.start) return 'WINTER';
        if (elapsed >= SEASONS.LATE_AUTUMN.start) return 'LATE_AUTUMN';
        if (elapsed >= SEASONS.MID_AUTUMN.start) return 'MID_AUTUMN';
        return 'EARLY_AUTUMN';
    }

    // Update visuals
    function updateVisuals(season) {
        let groundColor;
        
        switch(season) {
            case 'EARLY_AUTUMN':
                groundColor = rgb(34, 139, 34);
                break;
            case 'MID_AUTUMN':
                groundColor = rgb(154, 205, 50);
                break;
            case 'LATE_AUTUMN':
                groundColor = rgb(139, 90, 43);
                break;
            case 'WINTER':
                groundColor = rgb(200, 200, 200);
                break;
        }
        
        if (ground && ground.color) {
            ground.color = groundColor;
        }
    }

    // Create leaf
    function createLeaf() {
        if (currentSeason === 'MID_AUTUMN' || currentSeason === 'LATE_AUTUMN') {
            const leaf = add([
                rect(6, 4),
                pos(rand(0, 800), -10),
                color(rand(200, 255), rand(100, 150), 0),
                "leaf",
                { speed: rand(30, 60) }
            ]);
            
            leaf.action(() => {
                leaf.pos.y += leaf.speed * dt();
                if (leaf.pos.y > 600) destroy(leaf);
            });
        }
    }

    // Create snow
    function createSnowflake() {
        if (currentSeason === 'WINTER') {
            const snow = add([
                rect(4, 4),
                pos(rand(0, 800), -10),
                color(255, 255, 255),
                "snow",
                { speed: rand(40, 80) }
            ]);
            
            snow.action(() => {
                snow.pos.y += snow.speed * dt();
                if (snow.pos.y > 600) destroy(snow);
            });
        }
    }

    // UI - 32px font sizes (4x bigger)
    const seasonText = add([
        text("Early Autumn", { size: 32 }),
        pos(10, 8),
        color(255, 255, 255),
    ]);

    const timerText = add([
        text(`Time: ${GAME_DURATION}s`, { size: 32 }),
        pos(400, 8),
        origin("top"),
        color(255, 255, 255),
    ]);

    const scoreText = add([
        text(`Nuts: ${nutsCollected}/${NUT_GOAL}`, { size: 32 }),
        pos(790, 8),
        origin("topright"),
        color(255, 255, 255),
    ]);

    // Lives UI
    const livesText = add([
        text(`Lives: ${lives}`, { size: 32 }),
        pos(10, 50),
        color(255, 100, 100),
    ]);

    // Game over
    function showGameOver(won, reason = null) {
        gameActive = false;
        
        add([
            rect(800, 600),
            pos(0, 0),
            color(0, 0, 0),
            opacity(0.7),
        ]);

        let resultText, resultColor, subtitle;
        
        if (reason === "Hit by a car!") {
            resultText = "SQUIRREL DOWN!";
            resultColor = rgb(255, 87, 34);
            subtitle = "Watch out for traffic!";
        } else if (won) {
            resultText = "WINTER SURVIVED!";
            resultColor = rgb(76, 175, 80);
            subtitle = "Cozy Burrow Achieved!";
        } else {
            resultText = "LOST TO THE FROST!";
            resultColor = rgb(211, 47, 47);
            subtitle = "Not Enough Stockpile...";
        }
        
        add([
            text(resultText, { size: 48 }),
            pos(400, 200),
            origin("center"),
            color(resultColor),
        ]);

        add([
            text(subtitle, { size: 32 }),
            pos(400, 260),
            origin("center"),
            color(255, 255, 255),
        ]);

        add([
            text(`Final Score: ${nutsCollected}/${NUT_GOAL} Nuts`, { size: 36 }),
            pos(400, 310),
            origin("center"),
            color(255, 223, 0),
        ]);

        add([
            text("Refresh to Play Again", { size: 28 }),
            pos(400, 360),
            origin("center"),
            color(200, 200, 200),
        ]);

        add([
            text("by Brian Kuzdas", { size: 20 }),
            pos(400, 410),
            origin("center"),
            color(150, 150, 150),
        ]);
    }

    // Main game loop
    let leafTimer = 0;
    let snowTimer = 0;

    action(() => {
        if (!gameActive) return;

        const deltaTime = dt();
        
        timeRemaining -= deltaTime;
        if (timerText && timerText.text !== undefined) {
            timerText.text = `Time: ${Math.ceil(timeRemaining)}s`;
        }

        if (timeRemaining <= 0) {
            timeRemaining = 0;
            const won = nutsCollected >= NUT_GOAL;
            showGameOver(won);
            return;
        }

        const newSeason = getCurrentSeason(timeRemaining);
        if (newSeason !== currentSeason) {
            currentSeason = newSeason;
            updateVisuals(currentSeason);
            
            if (seasonText && seasonText.text !== undefined) {
                seasonText.text = currentSeason.replace('_', ' ').split(' ')
                    .map(word => word.charAt(0) + word.slice(1).toLowerCase())
                    .join(' ');
            }
        }

        nutSpawnTimer += deltaTime;
        const spawnRate = NUT_SPAWN_RATES[currentSeason];
        if (spawnRate > 0 && nutSpawnTimer >= 1 / spawnRate) {
            spawnNut();
            nutSpawnTimer = 0;
        }

        if (currentSeason === 'MID_AUTUMN' || currentSeason === 'LATE_AUTUMN') {
            leafTimer += deltaTime;
            if (leafTimer >= 0.3) {
                createLeaf();
                leafTimer = 0;
            }
        }

        if (currentSeason === 'WINTER') {
            snowTimer += deltaTime;
            if (snowTimer >= 0.1) {
                createSnowflake();
                snowTimer = 0;
            }
        }

        if (scoreText && scoreText.text !== undefined) {
            scoreText.text = `Nuts: ${nutsCollected}/${NUT_GOAL}`;
        }
        
        // Update shake effect
        if (shakeTimer > 0) {
            shakeTimer -= deltaTime;
            if (shakeTimer <= 0) {
                shakeAmount = 0;
            }
        }
        
        // Update invulnerability
        if (invulnerableTimer > 0) {
            invulnerableTimer -= deltaTime;
            if (invulnerableTimer <= 0) {
                isInvulnerable = false;
            }
        }
        
        // Spawn cars randomly every 5-15 seconds
        carSpawnTimer += deltaTime;
        if (carSpawnTimer >= nextCarTime) {
            spawnCar();
            carSpawnTimer = 0;
            nextCarTime = rand(5, 15); // Set next random car time
        }
    });

    console.log("Game setup complete");
}
