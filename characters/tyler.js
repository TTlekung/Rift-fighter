// ===== TYLER =====
window.CHARACTERS = window.CHARACTERS || {};
(function () {
    // รอยพื้นแตก + เศษหินกระเด็น
    function crack(x, size) {
        const y = groundY, lines = [];
        for (let i = 0; i < 9; i++) {
            const side = i % 2 ? 1 : -1, pts = [[0, 0]];
            for (let k = 1; k <= 3; k++) pts.push([side * size * k / 3 * (0.4 + Math.random() * 0.6), Math.random() * 11 * k]);
            lines.push(pts);
        }
        effects.push({ life: 40, maxLife: 40, draw: function (c) {
            c.translate(x, y);
            [['#000', 5], ['#fbbf24', 2]].forEach(function (s) {
                c.strokeStyle = s[0]; c.lineWidth = s[1];
                lines.forEach(function (pts) {
                    c.beginPath(); c.moveTo(0, 0);
                    pts.forEach(function (q) { c.lineTo(q[0], q[1]); });
                    c.stroke();
                });
            });
        } });
        spawnBurst(x, y - 4, '#a8a29e', 14);
        spawnBurst(x, y - 4, '#fbbf24', 8);
    }
    // เส้นโค้งตอนฟาด
    function swing(x, y, dir) {
        const tilt = (Math.random() - 0.5) * 0.9;
        effects.push({ life: 12, maxLife: 12, draw: function (c) {
            c.translate(x, y); c.scale(dir, 1); c.rotate(tilt);
            c.strokeStyle = '#fbbf24'; c.lineWidth = 8;
            c.beginPath(); c.arc(-12, 0, 40, -1.2, 1.2); c.stroke();
            c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
        } });
    }

    window.CHARACTERS.tyler = {
        name: 'TYLER', desc: 'ฟาดหนัก / พื้นแตก', color: '#fbbf24', hp: 200,
        // ลองโหลดตามลำดับ ใช้ไฟล์แรกที่เจอ (path นับจาก index.html)
        sprite: ['tyler.png', 'characters/tyler.png', 'Tyler.png', 'apoc.png', 'tech.png'], iconClass: 'char-tyler',
        keepWhite: true, // tyler.png โปร่งใสอยู่แล้ว ไม่ต้องลบสีขาว
        // กรอบแต่ละเฟรมในชีต [x, y, กว้าง, สูง]  แถว: 0 ยืน, 1 เดิน, 2 ฟาด, 3 พื้นแตก, 4 พุ่ง, 5 อัลติ, 6 โดนตี/กระโดด/คุกเข่า
        frames: [
            [[18,11,83,107], [132,11,83,107], [249,11,82,107], [361,10,83,108]],
            [[29,135,76,105], [144,136,76,104], [256,137,79,102], [372,137,78,104], [486,136,78,104], [603,135,77,105]],
            [[18,253,70,110], [140,262,90,102], [253,263,92,100], [352,261,85,102]],
            [[9,380,90,107], [126,378,85,108], [245,405,101,86], [360,409,101,84]],
            [[8,511,100,96], [118,516,106,92], [230,520,112,88], [343,521,116,87]],
            [[5,631,98,103], [117,632,102,102], [239,629,96,105], [356,633,105,101], [463,633,108,101], [579,628,111,106]],
            [[21,753,74,102], [132,753,84,102], [244,748,85,95], [371,781,61,74]]
        ],
        height: 74, // ความสูงตอนยืนบนจอ (พิกเซลเกม)
        // เลือก [แถว, เฟรม] ตามสถานะ
        pose: function (f, tick) {
            const loop = (row, n, speed) => [row, Math.floor(tick / speed) % n];
            switch (f.state) {
                case 'run': return loop(1, 6, 5);
                case 'atk': { const t = 18 - f.stateTimer; return [2, t < 3 ? 0 : t < 5 ? 1 : t < 11 ? 2 : 3]; }
                case 's2':
                    if (f.y < groundY - 1) return [3, f.vy < 0 ? 0 : 1];
                    return [3, f.stateTimer > 7 ? 2 : 3];
                case 's1': return loop(4, 4, 4);
                case 'ult': return loop(5, 6, 3);
                case 'hurt': return [6, f.stateTimer > 5 ? 0 : 1];
                case 'jump': return [6, 2];
                case 'dead': return [6, 3];
                case 'guard': return [0, 0];
                default: return loop(0, 4, 10);
            }
        },
        atkLabel: 'ฟาด (8)', ultName: 'RAMPAGE!', ultColor: '#ffee55',
        s1: { label: 'DASH', cost: 10, cd: 120 },
        s2: { label: 'SMASH', cost: 30, cd: 120 },
        guardLabel: 'กัน', ultLabel: 'RAMPAGE',

        attack: function (f, foe) {
            f.state = 'atk'; f.stateTimer = 18; f.vx = f.facing * 2.5;
            sfx.slash();
            swing(f.x + f.facing * 34, f.y - 34, f.facing);
            if (Math.abs(foe.x - f.x) < 105 && Math.abs(foe.y - f.y) < 70) applyDamage(foe, 8, f.facing, false);
        },
        skill1: function (f) {
            f.state = 's1'; f.stateTimer = 16;
            f.vx = f.facing * 6.5; f.vy = -1.4;
            sfx.dash();
            spawnBurst(f.x, f.y - 28, '#00d2ff', 8);
        },
        skill2: function (f, foe) {
            f.stacks = Math.min(3, f.stacks + 1);
            f.state = 's2'; f.stateTimer = 45;
            f.vy = -9;
            f.vx = Math.max(-12, Math.min(12, (foe.x - f.facing * 45 - f.x) / 31));
            sfx.dash();
            let t = 0;
            f.task = { update: function () {
                if (f.state !== 's2') return false; // โดนโจมตีระหว่างกระโดด = ท่าถูกขัด
                t++;
                if (t < 6 || f.y < groundY - 1) return true;
                f.vx = 0; f.stateTimer = 14;
                const x = f.x + f.facing * 36;
                sfx.crack(); crack(x, 100); swing(x, f.y - 26, f.facing); shake = 14;
                if (Math.abs(foe.x - x) < 90 && Math.abs(foe.y - f.y) < 80) applyDamage(foe, 15, f.facing, false);
                return false;
            } };
        },
        ult: function (f, foe) {
            f.x = clampX(foe.x - f.facing * 42); f.y = foe.y;
            f.state = 'ult'; f.stateTimer = 70;
            let tick = 0, hits = 6; // 6 ครั้ง ห่างกัน 10 เฟรม = 1 วินาที
            f.task = { isUlt: true, update: function () {
                f.x = clampX(foe.x - f.facing * 42);
                if (++tick < 10) return true;
                tick = 0; hits--;
                sfx.slash(); swing(foe.x, foe.y - 34, f.facing); crack(foe.x, 55);
                applyDamage(foe, 5, f.facing, true);
                if (hits > 0) return true;
                f.stateTimer = 12; f.aiTimer = 60;
                return false;
            } };
        },
        ai: function (f, foe, dist) {
            if (f.stacks >= 3 && f.cdUlt <= 0 && dist < 260) { useUlt(f, foe); return; }
            const r = Math.random();
            if (f.stamina >= 30 && f.cdS2 <= 0 && dist < 320 && r < 0.45) { useSkill(f, foe, 's2'); f.aiTimer = 70; }
            else if (dist < 105 && r < 0.75) { CHARACTERS.tyler.attack(f, foe); f.aiTimer = 35; }
            else if (dist < 130) { f.aiAction = 'guard'; f.aiTimer = 40; }
            else if (dist > 300 && f.stamina >= 10 && f.cdS1 <= 0) { useSkill(f, foe, 's1'); f.aiTimer = 30; }
            else { f.aiAction = 'approach'; f.aiTimer = 35; }
        }
    };
})();

            