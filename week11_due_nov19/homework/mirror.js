// p1：分类颜色
const categories = {
  functionality: { hue: 200 },
  appearance: { hue: 330 },
  emotional: { hue: 45 },
  passingly: { hue: 150 }
};
const catNames = Object.keys(categories);

const reasonCategory = {
  "wash up": "functionality",
  "picking teeth": "functionality",
  "takeout contact": "functionality",
  "mask": "functionality",
  "make up": "appearance",
  "taking pics": "appearance",
  "hair": "appearance",
  "body check": "appearance",
  "outfit check": "appearance",
  "adjustment of status": "emotional",
  "in restroom": "emotional",
  "random mirror in a crepe shop": "passingly"
};

const shortLabel = {
  "random mirror in a crepe shop": "crepe shop",
  "adjustment of status": "adjust status"
};

const days = [
  {
    day: "Sat",
    outline: [[60,50],[221,50],[203,313],[60,321]],
    pieces: [
      { reason: "wash up", pts: [[60,50],[96,50],[114,125],[110,143],[60,175]] },
      { reason: "wash up", pts: [[96,50],[221,50],[216,125],[110,109]] },
      { reason: "make up", pts: [[216,125],[211,201],[112,117],[110,109]] },
      { reason: "make up", pts: [[211,201],[208,245],[134,209],[112,117]] },
      { reason: "outfit check", pts: [[208,245],[203,313],[160,315],[134,209]] },
      { reason: "outfit check", pts: [[114,125],[160,315],[66,320]] },
      { reason: "taking pics", pts: [[110,143],[66,320],[60,321],[60,175]] }
    ]
  },
  {
    day: "Sun",
    outline: [[221,50],[382,50],[397,279],[203,313]],
    pieces: [
      { reason: "wash up", pts: [[221,50],[320,50],[209,223]] },
      { reason: "wash up", pts: [[352,50],[382,50],[391,184],[298,165]] },
      { reason: "picking teeth", pts: [[391,184],[397,279],[231,308],[298,165]] },
      { reason: "hair", pts: [[320,50],[352,50],[231,308],[203,313],[209,223]] }
    ]
  },
  {
    day: "Mon",
    outline: [[382,50],[580,50],[580,311],[397,279]],
    pieces: [
      { reason: "wash up", pts: [[467,50],[516,50],[450,288],[412,282]] },
      { reason: "wash up", pts: [[382,50],[467,50],[435,187],[390,169]] },
      { reason: "mask", pts: [[516,50],[580,50],[580,132],[470,215]] },
      { reason: "make up", pts: [[580,178],[580,311],[479,293]] },
      { reason: "outfit check", pts: [[580,132],[580,178],[479,293],[450,288],[470,215]] },
      { reason: "outfit check", pts: [[435,187],[412,282],[397,279],[390,169]] }
    ]
  },
  {
    day: "Tue",
    outline: [[60,321],[203,313],[201,570],[60,570]],
    pieces: [
      { reason: "wash up", pts: [[60,321],[113,318],[64,416],[60,414]] },
      { reason: "wash up", pts: [[113,318],[165,315],[96,432],[64,416]] },
      { reason: "wash up", pts: [[165,315],[186,314],[142,456],[96,432]] },
      { reason: "make up", pts: [[186,314],[203,313],[202,487],[142,456]] },
      { reason: "taking pics", pts: [[202,487],[201,570],[133,570],[175,496],[200,486]] },
      { reason: "hair", pts: [[133,570],[60,570],[60,544],[175,496]] },
      { reason: "adjustment of status", pts: [[60,544],[60,507],[147,459],[200,486]] },
      { reason: "random mirror in a crepe shop", pts: [[60,507],[60,414],[147,459]] }
    ]
  },
  {
    day: "Wed",
    outline: [[203,313],[397,279],[402,570],[201,570]],
    pieces: [
      { reason: "wash up", pts: [[203,313],[209,312],[269,387],[202,417]] },
      { reason: "wash up", pts: [[209,312],[302,295],[293,356],[224,330]] },
      { reason: "outfit check", pts: [[308,435],[224,330],[398,397]] },
      { reason: "adjustment of status", pts: [[302,295],[397,279],[399,397],[293,356]] },
      { reason: "adjustment of status", pts: [[399,397],[402,551],[308,435],[398,397]] },
      { reason: "adjustment of status", pts: [[337,471],[402,551],[402,570],[388,570],[202,490],[202,462]] },
      { reason: "adjustment of status", pts: [[388,570],[201,570],[202,490]] },
      { reason: "in restroom", pts: [[269,387],[337,471],[202,462],[202,417]] }
    ]
  },
  {
    day: "Thu",
    outline: [[397,279],[580,311],[580,570],[402,570]],
    pieces: [
      { reason: "wash up", pts: [[397,279],[414,282],[513,491],[399,388]] },
      { reason: "wash up", pts: [[414,282],[435,286],[580,443],[580,464],[475,411]] },
      { reason: "takeout contact", pts: [[435,286],[580,311],[580,443]] },
      { reason: "make up", pts: [[580,464],[580,570],[551,570],[475,411]] },
      { reason: "make up", pts: [[513,491],[551,570],[484,570],[408,396]] },
      { reason: "hair", pts: [[484,570],[402,570],[399,388],[408,396]] }
    ]
  }
];

