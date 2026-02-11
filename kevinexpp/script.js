const face = document.getElementById('face');
const yes = document.getElementById('yes');
const no = document.getElementById('no');
const resp = document.getElementById('response');
const buttons = document.querySelector('.buttons');
const card = document.querySelector('.card');
const photoModal = document.getElementById('photoModal');
const photoImg = document.getElementById('photoImg');
const photoTitle = document.getElementById('photoTitle');
const photoText = document.getElementById('photoText');
const closeBtn = document.getElementById('closeBtn');


// Customizable responses (user supplied)
const yesResponse = '“I knew it you’d say yes! Can’t wait to see you!”';
const noResponse = '';

// dodge state
let dodgeCount = 0;
let moving = false;
let lastDodgeTime = 0;
const dodgeCooldown = 200; // ms between dodges
const dodgeThreshold = 120; // pixels to trigger dodge

const loveSVG = `
<svg class="face-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="loving face">
  <circle cx="60" cy="60" r="56" fill="#fff0f6" stroke="#ffbfdc" stroke-width="3" />
  <g fill="#ff2d72">
    <path d="M38 44c-5-6-12-2-12 3c0 7 9 12 12 16c3-4 12-9 12-16c0-5-7-9-12-3z" />
    <path d="M82 44c5-6 12-2 12 3c0 7-9 12-12 16c-3-4-12-9-12-16c0-5 7-9 12-3z" />
  </g>
  <path d="M40 74c8 12 32 12 40 0" stroke="#ff2d72" stroke-width="5" stroke-linecap="round" fill="none" />
</svg>`;

const sadSVG = `
<svg class="face-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="sad face">
  <circle cx="60" cy="60" r="56" fill="#fff8f9" stroke="#ffd6e8" stroke-width="3" />
  <g fill="#ff6b8f">
    <ellipse cx="40" cy="48" rx="8" ry="6" />
    <ellipse cx="80" cy="48" rx="8" ry="6" />
  </g>
  <path d="M44 82c6-8 30-8 36 0" stroke="#c06" stroke-width="4" stroke-linecap="round" fill="none" transform="translate(0,-6)"/>
</svg>`;

// Initialize NO button position inside buttons container
function initializeNoButton() {
  const contRect = buttons.getBoundingClientRect();
  const btnRect = no.getBoundingClientRect();
  const btnW = btnRect.width;
  const btnH = btnRect.height;
  
  // Position NO button at bottom-right inside buttons container
  no.style.left = (contRect.width - btnW - 10) + 'px';
  no.style.top = (contRect.height - btnH - 10) + 'px';
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeNoButton);
} else {
  initializeNoButton();
}

yes.addEventListener('click', ()=>{
  resp.textContent = yesResponse;
  face.classList.remove('shake');
  face.classList.add('face-love');
  showHeart();
  yes.disabled = true; no.disabled = true;
  
  // Show photo modal after 0.5 seconds
  setTimeout(()=>{
    photoImg.src = 'a3837281-f4df-4a62-ba6b-fe2628d9d377.jpg';
    photoTitle.textContent = 'Hello my valentine cutie patootie';
    photoText.textContent = 'Where would you want to go?';
    photoModal.classList.add('show');
  }, 500);
});

