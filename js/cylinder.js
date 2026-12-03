"use strict";

// 위아래 원 둘레의 정점을 삼각형으로 연결해 받침대 한 단을 만든다.
function createCylinder(bottomRadius, topRadius, height) {
    var positions = [];
    var normals = [];
    var segments = 96;
    var slope = (bottomRadius - topRadius) / height;
    var bottomCenter = vec4(0, 0, 0, 1);
    var topCenter = vec4(0, height, 0, 1);
    var down = vec4(0, -1, 0, 0);
    var up = vec4(0, 1, 0, 0);

    for (var i = 0; i < segments; i++) {
        var a = 2 * Math.PI * i / segments;
        var b = 2 * Math.PI * (i + 1) / segments;
        var ax = Math.cos(a), az = Math.sin(a);
        var bx = Math.cos(b), bz = Math.sin(b);
        var lowerA = vec4(bottomRadius * ax, 0, bottomRadius * az, 1);
        var lowerB = vec4(bottomRadius * bx, 0, bottomRadius * bz, 1);
        var upperA = vec4(topRadius * ax, height, topRadius * az, 1);
        var upperB = vec4(topRadius * bx, height, topRadius * bz, 1);
        var normalA = normalize(vec4(ax, slope, az, 0), true);
        var normalB = normalize(vec4(bx, slope, bz, 0), true);

        // 옆면은 기울어진 법선 벡터를 사용하고, 뚜껑의 법선은 y축 방향이다.
        positions.push(lowerA, upperA, upperB, lowerA, upperB, lowerB);
        normals.push(normalA, normalA, normalB, normalA, normalB, normalB);
        positions.push(bottomCenter, lowerA, lowerB, topCenter, upperB, upperA);
        normals.push(down, down, down, up, up, up);
    }

    return createSnowballMesh(positions, normals);
}

function createSnowballMesh(positions, normals) {
    var positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(positions), gl.STATIC_DRAW);

    var normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(normals), gl.STATIC_DRAW);

    return {
        positionBuffer: positionBuffer,
        normalBuffer: normalBuffer,
        count: positions.length
    };
}

// 도형 크기는 정점 좌표에 이미 반영되어 모델-뷰 행렬에는 이동만 추가한다.
function drawSnowballMesh(mesh, viewMatrix, x, y) {
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.positionBuffer);
    gl.vertexAttribPointer(vPositionLoc, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normalBuffer);
    gl.vertexAttribPointer(vNormalLoc, 4, gl.FLOAT, false, 0, 0);

    var mv = mult(viewMatrix, translate(x, y, 0));
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(mv));
    // 열 단위로 전달되는 배열을 구성한다. 이동은 법선에 영향을 주지 않는다.
    gl.uniformMatrix3fv(normalMatrixLoc, false, new Float32Array([
        mv[0][0], mv[1][0], mv[2][0],
        mv[0][1], mv[1][1], mv[2][1],
        mv[0][2], mv[1][2], mv[2][2]
    ]));
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
}