
"use strict";

// 관측 위치와 직교 투영의 관측 볼륨
var near = -10;
var far = 10;

var radius = 8.0;
var cameraMagnification = 1.0;
var maxCameraMagnification = 2.3;
var theta = 0.0;
var phi = 0.12;

var eye;
var at = vec3(1.05, 0.93, 0.0);
var up = vec3(0.0, 1.0, 0.0);

var isDragging = false;
var lastMouseX = 0;
var lastMouseY = 0;
var mouseSensitivity = 0.005;

// 관측 방향과 위쪽 벡터가 평행해지지 않도록 고도각을 제한한다.
function limitPhi() {
    var limit = Math.PI / 2.0 - 0.1;

    if (phi > limit) {
        phi = limit;
    }

    if (phi < -limit) {
        phi = -limit;
    }
}

// 두 각도로 관측 위치를 정하고 lookAt()으로 관측 행렬을 구한다.
function getViewMatrix() {
    eye = add(at, vec3(radius * Math.sin(theta) * Math.cos(phi), radius * Math.sin(phi), radius * Math.cos(theta) * Math.cos(phi)));

    return lookAt(eye, at, up);
}

// 마우스 드래그 회전 설정
function setupMouseDrag(canvas) {

    // 터치 기기에서도 드래그 가능하도록 설정
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";

    canvas.addEventListener("pointerdown", function(event) {
        if (event.pointerType === "mouse" && event.button !== 0) {
            return;
        }

        isDragging = true;

        lastMouseX = event.clientX;
        lastMouseY = event.clientY;

        canvas.setPointerCapture(event.pointerId);
        canvas.style.cursor = "grabbing";
    });

    canvas.addEventListener("pointermove", function(event) {

        if (!isDragging) {
            return;
        }

        var dx = event.clientX - lastMouseX;
        var dy = event.clientY - lastMouseY;

        theta += dx * mouseSensitivity;

        phi += dy * mouseSensitivity;

        limitPhi();

        lastMouseX = event.clientX;
        lastMouseY = event.clientY;
    });

    canvas.addEventListener("pointerup", function(event) {
        isDragging = false;
        canvas.style.cursor = "grab";

        if (canvas.hasPointerCapture(event.pointerId)) {
            canvas.releasePointerCapture(event.pointerId);
        }
    });

    canvas.addEventListener("pointercancel", function() {
        isDragging = false;
        canvas.style.cursor = "grab";
    });

    canvas.addEventListener("lostpointercapture", function() {
        isDragging = false;
        canvas.style.cursor = "grab";
    });
}

// 휠 방향에 따라 직교 투영의 확대 배율을 조절한다.
function setupMouseZoom(canvas) {
    canvas.addEventListener("wheel", function(event) {
        if (event.ctrlKey || event.metaKey || event.deltaY === 0) {
            return;
        }

        event.preventDefault();
        var step = event.deltaY < 0 ? 1.08 : 1.0 / 1.08;
        cameraMagnification = Math.max(0.55, Math.min(maxCameraMagnification, cameraMagnification * step));
    }, { passive: false });
}