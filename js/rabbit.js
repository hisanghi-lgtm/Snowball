
"use strict";

// 단위 구에 크기변환과 이동을 적용해 토끼의 각 부위를 그린다.
function drawRabbit(viewMatrix) {

    // 구형 버퍼 연결
    bindSphereBuffers();

    // 파스텔 노란색
    var yellowAmbient = vec4(1.0, 0.95, 0.78, 1.0);
    var yellowDiffuse = vec4(1.0, 0.95, 0.78, 1.0);
    var yellowSpecular = vec4(0.1, 0.1, 0.1, 1.0);

    // 당근 코 색상
    var carrotAmbient = vec4(0.90, 0.45, 0.10, 1.0);
    var carrotDiffuse = vec4(0.98, 0.50, 0.12, 1.0);
    var carrotSpecular = vec4(0.20, 0.20, 0.20, 1.0);

    // 귀 안쪽 연분홍색
    var pinkAmbient = vec4(1.0, 0.73, 0.78, 1.0);
    var pinkDiffuse = vec4(1.0, 0.73, 0.78, 1.0);
    var pinkSpecular = vec4(0.1, 0.1, 0.1, 1.0);

    // 노란 방울 색상
    var bellAmbient = vec4(0.9, 0.7, 0.1, 1.0);
    var bellDiffuse = vec4(1.0, 0.85, 0.2, 1.0);
    var bellSpecular = vec4(0.4, 0.4, 0.4, 1.0);

    // 1. 토끼 머리
    setMaterial(
        yellowAmbient,
        yellowDiffuse,
        yellowSpecular
    );

    // 얼굴 텍스쳐를 0번 텍스쳐 유닛에 연결한다.
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, faceTexture);

    gl.uniform1i(
        gl.getUniformLocation(program, "faceTexture"),
        0
    );

    // 머리를 그리는 동안만 정점 변형과 텍스쳐 매핑을 켠다.
    gl.uniform1i(useHeadShapeLoc, 1);
    gl.uniform1i(useFaceTextureLoc, 1);

    drawPart(
        viewMatrix,
        0.0, 0.45, 0.0,
        1.05, 0.9, 0.85
    );

    // 머리를 그린 뒤 기능 해제
    gl.uniform1i(useFaceTextureLoc, 0);
    gl.uniform1i(useHeadShapeLoc, 0);

    // 2. 당근 코
    setMaterial(
        carrotAmbient,
        carrotDiffuse,
        carrotSpecular
    );

    // 원뿔의 꼭짓점이 앞쪽(+Z)을 향하도록 회전한다.
    drawCustomMeshRotated(
        viewMatrix,
        conePointBuffer,
        coneNormalBuffer,
        coneVertexCount,
        0.0, 0.40, 1.00,
        90, 0, 0,
        0.30, 0.78, 0.30
    );

    // 원뿔 버퍼에서 구형 버퍼로 복구
    bindSphereBuffers();

    // 3. 몸통
    setMaterial(
        yellowAmbient,
        yellowDiffuse,
        yellowSpecular
    );

    drawPart(
        viewMatrix,
        0.0, -0.65, 0.0,
        0.8, 0.68, 0.65
    );

    // 4. 양쪽 귀

    // 왼쪽 귀
    drawPart(
        viewMatrix,
        -0.2, 1.43, 0.0,
        0.22, 0.27, 0.15
    );

    // 오른쪽 귀
    drawPart(
        viewMatrix,
        0.2, 1.43, 0.0,
        0.22, 0.27, 0.15
    );

    // 귀 안쪽 분홍색
    setMaterial(
        pinkAmbient,
        pinkDiffuse,
        pinkSpecular
    );

    // 왼쪽 귀 안쪽
    drawPart(
        viewMatrix,
        -0.2, 1.46, 0.14,
        0.12, 0.15, 0.03
    );

    // 오른쪽 귀 안쪽
    drawPart(
        viewMatrix,
        0.2, 1.46, 0.14,
        0.12, 0.15, 0.03
    );

    // 5. 양쪽 팔
    setMaterial(
        yellowAmbient,
        yellowDiffuse,
        yellowSpecular
    );

    // 왼쪽 팔
    drawPart(
        viewMatrix,
        -0.72, -0.4, 0.0,
        0.20, 0.20, 0.20
    );

    // 오른쪽 팔
    drawPart(
        viewMatrix,
        0.72, -0.4, 0.0,
        0.20, 0.20, 0.20
    );

    // 6. 양쪽 발

    // 왼쪽 발
    drawPart(
        viewMatrix,
        -0.3, -1.25, 0.0,
        0.20, 0.20, 0.20
    );

    // 오른쪽 발
    drawPart(
        viewMatrix,
        0.3, -1.25, 0.0,
        0.20, 0.20, 0.20
    );

    // 7. 노란 방울
    setMaterial(
        bellAmbient,
        bellDiffuse,
        bellSpecular
    );

    gl.uniform1i(useBellMarkLoc, 1);

    drawPart(
        viewMatrix,
        0.0, -0.25, 0.68,
        0.15, 0.15, 0.15
    );

    gl.uniform1i(useBellMarkLoc, 0);

    // 8. 몸통의 검은 단추
    setMaterial(
        blackButtonAmbient,
        blackButtonDiffuse,
        blackButtonSpecular
    );

    drawPart(
        viewMatrix,
        0.0, -0.60, 0.60,
        0.09, 0.09, 0.09
    );

    // 마지막에 구형 버퍼 유지
    bindSphereBuffers();
}


