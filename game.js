// ===== ระบบหน้าหลัก Title Screen & เพลงประกอบ =====
let selectedChar = 'guardian';
let selectedStage = 'scifi';
let titleBgm = null;
let battleBgm = null;

function playBattleBgm() {
    if (!battleBgm) {
        battleBgm = new Audio('bgm_battle.mp3');
        battleBgm.loop = true;
        battleBgm.volume = 0.4;
    }
    battleBgm.currentTime = 0;
    battleBgm.play().catch(() => {});
}

function stopBattleBgm() {
    if (battleBgm) {
        battleBgm.pause();
        battleBgm.currentTime = 0;
    }
}


function initTitleParticles() {
    const box = document.getElementById('title-particles');
    if (!box) return;
    box.innerHTML = '';
    for (let i = 0; i < 28; i++) {
        const d = document.createElement('div');
        d.className = 't-spark' + (i % 2 === 0 ? '' : ' pink');
        d.style.left = (Math.random() * 100) + '%';
        d.style.setProperty('--drift-x', ((Math.random() - 0.5) * 70) + 'px');
        d.style.animationDuration = (3.8 + Math.random() * 4.5) + 's';
        d.style.animationDelay = (Math.random() * 5) + 's';
        box.appendChild(d);
    }
}

function playTitleBgm() {
    if (!titleBgm) {
        titleBgm = new Audio('bgm_title.mp3');
        titleBgm.loop = true;
        titleBgm.volume = 0.45;
    }
    titleBgm.play().catch(() => {});
}

function startTitleToSelect() {
    initAudio();
    if (typeof sfx !== 'undefined' && sfx.cutin) sfx.cutin();
    playTitleBgm();

    document.getElementById('title-screen').classList.add('hide');
    document.getElementById('menu-screen').classList.remove('hide');
    document.getElementById('step-char-select').classList.remove('hide');
    document.getElementById('step-stage-select').classList.add('hide');
}

function backToTitle() {
    document.getElementById('menu-screen').classList.add('hide');
    document.getElementById('title-screen').classList.remove('hide');
}

function goToStepStage() {
    if (typeof sfx !== 'undefined' && sfx.block) sfx.block();
    document.getElementById('step-char-select').classList.add('hide');
    document.getElementById('step-stage-select').classList.remove('hide');
}

function backToStepChar() {
    if (typeof sfx !== 'undefined' && sfx.block) sfx.block();
    document.getElementById('step-stage-select').classList.add('hide');
    document.getElementById('step-char-select').classList.remove('hide');
}

function selectChar(charName) {
    selectedChar = charName;
    document.getElementById('pick-guardian').classList.toggle('active', charName === 'guardian');
    document.getElementById('pick-saber').classList.toggle('active', charName === 'saber');
}

function selectStage(stageName) {
    selectedStage = stageName;
    currentBg = stageName;
    document.getElementById('stage-scifi').classList.toggle('active', stageName === 'scifi');
    document.getElementById('stage-apoc').classList.toggle('active', stageName === 'apoc');
}

function startMatch() {
    initAudio();
    if (titleBgm) {
        titleBgm.pause();
        titleBgm.currentTime = 0;
    }
    playBattleBgm();
    document.getElementById('title-screen').classList.add('hide');
    document.getElementById('menu-screen').classList.add('hide');
    resetGame();
}

function openMenu() {
    stopBattleBgm();
    playTitleBgm();
    document.getElementById('menu-screen').classList.remove('hide');
    document.getElementById('step-char-select').classList.remove('hide');
    document.getElementById('step-stage-select').classList.add('hide');
    document.getElementById('ko-overlay').classList.remove('show');
    gameOver = true;
}

// ===== คัตซีนอัลติเมท =====
let cutinTimer = 0;
function triggerUltCutIn(isGuardian, onFinish) {
    sfx.cutin();
    const ov = document.getElementById('ult-cutin');
    const strip = document.getElementById('cutin-strip');
    const nameEl = document.getElementById('cutin-name');
    const moveEl = document.getElementById('cutin-move');
    const pCanvas = document.getElementById('cutin-portrait');
    const pCtx = pCanvas.getContext('2d');
    pCtx.clearRect(0, 0, 128, 128);
    pCtx.imageSmoothingEnabled = false;

    const src = isGuardian ? spriteCanvases.p : spriteCanvases.e;
    if (src) {
        const sw = src.width / 7, sh = src.height / 7;
        pCtx.drawImage(src, 0, 0, sw, sh, 0, 0, 128, 128);
    } else {
        pCtx.fillStyle = isGuardian ? '#00d2ff' : '#ff3366';
        pCtx.fillRect(28, 28, 72, 72);
    }

    strip.className = 'cutin-strip ' + (isGuardian ? 'guardian' : 'saber');
    nameEl.textContent = isGuardian ? 'GUARDIAN' : 'SABER';
    moveEl.textContent = isGuardian ? 'SOLAR CANNON!' : 'RUSH BLADE!';
    moveEl.style.color = isGuardian ? '#ffff88' : '#ff7799';

    ov.classList.remove('show');
    void ov.offsetWidth;
    ov.classList.add('show');
    cutinTimer = 50;

    setTimeout(() => {
        ov.classList.remove('show');
        if (onFinish) onFinish();
    }, 820);
}

