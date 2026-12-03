
"use strict";

// 정사면체를 재귀적으로 분할해 단위 구를 만든다.
var numTimesToSubdivide = 5;
var index = 0;

var pointsArray = [];
var normalsArray = [];

var nBuffer;
var vBuffer;

// 정사면체 정점
var va = vec4(0.0, 0.0, -1.0, 1);
var vb = vec4(0.0, 0.942809, 0.333333, 1);
var vc = vec4(-0.816497, -0.471405, 0.333333, 1);
var vd = vec4(0.816497, -0.471405, 0.333333, 1);


// 단위 구에서는 원점에서 정점으로 향하는 벡터가 정점 법선이다.
function triangle(a, b, c) {
    pointsArray.push(a);
    pointsArray.push(b);
    pointsArray.push(c);

    normalsArray.push(a[0], a[1], a[2], 0.0);
    normalsArray.push(b[0], b[1], b[2], 0.0);
    normalsArray.push(c[0], c[1], c[2], 0.0);

    index += 3;
}


// 변의 중점을 정규화해서 단위 구 표면으로 옮기고 면을 네 개로 나눈다.
function divideTriangle(a, b, c, count) {
    if (count > 0) {
        var ab = mix(a, b, 0.5);
        var ac = mix(a, c, 0.5);
        var bc = mix(b, c, 0.5);

        ab = normalize(ab, true);
        ac = normalize(ac, true);
        bc = normalize(bc, true);

        divideTriangle(a, ab, ac, count - 1);
        divideTriangle(ab, b, bc, count - 1);
        divideTriangle(bc, c, ac, count - 1);
        divideTriangle(ab, bc, ac, count - 1);
    }
    else {
        triangle(a, b, c);
    }
}


// 정사면체의 네 면을 각각 분할한다.
function tetrahedron(a, b, c, d, n) {
    divideTriangle(a, b, c, n);
    divideTriangle(d, c, b, n);
    divideTriangle(a, d, b, n);
    divideTriangle(a, c, d, n);
}


// 분할 결과를 정점 위치 버퍼와 법선 버퍼에 올린다.
function updateSphere() {
    index = 0;
    pointsArray = [];
    normalsArray = [];

    tetrahedron(va, vb, vc, vd, numTimesToSubdivide);

    // 법선 데이터 저장
    gl.bindBuffer(gl.ARRAY_BUFFER, nBuffer);
    gl.bufferData(
        gl.ARRAY_BUFFER,
        flatten(normalsArray),
        gl.STATIC_DRAW
    );

    // 정점 데이터 저장
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
    gl.bufferData(
        gl.ARRAY_BUFFER,
        flatten(pointsArray),
        gl.STATIC_DRAW
    );
}

// 구를 그리기 전에 정점 위치와 법선 버퍼를 정점 속성에 연결한다.
function bindSphereBuffers() {
    gl.bindBuffer(gl.ARRAY_BUFFER, nBuffer);
    gl.vertexAttribPointer(vNormalLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vNormalLoc);

    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
    gl.vertexAttribPointer(vPositionLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vPositionLoc);
}