const MX = 60;   
const MY = 50;   
const MW = 520;  
const MH = 520;  

let video;
let shards = [];
let hoverDay = -1;
let crackSound;

function preload() {
  crackSound = loadSound("crack.mp3");
}

function setup() {
  createCanvas(640, 680);
  colorMode(HSB, 360, 100, 100, 100);

  createElement("h2", "Mirror Times: one week, shattered");

  video = createCapture(VIDEO);
  video.size(MW, MH);
  video.hide();

  days.forEach((d) => shards.push(new DayShard(d)));
}

function draw() {
  background(0);
  // which day the mouse is hovering over
  hoverDay = shards.findIndex((s) => !s.dropped && s.contains(mouseX, mouseY));

  shards.forEach((s, i) => {s.update(i === hoverDay, hoverDay >= 0);});

  // which piece of the hovered day the mouse is hovering over
  let hitPiece = -1;
  if (hoverDay >= 0) { hitPiece = shards[hoverDay].pieceAt(mouseX, mouseY);}

  // layers
  shards.forEach((s, i) => {
    if (i !== hoverDay && !s.dropped) s.display(-1);
  });
  shards.forEach((s) => {if (s.dropped) s.display(-1);});
  if (hoverDay >= 0) {shards[hoverDay].display(hitPiece);}
drawLegend();
}

function drawMirror() {
  push();
  translate(MX + MW, MY);
  scale(-1, 1);
  image(video, 0, 0, MW, MH);
  pop();
}

class DayShard {
  constructor(data) {
    this.day = data.day;
    this.outline = data.outline;   
    this.pieces = data.pieces;    
    this.total = data.pieces.length;
    this.center = centerOf(data.outline);
    this.tilt = random(-0.08, 0.15);     // let the pieces be a little bit tilted and offset, so they look like real pieces of glass                  
    this.off = { x: random(-4, 5), y: random(-3.5, 3.5) };    
    this.split = 0;      // 0 = complete，1 = broken
    this.dim = 0;        // When another day is hovered, this day grows a little dimmer.
    this.dropped = false; 
    this.hole = 0;       
    this.wait = 0;      


    this.pieces.forEach((p) => {
      p.cat = reasonCategory[p.reason];
      p.center = centerOf(p.pts);
      p.tilt = random(-0.04, 0.04);                    
      p.off = { x: random(-3, 3), y: random(-3, 3) };  
    });
    this.resetPieces();
  }

  // Drop status reset（yv = drop speed，a = rotate angle）
  resetPieces() {
    this.pieces.forEach((p) => {
      p.y = 0;
      p.yv = 0;
      p.a = 0;
      p.av = random(-0.1, 0.1);     
      p.gravity = random(0.1, 0.3); // let each piece fall at a different speed
    });
  }

  contains(mx, my) {return pointInPoly(mx, my, this.outline);}

  drop() {
    this.dropped = true;
    this.split = 1;
    this.hole = 1;
    this.wait = 0;
    this.resetPieces();
  }

  reset() {
    this.dropped = false;
    this.split = 0;
    this.hole = 0;
    this.wait = 0;
    this.resetPieces();
  }

  
  update(isHover, someoneHovered) {
    if (this.dropped) {this.pieces.forEach((p) => {
        p.yv += p.gravity;
        p.y += p.yv;
        p.a += p.av;
      });
     
      let allGone = this.pieces.every((p) => p.y > height); // every: check if all pieces have fallen out of the canvas
      if (allGone) {
        this.wait++;
        if (this.wait > 60) { // 1 second
    this.hole = lerp(this.hole, 0, 0.06);
        if (this.hole < 0.02) this.reset();}
      }
      return;
    }

    this.split = lerp(this.split, isHover ? 1 : 0, 0.05); //The proportion of walking from a to b in t (the speed of split)
    this.dim = lerp(this.dim, someoneHovered && !isHover ? 1 : 0, 0.12);
  }

  // find which piece the mouse is hovering over
  pieceAt(mx, my) { if (this.split < 0.8) return -1;
    for (let i = 0; i < this.pieces.length; i++) {
      if (pointInPoly(mx, my, this.pieces[i].pts)) return i;
    }
    return -1;
  }