// ===== ระบบเกมหลัก =====
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
let W = window.innerWidth, H = window.innerHeight;
let groundY = H - 54;
let minX = 110, maxX = W - 150;

function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W; canvas.height = H;
    ctx.imageSmoothingEnabled = false;
    groundY = H - Math.round(H * 0.16);
    minX = Math.max(95, Math.round(W * 0.14));
    maxX = Math.min(W - 110, Math.round(W * 0.80));
    if (p) p.y = Math.min(p.y, groundY);
    if (e) e.y = Math.min(e.y, groundY);
}
window.addEventListener('resize', resize);

let shake = 0, hitstop = 0, frameCount = 0, gameOver = true;
let bullets = [], particles = [], popups = [], slashes = [];
let activeBeam = null, saberUlt = null;
const keys = { left: false, right: false, guard: false };

let p = makeFighter(true);
let e = makeFighter(false);
resize();

function resetGame() {
    p = makeFighter(true);
    e = makeFighter(false);
    p.char = selectedChar;
    e.char = selectedChar === 'guardian' ? 'saber' : 'guardian';
    document.body.classList.toggle('char-saber', p.char === 'saber');

    p.jumpCount = 0;
    e.jumpCount = 0;
    bullets = []; particles = []; popups = []; slashes = [];
    activeBeam = null; saberUlt = null; cutinTimer = 0;
    gameOver = false;
    document.getElementById('ko-overlay').classList.remove('show');
    document.getElementById('ult-cutin').classList.remove('show');

    // อัปเดตชื่อและป้ายสกิลตามตัวละครที่เลือก
    const pName = document.getElementById('p-name-hud');
    const eName = document.getElementById('e-name-hud');
    if (p.char === 'saber') {
        pName.textContent = 'SABER'; pName.style.color = '#ff3366';
        eName.textContent = 'GUARDIAN (AI)'; eName.style.color = '#00d2ff';
        document.getElementById('label-s1').textContent = 'IAI SLASH';
        document.getElementById('cost-s1').textContent = '-30';
        document.getElementById('label-s2').textContent = 'SHADOW';
        document.getElementById('cost-s2').textContent = '-15';
        document.getElementById('label-guard').textContent = 'PARRY';
        document.getElementById('label-ult').textContent = 'RUSH';
    } else {
        pName.textContent = 'GUARDIAN'; pName.style.color = '#00d2ff';
        eName.textContent = 'SABER (AI)'; eName.style.color = '#ff3366';
        document.getElementById('label-s1').textContent = 'DASH';
        document.getElementById('cost-s1').textContent = '-10';
        document.getElementById('label-s2').textContent = 'BUFF x3';
        document.getElementById('cost-s2').textContent = '-30';
        document.getElementById('label-guard').textContent = 'กัน';
        document.getElementById('label-ult').textContent = 'LASER';
    }

    setStatus(`FIGHT! คุณเล่น ${p.char.toUpperCase()} • สกิล 3 ครั้ง = ULT พร้อม!`);
    updateHUD();
}

function showKO(playerWon) {
    sfx.ko();
    const ov = document.getElementById('ko-overlay');
    const sub = document.getElementById('ko-sub');
    const winnerChar = playerWon ? p.char : e.char;
    sub.textContent = winnerChar === 'guardian' ? 'GUARDIAN WINS' : 'SABER WINS';
    sub.style.color = winnerChar === 'guardian' ? '#00d2ff' : '#ff3366';
    ov.classList.remove('show');
    void ov.offsetWidth;
    ov.classList.add('show');
}

function setStatus(txt) {
    document.getElementById('status-toast').textContent = txt;
}

