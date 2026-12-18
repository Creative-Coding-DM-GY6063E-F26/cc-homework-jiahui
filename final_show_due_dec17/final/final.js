let video;
let chineseFont;
let bodySegmentation;
let personGlyphLayer;

let personMaskData = null;
let personMaskWidth = 0;
let personMaskHeight = 0;
let lastGlyphRender = 0;

// FaceMesh
let faceMesh;
let faces = [];
let modelReady = false;
let mouthWasOpen = false;
let mouthWasCovered = false;

// HandPose
let handPose;
let hands = [];
let handModelReady = false;

// Audio
let mouthSounds = {};
let currentMouthSound = null;

let characters = ["国", "政", "习", "异", "爱", "死", "性", "同"];
let characterParts = {
  "国": ["口", "玉"],
  "政": ["正", "攵"],
  "习": ["𠃌", "冫"],
  "异": ["巳", "廾"],
  "死": ["一", "夕", "匕"],
  "爱": ["爪", "冖", "𠂇", "又"],
  "性": ["忄", "生"],
  "同": ["冂", "一", "口"]
};

let nextCharacterIndex = 0; // Index of the next character to release when the mouth opens
let fallingTexts = [];
let pile = [];
let gravity = -0.03;
let mouthThreshold = 0.045; // to detect mouth open

const TEXT_SIZE = 50;
const PERSON_GLYPH_SPACING = 12;
const PERSON_GLYPH_SIZE = 12;
const HAND_GLYPH_SPACING = 14;
const HAND_GLYPH_SIZE = 10;
const PERSON_MASK_THRESHOLD = 20; // edge of the person mask
const GLYPH_POOL = ["言", "说", "沉", "默", "口", "心", "国", "政", "习", "异","爱", "死", 
  "性", "同", "我", "你", "人", "不", "出", "声","听", "见", "字", "文", "重", "叠", "碎", "片", "为", "了"];
const PRESS_RADIUS = 90; // fixed radius for detecting a press gesture
const PRESS_SPEED = 2;   // speed at which a pressed text moves downwards

const HAND_CONNECTIONS = [
[0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]
];

async function loadMouthSounds() {
  mouthSounds = {
    "国": [await loadSound("assets/country/country.mp3"),
          await loadSound("assets/country/country-w.mp3")],
    "政": [await loadSound("assets/politic/politic1.mp3"),
           await loadSound("assets/politic/politic2.mp3"),
           await loadSound("assets/politic/politic-w.mp3")],
    "习": [await loadSound("assets/thi/thi.mp3"),
           await loadSound("assets/thi/thi-w.mp3")],
    "异": [await loadSound("assets/different/different.mp3"),
           await loadSound("assets/different/different-w.mp3")],
    "爱": [await loadSound("assets/love/love.mp3"),
           await loadSound("assets/love/love-w.mp3")],
    "死": [await loadSound("assets/death/death.mp3"),
           await loadSound("assets/death/death-w.mp3")],
    "性": [await loadSound("assets/sex/sex.mp3"),
           await loadSound("assets/sex/sex-w.mp3")],
    "同": [await loadSound("assets/generic/generic.mp3"),
           await loadSound("assets/generic/generic-w.mp3")]
  };
}

async function setup() {
  await loadMouthSounds();
  await ml5.setBackend("webgl");
  createCanvas(1345, 780);
  textAlign(CENTER, CENTER);
  chineseFont = await loadFont("assets/FZFWZhuZGDSMCJW_副本.TTF");
  textFont(chineseFont);

  personGlyphLayer = createGraphics(width, height);
  personGlyphLayer.textFont(chineseFont);
  personGlyphLayer.textAlign(CENTER, CENTER);

  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  faceMesh = await ml5.faceMesh({ maxFaces: 1, flipped: false });
  faceMesh.detectStart(video, gotFaces);
  modelReady = true;

  handPose = await ml5.handPose();
  handPose.detectStart(video, gotHands);
  handModelReady = true;

  bodySegmentation = await ml5.bodySegmentation("SelfieSegmentation", {
    maskType: "person"
  });
  bodySegmentation.detectStart(video, gotSegmentation);
}

function gotFaces(results) {
  faces = results;
}

function gotHands(results) {
  hands = results;
}

function gotSegmentation(result) {
  if (!result.imageData) return;
  personMaskData = result.data;// store the segmentation mask data
  personMaskWidth = result.imageData.width;
  personMaskHeight = result.imageData.height;
  renderPersonGlyphs();
}

// function mousePressed() {
//   userStartAudio();
// }

