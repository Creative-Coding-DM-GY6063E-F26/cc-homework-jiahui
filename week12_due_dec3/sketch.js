// result vedio: https://drive.google.com/file/d/1KAdxYdjcOsIvUHWuoxbU1Ndax5_CLkoI/view?usp=drive_link

let model;
let mCamera;
let mResults = [];

let modelUrl = "https://teachablemachine.withgoogle.com/models/C1z0zp39f/";

let resultImage = {};
let resultSound = {};
let positions = {};
let lastLabel = "";
let imageShowtime = 0;
let soundPlayed = false;

function preload() {
  model = ml5.imageClassifier(modelUrl + "model.json");
  mCamera = createCapture(VIDEO, { flipped: true });
  mCamera.hide();

  resultImage["ROCK"] = [
    loadImage("images/rock cww.PNG"),
    loadImage("images/rock fb.PNG"),
    loadImage("images/rock rc.PNG")
  ];
  resultImage["FINGER CROSSED"] = [
    loadImage("images/beg1.PNG"),
    loadImage("images/beg2.PNG")
  ];
  resultImage["TIGER PAW"] = [
    loadImage("images/tiger1.PNG"),
    loadImage("images/tiger2.PNG")
  ];

  resultSound["ROCK"] = loadSound("audios/rock.wav");
  resultSound["FINGER CROSSED"] = loadSound("audios/goodluck.wav");
  resultSound["TIGER PAW"] = loadSound("audios/tiger.wav");

}

function doneDetecting(results) {
  mResults = results;
  model.classify(mCamera, doneDetecting);
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  model.classify(mCamera, doneDetecting);
  textSize(50);
}

function draw() {
  background("red");
  imageMode(CENTER);
  image(mCamera, windowWidth/2, windowHeight/2);


   if(mResults.length > 0) {
    const label = mResults[0].label;
    const images = resultImage[label];
    const confidence = mResults[0].confidence;
   console.log(label, confidence.toFixed(3));

   if (confidence > 0.8) {
      const images = resultImage[label];

  if (lastLabel !== label) {
  if (resultSound[lastLabel] && resultSound[lastLabel].isPlaying()) {
  resultSound[lastLabel].stop();}


 lastLabel = label;
 imageShowtime = millis();
 soundPlayed = false;
}

  labels = "";
  for (let oidx = 0; oidx < mResults.length; oidx++) {
    labels += mResults[oidx].label + " ";
  }

  textAlign(CENTER);
  text(mResults.length ? mResults[0].label.toUpperCase() : "", windowWidth/2, windowHeight - 50);

 

    if(images){
    if (label === "ROCK") {
      positions["ROCK"] = [[140, windowHeight/2], [1350, windowHeight/2], [windowWidth/2, 50]];
    } else if (label === "FINGER CROSSED") {
      positions["FINGER CROSSED"] = [[140, windowHeight/2], [1350, windowHeight/2]];
    } else if (label === "TIGER PAW") {
      positions["TIGER PAW"] = [[140, windowHeight/2], [1350, windowHeight/2]];
    }
  }

  const pos = positions[label];
  if (pos) {
    for (let i = 0; i < images.length; i++) {
      image(images[i], pos[i][0], pos[i][1], 400, 550);
    }
  }
  if (!soundPlayed && millis() - imageShowtime >= 600) {
        if (resultSound[label]) {
          resultSound[label].play();
        }
        soundPlayed = true; 
      }
 }
}
else {
      
      if (resultSound[lastLabel] && resultSound[lastLabel].isPlaying()) {
        resultSound[lastLabel].stop();
      }
      lastLabel = "";
      soundPlayed = false; 
    }
  
}