function updateHUD() {
    document.getElementById('p-hp-fill').style.width = (p.hp / p.maxHp * 100) + '%';
    document.getElementById('e-hp-fill').style.width = (e.hp / e.maxHp * 100) + '%';
    document.getElementById('p-hp-txt').textContent = Math.max(0, Math.round(p.hp));
    document.getElementById('e-hp-txt').textContent = Math.max(0, Math.round(e.hp));

    document.getElementById('p-sta-fill').style.width = (p.stamina / p.maxStamina * 100) + '%';
    document.getElementById('e-sta-fill').style.width = (e.stamina / e.maxStamina * 100) + '%';
    document.getElementById('p-sta-txt').textContent = 'STA ' + p.stamina.toFixed(1);
    document.getElementById('e-sta-txt').textContent = 'STA ' + e.stamina.toFixed(1);

    const pDots = document.getElementById('p-stacks').querySelectorAll('.dot');
    for (let i = 0; i < 3; i++) pDots[i].className = i < p.stacks ? 'dot on' : 'dot';

    const eDots = document.getElementById('e-stacks').querySelectorAll('.dot');
    for (let i = 0; i < 3; i++) eDots[i].className = i < e.stacks ? 'dot on' : 'dot';

    const ultBtn = document.getElementById('btn-ult');
    if (p.stacks >= 3 && p.cdUlt <= 0) ultBtn.classList.add('ready');
    else ultBtn.classList.remove('ready');

    const atkBtn = document.getElementById('btn-atk');
    const ammoBadge = document.getElementById('ammo-badge');
    const atkLabel = document.getElementById('atk-label');
    if (p.char === 'saber') {
        atkBtn.classList.remove('buffed');
        ammoBadge.style.display = 'none';
        atkLabel.textContent = 'ฟัน (10)';
        atkLabel.style.color = '#ff3366';
    } else if (p.buffAmmo > 0) {
        atkBtn.classList.add('buffed');
        ammoBadge.style.display = 'block';
        ammoBadge.textContent = p.buffAmmo;
        atkLabel.textContent = 'ยิง (20)';
        atkLabel.style.color = '#ffcc00';
    } else {
        atkBtn.classList.remove('buffed');
        ammoBadge.style.display = 'none';
        atkLabel.textContent = 'ยิง (8)';
        atkLabel.style.color = '#00d2ff';
    }
}

function updateCooldownUI() {
    const c1 = document.getElementById('cd-s1');
    const c2 = document.getElementById('cd-s2');
    const cu = document.getElementById('cd-ult');
    if (p.cdS1 > 0) { c1.style.display = 'flex'; c1.textContent = (p.cdS1 / 60).toFixed(1); }
    else c1.style.display = 'none';
    if (p.cdS2 > 0) { c2.style.display = 'flex'; c2.textContent = (p.cdS2 / 60).toFixed(1); }
    else c2.style.display = 'none';
    if (p.cdUlt > 0) { cu.style.display = 'flex'; cu.textContent = (p.cdUlt / 60).toFixed(1); }
    else cu.style.display = 'none';
}

function bindHold(id, onDown, onUp) {
    const el = document.getElementById(id);
    const start = (ev) => { ev.preventDefault(); initAudio(); el.classList.add('pressed'); onDown(); };
    const end = (ev) => { ev.preventDefault(); el.classList.remove('pressed'); if (onUp) onUp(); };
    el.addEventListener('touchstart', start, { passive: false });
    el.addEventListener('touchend', end, { passive: false });
    el.addEventListener('touchcancel', end, { passive: false });
    el.addEventListener('mousedown', start);
    el.addEventListener('mouseup', end);
    el.addEventListener('mouseleave', end);
}

bindHold('btn-left', () => keys.left = true, () => keys.left = false);
bindHold('btn-right', () => keys.right = true, () => keys.right = false);
bindHold('btn-guard', () => keys.guard = true, () => keys.guard = false);
bindHold('btn-jump', () => {
    if (!gameOver && cutinTimer <= 0 && p.state !== 'dead') {
        if (p.y >= groundY - 2) p.jumpCount = 0;
        if (p.jumpCount < 2) {
            p.vy = p.jumpCount === 0 ? -10.2 : -9.4;
            p.state = 'jump';
            p.jumpCount++;
            sfx.jump();
            spawnBurst(p.x, p.y, p.jumpCount === 2 ? '#38bdf8' : '#94a3b8', 7);
        }
    }
});
bindHold('btn-atk', playerAttack);
bindHold('btn-s1', playerSkill1);
bindHold('btn-s2', playerSkill2);
bindHold('btn-ult', playerUlt);

