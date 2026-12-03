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

        // 눈송이의 반지름과 흔들리는 폭까지 구 안에 들어가도록 낙하 범위를 정한다.
        var safeRadius = glassRadius - size - 0.05;
        var maxDistance = distance + snowSway;
        var halfHeight = Math.sqrt(
            safeRadius * safeRadius - maxDistance * maxDistance
        );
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

        // 바닥을 지나면 넘친 이동 거리만큼 위쪽에서 이어서 떨어뜨린다.
        if (flake.y < flake.bottom) {
            flake.y += flake.top - flake.bottom;
        }
    }
}

function drawSnow(viewMatrix) {
    bindSphereBuffers();
    setMaterial(
        vec4(0.90, 0.96, 1.0, 1.0),
        vec4(0.95, 0.98, 1.0, 1.0),
        vec4(0.08, 0.08, 0.08, 1.0)
    );

    for (var i = 0; i < snowflakes.length; i++) {
        var flake = snowflakes[i];
        var x = snowballCenterX + flake.x + snowSway * Math.sin(flake.phase);
        // 단위 구를 scalem()으로 줄인 뒤 translate()로 현재 위치에 놓는다.
        drawPart(
            viewMatrix, x, flake.y, flake.z,
            flake.size, flake.size, flake.size
        );
    }
}