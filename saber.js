// ===== SABER =====
window.CHARACTERS = window.CHARACTERS || {};
(function () {
    function claw(x, y, dir, life) {
        effects.push({ life: life, maxLife: life, draw: function (c) {
            c.translate(x, y); c.rotate(dir === 1 ? -0.58 : 0.58);
            [-16, 0, 16].forEach(function (o, i) {
                const len = i === 1 ? 66 : 52, th = i === 1 ? 11 : 7;
                [['#7f1d1d', 1, 1], ['#050208', 0.92, 0.65]].forEach(function (s) {
                    c.fillStyle = s[0]; c.beginPath();
                    c.moveTo(-len * s[1], o); c.lineTo(0, o - th * s[2]);
                    c.lineTo(len * s[1], o); c.lineTo(0, o + th * s[2]);
                    c.closePath(); c.fill();
                });
                c.fillStyle = 'rgba(255,255,255,0.55)';
                c.fillRect(-len * 0.5, o - 0.8, len, 1.6);
            });
        } });
    }

    window.CHARACTERS.saber = {
        name: 'SABER', desc: 'ดาบ / พุ่งฟัน', color: '#ff3366', hp: 200,
        sprite: 'darkness.png', iconClass: 'char-saber',
        atkLabel: 'ฟัน (10)', ultName: 'RUSH BLADE!', ultColor: '#ff7799',
        s1: { label: 'IAI SLASH', cost: 30, cd: 120 },
        s2: { label: 'SHADOW', cost: 15, cd: 100 },
        dashSlot: 's2', // SHADOW เป็นท่าพุ่ง จึงอยู่ปุ่ม DASH
        guardLabel: 'PARRY', ultLabel: 'RUSH',

        attack: function (f, foe) {
            f.state = 'atk'; f.stateTimer = 16; f.vx = f.facing * 3.5;
            sfx.slash();
            claw(f.x + f.facing * 38, f.y - 34, f.facing, 14);
            if (Math.abs(foe.x - f.x) < 115 && Math.abs(foe.y - f.y) < 70) applyDamage(foe, 10, f.facing, false);
            spawnBurst(f.x + f.facing * 38, f.y - 34, '#ff1e56', 6);
        },
        skill1: function (f, foe) {
            f.stacks = Math.min(3, f.stacks + 1);
            f.state = 's1'; f.stateTimer = f.isPlayer ? 22 : 26;
            f.vx = f.facing * (f.isPlayer ? 14 : 15);
            sfx.slash();
            claw(foe.x, foe.y - 34, f.facing, 22);
            if (Math.abs(foe.x - f.x) < 190) applyDamage(foe, 16, f.facing, false);
            spawnBurst(f.x, f.y - 30, '#090308', 10);
            spawnBurst(foe.x, foe.y - 34, '#ff1e56', 10);
        },
        skill2: function (f) {
            f.stacks = Math.min(3, f.stacks + 1);
            f.state = 's2'; f.stateTimer = 14;
            f.vx = f.facing * 8.5; f.vy = -1.2;
            sfx.dash();
            spawnBurst(f.x, f.y - 30, '#ff3366', 12);
        },
        ult: function (f, foe) {
            f.x = clampX(foe.x - f.facing * 42); f.y = foe.y;
            f.state = 'ult'; f.stateTimer = 70; shake = 10;
            const back = -f.facing;
            let timer = 60, tick = 0, hits = 6;
            f.task = { isUlt: true, update: function () {
                timer--; tick++;
                f.x = clampX(foe.x - f.facing * 38);
                if (tick >= 10 && hits > 0) {
                    tick = 0; hits--; sfx.slash();
                    claw(foe.x + (Math.random() - 0.5) * 18, foe.y - 34 + (Math.random() - 0.5) * 20,
                        Math.random() < 0.5 ? 1 : -1, 18);
                    applyDamage(foe, 5, f.facing, true);
                }
                if (timer > 0 && hits > 0) return true;
                f.vx = back * 10; f.vy = -2.5; f.state = 's1'; f.stateTimer = 18;
                f.aiTimer = 85;
                return false;
            } };
        },
        ai: function (f, foe, dist) {
            if (f.stacks >= 3 && f.cdUlt <= 0 && Math.random() < 0.85) { useUlt(f, foe); return; }
            const r = Math.random();
            if (dist < 120 && r < 0.28) { f.aiAction = 'guard'; f.aiTimer = 60; }
            else if (f.stamina >= 30 && f.cdS1 <= 0 && r < 0.62) { useSkill(f, foe, 's1'); f.aiTimer = 85; }
            else if (dist > 160) { f.aiAction = 'approach'; f.aiTimer = 60; }
            else { f.aiAction = 'retreat'; f.aiTimer = 45; }
        }
    };
})();

