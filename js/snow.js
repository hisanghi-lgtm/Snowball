"use strict";

var snowflakes = [];
var snowSway = 0.14;

function initSnow() {
    snowflakes = [];
    for (var i = 0; i < 45; i++) {
        var size = 0.025 + Math.random() * 0.027;
        var angle = Math.random() * 2.0 * Math.PI;
        var distance = Math.sqrt(Math.random()) * 3.82;
        var x = distance * Math.cos(angle);
        var z = distance * Math.sin(angle);

        // 눈송이의 크기와 좌우로 흔들리는 폭만큼 유리 안쪽에 여유를 둔다.
        var safeRadius = glassRadius - size - 0.05;
        var maxDistance = distance + snowSway;
        var halfHeight = Math.sqrt(safeRadius * safeRadius - maxDistance * maxDistance);
        var top = glassCenterY + halfHeight;
        var bottom = Math.max(-1.46 + size, glassCenterY - halfHeight);

        snowflakes.push({
            x: x,
            y: bottom + Math.random() * (top - bottom),
            z: z,
            size: size,
            speed: 0.35 + Math.random() * 0.30,
            phase: Math.random() * 2.0 * Math.PI,
            top: top,
            bottom: bottom
        });
    }
}

function updateSnow(deltaSeconds) {
    for (var i = 0; i < snowflakes.length; i++) {
        var flake = snowflakes[i];
        flake.y -= flake.speed * deltaSeconds;
        flake.phase += 1.25 * deltaSeconds;

        // 아래 한계를 지나면 위쪽으로 옮긴다. 한계를 넘긴 거리만큼은 그대로 반영한다.
        if (flake.y < flake.bottom) {
            flake.y += flake.top - flake.bottom;
        }
    }
}

function drawSnow(viewMatrix) {
    bindSphereBuffers();
    setMaterial(vec4(0.90, 0.96, 1.0, 1.0), vec4(0.95, 0.98, 1.0, 1.0), vec4(0.08, 0.08, 0.08, 1.0));

    for (var i = 0; i < snowflakes.length; i++) {
        var flake = snowflakes[i];
        var x = snowballCenterX + flake.x + snowSway * Math.sin(flake.phase);
        drawPart(viewMatrix, x, flake.y, flake.z, flake.size, flake.size, flake.size);
    }
}