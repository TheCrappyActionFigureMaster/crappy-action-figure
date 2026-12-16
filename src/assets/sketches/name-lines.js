class InteractiveLine {
  constructor(startX, startY, endX, endY) {
    this.startX = startX;
    this.startY = startY;
    this.endX = endX;
    this.endY = endY;
    this.maxCursorDistance = 10;
    this.releaseDistance = width/12;
    this.damping = 0.92;
    this.springConstant = 0.05;
    this.dragging = false;

    this.restMidpoint = createVector((startX + endX) / 2, (startY + endY) / 2);
    this.midpoint = this.restMidpoint.copy();
    this.velocity = createVector(0, 0);
  }

  update() {
    // Calculate the closest point on the line segment to the cursor
    let closest = this.closestPointOnLineSegment(createVector(this.startX, this.startY), createVector(this.endX, this.endY), createVector(mouseX, mouseY));
    let d = dist(mouseX, mouseY, closest.x, closest.y);

    // Start dragging if the cursor touches the line
    if (!this.dragging && d < this.maxCursorDistance) {
      this.dragging = true;
    }

    // Dragging the bowstring with the cursor
    if (this.dragging) {
      this.midpoint.set(mouseX, mouseY);

      if (dist(mouseX, mouseY, this.restMidpoint.x, this.restMidpoint.y) > this.releaseDistance) {
        this.dragging = false;
      }
    }

    if (!this.dragging) {
      // When not dragging, calculate the force based on the difference between the rest position and current position
      let force = p5.Vector.sub(this.restMidpoint, this.midpoint);
      force.mult(this.springConstant);

      // Apply the force to the velocity
      this.velocity.add(force);

      // Apply a damping effect to the velocity
      this.velocity.mult(this.damping);

      // Update the midpoint position based on the velocity
      this.midpoint.add(this.velocity);
    }

    // Draw the bowstring with curvature
    stroke(0);
    strokeWeight(2);
    noFill();
    this.draw();
  }

  draw() {
  let margin = 50;
  if (
    mouseX < -margin || mouseX > width + margin ||
    mouseY < -margin || mouseY > height + margin
  ) {
    for (let line of lines) {
      line.dragging = false;           // 釋放拖曳
      line.velocity.mult(0);           // 停止移動
      line.midpoint.lerp(line.restMidpoint, 0.2);  // 柔和回彈
    }
  }
    beginShape();
    vertex(this.startX, this.startY);
    quadraticVertex(this.midpoint.x, this.midpoint.y, this.endX, this.endY);
    endShape();
  }

  closestPointOnLineSegment(A, B, P) {
    let AP = p5.Vector.sub(P, A);
    let AB = p5.Vector.sub(B, A);
    let AB2 = AB.magSq();
    let AP_AB = AP.dot(AB);
    let t = constrain(AP_AB / AB2, 0, 1);
    return createVector(A.x + AB.x * t, A.y + AB.y * t);
  }
}

