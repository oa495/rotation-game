const canvasElement = document.querySelector('canvas');
const ctx = canvasElement.getContext('2d');
let rect; 

function setup() {
    ctx.fillStyle = 'black';                                                                                                                   
    rect = canvasElement.getBoundingClientRect();
    canvasElement.width = rect.width * devicePixelRatio;
    canvasElement.height = rect.height * devicePixelRatio;

    ctx.scale(devicePixelRatio, devicePixelRatio);
}


class Shape {
    constructor(size, sides) {
        this.size = size;
        this.sides = sides;
        this.x = rect.width / 2;
        this.y =  rect.height / 2;
        this.angle = 0;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
        ctx.restore();
    }

    rotate(dt) {
        this.angle += dt * 0.002;
        this.angle %= 2 * Math.PI;
    }
}

class Game {
    constructor() {}

    validateAngle() {
        // when there are multiple shapes only one will be active
        let activeShape = this.shape;
        let angle = activeShape.angle;
        if (angle >= 0 && angle <= 0.125) {
            console.log('yay')
        } else {
            console.log('nahhhh', angle)
        }
        
    }
    start(size, sides) {
        this.shape = new Shape(size, sides);

        let lastTime = performance.now();

        function loop() {
            const now = performance.now();
            const dt = now - lastTime;
            lastTime = now;

            ctx.clearRect(0, 0, rect.width, rect.height);
            this.draw();
            this.rotate(dt);
            requestAnimationFrame(loop.bind(this));
        }

        loop.bind(this.shape)();
    }
}

let g;
document.body.onload = function(){
    setup();
    g = new Game();
    g.start(200, 4);

};

/// User interaction

// TIL keypress has a lag!
document.body.addEventListener('keydown', (e) => {
    if (e.key == ' ') {
        g.validateAngle();
    }
}); 

