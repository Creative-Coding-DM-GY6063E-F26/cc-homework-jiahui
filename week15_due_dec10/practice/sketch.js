let x = 0;
let y = 0;
// let speed = 50;
// let acceleration = 100;
// let offset = 0;
let size = 50;
 let targetX = 0;
 let targetY = 0;
let followX = 0;
let followY = 0;

function setup()  {
  createCanvas(windowWidth, windowHeight);
  // offset = width/2;
  // y = height/2;
}

function draw() {
  background(255, 255, 255, 80);

  // speed += acceleration * deltaTime/1000;
  // x += speed * deltaTime/1000;
  // // % limit the x position to the canvas width. 
  // // also 等于: x = x % width;
  // x %= width;

  // y += speed * deltaTime/1000;
  // y %= height;

  // speed %= width;

//   x = sin(frameCount * 0.06) * offset + offset;
// size = sin(frameCount * 0.06) * 40 + 80;

targetX = constrain(targetX, 0, width);
targetY = constrain(targetY, 0, height);
followX = lerp(followX, targetX, 0.08);
followY = lerp(followY, targetY, 0.08);

targetX = mouseX;
targetY = mouseY;




  fill(255, 208, 75);
  noStroke();
  circle(targetX, targetY, size);
  fill(0, 0, 255)
  circle(followX, followY, 30);
}