// function touchStarted() {
//   userStartAudio();
//   return false;
// }

function draw() {
  background(0);

  let face = null;
  if (modelReady && faces.length > 0) {face = faces[0];}

  let mouth = null;
  let mouthOpen = false;
  let mouthCovered = false;

  if (face) {
    mouth = getMouthInfo(face);
    mouthOpen = mouth.isOpen;
    if (handModelReady && isMouthCovered(mouth)) {
      mouthCovered = true;
    }
  }

  // Draw the person glyphs and the hand glyphs
  if (personGlyphLayer) image(personGlyphLayer, 0, 0, width, height);
  if (handModelReady) drawHandGlyphs();
// ! means "not"; && means all these conditions must be true
  if (mouthOpen && !mouthWasOpen && mouth) {
    releaseNextCharacter(mouth.canvasX, mouth.canvasY, mouthCovered);
  }

  if (mouthCovered && !mouthWasCovered && mouth) {splitAllFallingCharacters();}

  mouthWasOpen = mouthOpen;
  mouthWasCovered = mouthCovered;

  let pressHands = [];
  if (handModelReady) {pressHands = getPressHands();}
  updateAndDrawTexts(pressHands);
  drawPile();
}

// Draw people with glyphs
function renderPersonGlyphs() {
  if (!personMaskData || !personGlyphLayer) return;// || means “or”
  if (millis() - lastGlyphRender < 85) return;
  lastGlyphRender = millis();
  personGlyphLayer.clear();
  personGlyphLayer.textFont(chineseFont);
  personGlyphLayer.textAlign(CENTER, CENTER);
  personGlyphLayer.textSize(PERSON_GLYPH_SIZE);
  personGlyphLayer.noStroke();
  personGlyphLayer.fill(190);

  for (let y = PERSON_GLYPH_SPACING / 2; y < height; y += PERSON_GLYPH_SPACING) {
    const maskY = floor(map(y, 0, height, 0, personMaskHeight));

    for (let x = PERSON_GLYPH_SPACING / 2; x < width; x += PERSON_GLYPH_SPACING) {
      // The video is mirrored, so read the mask from right to left.
      const maskX = floor(map(x, 0, width, personMaskWidth, 0));
      const pixelIndex = maskY * personMaskWidth + maskX;
      const personValue = personMaskData[pixelIndex];
      if (personValue < PERSON_MASK_THRESHOLD) continue;

      personGlyphLayer.text(glyphAt(x, y), x, y);
    }
  }
}

// fixed glyph on person 
function glyphAt(x, y) {
  const col = floor(x / PERSON_GLYPH_SPACING);
  const row = floor(y / PERSON_GLYPH_SPACING);
  const index = abs(col + row * 7) % GLYPH_POOL.length;
  return GLYPH_POOL[index];
}

// Draw hands by placing glyphs directly along the hand lines
function drawHandGlyphs() {
  textFont(chineseFont);
  textAlign(CENTER, CENTER);
  textSize(HAND_GLYPH_SIZE);
  noStroke();
  fill(255);

  for (let h = 0; h < hands.length; h++) {
    const hand = hands[h];
    for (let i = 0; i < HAND_CONNECTIONS.length; i++) {
      const a = HAND_CONNECTIONS[i][0];// start point of the hand connection
      const b = HAND_CONNECTIONS[i][1];// end point 
      const start = videoToCanvas(hand.keypoints[a].x, hand.keypoints[a].y);// convert start point to canvas coordinates
      const end = videoToCanvas(hand.keypoints[b].x, hand.keypoints[b].y);// convert end point 

      const steps = 4;// 0-4, 5 glyphs
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = lerp(start.x, end.x, t);
        const y = lerp(start.y, end.y, t);
        text(glyphAt(x, y), x, y);
      }
    }
  }
}
// mouth position and openness information
function getMouthInfo(face) {
  const upperLip = face.keypoints[13];
  const lowerLip = face.keypoints[14];
  const leftSide = face.keypoints[234];
  const rightSide = face.keypoints[454];
  const gap = dist(upperLip.x, upperLip.y, lowerLip.x, lowerLip.y);
  const faceWidth = dist(leftSide.x, leftSide.y, rightSide.x, rightSide.y);
  const point = videoToCanvas(
    (upperLip.x + lowerLip.x) / 2,
    (upperLip.y + lowerLip.y) / 2
  );

  return { x: (upperLip.x + lowerLip.x) / 2, y: (upperLip.y + lowerLip.y) / 2,// mouth center in video coordinates
    faceWidth: faceWidth,
    canvasX: point.x,
    canvasY: point.y,
    isOpen: gap / max(faceWidth, 1) > mouthThreshold // detect if the mouth is open using the gap between upper and lower lips relative to face width
  };
}

