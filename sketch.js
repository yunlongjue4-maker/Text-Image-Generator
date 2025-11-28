//Global variables
let img = null; //Uploaded image
let userText = "Hello p5.js"; //Default text
let cleanedChars = []; //Character array without whitespace
let sampleStep = 1; //Sampling step: smaller = more detailed
let stepSlider; //slider element

function setup() {
  //Create a placeholder canvas; later resize according to image size
  let canvas = createCanvas(800, 500);
  canvas.parent("canvasContainer");
  pixelDensity(1); //Keep pixel calculations simple
  textAlign(CENTER, CENTER);
  textFont("monospace");
  noLoop(); //Redraw only when needed

  //Initial instruction screen
  background(10);
  fill(200);
  textSize(20);
  text(
    "Upload an image and input text, then click 'Generate Text Image'",
    width / 2,
    height / 2
  );

  //Bind DOM events
  setupDOMBindings();
}

function setupDOMBindings() {
  const fileInput = document.getElementById("imageUpload");
  const textInput = document.getElementById("textInput");
  const generateBtn = document.getElementById("generateBtn");

  //Listen for image upload
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    loadImage(
      url,
      (loadedImg) => {
        img = loadedImg;
        resizeCanvasToImage();
        URL.revokeObjectURL(url);
        redraw(); //Draw preview (no text yet)
      },
      (err) => {
        console.error("Failed to load image", err);
        URL.revokeObjectURL(url);
      }
    );
  });

  //Listen for button click: generate text image
  generateBtn.addEventListener("click", () => {
    const rawText = textInput.value.trim();
    userText = rawText.length > 0 ? rawText : "Please type something";
    cleanedChars = userText.replace(/\s+/g, ""); //Remove all whitespace
    if (cleanedChars.length === 0) {
      cleanedChars = userText.split(""); //Fallback to original characters
    }
    if (!img) {
      alert("Please upload an image first.");
      return;
    }
    redraw(); //Redraw with text rendering
  });

  stepSlider = document.getElementById("stepSlider");
  const stepValue = document.getElementById("stepValue");

  //Initialize display
  stepValue.textContent = stepSlider.value;

  //When slider moves, update number + redraw image
  stepSlider.addEventListener("input", () => {
    sampleStep = parseInt(stepSlider.value);
    stepValue.textContent = sampleStep; //Update the number
    if (img) redraw();
  });
}

//Resize canvas based on image size (limit max width)
function resizeCanvasToImage() {
  if (!img) return;

  const maxWidth = 800;
  let scale = 1;
  if (img.width > maxWidth) {
    scale = maxWidth / img.width;
    img.resize(maxWidth, img.height * scale);
  }
  resizeCanvas(img.width, img.height);
}

//draw() is triggered by redraw()
function draw() {
  background(0);

  if (!img) {
    fill(200);
    textSize(20);
    text("Please upload an image first.", width / 2, height / 2);
    return;
  }

  if (!cleanedChars || cleanedChars.length === 0) {
    cleanedChars = userText.replace(/\s+/g, "");
    if (cleanedChars.length === 0) cleanedChars = userText.split("");
  }

  drawImageWithText(); //Core: redraw image using text
}

function drawImageWithText() {
  img.loadPixels();
  background(0);

  let charIndex = 0;

  for (let y = 0; y < img.height; y += sampleStep) {
    for (let x = 0; x < img.width; x += sampleStep) {
      const idx = (x + y * img.width) * 4;
      const r = img.pixels[idx + 0];
      const g = img.pixels[idx + 1];
      const b = img.pixels[idx + 2];

      const brightness = (r + g + b) / 3; //Average brightness
      const darkness = 255 - brightness;

      const size = map(darkness, 0, 255, sampleStep * 0.4, sampleStep * 1.3);
      textSize(size);

      //Grayscale text color (or use fill(r, g, b) for color)
      fill(brightness < 128 ? 255 : 0); //High contrast text

      const ch = cleanedChars[charIndex % cleanedChars.length]; //Text loop
      charIndex++;

      text(ch, x, y);
    }
  }
}
