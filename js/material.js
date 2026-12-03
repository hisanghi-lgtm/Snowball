
"use strict";

var ambientProduct;
var diffuseProduct;
var specularProduct;

// 동차 좌표의 w가 0인 평행광
var lightPosition = vec4(0.0, 1.0, 2.0, 0.0);
var lightAmbient = vec4(0.5, 0.5, 0.5, 1.0);
var lightDiffuse = vec4(0.6, 0.6, 0.6, 1.0);
var lightSpecular = vec4(0.2, 0.2, 0.2, 1.0);

var materialAmbient = vec4(1.0, 0.95, 0.78, 1.0);
var materialDiffuse = vec4(1.0, 0.95, 0.78, 1.0);
var materialSpecular = vec4(0.1, 0.1, 0.1, 1.0);
var materialShininess = 20.0;

var blackButtonAmbient = vec4(0.12, 0.12, 0.12, 1.0);
var blackButtonDiffuse = vec4(0.18, 0.18, 0.18, 1.0);
var blackButtonSpecular = vec4(0.35, 0.35, 0.35, 1.0);

function setMaterial(a, d, s) {
    materialAmbient = a;
    materialDiffuse = d;
    materialSpecular = s;

    ambientProduct = mult(lightAmbient, materialAmbient);
    diffuseProduct = mult(lightDiffuse, materialDiffuse);
    specularProduct = mult(lightSpecular, materialSpecular);

    gl.uniform4fv(gl.getUniformLocation(program, "ambientProduct"), flatten(ambientProduct));

    gl.uniform4fv(gl.getUniformLocation(program, "diffuseProduct"), flatten(diffuseProduct));

    gl.uniform4fv(gl.getUniformLocation(program, "specularProduct"), flatten(specularProduct));
}

function drawPart(viewMatrix, x, y, z, sx, sy, sz) {
    modelViewMatrix = mult(viewMatrix, mult(translate(x, y, z), scalem(sx, sy, sz)));

    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(modelViewMatrix));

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

    gl.uniformMatrix3fv(normalMatrixLoc, false, flatten(normalMatrix));

    gl.drawArrays(gl.TRIANGLES, 0, index);
}
