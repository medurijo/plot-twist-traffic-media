// ---------- pedestrian light ----------
function pedTex(name, green) { texC(name, 128, 256, (x, w, h) => { x.fillStyle = '#16161a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a3a40'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.strokeRect(3, 128, w - 6, 3);
  const man_ = (cy, col, walk) => { x.fillStyle = col; x.beginPath(); x.arc(64, cy - 38, 12, 0, 6.283); x.fill(); x.lineWidth = 14; x.lineCap = 'round'; x.strokeStyle = col; x.beginPath(); x.moveTo(64, cy - 20); x.lineTo(64, cy + 12); x.stroke();
    x.lineWidth = 10; x.beginPath(); if (walk) { x.moveTo(64, cy + 12); x.lineTo(46, cy + 44); x.moveTo(64, cy + 12); x.lineTo(84, cy + 42); x.moveTo(64, cy - 14); x.lineTo(44, cy + 4); x.moveTo(64, cy - 14); x.lineTo(86, cy); } else { x.moveTo(58, cy + 12); x.lineTo(56, cy + 46); x.moveTo(70, cy + 12); x.lineTo(72, cy + 46); x.moveTo(56, cy - 14); x.lineTo(50, cy + 14); x.moveTo(72, cy - 14); x.lineTo(78, cy + 14); } x.stroke(); };
  man_(70, green ? '#3a2020' : '#ff3b2e', false); man_(196, green ? '#5dff8a' : '#203a28', true); }); }
pedTex('pedR', false); pedTex('pedG', true);
const PL = new Node(); PL.p = [13.55, 0, 1.45]; PL.add(B('#3d3f4a', [0, 1.5, 0], [.12, 3.0, .12], { out: .02 })); PL.add(B('#2a2b32', [0, 2.45, 0], [.42, .74, .34], { out: .02 }));
const pedF = new Node('quad', { c: [1, 1, 1], tex: 'pedR', em: .85, spec: 0, rim: 0, out: 0, noShadow: 1 }, [0, 2.45, .172], [.36, .68, 1]); PL.add(pedF);
const pedB = new Node('quad', { c: [1, 1, 1], tex: 'pedR', em: .85, spec: 0, rim: 0, out: 0, noShadow: 1 }, [0, 2.45, -.172], [.36, .68, 1], [0, Math.PI, 0]); PL.add(pedB);
PL.add(B('#2a2b32', [0, 2.86, .1], [.46, .06, .3], { out: 0 })); PL.add(B('#e2b23c', [0, 1.15, .07], [.2, .28, .16], { out: .02 })); PL.add(B('#1b1b20', [0, 1.17, .16], [.08, .08, .02], { out: 0 })); scene.add(PL);
const PL2 = new Node(); PL2.p = [10.6, 0, 12.4]; PL2.add(B('#3d3f4a', [0, 1.5, 0], [.12, 3.0, .12], { out: .02 })); PL2.add(B('#2a2b32', [0, 2.45, 0], [.42, .74, .34], { out: .02 }));
const pedF2 = new Node('quad', { c: [1, 1, 1], tex: 'pedR', em: .85, spec: 0, rim: 0, out: 0, noShadow: 1 }, [0, 2.45, -.172], [.36, .68, 1], [0, Math.PI, 0]); PL2.add(pedF2); scene.add(PL2);
const glowN = new Node('box', { c: [1, .3, .25], em: 1, a: .22, out: 0, noShadow: 1, noRecv: 1 }, [0, 2.45, .22], [.75, 1.05, .02]); PL.add(glowN);
function setLight(g) { pedF.mat.tex = pedB.mat.tex = pedF2.mat.tex = g ? 'pedG' : 'pedR'; glowN.mat.c = g ? [.4, 1, .55] : [1, .3, .25]; }