function isMouthCovered(mouth) {
  const coverRadius = mouth.faceWidth * 0.23;
  for (let h = 0; h < hands.length; h++) {
    const hand = hands[h];
    for (let i = 0; i < hand.keypoints.length; i++) {
      const point = hand.keypoints[i];
      if (dist(point.x, point.y, mouth.x, mouth.y) < coverRadius) {
        return true;
      }
    }
  }
  return false;
}

function releaseNextCharacter(x, y, splitImmediately) {
  const word = characters[nextCharacterIndex];
  nextCharacterIndex = nextCharacterIndex + 1;
  if (nextCharacterIndex >= characters.length) {nextCharacterIndex = 0;}

  playMouthSound(word);

  if (splitImmediately) {
    releaseParts(word, x, y);
  } else {
    fallingTexts.push(makeFallingText(word, x, y, true));
  }
}

function playMouthSound(word) {
  const choices = mouthSounds[word];
  if (currentMouthSound && currentMouthSound.isPlaying()) {
    currentMouthSound.stop();// avoid overlapping sounds
  }
  currentMouthSound = random(choices);
  currentMouthSound.play();
}
// all the information for a falling text item
function makeFallingText(word, x, y, canSplit) {
  return {word: word, x: x, y: y, vx: 0, vy: random(1, 2.5),
    size: TEXT_SIZE, scale: 1, canSplit: canSplit};
}

function releaseParts(word, x, y) {
  const parts = characterParts[word];// search for the parts of the character
  for (let i = 0; i < parts.length; i++) {
    const partX = x + i * 35; // 每个偏旁往右挪 35 像素
    fallingTexts.push(makeFallingText(parts[i], partX, y, false));
  }
}

function splitAllFallingCharacters() {
  for (let i = fallingTexts.length - 1; i >= 0; i--) {
    if (!fallingTexts[i].canSplit) continue;
    const item = fallingTexts.splice(i, 1)[0];
    releaseParts(item.word, item.x, item.y);
  }
}

// Use the middle finger base (keypoint 9) as the palm center with a fixed radius
function getPressHands() {
  const result = [];
  for (let i = 0; i < hands.length; i++) {
    const p = videoToCanvas(hands[i].keypoints[9].x, hands[i].keypoints[9].y);
    result.push({ x: p.x, y: p.y, radius: PRESS_RADIUS });
  }
  return result;
}

function updateAndDrawTexts(pressHands) {
  for (let i = fallingTexts.length - 1; i >= 0; i--) {
    const t = fallingTexts[i];

    let pressing = false;
    for (let j = 0; j < pressHands.length; j++) {
      const hand = pressHands[j];
      if (dist(t.x, t.y, hand.x, hand.y) < hand.radius) {
        pressing = true;
        break;
      }
    }

    if (pressing) {t.vy = PRESS_SPEED;}
    t.vy += gravity;
    t.vx *= 0.99;
    t.x += t.vx;
    t.y += t.vy;
    // Simple floor and pile collision
    let landingY = height - t.size / 2;
    for (let j = 0; j < pile.length; j++) {
      const settled = pile[j];
      const closeX = abs(t.x - settled.x) < t.size * 0.8;
      const closeY = t.y + t.size / 2 >= settled.y - settled.size / 2;
      if (closeX && closeY) {
        landingY = min(landingY, settled.y - settled.size);
      }
    }

    if (t.y >= landingY) {
      t.y = landingY;
      pile.push({
        word: t.word,
        x: t.x,
        y: t.y,
        size: t.size,
        scale: t.scale
      });
      fallingTexts.splice(i, 1);
      continue;
    }

    fill(255);
    noStroke();
    textSize(t.size * t.scale);
    text(t.word, t.x, t.y);
  }
}

function drawPile() {
  for (let i = 0; i < pile.length; i++) {
    const t = pile[i];
    fill(255);
    noStroke();
    textSize(t.size * t.scale);
    text(t.word, t.x, t.y);
  }
}

function videoToCanvas(x, y) {
  return {
    x: map(x, 0, 640, width, 0),
    y: map(y, 0, 480, 0, height)
  };
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  personGlyphLayer = createGraphics(width, height);
  personGlyphLayer.textFont(chineseFont);
  personGlyphLayer.textAlign(CENTER, CENTER);
  renderPersonGlyphs();
}
