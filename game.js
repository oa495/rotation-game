const canvasElement = document.querySelector('canvas');
const ctx = canvasElement.getContext('2d');
let rect;

/**
 * Initialises the canvas for the current viewport, applying devicePixelRatio
 * scaling so the canvas is crisp on high-DPI screens.
 */
function setup() {
    rect = canvasElement.getBoundingClientRect();
    canvasElement.width = rect.width * devicePixelRatio;   // physical pixel width
    canvasElement.height = rect.height * devicePixelRatio; // physical pixel height
    ctx.scale(devicePixelRatio, devicePixelRatio);         // scale all draw calls to match CSS size
}


class Shape {
    /**
     * Creates a regular polygon shape centred on the canvas.
     *
     * @param {number} size - The diameter of the shape's bounding circle in CSS pixels.
     * @param {number} sides - The number of sides (e.g. 3 = triangle, 4 = square).
     */
    constructor(size, sides) {
        this.size = size;
        this.sides = sides;
        this.x = rect.width / 2;  // centre horizontally
        this.y = rect.height / 2; // centre vertically
        this.angle = 0;
    }

    /**
     * Draws the regular polygon at its current rotation angle.
     */
    draw() {
        ctx.save();
        ctx.fillStyle = 'white';
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.beginPath();
        for (let i = 0; i < this.sides; i++) {
            const a = (i / this.sides) * 2 * Math.PI; // angle of this vertex in radians
            const x = Math.cos(a) * this.size / 2;    // vertex x on unit circle scaled to radius
            const y = Math.sin(a) * this.size / 2;    // vertex y on unit circle scaled to radius
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    /**
     * Advances the shape's rotation angle based on elapsed time.
     *
     * @param {number} dt - Delta time in milliseconds since the last frame.
     */
    rotate(dt) {
        this.angle += dt * 0.002;      // convert ms to a per-frame radian increment
        this.angle %= 2 * Math.PI;     // keep angle within [0, 2π)
    }
}

class Game {
    /**
     * Creates a new Game instance in the 'waiting' state.
     */
    constructor() {
        this.state = 'waiting';
        this.hintUntil = 0; // timestamp (ms) until which the hint arc should be drawn
    }

    /**
     * Checks whether the shape's current angle is within the winning window of a
     * full 360° rotation. The win fires only near 0°/360° — the player must track
     * full rotations, not just shape appearance.
     */
    validateAngle() {
        const angle = this.shape.angle;
        const tolerance = 0.25;
        const nearFullRotation = angle <= tolerance || angle >= 2 * Math.PI - tolerance; // close to 0° or 360°
        if (nearFullRotation) {
            this.state = 'won';
        } else {
            this.showHint(); // show rotation progress after a wrong guess
        }
    }

    /**
     * Unified input handler for both keyboard and touch events.
     * The first input transitions from 'waiting' to 'running'; subsequent
     * inputs register a guess via validateAngle.
     */
    handleInput() {
        if (this.state === 'waiting') {
            this.state = 'running';
        } else if (this.state === 'running') {
            this.validateAngle();
        }
    }

    /**
     * Triggers the hint arc to display for 1 second after a wrong guess.
     */
    showHint() {
        this.hintUntil = performance.now() + 1000; // show arc for 1 second
    }

    /**
     * Draws a progress arc around the shape indicating rotation progress.
     *
     * @param {number} sweepAngle - How far to sweep the arc in radians (0 to 2π).
     * @param {number} alpha - Opacity of the arc stroke and reference dot.
     */
    drawArc(sweepAngle, alpha) {
        const s = this.shape;
        const radius = s.size / 2 + 18; // orbit the arc just outside the shape
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, sweepAngle); // sweep from 0 to sweepAngle
        ctx.stroke();

        // dot at angle 0 as the reference start marker
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(alpha + 0.3, 1)})`;
        ctx.beginPath();
        ctx.arc(radius, 0, 4, 0, 2 * Math.PI); // fixed at the 3 o'clock position
        ctx.fill();

        ctx.restore();
    }

    /**
     * Draws the instruction overlay shown while the game is in the 'waiting' state.
     */
    drawInstruction() {
        const cx = rect.width / 2;
        const textY = rect.height / 2 + this.shape.size / 2 + 44; // place text below the shape
        ctx.save();
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('Press Space after one full rotation', cx, textY);
        ctx.font = '16px sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillText('Tap or press Space to start', cx, textY + 28);
        ctx.fillText('The shape looks the same — don\'t be fooled', cx, textY + 52);
        ctx.restore();
    }

    /**
     * Draws the win overlay shown when the player guesses correctly.
     */
    drawWin() {
        const cx = rect.width / 2;
        const textY = rect.height / 2 + this.shape.size / 2 + 44; // place text below the shape
        ctx.save();
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('Full rotation!', cx, textY);
        ctx.restore();
    }

    /**
     * Starts the game loop with a new shape.
     *
     * @param {number} size - Diameter of the shape in CSS pixels.
     * @param {number} sides - Number of sides on the polygon.
     */
    start(size, sides) {
        this.shape = new Shape(size, sides);
        this.state = 'waiting';

        let lastTime = performance.now();

        /**
         * The main render loop, called once per animation frame.
         *
         * @param {number} now - Timestamp provided by requestAnimationFrame in milliseconds.
         */
        const loop = (now) => {
            const dt = now - lastTime; // milliseconds elapsed since last frame
            lastTime = now;

            ctx.clearRect(0, 0, rect.width, rect.height);

            if (this.state === 'won') {
                this.drawArc(2 * Math.PI, 0.8); // full circle on win
            } else if (now < this.hintUntil) {
                this.drawArc(this.shape.angle, 0.35); // partial arc showing progress on wrong guess
            }

            this.shape.draw();

            if (this.state === 'waiting') {
                this.drawInstruction();
            } else if (this.state === 'running') {
                this.shape.rotate(dt);
            } else if (this.state === 'won') {
                this.drawWin();
            }

            requestAnimationFrame(loop);
        };

        requestAnimationFrame(loop);
    }
}

let g;
document.body.onload = function(){
    setup();
    g = new Game();
    g.start(200, 3);
};

/// User interaction

// TIL keypress has a lag!
document.body.addEventListener('keydown', (e) => {
    if (e.key === ' ') {
        g.handleInput();
    }
});

canvasElement.addEventListener('pointerdown', () => {
    g.handleInput();
});
