// board 
let tileSize = 32
let rows = 16;
let columns = 16; 

let board; 
let boardwidth = tileSize * columns; //32 *16
let boardHeight = tileSize * rows; //32 *16
let context; 
const startOverlay = document.getElementById('startOverlay');
const startGameButton = document.getElementById('startGameButton');
const startGame = window.onload; 

//sound effects
let shootSound = new Audio("./laser-blast.mp3");
let explosionSound = new Audio("./explode.wav");
let backGroundMusic = new Audio('SpaceInvadersTheme.mp3');

//Ship

let shipWidth = tileSize*2;
let shipHeight = tileSize;
let shipX = tileSize * columns/2 - tileSize;
let shipY = tileSize * rows - tileSize*2; 

let ship = {
    x : shipX,
    y : shipY,
    width : shipWidth,
    height : shipHeight
}

let touchState = {
    active: false,
    startX: 0,
    currentX: 0,
    driftX: 0
};

let shipImg; 

let shipVelocityX = tileSize; // ship moves one tile at a time

// Aliens 

let alienArray = [];
let alienWidth = tileSize*2;
let alienHeight = tileSize; 
let alienX = tileSize;
let alienY = tileSize; 
let alienImg; 

let alienRows = 2; 
let alienColumns = 3;
let alienCount = 0; // number of aliens to defeat 
let alienVelocityX = 1; // alien movement speed 

//bullets or lazers 

let bulletArray = []; 
let bulletVelocityY = -10; // bullet moving speed

let score = 0;
let gameOver = false;


window.onload = function() {
    board = document.getElementById("board");
    board.width = boardwidth;
    board.height = boardHeight; 
    context = board.getContext("2d"); // used for drawing on the board

    // load images
    shipImg = new Image();
    shipImg.src = "./xwing.png";

    shipImg.onload = function() {
    context.drawImage(shipImg, ship.x, ship.y, ship.width, ship.height);
}

    alienImg = new Image(); 
    alienImg.src = "./moon-alien.png";
    createAliens(); 
// Start the game loop aka party starter
    requestAnimationFrame(update);
document.addEventListener("keydown", moveShip); 
document.addEventListener("keyup", shoot); // keyup is tapped then released while keydown is held down

board.addEventListener("touchstart", handleBoardTouchStart, { passive: false });
board.addEventListener("touchmove", handleTouchMove, { passive: false });
board.addEventListener("touchend", handleTouchEnd, { passive: false });
board.addEventListener("touchcancel", handleTouchEnd, { passive: false });

board.addEventListener("pointerdown", handleBoardPointerDown);
board.addEventListener("pointermove", handleTouchMove);
board.addEventListener("pointerup", handleTouchEnd);
board.addEventListener("pointerleave", handleTouchEnd);

startOverlay.style.display = 'flex';
board.style.display = 'block';
startGameButton.addEventListener('click', startGame);
}
    // Start game overlay with start button function 
    startGameButton.addEventListener('click', startGame);
    startGameButton.addEventListener('click', function() {
    console.log('Game Started!');
    startOverlay.style.display = 'none';
    board.style.display = 'block';
    gameInterval = setInterval(startGame, 1000); });

      //starts the play of background music 
    backGroundMusic.loop = true; 
    backGroundMusic.volume = 0.50; 
       // Listen for a user interaction aka 'click' to play the music
    document.addEventListener('click', function playAudioOnce() {
        backGroundMusic.play().catch(error => {
            // Handle cases where play() might still fail, e.g., if user has autoplay blocked globally
            console.error("Failed to play background music:", error);
        });
        // Remove the event listener after the first interaction to avoid playing multiple times
        document.removeEventListener('click', playAudioOnce);
    }, { once: true }); 

// function gameOverScreen() {
//     const gameOverScreen = document.getElementById('gameOverScreen');
//     gameOverScreen.style.display = 'flex';
//     document.getElementById('gameOverScreen').style.display = 'block';
//     document.getElementById('gameContainer').style.display = 'block';
//     console.log("Game Over!");
    


// Function to handle the "Play Again?" button restarting the game.
function restartGame() {
    
     restartButton = document.getElementById('restartButton');
         if (restartButton) {
             restartButton.addEventListener('click', restartGame);
         }
     // Add your game restart logic here
     document.getElementById('gameOverScreen').style.display = 'flex';
     document.getElementById('gameContainer').style.display = 'block';
      
     console.log("Game restarted!");
            // other game initialization logic
 
//    if (gameOver) {
    // gameOverScreen();
        // gameOver = true;
        // restart(); //restart game loop
        // return;
    }
// }

function handleTouchStart(event) {
   const point = event.touches ? event.touches[0] : event;
   touchState.active = true;
   touchState.startX = point.clientX;
   touchState.currentX = point.clientX;
   touchState.driftX = 0;
   event.preventDefault();
}

function handleBoardTouchStart(event) {
   handleTouchStart(event);
   shoot({ code: "Space", type: "touchstart" });
}

function handleBoardPointerDown(event) {
   if (event.pointerType !== "touch") return;
   handleTouchStart(event);
   shoot({ code: "Space", type: "pointerdown" });
}

function handleTouchMove(event) {
   if (!touchState.active) return;

   const point = event.touches ? event.touches[0] : event;
   const deltaX = point.clientX - touchState.startX;
   let nextShipX = ship.x + deltaX / 2;

   if (nextShipX < 0) nextShipX = 0;
   if (nextShipX + ship.width > board.width) nextShipX = board.width - ship.width;

   ship.x = nextShipX;
   touchState.currentX = point.clientX;
   touchState.driftX = deltaX / 2; // Adjust the divisor to control sensitivity
   touchState.startX = point.clientX;

   event.preventDefault();
}