function dodgeNo() {
  // dodge behavior: alternate between horizontal and vertical moves
  if (moving || Date.now() - lastDodgeTime < dodgeCooldown) return;
  lastDodgeTime = Date.now();
  dodgeCount++;
  moving = true;

  const contRect = buttons.getBoundingClientRect();
  const btnRect = no.getBoundingClientRect();
  const btnW = btnRect.width;
  const btnH = btnRect.height;
  
  // Get the relative position of buttons container
  const containerLeft = contRect.left;
  const containerTop = contRect.top;

  // Calculate current position of NO button relative to container
  const currentNoLeft = btnRect.left - containerLeft;
  const currentNoTop = btnRect.top - containerTop;

  const yesRect = yes.getBoundingClientRect();
  const yesLeft = yesRect.left - containerLeft;
  const yesTop = yesRect.top - containerTop;
  
  const maxLeft = Math.max(0, contRect.width - btnW - 10);
  const maxTop = Math.max(0, contRect.height - btnH - 10);

  let left, top;
  function overlaps(l1,t1,w1,h1, l2,t2,w2,h2, pad=8){
    return !(l1 + w1 + pad < l2 || l2 + w2 + pad < l1 || t1 + h1 + pad < t2 || t2 + h2 + pad < t1);
  }

  const axis = dodgeCount % 2 === 1 ? 'horizontal' : 'vertical';
  const centerY = Math.round((contRect.height - btnH) / 2);
  const centerX = Math.round((contRect.width - btnW) / 2);

  let attempts = 0;
  const maxAttempts = 12;
  while (attempts < maxAttempts){
    attempts++;
    if (axis === 'horizontal'){
      left = Math.round(Math.random() * maxLeft);
      top = centerY;
    } else {
      left = centerX;
      top = Math.round(Math.random() * maxTop);
    }
    if (!overlaps(left, top, btnW, btnH, yesLeft, yesTop, yesRect.width, yesRect.height)) break;
  }

  // if all attempts failed, place No away from Yes
  if (overlaps(left, top, btnW, btnH, yesLeft, yesTop, yesRect.width, yesRect.height)){
    if (axis === 'horizontal'){
      if (yesLeft < contRect.width / 2){
        left = Math.min(maxLeft, Math.round(yesLeft + yesRect.width + 8));
      } else {
        left = Math.max(0, Math.round(yesLeft - btnW - 8));
      }
      top = centerY;
    } else {
      if (yesTop < contRect.height / 2){
        top = Math.min(maxTop, Math.round(yesTop + yesRect.height + 8));
      } else {
        top = Math.max(0, Math.round(yesTop - btnH - 8));
      }
      left = centerX;
    }
  }

  no.style.left = left + 'px';
  no.style.top = top + 'px';

  setTimeout(()=>{ moving = false; }, 260);
}

closeBtn.addEventListener('click', ()=>{
  photoModal.classList.remove('show');
  location.reload();
});

no.addEventListener('click', (e)=>{
  e.preventDefault();
});

// Dodge when cursor gets close to No button
document.addEventListener('mousemove', (e) => {
  const noRect = no.getBoundingClientRect();
  const noCenterX = noRect.left + noRect.width / 2;
  const noCenterY = noRect.top + noRect.height / 2;
  
  const cursorX = e.clientX;
  const cursorY = e.clientY;
  
  // Calculate distance from cursor to button center
  const distance = Math.sqrt(
    Math.pow(cursorX - noCenterX, 2) + Math.pow(cursorY - noCenterY, 2)
  );
  
  // Trigger dodge if cursor is within threshold
  if (distance < dodgeThreshold) {
    dodgeNo();
  }
});

// helper: add heart element and animate
function showHeart(){
  const heart = document.createElement('div');
  heart.className = 'heart';
  heart.innerHTML = `
    <svg viewBox="0 0 32 29.6" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path fill="#ff2d72" d="M23.6 0c-2.9 0-5.4 1.6-6.6 4C15.8 1.6 13.3 0 10.4 0 4.7 0 0 4.7 0 10.4c0 6.6 6.1 11.7 15.3 18.9l1.1.8 1.1-.8C26 22.1 32 17 32 10.4 32 4.7 27.3 0 21.6 0z"/>
    </svg>`;
  card.appendChild(heart);
  // trigger show
  requestAnimationFrame(()=> heart.classList.add('show'));
  // auto remove after a bit
  setTimeout(()=>{
    heart.classList.remove('show');
    setTimeout(()=> heart.remove(), 500);
  }, 2500);
}
