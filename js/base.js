"use strict";

// 눈 바닥, 받침대, 유리 외피가 같은 x축 중심을 사용한다.
var snowballCenterX = 1.05;
var snowballSeatY = -1.83;
var baseBottomY = -3.15;
var baseOuterRadius = 4.74;
var baseTiers;

function initBase() {
    // 받침대는 아래부터 세 단이다. 각 단에서 아래 반지름, 위 반지름, 높이를 순서대로 바꾼다.
    baseTiers = [
        { mesh: createCylinder(baseOuterRadius, baseOuterRadius, 0.29), y: baseBottomY, tone: 0.79 },
        { mesh: createCylinder(4.53, 3.97, 0.79), y: -2.86, tone: 1.00 },
        { mesh: createCylinder(4.20, 4.25, 0.24), y: -2.07, tone: 0.88 }
    ];
}

function drawBase(viewMatrix) {
    gl.uniform1i(useWoodLoc, 1);
    for (var i = 0; i < baseTiers.length; i++) {
        var tier = baseTiers[i];
        var t = tier.tone;
        setMaterial(vec4(0.54 * t, 0.28 * t, 0.14 * t, 1), vec4(0.62 * t, 0.34 * t, 0.17 * t, 1), vec4(0.16, 0.11, 0.06, 1));
        drawSnowballMesh(tier.mesh, viewMatrix, snowballCenterX, tier.y);
    }
    gl.uniform1i(useWoodLoc, 0);
}