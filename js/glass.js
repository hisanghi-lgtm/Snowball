"use strict";

// * AI 도움을 받아 구현한 유리 외피의 구형 메시와 알파 블렌딩 *
var glassMesh;
var glassCenterY = 0.48;
var glassRadius = 4.65;

function initGlass() {
    var rings = 48;
    var segments = 96;
    // 받침대 윗면과 구가 만나는 각도까지만 정점을 만든다.
    var lastAngle = Math.acos((snowballSeatY - glassCenterY) / glassRadius);
    var positions = [];
    var normals = [];
    var grid = [];

    for (var i = 0; i <= rings; i++) {
        var latitude = lastAngle * i / rings;
        var ring = [];
        for (var j = 0; j <= segments; j++) {
            var longitude = 2 * Math.PI * j / segments;
            var x = Math.sin(latitude) * Math.cos(longitude);
            var y = Math.cos(latitude);
            var z = Math.sin(latitude) * Math.sin(longitude);
            ring.push({
                position: vec4(glassRadius * x, glassRadius * y, glassRadius * z, 1),
                normal: vec4(x, y, z, 0)
            });
        }
        grid.push(ring);
    }

    function addTriangle(a, b, c) {
        positions.push(a.position, b.position, c.position);
        normals.push(a.normal, b.normal, c.normal);
    }

    // 이웃한 두 고리를 삼각형으로 잇는다. 꼭대기에서 겹치는 삼각형은 생략한다.
    for (var row = 0; row < rings; row++) {
        for (var col = 0; col < segments; col++) {
            var a = grid[row][col];
            var b = grid[row][col + 1];
            var c = grid[row + 1][col];
            var d = grid[row + 1][col + 1];
            if (row > 0) {
                addTriangle(a, b, c);
            }
            addTriangle(b, d, c);
        }
    }

    glassMesh = createSnowballMesh(positions, normals);
}

function drawGlass(viewMatrix) {
    // 깊이 검사는 켜 둔 상태에서 유리의 깊이 쓰기만 끈다.
    gl.enable(gl.BLEND);
    // 유리의 알파 값으로 RGB를 섞고 캔버스의 알파는 1로 유지한다.
    gl.blendFuncSeparate(
        gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE, gl.ONE_MINUS_SRC_ALPHA
    );
    gl.depthMask(false);
    gl.enable(gl.CULL_FACE);
    // 관측자 쪽 표면만 남겨 같은 곳에 유리가 두 번 섞이는 것을 막는다.
    gl.cullFace(gl.BACK);

    gl.uniform1i(useGlassLoc, 1);
    drawSnowballMesh(glassMesh, viewMatrix, snowballCenterX, glassCenterY);
    gl.uniform1i(useGlassLoc, 0);

    gl.disable(gl.CULL_FACE);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
}