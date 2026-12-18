let x = 0;
let speed = 0.2;

function setup()  {
  createCanvas(windowWidth, windowHeight);
}

function draw() {
  background(255);

  let deltaX = speed * deltaTime;

  // Update the x variable.
      x += deltaX;

  // Reset x to 0 if it's greater than width.
  if (x > width)  {
    x = 0;
  }

  // Use x to set the circle's
  // position.
  fill(255, 208, 75);
  noStroke();
  circle(x, height / 2, 80
  );
}