function playerAttack() {
    if (gameOver || cutinTimer > 0 || p.state === 'dead' || p.stateTimer > 0) return;
    p.facing = e.x >= p.x ? 1 : -1;

    if (p.char === 'saber') {
        p.state = 'atk';
        p.stateTimer = 16;
        p.vx = p.facing * 3.5;
        sfx.slash();
        slashes.push({ x: p.x + p.facing * 38, y: p.y - 34, dir: p.facing, life: 14, maxLife: 14, big: false });
        if (Math.abs(e.x - p.x) < 115 && Math.abs(e.y - p.y) < 70) {
            applyDamage(e, 10, p.facing, false);
        }
        spawnBurst(p.x + p.facing * 38, p.y - 34, '#ff1e56', 6);
        updateHUD();
        return;
    }

    const isBuff = p.buffAmmo > 0;
    p.state = 'atk';
    p.stateTimer = isBuff ? 14 : 26;
    p.vx = p.facing * 1.5;

    const dmg = isBuff ? 20 : 8;
    if (isBuff) p.buffAmmo--;
    sfx.shoot(isBuff);

    bullets.push({
        x: p.x + p.facing * 26, y: p.y - 34,
        vx: p.facing * (isBuff ? 14 : 11.5), vy: 0,
        owner: 'p', dmg,
        color: isBuff ? '#ff7700' : '#00d2ff',
        size: isBuff ? 13 : 8, life: 70
    });
    spawnBurst(p.x + p.facing * 26, p.y - 34, isBuff ? '#ffcc00' : '#00d2ff', isBuff ? 10 : 5);
    updateHUD();
}

function playerSkill1() {
    if (gameOver || cutinTimer > 0 || p.state === 'dead' || p.cdS1 > 0) return;
    if (p.char === 'saber') {
        if (p.stamina < 30) { setStatus('Stamina ไม่พอ! (ต้องใช้ 30)'); return; }
        p.stamina -= 30;
        p.cdS1 = 120;
        p.stacks = Math.min(3, p.stacks + 1);
        p.facing = e.x >= p.x ? 1 : -1;
        p.state = 's1'; p.stateTimer = 22; p.vx = p.facing * 14;
        sfx.slash();
        slashes.push({ x: e.x, y: e.y - 34, dir: p.facing, life: 22, maxLife: 22, big: true });
        if (Math.abs(e.x - p.x) < 190) applyDamage(e, 16, p.facing, false);
        spawnBurst(p.x, p.y - 30, '#090308', 10);
        spawnBurst(e.x, e.y - 34, '#ff1e56', 10);
        setStatus(`IAI SLASH! (-30 STA) • Stack ${p.stacks}/3`);
        updateHUD();
        return;
    }

    if (p.stamina < 10) { setStatus('Stamina ไม่พอ! (ต้องใช้ 10)'); return; }
    p.stamina -= 10;
    p.facing = e.x >= p.x ? 1 : -1;
    p.cdS1 = 120;
    p.state = 's1'; p.stateTimer = 16;
    p.vx = p.facing * 6.5;
    p.vy = -1.4;
    sfx.dash(); setStatus('DASH (-10 STA • CD 2s)');
    spawnBurst(p.x, p.y - 28, '#00d2ff', 8);
    updateHUD();
}

function playerSkill2() {
    if (gameOver || cutinTimer > 0 || p.state === 'dead' || p.cdS2 > 0) return;
    if (p.char === 'saber') {
        if (p.stamina < 15) { setStatus('Stamina ไม่พอ! (ต้องใช้ 15)'); return; }
        p.stamina -= 15;
        p.cdS2 = 100;
        p.stacks = Math.min(3, p.stacks + 1);
        p.facing = e.x >= p.x ? 1 : -1;
        p.state = 's2'; p.stateTimer = 14;
        p.vx = p.facing * 8.5;
        p.vy = -1.2;
        sfx.dash();
        spawnBurst(p.x, p.y - 30, '#ff3366', 12);
        setStatus(`SHADOW DASH! (-15 STA) • Stack ${p.stacks}/3`);
        updateHUD();
        return;
    }

    if (p.stamina < 30) { setStatus('Stamina ไม่พอ! (ต้องใช้ 30)'); return; }
    p.stamina -= 30;
    p.buffAmmo = 3;
    p.stacks = Math.min(3, p.stacks + 1);
    p.cdS2 = 120;
    p.state = 's2'; p.stateTimer = 18;
    sfx.buff();
    setStatus(`OVERCHARGE! ปืนดาเมจ 20 (3 นัด) • Stack ${p.stacks}/3`);
    spawnBurst(p.x, p.y - 34, '#ffcc00', 16);
    updateHUD();
}

