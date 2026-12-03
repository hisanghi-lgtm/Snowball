
"use strict";

// 단위 구를 y축 방향으로 눌러 눈 바닥과 눈더미를 만든다.
function drawGround(viewMatrix) {

    // 얼굴 텍스쳐와 방울 문양은 눈 바닥에 적용하지 않는다.
    gl.uniform1i(useFaceTextureLoc, 0);
    gl.uniform1i(useHeadShapeLoc, 0);
    gl.uniform1i(useBellMarkLoc, 0);

    // 구형 메시 버퍼 연결
    bindSphereBuffers();

    // 기본 눈 색상
    var snowAmbient = vec4(0.92, 0.96, 1.0, 1.0);
    var snowDiffuse = vec4(0.95, 0.98, 1.0, 1.0);
    var snowSpecular = vec4(0.15, 0.15, 0.15, 1.0);

    // 쌓인 눈 색상
    var moundAmbient = vec4(0.98, 0.99, 1.0, 1.0);
    var moundDiffuse = vec4(1.0, 1.0, 1.0, 1.0);
    var moundSpecular = vec4(0.1, 0.1, 0.1, 1.0);

    // 연한 하늘색 눈
    var blueAmbient = vec4(0.83, 0.92, 1.0, 1.0);
    var blueDiffuse = vec4(0.90, 0.96, 1.0, 1.0);
    var blueSpecular = vec4(0.1, 0.1, 0.1, 1.0);

    // 1. 기본 눈 바닥
    setMaterial(
        snowAmbient,
        snowDiffuse,
        snowSpecular
    );

    // x축과 z축으로 같은 크기변환을 적용해 바닥을 원형으로 만든다.
    drawPart(
        viewMatrix,
        1.05, -1.72, 0.0,
        4.0, 0.25, 4.0
    );

    // 2. 토끼 주변에 쌓인 눈
    setMaterial(
        moundAmbient,
        moundDiffuse,
        moundSpecular
    );

    // 가운데 눈더미를 토끼 앞으로 옮겨 발이 눈에 묻히게 한다.
    drawPart(
        viewMatrix,
        0.0, -1.48, 0.30,
        0.95, 0.78, 0.78
    );

    // 왼쪽 작은 눈더미
    drawPart(
        viewMatrix,
        -0.75, -1.62, 0.25,
        0.55, 0.27, 0.55
    );

    // 오른쪽 작은 눈더미
    drawPart(
        viewMatrix,
        0.72, -1.63, 0.20,
        0.60, 0.25, 0.55
    );

    

    // 눈사람 느낌의 검은 단추 2개
    setMaterial(
        blackButtonAmbient,
        blackButtonDiffuse,
        blackButtonSpecular
    );

    // 토끼와 눈 사이 단추
    drawPart(
        viewMatrix,
        0.0, -0.83, 0.69,
        0.075, 0.075, 0.075
    );

    // 눈 위 단추
    drawPart(
        viewMatrix,
        0.0, -1.10, 0.94,
        0.08, 0.08, 0.08
    );

    // 3. 눈 바닥에 자연스러운 굴곡 추가
    setMaterial(
        blueAmbient,
        blueDiffuse,
        blueSpecular
    );

    // 트리 뒤쪽의 낮은 눈더미
    drawPart(
        viewMatrix,
        2.15, -1.62, -0.50,
        0.95, 0.22, 0.65
    );

    // 바닥 왼쪽의 작은 눈
    drawPart(
        viewMatrix,
        -1.35, -1.70, -0.25,
        0.50, 0.17, 0.45
    );

    // 바닥 오른쪽의 작은 눈
    drawPart(
        viewMatrix,
        3.15, -1.68, 0.20,
        0.55, 0.18, 0.48
    );
}