  display(hitPiece) {
    if (this.dropped) { this.displayDropped();
      return;
    }

    // the hole piece
    this.fragment(this.outline, null, this.center, this.tilt, this.off, 210, 10, 10);

    // the dimming layer
    if (this.dim > 0.02) {
      noStroke();
      fill(0, 0, 0, 45 * this.dim);
      polygon(this.outline);
    }

    // small pieces
    if (this.split > 0.02) {
      this.pieces.forEach((p, i) => {
        let s = this.split;
        this.fragment(
          p.pts, this.outline, p.center, p.tilt * s, { x: p.off.x * s, y: p.off.y * s },
          categories[p.cat].hue, 60, (i === hitPiece ? 45 : 14) * s
        );

        // draw the edges of the glass pieces
        drawGlassEdges(p.pts);
      });
    }

    //texts
    noStroke();
    textAlign(CENTER, CENTER);
    if (this.split < 0.5) {
      fill(0, 0, 100, (1 - this.split * 2) * 100);
      textSize(18);
      text(this.day, this.center.x, this.center.y - 8);
      textSize(16);
      text(this.total + " times", this.center.x, this.center.y + 10);
    } else {
      // reasons
      textSize(12);
      this.pieces.forEach((p, i) => {
        let label = shortLabel[p.reason] || p.reason;
        stroke(0, 0, 0, 45); 
        strokeWeight(2);
        fill(0, 0, 100,100);
        text(label, p.center.x, p.center.y);
      });
      noStroke();
    }
  }

  // dropping
  displayDropped() {
    this.fragment(this.outline, null, this.center, this.tilt, this.off, 210, 10, 10);
    noStroke();
    fill(0, 0, 0, 100 * this.hole);
    polygon(this.outline);

    this.pieces.forEach((p) => {
      push();
      translate(0, p.y);                         
      translate(p.center.x, p.center.y); // move to the center of the piece
      rotate(p.a);                               
      translate(-p.center.x, -p.center.y);  // move back

      // drop with camera view
      push();
      clipTo(p.pts);
      drawMirror();
      noStroke();
      fill(categories[p.cat].hue, 30, 95, 25);
      rect(MX - 30, MY - 30, MW + 60, MH + 60);
      pop();

      textAlign(CENTER, CENTER);
      textSize(10);
      stroke(0, 0, 0, 70);
      strokeWeight(2);
      fill(0, 0, 100);
      text(shortLabel[p.reason] || p.reason, p.center.x, p.center.y);
      pop();
    });
  }


  fragment(pts, limit, c, tilt, off, hue, sat, tintAlpha) {
    push();
    if (limit) clipTo(limit); 
    clipTo(pts);              
    
    translate(c.x + off.x, c.y + off.y);
    rotate(tilt);
    translate(-c.x, -c.y);
    drawMirror();

    noStroke();
    fill(hue, sat, 100, tintAlpha);
    rect(MX - 30, MY - 30, MW + 60, MH + 60);
    pop();
  }
}
// ai gave me this solution（I can't understand this "clipTo") cuz 
// previously when only using "beginshape/endshape" to draw, 
// there was always a missing piece
function clipTo(pts) {
  let ctx = drawingContext;
  ctx.beginPath();
  pts.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p[0], p[1]);
    else ctx.lineTo(p[0], p[1]);
  });
  ctx.closePath();
  ctx.clip();
}

function polygon(pts) {
  beginShape();
  pts.forEach((p) => vertex(p[0], p[1]));
  endShape(CLOSE);
}


function drawGlassEdges(pts) {
  for (let i = 0; i < pts.length; i++) {
    let a = pts[i];
    let b = pts[(i + 1) % pts.length];
    stroke(0);
    strokeWeight(1);
    line(a[0], a[1], b[0], b[1]);
  }
}

// calculate the center of a polygon
function centerOf(pts) {
  let x = 0;
  let y = 0;
  pts.forEach((p) => {
    x += p[0];
    y += p[1];
  });
  return { x: x / pts.length, y: y / pts.length };
}

// check if a point is inside a polygon
function pointInPoly(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    let xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

// mouse
function mousePressed() {
  if (hoverDay >= 0) {
    crackSound.play(); 
    shards[hoverDay].drop();
  }
}

function drawLegend() {
  noStroke();
  textAlign(LEFT, CENTER);
  textSize(12);
  catNames.forEach((c, i) => {
    let x = 60 + i * 135;
    fill(categories[c].hue, 70, 100);
    rect(x, 612, 12, 12, 2);
    fill(0, 0, 100);
    text(c, x + 18, 619);
  });
}