function playerUlt() {
    if (gameOver || cutinTimer > 0 || p.state === 'dead') return;
    if (p.cdUlt > 0) { setStatus(`อัลติกำลังคูลดาวน์ ${(p.cdUlt/60).toFixed(1)}s`); return; }
    if (p.stacks < 3) { setStatus(`ต้องใช้สกิลอีก ${3 - p.stacks} ครั้งเพื่อปลด ULT!`); return; }
    p.stacks = 0;
    p.cdUlt = 360;
    p.facing = e.x >= p.x ? 1 : -1;
    updateHUD();

    if (p.char === 'saber') {
        triggerUltCutIn(false, () => {
            if (gameOver) return;
            p.facing = e.x >= p.x ? 1 : -1;
            p.x = Math.max(minX, Math.min(maxX, e.x - p.facing * 42));
            p.y = e.y; p.state = 'ult'; p.stateTimer = 70;
            saberUlt = { owner: 'p', timer: 60, slashTick: 0, hitsLeft: 6, retreatDir: -p.facing };
            setStatus('★ SABER ULT: RUSH BLADE! ★');
            shake = 10;
        });
        return;
    }

    triggerUltCutIn(true, () => {
        if (gameOver) return;
        p.state = 'ult'; p.stateTimer = 55; p.vx = -p.facing * 1.5;
        shake = 14; sfx.laser();
        setStatus('★ SOLAR CANNON LASER!! ★');
        activeBeam = { owner: 'p', x: p.x + p.facing * 24, y: p.y - 34, dir: p.facing, life: 52, maxLife: 52, hitTick: 0 };
        spawnBurst(p.x + p.facing * 24, p.y - 34, '#ffcc00', 22);
    });
}

function startSaberSlash() {
    if (e.stamina < 30 || e.cdS1 > 0) return;
    e.stamina -= 30;
    e.cdS1 = 120;
    e.stacks = Math.min(3, e.stacks + 1);
    e.facing = p.x >= e.x ? 1 : -1;
    e.state = 's1'; e.stateTimer = 26; e.vx = e.facing * 15; e.aiTimer = 85;
    sfx.slash();
    slashes.push({ x: p.x, y: p.y - 34, dir: e.facing, life: 24, maxLife: 24, big: true });
    if (Math.abs(e.x - p.x) < 190) applyDamage(p, 16, e.facing, false);
    spawnBurst(e.x, e.y - 30, '#090308', 10);
    spawnBurst(p.x, p.y - 34, '#ff1e56', 8);
    updateHUD();
}

function startSaberUlt() {
    if (e.cdUlt > 0) return;
    e.stacks = 0;
    e.cdUlt = 360;
    updateHUD();
    triggerUltCutIn(false, () => {
        if (gameOver) return;
        e.facing = p.x >= e.x ? 1 : -1;
        e.x = Math.max(minX, Math.min(maxX, p.x - e.facing * 42));
        e.y = p.y; e.state = 'ult'; e.stateTimer = 70;
        saberUlt = { owner: 'e', timer: 60, slashTick: 0, hitsLeft: 6, retreatDir: -e.facing };
        setStatus('⚠ SABER ULT: RUSH BLADE!');
        shake = 10;
    });
}

