
"use strict";

// 주변광, 확산 반사, 집중 반사에 쓰는 광원과 재질의 곱
var ambientProduct;
var diffuseProduct;
var specularProduct;

// 동차 좌표의 w가 0인 평행광
var lightPosition = vec4(0.0, 1.0, 2.0, 0.0);
var lightAmbient = vec4(0.5, 0.5, 0.5, 1.0);
var lightDiffuse = vec4(0.6, 0.6, 0.6, 1.0);
var lightSpecular = vec4(0.2, 0.2, 0.2, 1.0);

// 기본 재질
var materialAmbient = vec4(1.0, 0.95, 0.78, 1.0);
var materialDiffuse = vec4(1.0, 0.95, 0.78, 1.0);
var materialSpecular = vec4(0.1, 0.1, 0.1, 1.0);
var materialShininess = 20.0;

// 검은 단추 색상
var blackButtonAmbient = vec4(0.12, 0.12, 0.12, 1.0);
var blackButtonDiffuse = vec4(0.18, 0.18, 0.18, 1.0);
var blackButtonSpecular = vec4(0.35, 0.35, 0.35, 1.0);


// 광원 색과 재질의 반사 계수를 성분별로 곱해 셰이더에 보낸다.
function setMaterial(a, d, s) {
    materialAmbient = a;
    materialDiffuse = d;
    materialSpecular = s;

    ambientProduct = mult(lightAmbient, materialAmbient);
    diffuseProduct = mult(lightDiffuse, materialDiffuse);
    specularProduct = mult(lightSpecular, materialSpecular);

    gl.uniform4fv(
        gl.getUniformLocation(program, "ambientProduct"),
        flatten(ambientProduct)
    );

    gl.uniform4fv(
        gl.getUniformLocation(program, "diffuseProduct"),
        flatten(diffuseProduct)
    );

    gl.uniform4fv(
        gl.getUniformLocation(program, "specularProduct"),
        flatten(specularProduct)
    );
}


// 단위 구에 크기변환과 이동을 적용하고 관측 행렬과 곱한다.
function drawPart(viewMatrix, x, y, z, sx, sy, sz) {
    modelViewMatrix = mult(
        viewMatrix,
        mult(
            translate(x, y, z),
            scalem(sx, sy, sz)
        )
    );

    gl.uniformMatrix4fv(
        modelViewMatrixLoc,
        false,
        flatten(modelViewMatrix)
    );

    // 축마다 크기변환이 다르면 법선에는 각 축의 역배율을 적용한다.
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

    gl.uniformMatrix3fv(
        normalMatrixLoc,
        false,
        flatten(normalMatrix)
    );

    gl.drawArrays(gl.TRIANGLES, 0, index);
}
