"use strict";

var conePointBuffer;
var coneNormalBuffer;
var coneVertexCount = 0;

var starPointBuffer;
var starNormalBuffer;
var starVertexCount = 0;

function makePoint(x, y, z) {
    return vec4(x, y, z, 1.0);
}

function makeNormal4(x, y, z) {
    return vec4(x, y, z, 0.0);
}

function getFaceNormal(a, b, c) {
    var u = subtract(
        vec3(b[0], b[1], b[2]),
        vec3(a[0], a[1], a[2])
    );

    var v = subtract(
        vec3(c[0], c[1], c[2]),
        vec3(a[0], a[1], a[2])
    );

    var n = normalize(cross(u, v));
    return makeNormal4(n[0], n[1], n[2]);
}

function pushTriangleData(points, normals, a, b, c) {
    var n = getFaceNormal(a, b, c);

    points.push(a);
    points.push(b);
    points.push(c);

    normals.push(n);
    normals.push(n);
    normals.push(n);
}

function pushQuadData(points, normals, a, b, c, d) {
    pushTriangleData(points, normals, a, b, c);
    pushTriangleData(points, normals, a, c, d);
}

function createConeGeometry(slices) {
    var points = [];
    var normals = [];

    var apex = makePoint(0.0, 0.5, 0.0);
    var baseCenter = makePoint(0.0, -0.5, 0.0);
    var r = 0.5;

    for (var i = 0; i < slices; i++) {
        var a1 = 2.0 * Math.PI * i / slices;
        var a2 = 2.0 * Math.PI * (i + 1) / slices;

        var p1 = makePoint(r * Math.cos(a1), -0.5, r * Math.sin(a1));

        var p2 = makePoint(r * Math.cos(a2), -0.5, r * Math.sin(a2));

        pushTriangleData(points, normals, apex, p1, p2);

        pushTriangleData(points, normals, baseCenter, p2, p1);
    }

    return {
        points: points,
        normals: normals
    };
}

function createStarGeometry() {
    var points = [];
    var normals = [];

    var outerR = 0.5;
    var innerR = 0.22;
    var halfDepth = 0.08;

    var front = [];
    var back = [];

    for (var i = 0; i < 10; i++) {
        var angle = -Math.PI / 2.0 + i * Math.PI / 5.0;
        var r = (i % 2 === 0) ? outerR : innerR;

        var x = r * Math.cos(angle);
        var y = r * Math.sin(angle);

        front.push(makePoint(x, y, halfDepth));
        back.push(makePoint(x, y, -halfDepth));
    }

    var centerFront = makePoint(0.0, 0.0, halfDepth);
    var centerBack = makePoint(0.0, 0.0, -halfDepth);

    for (var j = 0; j < 10; j++) {
        var next = (j + 1) % 10;

        pushTriangleData(
            points, normals,
            centerFront,
            front[j],
            front[next]
        );

        pushTriangleData(
            points, normals,
            centerBack,
            back[next],
            back[j]
        );

        pushQuadData(
            points, normals,
            front[j],
            back[j],
            back[next],
            front[next]
        );
    }

    return {
        points: points,
        normals: normals
    };
}

function initTreeModels() {
    var cone = createConeGeometry(32);
    coneVertexCount = cone.points.length;

    conePointBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, conePointBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(cone.points), gl.STATIC_DRAW);

    coneNormalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, coneNormalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(cone.normals), gl.STATIC_DRAW);

    var star = createStarGeometry();
    starVertexCount = star.points.length;

    starPointBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, starPointBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(star.points), gl.STATIC_DRAW);

    starNormalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, starNormalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(star.normals), gl.STATIC_DRAW);
}

function bindCustomBuffers(pointBuffer, normalBuffer) {
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    gl.vertexAttribPointer(vNormalLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vNormalLoc);

    gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer);
    gl.vertexAttribPointer(vPositionLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vPositionLoc);
}

function drawCustomMesh(
    viewMatrix,
    pointBuffer,
    normalBuffer,
    count,
    x, y, z,
    sx, sy, sz
) {
    bindCustomBuffers(pointBuffer, normalBuffer);

    modelViewMatrix = mult(viewMatrix, mult(translate(x, y, z), scalem(sx, sy, sz)));

    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(modelViewMatrix));

    normalMatrix = [
        vec3(
            viewMatrix[0][0] / sx,
            viewMatrix[0][1] / sy,
            viewMatrix[0][2] / sz
        ),
        vec3(
            viewMatrix[1][0] / sx,
            viewMatrix[1][1] / sy,
            viewMatrix[1][2] / sz
        ),
        vec3(
            viewMatrix[2][0] / sx,
            viewMatrix[2][1] / sy,
            viewMatrix[2][2] / sz
        )
    ];

    gl.uniformMatrix3fv(normalMatrixLoc, false, flatten(normalMatrix));

    gl.drawArrays(gl.TRIANGLES, 0, count);
}