function updateBot() {
    if (gameOver || cutinTimer > 0 || e.state === 'dead') return;

    if (saberUlt) {
        const atk = saberUlt.owner === 'p' ? p : e;
        const def = saberUlt.owner === 'p' ? e : p;
        saberUlt.timer--; saberUlt.slashTick++;
        atk.x = Math.max(minX, Math.min(maxX, def.x - atk.facing * 38));
        if (saberUlt.slashTick >= 10 && saberUlt.hitsLeft > 0) {
            saberUlt.slashTick = 0; saberUlt.hitsLeft--; sfx.slash();
            slashes.push({
                x: def.x + (Math.random() - 0.5) * 18,
                y: def.y - 34 + (Math.random() - 0.5) * 20,
                dir: Math.random() < 0.5 ? 1 : -1,
                life: 18, maxLife: 18, big: true
            });
            applyDamage(def, 5, atk.facing, true);
        }
        if (saberUlt.timer <= 0 || saberUlt.hitsLeft <= 0) {
            atk.vx = saberUlt.retreatDir * 10; atk.vy = -2.5;
            atk.state = 's1'; atk.stateTimer = 18;
            if (atk === e) e.aiTimer = 85;
            saberUlt = null;
        }
        return;
    }

    const dist = e.x - p.x;
    const absD = Math.abs(dist);
    e.facing = dist >= 0 ? -1 : 1;

    e.aiTimer--;
    if (e.aiTimer <= 0 && e.stateTimer <= 0) {
        if (e.char === 'guardian') {
            const r = Math.random();
            if (absD < 100 && r < 0.35) { e.aiAction = 'retreat'; e.aiTimer = 45; }
            else if (r < 0.7) {
                e.state = 'atk'; e.stateTimer = 28; e.aiTimer = 45;
                sfx.shoot(false);
                bullets.push({
                    x: e.x + e.facing * 26, y: e.y - 34,
                    vx: e.facing * 11, vy: 0,
                    owner: 'e', dmg: 8, color: '#00d2ff', size: 8, life: 70
                });
                spawnBurst(e.x + e.facing * 26, e.y - 34, '#00d2ff', 5);
                return;
            } else { e.aiAction = 'guard'; e.aiTimer = 40; }
        } else {
            if (e.stacks >= 3 && e.cdUlt <= 0 && Math.random() < 0.85) { startSaberUlt(); return; }
            const r = Math.random();
            if (absD < 120 && r < 0.28) { e.aiAction = 'guard'; e.aiTimer = 60; }
            else if (e.stamina >= 30 && e.cdS1 <= 0 && r < 0.62) { startSaberSlash(); return; }
            else if (absD > 160) { e.aiAction = 'approach'; e.aiTimer = 60; }
            else { e.aiAction = 'retreat'; e.aiTimer = 45; }
        }
    }

    if (e.stateTimer <= 0) {
        if (e.aiAction === 'approach') { e.vx = e.facing * 2.1; e.state = 'run'; }
        else if (e.aiAction === 'retreat') { e.vx = -e.facing * 1.8; e.state = 'run'; }
        else if (e.aiAction === 'guard') { e.vx *= 0.6; e.state = 'guard'; }
        else { e.vx *= 0.75; e.state = 'idle'; }
    }
}

function applyDamage(target, dmg, dir, isUlt) {
    if (gameOver || target.state === 'dead') return;
    const isGuarding = target.state === 'guard';
    const finalDmg = isGuarding ? Math.max(1, Math.round(dmg * 0.25)) : dmg;
    target.hp = Math.max(0, target.hp - finalDmg);
    target.flash = 6;
    target.vx = dir * (isGuarding ? 1.5 : (isUlt ? 3.5 : 4.2));
    if (!isGuarding && !isUlt && target.y >= groundY - 2) target.vy = -1.8;
    if (!isGuarding && !isUlt) { target.state = 'hurt'; target.stateTimer = 10; }

    if (isGuarding) sfx.block(); else sfx.hit();

    hitstop = isUlt ? 1 : 2;
    shake = isUlt ? 6 : (isGuarding ? 2 : 5);
    popups.push({
        x: target.x + (Math.random() - 0.5) * 14, y: target.y - 68,
        txt: isGuarding ? `BLOCK ${finalDmg}` : `-${finalDmg}`,
        color: isGuarding ? '#00ff88' : (isUlt ? '#ffcc00' : '#fff'),
        life: 36
    });
    spawnBurst(target.x, target.y - 34, isGuarding ? '#00ff88' : '#ff3366', isUlt ? 10 : 7);
    updateHUD();

    if (target.hp <= 0) {
        gameOver = true; activeBeam = null; saberUlt = null;
        target.state = 'dead'; target.stateTimer = 99999;
        target.vx = dir * 2.5; target.vy = -3.2;
        hitstop = 10; shake = 18; bullets = [];
        const winChar = target === e ? p.char : e.char;
        setStatus(`K.O.! ${winChar.toUpperCase()} VICTORY!`);
        spawnBurst(target.x, target.y - 30, '#ffcc00', 30);
        setTimeout(() => showKO(target === e), 350);
    }
}

function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 7,
            vy: (Math.random() - 0.5) * 7 - 1,
            size: Math.random() * 5 + 2,
            color, life: 16 + Math.random() * 12
        });
    }
}

