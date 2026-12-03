
"use strict";

var canvas;
var gl;
var program;
var showGlass = true;
var showSnow = true;
var lastFrameTime;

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

    program = initShaders(gl, "vertex-shader", "fragment-shader");

    if (!program) {
        console.error("Shader 프로그램 초기화 실패");
        return;
    }

    gl.useProgram(program);

    modelViewMatrixLoc = gl.getUniformLocation(program, "modelViewMatrix");

    projectionMatrixLoc = gl.getUniformLocation(program, "projectionMatrix");

    normalMatrixLoc = gl.getUniformLocation(program, "normalMatrix");

    useFaceTextureLoc = gl.getUniformLocation(program, "useFaceTexture");

    useHeadShapeLoc = gl.getUniformLocation(program, "useHeadShape");

    useBellMarkLoc = gl.getUniformLocation(program, "useBellMark");

    useWoodLoc = gl.getUniformLocation(program, "useWood");
    useGlassLoc = gl.getUniformLocation(program, "useGlass");

    gl.uniform1i(useFaceTextureLoc, 0);
    gl.uniform1i(useHeadShapeLoc, 0);
    gl.uniform1i(useBellMarkLoc, 0);

    createFaceTexture();

    gl.uniform1i(gl.getUniformLocation(program, "faceTexture"), 0);

    nBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, nBuffer);

    vNormalLoc = gl.getAttribLocation(program, "vNormal");
    gl.vertexAttribPointer(vNormalLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vNormalLoc);

    vBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);

    vPositionLoc = gl.getAttribLocation(program, "vPosition");
    gl.vertexAttribPointer(vPositionLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vPositionLoc);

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

    setupMouseDrag(canvas);
    setupMouseZoom(canvas);

    gl.uniform4fv(gl.getUniformLocation(program, "lightPosition"), flatten(lightPosition));

    gl.uniform1f(gl.getUniformLocation(program, "shininess"), materialShininess);

    window.requestAnimFrame(render);
};

function resizeCanvas() {
    var pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));
    gl.viewport(0, 0, canvas.width, canvas.height);
}

function render() {
    var now = performance.now();
    var deltaSeconds = lastFrameTime === undefined
        ? 0 : Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    if (showSnow) {
        updateSnow(deltaSeconds);
    }

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    var viewMatrix = getViewMatrix();

    // 기울어진 화면에서 유리와 받침대가 차지하는 최대 길이를 구한다.
    var baseExtent = (at[1] - baseBottomY) * Math.cos(phi) +
        baseOuterRadius * Math.abs(Math.sin(phi));
    var glassExtent = glassRadius + Math.abs(at[1] - glassCenterY) * Math.cos(phi);
    var halfSize = Math.max(baseOuterRadius, baseExtent, glassExtent) + 0.22;

    var shortSide = Math.min(canvas.clientWidth, canvas.clientHeight);
    var initialSceneSize = Math.max(1, Math.min(680, shortSide - 24));
    var halfShortSide = halfSize * 1.18 * shortSide /
        (initialSceneSize * cameraMagnification);
    var aspect = canvas.width / canvas.height;
    var halfWidth = halfShortSide * Math.max(1.0, aspect);
    var halfHeight = halfShortSide * Math.max(1.0, 1.0 / aspect);

    // 창 비율에 맞춰 투영 범위를 조정해 구가 가로로 늘어나지 않게 한다.
    projectionMatrix = ortho(-halfWidth, halfWidth, -halfHeight, halfHeight, near + radius, far + radius);

    gl.uniformMatrix4fv(projectionMatrixLoc, false, flatten(projectionMatrix));

    // 불투명한 물체를 먼저 그려 깊이 버퍼를 채운다.
    drawRabbit(viewMatrix);

    drawTree(viewMatrix);

    drawGround(viewMatrix);

    drawBase(viewMatrix);
    if (showSnow) {
        drawSnow(viewMatrix);
    }

    // * AI 도움을 받은 유리 외피 렌더링 순서 *
    if (showGlass) {
        drawGlass(viewMatrix);
    }

    window.requestAnimFrame(render);
}
