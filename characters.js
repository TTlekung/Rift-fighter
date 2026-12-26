// ===== ข้อมูลสไปรท์และตัวละคร =====
const bgImgs = { scifi: new Image(), apoc: new Image() };
bgImgs.scifi.src = 'bg_scifi.png';
bgImgs.apoc.src = 'bg_apoc.png';
let currentBg = 'scifi';

const sprites = { p: new Image(), e: new Image() };
sprites.p.src = 'tech.png';
sprites.e.src = 'darkness.png';
const spriteCanvases = { p: null, e: null };

function processSprite(key, img) {
    img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const tc = c.getContext('2d');
        tc.drawImage(img, 0, 0);
        const id = tc.getImageData(0, 0, c.width, c.height);
        const d = id.data;
        for (let i = 0; i < d.length; i += 4) {
            if (d[i] > 238 && d[i+1] > 238 && d[i+2] > 238) d[i+3] = 0;
        }
        tc.putImageData(id, 0, 0);
        spriteCanvases[key] = c;
    };
}
processSprite('p', sprites.p);
processSprite('e', sprites.e);

function makeFighter(isPlayer) {
    return {
        isPlayer,
        x: isPlayer ? W * 0.28 : W * 0.68,
        y: groundY, vx: 0, vy: 0,
        facing: isPlayer ? 1 : -1,
        hp: 200, maxHp: 200,
        stamina: 100, maxStamina: 100,
        buffAmmo: 0, stacks: 0,
        state: 'idle', stateTimer: 0,
        cdS1: 0, cdS2: 0, cdUlt: 0,
        aiTimer: 65, aiAction: 'idle', flash: 0
    };
}