function update() {
    frameCount++;
    if (cutinTimer > 0) { cutinTimer--; return; }
    if (hitstop > 0) { hitstop--; return; }
    if (shake > 0) shake *= 0.84;

    if (!gameOver && frameCount % 6 === 0) {
        p.stamina = Math.min(p.maxStamina, +(p.stamina + 0.5).toFixed(1));
        e.stamina = Math.min(e.maxStamina, +(e.stamina + 0.5).toFixed(1));
        updateHUD();
    }

    if (p.cdS1 > 0) p.cdS1--;
    if (p.cdS2 > 0) p.cdS2--;
    if (p.cdUlt > 0) p.cdUlt--;
    if (e.cdS1 > 0) e.cdS1--;
    if (e.cdUlt > 0) e.cdUlt--;
    updateCooldownUI();

    if (!gameOver && p.state !== 'dead' && p.stateTimer <= 0) {
        if (keys.guard) { p.state = 'guard'; p.vx *= 0.65; }
        else if (keys.left) { p.vx = -4.0; p.facing = -1; p.state = 'run'; }
        else if (keys.right) { p.vx = 4.0; p.facing = 1; p.state = 'run'; }
        else { p.vx *= 0.72; p.state = p.y < groundY - 2 ? 'jump' : 'idle'; }
    }

    updateBot();

    if (activeBeam) {
        activeBeam.life--; activeBeam.hitTick++;
        activeBeam.x = p.x + activeBeam.dir * 42;
        activeBeam.y = p.y - 34;
        const inFront = (activeBeam.dir === 1 && e.x >= activeBeam.x) || (activeBeam.dir === -1 && e.x <= activeBeam.x);
        if (inFront && Math.abs(e.y - p.y) < 75 && activeBeam.hitTick >= 8) {
            activeBeam.hitTick = 0;
            applyDamage(e, 14, activeBeam.dir, true);
        }
        if (activeBeam.life <= 0) activeBeam = null;
    }

    [p, e].forEach(f => {
        if (f.state !== 'dead' && f.stateTimer > 0) f.stateTimer--;
        if (f.flash > 0) f.flash--;
        f.vy += 0.58; f.x += f.vx; f.y += f.vy;
        if (f.y < 115) { f.y = 115; f.vy = 0; }
        if (f.y >= groundY) { f.y = groundY; f.vy = 0; f.jumpCount = 0; if (f.state === 'dead') f.vx *= 0.75; }
        f.x = Math.max(minX, Math.min(maxX, f.x));
    });

    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx; b.y += b.vy; b.life--;
        const t = b.owner === 'p' ? e : p;
        if (Math.abs(b.x - t.x) < 26 + b.size / 2 && Math.abs(b.y - (t.y - 34)) < 34) {
            applyDamage(t, b.dmg, b.vx >= 0 ? 1 : -1, false);
            bullets.splice(i, 1); continue;
        }
        if (b.life <= 0 || b.x < -30 || b.x > W + 30) bullets.splice(i, 1);
    }

    for (let i = slashes.length - 1; i >= 0; i--) {
        slashes[i].life--;
        if (slashes[i].life <= 0) slashes.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx; pt.y += pt.vy; pt.life--;
        if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.y -= 1; pop.life--;
        if (pop.life <= 0) popups.splice(i, 1);
    }
}

function drawSprite(f) {
    const isGuardian = f.char === 'guardian';
    const sCanvas = isGuardian ? spriteCanvases.p : spriteCanvases.e;
    ctx.save();
    ctx.translate(Math.round(f.x), Math.round(f.y));

    const isDead = f.state === 'dead';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(0, 0, isDead ? 38 : 24, 7, 0, 0, Math.PI * 2); ctx.fill();

    if (!isDead) {
        ctx.strokeStyle = isGuardian ? (f.buffAmmo > 0 ? '#ff6600' : '#00d2ff') : '#ff3366';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 26, 8, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.scale(f.facing, 1);
    if (isDead) { ctx.translate(0, -10); ctx.rotate(-Math.PI / 2); }

    let row = 0, frame = 0, offsetY = 0, tilt = 0;
    if (isDead) { row = 6; frame = 0; }
    else if (f.state === 'idle' || f.state === 'guard') {
        row = 0; frame = 0; offsetY = Math.sin(frameCount * 0.08) * 1.2;
    } else if (f.state === 'run') {
        row = 1; frame = 0;
        offsetY = -Math.abs(Math.sin(frameCount * 0.35)) * 5;
        tilt = 0.08 + Math.sin(frameCount * 0.35) * 0.05;
    } else if (f.state === 'atk') { row = 2; frame = 0; offsetY = -1; }
    else if (f.state === 's1') { row = 4; frame = 0; tilt = 0.14; }
    else if (f.state === 's2') { row = 3; frame = 0; offsetY = -2; }
    else if (f.state === 'ult') { row = 5; frame = 0; offsetY = -3; }
    else if (f.state === 'hurt' || f.state === 'jump') { row = 6; frame = 0; tilt = -0.12; }

    if (tilt !== 0) ctx.rotate(tilt);

    if (sCanvas) {
        const sw = sCanvas.width / 7, sh = sCanvas.height / 7;
        ctx.drawImage(sCanvas, frame * sw, row * sh, sw, sh, -38, -78 + offsetY, 76, 78);
    } else {
        ctx.fillStyle = isGuardian ? '#0284c7' : '#991b1b';
        ctx.fillRect(-12, -46 + offsetY, 24, 28);
        ctx.fillStyle = '#fed7aa';
        ctx.fillRect(-9, -62 + offsetY, 18, 16);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-10, -65 + offsetY, 20, 7);
        ctx.fillStyle = isGuardian ? '#00d2ff' : '#ff3366';
        ctx.fillRect(6, -38 + offsetY, 20, 7);
    }

    if (isGuardian && f.state === 'ult' && activeBeam) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(6, -42 + offsetY, 36, 16);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.strokeRect(6, -42 + offsetY, 36, 16);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(42, -44 + offsetY, 6, 20);
    }

    if (f.state === 'guard') {
        ctx.strokeStyle = '#00ff88';
        ctx.fillStyle = 'rgba(0,255,136,0.28)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(8, -36, 26, -Math.PI/2, Math.PI/2);
        ctx.stroke(); ctx.fill();
    }
    ctx.restore();
}