// 회전 가능한 원뿔 메시 그리기
function drawCustomMeshRotated(
    viewMatrix,
    pointBuffer,
    normalBuffer,
    vertexCount,
    x, y, z,
    rx, ry, rz,
    sx, sy, sz
) {

    // 원뿔 버퍼 연결
    bindCustomBuffers(
        pointBuffer,
        normalBuffer
    );

    // 모델 변환을 T·Rx·Ry·Rz·S 순서로 곱한다. 정점에는 오른쪽 변환부터 적용된다.
    var modelMatrix = translate(x, y, z);

    // X축 회전
    modelMatrix = mult(
        modelMatrix,
        rotate(rx, vec3(1, 0, 0))
    );

    // Y축 회전
    modelMatrix = mult(
        modelMatrix,
        rotate(ry, vec3(0, 1, 0))
    );

    // Z축 회전
    modelMatrix = mult(
        modelMatrix,
        rotate(rz, vec3(0, 0, 1))
    );

    // 크기 변환
    modelMatrix = mult(
        modelMatrix,
        scalem(sx, sy, sz)
    );

    // 관측 행렬과 모델 행렬을 곱해 모델-뷰 행렬을 만든다.
    modelViewMatrix = mult(
        viewMatrix,
        modelMatrix
    );

    gl.uniformMatrix4fv(
        modelViewMatrixLoc,
        false,
        flatten(modelViewMatrix)
    );

    // 크기변환과 회전이 반영된 법선 행렬

    var rotationMatrix = mult(
        rotate(rx, vec3(1, 0, 0)),
        mult(
            rotate(ry, vec3(0, 1, 0)),
            rotate(rz, vec3(0, 0, 1))
        )
    );

    var rotationViewMatrix = mult(
        viewMatrix,
        rotationMatrix
    );

    normalMatrix = [
        vec3(
            rotationViewMatrix[0][0] / sx,
            rotationViewMatrix[0][1] / sy,
            rotationViewMatrix[0][2] / sz
        ),
        vec3(
            rotationViewMatrix[1][0] / sx,
            rotationViewMatrix[1][1] / sy,
            rotationViewMatrix[1][2] / sz
        ),
        vec3(
            rotationViewMatrix[2][0] / sx,
            rotationViewMatrix[2][1] / sy,
            rotationViewMatrix[2][2] / sz
        )
    ];

    gl.uniformMatrix3fv(
        normalMatrixLoc,
        false,
        flatten(normalMatrix)
    );

    // 연결한 정점 배열을 삼각형 단위로 그린다.
    gl.drawArrays(
        gl.TRIANGLES,
        0,
        vertexCount
    );

    // 다시 구형 버퍼로 복구
    bindSphereBuffers();
}