function handleTouchEnd(event) {
   touchState.active = false;
   touchState.driftX *= 0.7;

   if (Math.abs(touchState.driftX) > 0.08) {
       let driftStep = touchState.driftX;
       let driftTimer = setInterval(() => {
           ship.x += driftStep;
           driftStep *= 0.08;

           if (ship.x < 0) ship.x = 0;
           if (ship.x + ship.width > board.width) ship.x = board.width - ship.width;

           if (Math.abs(driftStep) < 0.08) {
               clearInterval(driftTimer);
               touchState.driftX = 0;
           }
       }, 16);
   }

   if (event) event.preventDefault();
}
 
 
function update() {    
    requestAnimationFrame(update); // Call update again on the next frame

    if (gameOver) {

        document.getElementById('gameOverScreen').style.display = 'block';    
        gameOver = true;
        return;
    }

    context.clearRect(0, 0, board.width, board.height);

    //ship 
    context.drawImage(shipImg, ship.x, ship.y, ship.width, ship.height);

    //aliens
  for (let i = 0; i < alienArray.length; i++) {
    let alien = alienArray[i]; 
    if (alien.alive) {
        alien.x += alienVelocityX; 
       


        // if alien touches the borders
        if (alien.x + alien.width >= board.width || alien.x <= 0) {
            alienVelocityX *= -1; // reverse direction
             alien.x += alienVelocityX*2; 

            // move all aliens down by 1 row 
            for (let j = 0; j < alienArray.length; j++) {
                alienArray[j].y += alienHeight;
            }


        } 
        context.drawImage(alienImg, alien.x, alien.y, alien.width, alien.height)

        if (alien.y >= ship.y) {
            // gameOverScreen();
            gameOver = true;
            console.log("Game Over!");
            setTimeout(() => {
                location.reload(); // Reload the page to restart the game
            }, 6000); // Adjust the delay as needed (e.g., 3000 milliseconds = 3 seconds)
            // return;
        }
        
    }
  }





// bullets
  for(let i = 0; i < bulletArray.length; i++) {
    let bullet = bulletArray[i];
    bullet.y += bulletVelocityY; 
    context.fillStyle = "white";
    context.fillRect(bullet.x, bullet.y, bullet.width, bullet.height); 

// for bullet collision with aliens
    for (let j = 0; j < alienArray.length; j++) {
        let alien = alienArray[j]; 
        if (!bullet.used && alien.alive && detectCollision(bullet, alien)) {
            bullet.used = true;
            alien.alive = false; 
            alienCount--; 
            score += 100; 
          explosionSound.play(); 
          explosionSound.volume = 0.40;

        }
    }
  }
 
  // Clear bullets
  while(bulletArray.length > 0 && (bulletArray[0].used || bulletArray[0].y < 0)) {
    bulletArray.shift(); // removes the 1st element of the array 
  }

  //next level 
  if (alienCount == 0) {
//increase the number of aliens in columns & rows by 1 
    alienColumns = Math.min(alienColumns + 1, columns/2 -2); //cap at 16/2 -2 = 6 
    alienRows = Math.min(alienRows + 1, rows-4); //cap at 16-4 =12 
    alienVelocityX += 0.2; //increase the alien movement speed
    alienArray = []; // reset the alien array
    bulletArray = []; // reset the bullet array
    createAliens(); 
  }

  //score

context.fillStyle = "rgb(233, 241, 9)";
context.font="1.5em gameFont"; 
context.src = "url('game-font.otf')";
context.fillText(score, 5, 20);
 if (gameOver) {
        context.fillText(String('Game Over'), 
        board.width/2 - context.measureText("Resets Shortly.").width/2,
        board.height/2);
    }
    
}


function moveShip(e) {
if (gameOver) {
  
    return;
}


    if(e.code == "ArrowLeft" && ship.x - shipVelocityX >=0) {
        ship.x -= shipVelocityX; // move left 1 tile
    }
    else if (e.code == "ArrowRight" && ship.x + shipVelocityX + ship.width <= board.width) {
        ship.x += shipVelocityX; // move right 1 tile 
    }
}

function createAliens() {
    for(let c = 0; c < alienColumns; c++) {
        for (let r = 0; r< alienRows; r++) {
            let alien = {
                img : alienImg,
                x : alienX + c*alienWidth,
                y : alienY = r*alienHeight, 
                width : alienWidth,
                height : alienHeight, 
                alive : true
            }

            alienArray.push(alien);
        }
    }

   alienCount = alienArray.length;
}

function fireBullet() {
   if (gameOver) {
       return;
   }

   let bullet = {
       x : ship.x + shipWidth*15/32,
       y : ship.y, 
       width : tileSize/10,
       height : tileSize/2,
       used: false
   }
   bulletArray.push(bullet);
   shootSound.play();
   shootSound.volume = 0.35;
}

function shoot(e) {
 
if (gameOver) {
    // gameOver = true;
return; 
}
 
 if (e.code == "Space" || e.type == "touchstart" || e.type == "pointerdown"){
    fireBullet();
 }
}

function detectCollision(a,b) {
    return a.x < b.x + b.width &&  //a's top left corner doesn't reach b's top right corner
    a.x + a.width > b.x &&  // a's top right corener passes b's top left corner
    a.y < b.y + b.height &&  // a's top left corner doesn't reach b's bottom left corner
    a.y + a.height > b.y;  // a's bottom left corner passes b's top left corner 
}