function drawDarkClawSlash(s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.dir === 1 ? -0.58 : 0.58);
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);

    [-16, 0, 16].forEach((offY, idx) => {
        const len = idx === 1 ? 66 : 52;
        const thick = idx === 1 ? 11 : 7;

        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.moveTo(-len, offY);
        ctx.lineTo(0, offY - thick);
        ctx.lineTo(len, offY);
        ctx.lineTo(0, offY + thick);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#050208';
        ctx.beginPath();
        ctx.moveTo(-len * 0.92, offY);
        ctx.lineTo(0, offY - thick * 0.65);
        ctx.lineTo(len * 0.92, offY);
        ctx.lineTo(0, offY + thick * 0.65);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fillRect(-len * 0.5, offY - 0.8, len, 1.6);
    });

    ctx.restore();
}

function draw() {
    ctx.save();
    if (shake > 0.5) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    const bg = bgImgs[currentBg];
    if (bg && bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, W, H);
    } else {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        if (currentBg === 'scifi') { g.addColorStop(0, '#050b1f'); g.addColorStop(1, '#0c2340'); }
        else { g.addColorStop(0, '#240808'); g.addColorStop(1, '#4a1212'); }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    }

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.fillStyle = currentBg === 'scifi' ? '#00d2ff' : '#ff3366';
    ctx.fillRect(0, groundY, W, 3);

    drawSprite(p);
    drawSprite(e);

    if (activeBeam) {
        const pulse = Math.sin(frameCount * 0.8) * 6;
        const beamH = 44 + pulse;
        const startX = activeBeam.x;
        const endX = activeBeam.dir === 1 ? W : 0;
        const bx = Math.min(startX, endX);
        const bw = Math.abs(endX - startX);

        const grad = ctx.createLinearGradient(0, activeBeam.y - beamH / 2, 0, activeBeam.y + beamH / 2);
        grad.addColorStop(0, 'rgba(255, 80, 0, 0.15)');
        grad.addColorStop(0.22, 'rgba(255, 110, 0, 0.9)');
        grad.addColorStop(0.5, '#ffffa0');
        grad.addColorStop(0.78, 'rgba(255, 110, 0, 0.9)');
        grad.addColorStop(1, 'rgba(255, 80, 0, 0.15)');

        ctx.fillStyle = grad;
        ctx.fillRect(bx, activeBeam.y - beamH / 2, bw, beamH);
        ctx.fillStyle = '#fffde0';
        ctx.fillRect(bx, activeBeam.y - 7, bw, 14);
        ctx.fillStyle = '#ff8800';
        ctx.beginPath(); ctx.arc(startX, activeBeam.y, 26 + pulse * 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffcc';
        ctx.beginPath(); ctx.arc(startX, activeBeam.y, 14, 0, Math.PI * 2); ctx.fill();
    }

    slashes.forEach(s => drawDarkClawSlash(s));

    bullets.forEach(b => {
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x - b.size, b.y - b.size / 2, b.size * 2, b.size);
    });

    particles.forEach(pt => {
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    });

    ctx.font = 'bold 16px Courier New';
    ctx.textAlign = 'center';
    popups.forEach(pop => {
        ctx.fillStyle = '#000';
        ctx.fillText(pop.txt, pop.x + 2, pop.y + 2);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.txt, pop.x, pop.y);
    });

    ctx.restore();
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

initTitleParticles();
updateHUD();
loop();