let lines = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.mouseOut(mouseOut);
  // Initialize lines
  let totalLineNumber = 120;
  let totalHeightNumber = 80;

  let spacingX = width / totalLineNumber;
  let spacingY = height / totalHeightNumber;
  let letterHeight = 5 * spacingY
  
  // C
  lines.push(new InteractiveLine(11  *  spacingX, 36 * spacingY, 11  * spacingX, height -  36 * spacingY));
  lines.push(new InteractiveLine(12  *  spacingX, 33 * spacingY, 12  * spacingX, height -  33 * spacingY));
  lines.push(new InteractiveLine(13  *  spacingX, 30 * spacingY, 13  * spacingX, height -  30 * spacingY));
  lines.push(new InteractiveLine(14  *  spacingX, 26 * spacingY, 14  * spacingX, height -  26 * spacingY));
  
  lines.push(new InteractiveLine(15  *  spacingX, 23 * spacingY, 15  * spacingX, 23 * spacingY + 2.5 * letterHeight));
  lines.push(new InteractiveLine(16  *  spacingX, 20 * spacingY, 16  * spacingX, 20 * spacingY + 2 * letterHeight));
  lines.push(new InteractiveLine(17  *  spacingX, 18 * spacingY, 17  * spacingX, 18 * spacingY + 2 * letterHeight));
  lines.push(new InteractiveLine(18  *  spacingX, 16 * spacingY, 18  * spacingX, 16 * spacingY + 1.8 * letterHeight));
  lines.push(new InteractiveLine(19  *  spacingX, 15 * spacingY, 19  * spacingX, 15 * spacingY + 1.6 *letterHeight));
  lines.push(new InteractiveLine(20 *  spacingX, 14.2 *spacingY, 20  * spacingX, 14.2 * spacingY + letterHeight));
  lines.push(new InteractiveLine(21 *  spacingX, 13.7 *spacingY, 21  * spacingX, 13.7 * spacingY + letterHeight));
  lines.push(new InteractiveLine(22 *  spacingX, 13.3 *spacingY, 22  * spacingX, 13.3 * spacingY + letterHeight));
  lines.push(new InteractiveLine(23 *  spacingX, 13 * spacingY, 23  * spacingX, 13 * spacingY + letterHeight));
  lines.push(new InteractiveLine(24 *  spacingX, 13 * spacingY, 24  * spacingX, 13 * spacingY + letterHeight));
  lines.push(new InteractiveLine(25 *  spacingX, 13 * spacingY, 25  * spacingX, 13 * spacingY + letterHeight));
  lines.push(new InteractiveLine(26 *  spacingX, 13 * spacingY, 26  * spacingX, 13 * spacingY + letterHeight));
  lines.push(new InteractiveLine(27 *  spacingX, 13 * spacingY, 27  * spacingX, 13 * spacingY + letterHeight));
  lines.push(new InteractiveLine(28 *  spacingX, 13 * spacingY, 28  * spacingX, 13 * spacingY + letterHeight));
  lines.push(new InteractiveLine(29 *  spacingX, 13 * spacingY, 29  * spacingX, 13 * spacingY + letterHeight));
  lines.push(new InteractiveLine(30 *  spacingX, 13 * spacingY, 30  * spacingX, 13 * spacingY + letterHeight));
  lines.push(new InteractiveLine(31 *  spacingX, 13.2 * spacingY, 31  * spacingX, 13.2 *spacingY + letterHeight));
  lines.push(new InteractiveLine(32 *  spacingX, 13.4 * spacingY, 32  * spacingX, 13.4 *spacingY + letterHeight));
  lines.push(new InteractiveLine(33 *  spacingX, 13.6 * spacingY, 33  * spacingX, 13.6 *spacingY + letterHeight));
  lines.push(new InteractiveLine(34 *  spacingX, 13.8 * spacingY, 34  * spacingX, 13.8 *spacingY + letterHeight));
  lines.push(new InteractiveLine(35 *  spacingX, 14 * spacingY, 35  * spacingX, 14 * spacingY + letterHeight));
  
  lines.push(new InteractiveLine(15  *  spacingX, height -  23 * spacingY,  15  * spacingX, height -  23 * spacingY-2.5 * letterHeight));
  lines.push(new InteractiveLine(16  *  spacingX, height -  20 * spacingY,  16  * spacingX, height -  20 * spacingY-2 * letterHeight));
  lines.push(new InteractiveLine(17  *  spacingX, height -  18 * spacingY,  17  * spacingX, height -  18 * spacingY-2 * letterHeight));
  lines.push(new InteractiveLine(18  *  spacingX, height -  16 * spacingY,  18  * spacingX, height -  16 * spacingY-1.8 * letterHeight));
  lines.push(new InteractiveLine(19  *  spacingX, height -  15 * spacingY,  19  * spacingX, height -  15 * spacingY - 1.6 * letterHeight));
  lines.push(new InteractiveLine(20 *  spacingX, height -  14.2 *spacingY, 20  * spacingX, height -  14.2 * spacingY - letterHeight));
  lines.push(new InteractiveLine(21 *  spacingX, height -  13.7 *spacingY, 21  * spacingX, height - 13.7 * spacingY - letterHeight));
  lines.push(new InteractiveLine(22 *  spacingX, height -  13.3 *spacingY, 22  * spacingX, height - 13.3 * spacingY - letterHeight));
  lines.push(new InteractiveLine(23 *  spacingX, height -  13 * spacingY, 23  * spacingX, height - 13 * spacingY - letterHeight));
  lines.push(new InteractiveLine(24 *  spacingX, height -  13 * spacingY, 24  * spacingX, height - 13 * spacingY - letterHeight));
  lines.push(new InteractiveLine(25 *  spacingX, height -  13 * spacingY, 25  * spacingX, height - 13 * spacingY - letterHeight));
  lines.push(new InteractiveLine(26 *  spacingX, height -  13 * spacingY, 26  * spacingX, height - 13 * spacingY - letterHeight));
  lines.push(new InteractiveLine(27 *  spacingX, height -  13 * spacingY, 27  * spacingX, height - 13 * spacingY - letterHeight));
  lines.push(new InteractiveLine(28 *  spacingX, height -  13 * spacingY, 28  * spacingX, height - 13 * spacingY - letterHeight));
  lines.push(new InteractiveLine(29 *  spacingX, height -  13 * spacingY, 29  * spacingX, height - 13 * spacingY - letterHeight));
  lines.push(new InteractiveLine(30 *  spacingX, height -  13 * spacingY, 30  * spacingX, height - 13 * spacingY - letterHeight));
  lines.push(new InteractiveLine(31 *  spacingX, height -  13.2 * spacingY, 31  * spacingX, height - 13.2 *spacingY - letterHeight));
  lines.push(new InteractiveLine(32 *  spacingX, height -  13.4 * spacingY, 32  * spacingX, height - 13.4 *spacingY - letterHeight));
  lines.push(new InteractiveLine(33 *  spacingX, height -  13.6 * spacingY, 33  * spacingX, height - 13.6 *spacingY - letterHeight));
  lines.push(new InteractiveLine(34 *  spacingX, height -  13.8 * spacingY, 34  * spacingX, height - 13.8 *spacingY - letterHeight));
  lines.push(new InteractiveLine(35 *  spacingX, height -  14 * spacingY, 35  * spacingX, height - 14 * spacingY - letterHeight));
  
  // h
  lines.push(new InteractiveLine(41  *  spacingX, 14 * spacingY,  41  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(42  *  spacingX, 14 * spacingY,  42  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(43  *  spacingX, 14 * spacingY,  43  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(44  *  spacingX, 14 * spacingY,  44  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(45  *  spacingX, 14 * spacingY,  45  * spacingX, height -  13 * spacingY));
  
  lines.push(new InteractiveLine(46  *  spacingX, 33 * spacingY,  46  * spacingX, 33 * spacingY + 1.9 * letterHeight));
  lines.push(new InteractiveLine(47  *  spacingX, 32 * spacingY,  47  * spacingX, 32 * spacingY + 1.5 * letterHeight));
  lines.push(new InteractiveLine(48  *  spacingX, 31 * spacingY,  48  * spacingX, 31 * spacingY + 1.3 * letterHeight));
  lines.push(new InteractiveLine(49  *  spacingX, 30 * spacingY,  49  * spacingX, 30 * spacingY + 1.2 * letterHeight));
  lines.push(new InteractiveLine(50  *  spacingX, 29.5 * spacingY,  50  * spacingX, 29.5 * spacingY + 1.1*letterHeight));
  lines.push(new InteractiveLine(51  *  spacingX, 29 * spacingY,  51  * spacingX, 29 * spacingY + letterHeight));
  lines.push(new InteractiveLine(52  *  spacingX, 28.8 *spacingY, 52  * spacingX, 28.8 * spacingY + letterHeight));
  lines.push(new InteractiveLine(53  *  spacingX, 28.7 * spacingY, 53  * spacingX, 28.7 * spacingY + letterHeight));
  lines.push(new InteractiveLine(54  *  spacingX, 28.5 * spacingY, 54  * spacingX, 28.5 * spacingY + letterHeight));
  lines.push(new InteractiveLine(55  *  spacingX, 28.7 * spacingY, 55  * spacingX, 28.7 * spacingY + letterHeight));
  lines.push(new InteractiveLine(56  *  spacingX, 29 * spacingY, 56  * spacingX, 29 * spacingY + letterHeight));
  lines.push(new InteractiveLine(57  *  spacingX, 29.5 * spacingY, 57  * spacingX, 29.5 * spacingY + letterHeight));
  lines.push(new InteractiveLine(58  *  spacingX, 30 * spacingY, 58  * spacingX, 30 * spacingY + 1.1* letterHeight));
  lines.push(new InteractiveLine(59  *  spacingX, 31 * spacingY, 59  * spacingX, 31 * spacingY + 1.2* letterHeight));
  lines.push(new InteractiveLine(60  *  spacingX, 32 * spacingY, 60  * spacingX, 32 * spacingY + 1.3* letterHeight));
  lines.push(new InteractiveLine(61  *  spacingX, 33 * spacingY, 61  * spacingX, 33 * spacingY + 1.5* letterHeight));
  lines.push(new InteractiveLine(62  *  spacingX, 34 * spacingY, 62  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(63  *  spacingX, 35 * spacingY, 63  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(64  *  spacingX, 36.5 * spacingY, 64  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(65  *  spacingX, 38.5 * spacingY, 65  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(66  *  spacingX, 41 * spacingY, 66  * spacingX, height -  13 * spacingY));

  // i
  lines.push(new InteractiveLine(71  *  spacingX, 35 * spacingY,  71  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(72  *  spacingX, 35 * spacingY,  72  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(73  *  spacingX, 35 * spacingY,  73  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(74  *  spacingX, 35 * spacingY,  74  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(75  *  spacingX, 35 * spacingY,  75  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(76  *  spacingX, 35 * spacingY,  76  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(71  *  spacingX, 25 * spacingY,  71  * spacingX, 25 * spacingY + letterHeight));
  lines.push(new InteractiveLine(72  *  spacingX, 25 * spacingY,  72  * spacingX, 25 * spacingY + letterHeight));
  lines.push(new InteractiveLine(73  *  spacingX, 25 * spacingY,  73  * spacingX, 25 * spacingY + letterHeight));
  lines.push(new InteractiveLine(74  *  spacingX, 25 * spacingY,  74  * spacingX, 25 * spacingY + letterHeight));
  lines.push(new InteractiveLine(75  *  spacingX, 25 * spacingY,  75  * spacingX, 25 * spacingY + letterHeight));
  lines.push(new InteractiveLine(76  *  spacingX, 25 * spacingY,  76  * spacingX, 25 * spacingY + letterHeight));
  
  // u 
  lines.push(new InteractiveLine(81  *  spacingX, 35 * spacingY,  81  * spacingX, height -  17 * spacingY));
  lines.push(new InteractiveLine(82  *  spacingX, 35 * spacingY,  82  * spacingX, height -  16 * spacingY));
  lines.push(new InteractiveLine(83  *  spacingX, 35 * spacingY,  83  * spacingX, height -  15 * spacingY));
  lines.push(new InteractiveLine(84  *  spacingX, 35 * spacingY,  84  * spacingX, height -  14.5 * spacingY));
  lines.push(new InteractiveLine(85  *  spacingX, 35 * spacingY,  85  * spacingX, height -  14 * spacingY));
  lines.push(new InteractiveLine(86  *  spacingX, height-13.5*spacingY-1.3*letterHeight  ,  86  * spacingX, height -  13.5 * spacingY));
  lines.push(new InteractiveLine(87  *  spacingX, height-13.2*spacingY-1.2*letterHeight  ,  87  * spacingX, height -  13.2 * spacingY));
  lines.push(new InteractiveLine(88  *  spacingX, height-13*spacingY-1.1*letterHeight  ,  88  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(89  *  spacingX, height-13*spacingY-1.1*letterHeight  ,  89  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(90  *  spacingX, height-13*spacingY-1*letterHeight  ,  90  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(91  *  spacingX, height-13*spacingY-1*letterHeight  ,  91  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(92  *  spacingX, height-13*spacingY-1*letterHeight  ,  92  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(93  *  spacingX, height-13*spacingY-1*letterHeight  ,  93  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(94  *  spacingX, height-13*spacingY-1*letterHeight  ,  94  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(95  *  spacingX, height-13*spacingY-1*letterHeight  ,  95  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(96  *  spacingX, height-13*spacingY-1.1*letterHeight  ,  96  * spacingX, height -  13 * spacingY));
  lines.push(new InteractiveLine(97  *  spacingX, height-13*spacingY-1.2*letterHeight  ,  97  * spacingX, height -  13.2 * spacingY));
  lines.push(new InteractiveLine(98  *  spacingX, height-13*spacingY-1.3*letterHeight  ,  98  * spacingX, height -  13.5 * spacingY));
  lines.push(new InteractiveLine(99  *  spacingX, height-13*spacingY-1.4*letterHeight  ,  99  * spacingX, height -  13.7 * spacingY));
  lines.push(new InteractiveLine(100  *  spacingX, 35 * spacingY,  100  * spacingX, height -  15 * spacingY));
  lines.push(new InteractiveLine(101  *  spacingX, 35 * spacingY,  101  * spacingX, height -  15.5 * spacingY));
  lines.push(new InteractiveLine(102  *  spacingX, 35 * spacingY,  102  * spacingX, height -  15 * spacingY));
  lines.push(new InteractiveLine(103  *  spacingX, 35 * spacingY,  103  * spacingX, height -  14.5 * spacingY));
  lines.push(new InteractiveLine(104  *  spacingX, 35 * spacingY,  104  * spacingX, height -  14 * spacingY));
  lines.push(new InteractiveLine(105  *  spacingX, height-13.5*spacingY-1.4*letterHeight,  105  * spacingX, height -  13.5 * spacingY));
  lines.push(new InteractiveLine(106  *  spacingX, height-13.3*spacingY-1.2*letterHeight,  106  * spacingX, height -  13.3 * spacingY));
  lines.push(new InteractiveLine(107  *  spacingX, height-13.2*spacingY-1.1*letterHeight,  107  * spacingX, height -  13.2 * spacingY));
  lines.push(new InteractiveLine(108  *  spacingX, height-13.1*spacingY-1*letterHeight,  108  * spacingX, height -  13.1 * spacingY));
  lines.push(new InteractiveLine(109  *  spacingX, height-13*spacingY-1*letterHeight,  109  * spacingX, height -  13 * spacingY));
}

function draw() {
  clear();

  for (let line of lines) {
    line.update();
  }
}

function mouseOut() {
  // 當滑鼠離開 canvas 區域時，強制讓所有線條停止拖曳並回彈
  for (let line of lines) {
    line.dragging = false;
  }
}
