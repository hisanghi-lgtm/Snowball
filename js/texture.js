
"use strict";

// 얼굴 텍스쳐
var faceTexture;


// 얼굴 PNG를 2차원 텍스쳐로 불러온다.
function createFaceTexture() {
    faceTexture = gl.createTexture();

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, faceTexture);

    // PNG가 로드될 때까지 투명한 1×1 텍스쳐를 사용한다.
    gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([0, 0, 0, 0])
    );

    // 선형 필터링을 사용하고 텍스쳐 좌표는 가장자리에서 제한한다.
    gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR
    );

    gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MAG_FILTER,
        gl.LINEAR
    );

    gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_WRAP_S,
        gl.CLAMP_TO_EDGE
    );

    gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_WRAP_T,
        gl.CLAMP_TO_EDGE
    );

    // 이미지가 로드되면 임시 텍스쳐의 내용을 교체한다.
    var image = new Image();

    image.onload = function() {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, faceTexture);

        gl.pixelStorei(
            gl.UNPACK_FLIP_Y_WEBGL,
            true
        );

        gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            image
        );

        console.log("얼굴 텍스처 로딩 완료");
    };

    image.onerror = function() {
        console.error("얼굴 텍스처 로딩 실패");
    };

    image.src = "./textures/face.png";
}