function drawTree(viewMatrix) {

    gl.uniform1i(useFaceTextureLoc, 0);
    gl.uniform1i(useHeadShapeLoc, 0);
    gl.uniform1i(useBellMarkLoc, 0);

    // 트리 전체를 옮길 때는 treeX, treeZ, treeYOffset을 바꾼다.
    var treeX = 2.2;
    var treeZ = 0.0;

    var treeYOffset = 0.3;

    var greenAmbient = vec4(0.42, 0.72, 0.45, 1.0);
    var greenDiffuse = vec4(0.42, 0.72, 0.45, 1.0);
    var greenSpecular = vec4(0.10, 0.10, 0.10, 1.0);

    var brownAmbient = vec4(0.55, 0.35, 0.28, 1.0);
    var brownDiffuse = vec4(0.55, 0.35, 0.28, 1.0);
    var brownSpecular = vec4(0.08, 0.08, 0.08, 1.0);

    var starAmbient = vec4(0.95, 0.85, 0.40, 1.0);
    var starDiffuse = vec4(0.95, 0.85, 0.40, 1.0);
    var starSpecular = vec4(0.35, 0.35, 0.20, 1.0);

    var redAmbient = vec4(0.95, 0.30, 0.45, 1.0);
    var redDiffuse = vec4(0.95, 0.30, 0.45, 1.0);
    var redSpecular = vec4(0.30, 0.30, 0.30, 1.0);

    var blueAmbient = vec4(0.45, 0.85, 0.95, 1.0);
    var blueDiffuse = vec4(0.45, 0.85, 0.95, 1.0);
    var blueSpecular = vec4(0.30, 0.30, 0.30, 1.0);

    var yellowAmbient = vec4(0.98, 0.82, 0.45, 1.0);
    var yellowDiffuse = vec4(0.98, 0.82, 0.45, 1.0);
    var yellowSpecular = vec4(0.30, 0.30, 0.30, 1.0);

    // 1. 나무줄기
    bindSphereBuffers();

    setMaterial(brownAmbient, brownDiffuse, brownSpecular);

    drawPart(viewMatrix, treeX, -1.35 + treeYOffset, treeZ, 0.28, 0.48, 0.24);

    // 2. 트리 각 층의 위치와 크기. 여기서 바꾸면 아래 treeLayers도 같이 맞춘다.
    setMaterial(greenAmbient, greenDiffuse, greenSpecular);

    // 1층: 가장 아래
    drawCustomMesh(viewMatrix, conePointBuffer, coneNormalBuffer, coneVertexCount, treeX, -0.55 + treeYOffset, treeZ, 2.60, 1.40, 2.20);

    // 2층: 가운데
    drawCustomMesh(viewMatrix, conePointBuffer, coneNormalBuffer, coneVertexCount, treeX, 0.35 + treeYOffset, treeZ, 2.00, 1.35, 1.70);

    // 3층: 가장 위
    drawCustomMesh(viewMatrix, conePointBuffer, coneNormalBuffer, coneVertexCount, treeX, 1.10 + treeYOffset, treeZ, 1.45, 1.00, 1.25);

    // 3. 꼭대기 별 장식
    setMaterial(starAmbient, starDiffuse, starSpecular);

    drawCustomMesh(viewMatrix, starPointBuffer, starNormalBuffer, starVertexCount, treeX, 1.78 + treeYOffset, treeZ, 0.55, 0.55, 0.24);

    // 4. 크리스마스 장식 공
    bindSphereBuffers();

    // 장식 공 크기
    var decoSize = 0.14;

    // 장식 공을 놓을 때도 각 층의 [중심 y, 너비, 높이, 깊이]가 필요하다.
    var treeLayers = [
        [-0.55, 2.60, 1.40, 2.20],
        [0.35, 2.00, 1.35, 1.70],
        [1.10, 1.45, 1.00, 1.25]
    ];

    // [층 번호, 높이 비율, 각도, 색상]
    var decorations = [
        // 1층: 4개
        [0, 0.22, 30, "red"],
        [0, 0.38, 145, "blue"],
        [0, 0.28, 220, "yellow"],
        [0, 0.45, 305, "red"],

        // 2층: 3개
        [1, 0.25, 115, "yellow"],
        [1, 0.42, 235, "red"],
        [1, 0.32, 350, "blue"],

        // 3층: 3개
        [2, 0.28, 50, "red"],
        [2, 0.43, 165, "blue"],
        [2, 0.22, 280, "yellow"]
    ];

    var decoColors = {
        red: [redAmbient, redDiffuse, redSpecular],
        blue: [blueAmbient, blueDiffuse, blueSpecular],
        yellow: [yellowAmbient, yellowDiffuse, yellowSpecular]
    };

    for (var i = 0; i < decorations.length; i++) {

        var deco = decorations[i];
        var layer = treeLayers[deco[0]];

        var centerY = layer[0];
        var width = layer[1];
        var height = layer[2];
        var depth = layer[3];

        var t = deco[1];

        var angle = deco[2] * Math.PI / 180.0;

        var radiusX = (width / 2.0) * (1.0 - t);
        var radiusZ = (depth / 2.0) * (1.0 - t);

        // 장식 공이 잎에 묻히지 않도록 표면에서 조금 띄운다.
        var surfaceOffset = 0.07;

        var x = treeX +
            (radiusX + surfaceOffset) * Math.cos(angle);

        var y = centerY +
            height * (t - 0.5) +
            treeYOffset;

        var z = treeZ +
            (radiusZ + surfaceOffset) * Math.sin(angle);

        var color = decoColors[deco[3]];

        setMaterial(
            color[0],
            color[1],
            color[2]
        );

        drawPart(viewMatrix, x, y, z, decoSize, decoSize, decoSize);
    }

    bindSphereBuffers();
}
