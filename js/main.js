
"use strict";

// WebGL 기본 변수
var canvas;
var gl;
var program;
var showGlass = true;
var showSnow = true;
var lastFrameTime;

// 셰이더에 전달할 행렬과 uniform 위치
var modelViewMatrix;
var projectionMatrix;
var modelViewMatrixLoc;
var projectionMatrixLoc;

var normalMatrix;
var normalMatrixLoc;

var useFaceTextureLoc;
var useHeadShapeLoc;
var useBellMarkLoc;
var useWoodLoc;
var useGlassLoc;
var vPositionLoc;
var vNormalLoc;


// WebGL 컨텍스트, 셰이더 프로그램, 정점 속성 초기화
window.onload = function init() {
    canvas = document.getElementById("gl-canvas");

    gl = WebGLUtils.setupWebGL(canvas);

    if (!gl) {
        alert("WebGL isn't available");
        return;
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    gl.clearColor(10 / 255, 20 / 255, 39 / 255, 1.0);
    gl.enable(gl.DEPTH_TEST);

    // 정점 셰이더와 단편 셰이더를 연결한다.
    program = initShaders(
        gl,
        "vertex-shader",
        "fragment-shader"
    );

    if (!program) {
        console.error("Shader 프로그램 초기화 실패");
        return;
    }

    gl.useProgram(program);

    // 프레임마다 사용할 uniform 위치를 미리 저장한다.
    modelViewMatrixLoc = gl.getUniformLocation(
        program, "modelViewMatrix"
    );

    projectionMatrixLoc = gl.getUniformLocation(
        program, "projectionMatrix"
    );

    normalMatrixLoc = gl.getUniformLocation(
        program, "normalMatrix"
    );

    useFaceTextureLoc = gl.getUniformLocation(
        program, "useFaceTexture"
    );

    useHeadShapeLoc = gl.getUniformLocation(
        program, "useHeadShape"
    );

    useBellMarkLoc = gl.getUniformLocation(
        program, "useBellMark"
    );

    useWoodLoc = gl.getUniformLocation(program, "useWood");
    useGlassLoc = gl.getUniformLocation(program, "useGlass");

    // 캐릭터 전용 셰이더 기능은 해당 부위를 그릴 때만 켠다.
    gl.uniform1i(useFaceTextureLoc, 0);
    gl.uniform1i(useHeadShapeLoc, 0);
    gl.uniform1i(useBellMarkLoc, 0);

    // 얼굴 텍스쳐 생성
    createFaceTexture();

    gl.uniform1i(
        gl.getUniformLocation(program, "faceTexture"),
        0
    );

    // 법선 버퍼
    nBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, nBuffer);

    vNormalLoc = gl.getAttribLocation(program, "vNormal");
    gl.vertexAttribPointer(vNormalLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vNormalLoc);

    // 정점 버퍼
    vBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);

    vPositionLoc = gl.getAttribLocation(program, "vPosition");
    gl.vertexAttribPointer(vPositionLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vPositionLoc);

    // 단위 구와 장면에 사용할 도형의 버퍼를 준비한다.
    updateSphere();

    initTreeModels();
    initBase();
    initGlass();
    initSnow();

    var glassButton = document.getElementById("toggle-glass");
    glassButton.onclick = function() {
        showGlass = !showGlass;
        glassButton.textContent = showGlass ? "유리 외피 숨기기" : "유리 외피 보이기";
    };

    var snowButton = document.getElementById("toggle-snow");
    snowButton.onclick = function() {
        showSnow = !showSnow;
        snowButton.textContent = showSnow ? "눈 내리기 끄기" : "눈 내리기 켜기";
    };

    // 드래그는 관측 각도, 휠은 직교 투영 범위를 바꾼다.
    setupMouseDrag(canvas);
    setupMouseZoom(canvas);

    // 평행광 방향과 재질의 반짝임 계수를 전달한다.
    gl.uniform4fv(
        gl.getUniformLocation(program, "lightPosition"),
        flatten(lightPosition)
    );

    gl.uniform1f(
        gl.getUniformLocation(program, "shininess"),
        materialShininess
    );

    window.requestAnimFrame(render);
};


// 캔버스 표시 크기에 맞게 그리기 버퍼와 뷰포트를 조정한다.
function resizeCanvas() {
    var pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));
    gl.viewport(0, 0, canvas.width, canvas.height);
}

// 프레임마다 눈송이 위치를 갱신하고 장면을 다시 그린다.
function render() {
    var now = performance.now();
    var deltaSeconds = lastFrameTime === undefined
        ? 0 : Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    if (showSnow) {
        updateSnow(deltaSeconds);
    }

    // 색상 버퍼와 깊이 버퍼를 지운다.
    gl.clear(
        gl.COLOR_BUFFER_BIT |
        gl.DEPTH_BUFFER_BIT
    );

    // lookAt()으로 구한 관측 행렬
    var viewMatrix = getViewMatrix();

    // 기울어진 화면에서 유리와 받침대가 차지하는 최대 길이를 구한다.
    var baseExtent = (at[1] - baseBottomY) * Math.cos(phi) +
        baseOuterRadius * Math.abs(Math.sin(phi));
    var glassExtent = glassRadius + Math.abs(at[1] - glassCenterY) * Math.cos(phi);
    var halfSize = Math.max(baseOuterRadius, baseExtent, glassExtent) + 0.22;

    // 기본 크기는 이전과 비슷하게 두고 확대하면 화면 전체를 사용한다.
    var shortSide = Math.min(canvas.clientWidth, canvas.clientHeight);
    var initialSceneSize = Math.max(1, Math.min(680, shortSide - 24));
    var halfShortSide = halfSize * 1.18 * shortSide /
        (initialSceneSize * cameraMagnification);
    var aspect = canvas.width / canvas.height;
    var halfWidth = halfShortSide * Math.max(1.0, aspect);
    var halfHeight = halfShortSide * Math.max(1.0, 1.0 / aspect);

    // 관측 볼륨을 화면 비율에 맞춰 구가 타원으로 보이지 않게 한다.
    projectionMatrix = ortho(
        -halfWidth,
        halfWidth,
        -halfHeight,
        halfHeight,
        near + radius,
        far + radius
    );

    gl.uniformMatrix4fv(
        projectionMatrixLoc,
        false,
        flatten(projectionMatrix)
    );

    // 불투명한 물체를 먼저 그려 깊이 버퍼를 채운다.
    drawRabbit(viewMatrix);

    drawTree(viewMatrix);

    drawGround(viewMatrix);

    drawBase(viewMatrix);
    if (showSnow) {
        drawSnow(viewMatrix);
    }

    // * AI 도움을 받은 유리 외피 렌더링 순서 *
    // 불투명한 장면을 그린 뒤 외피를 알파 블렌딩한다.
    if (showGlass) {
        drawGlass(viewMatrix);
    }

    window.requestAnimFrame(render);
}
