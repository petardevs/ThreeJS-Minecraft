import * as THREE from "https://unpkg.com/three@0.161.0/build/three.module.js";

const textureUrls = {
  grassTop: "../../assets/textures/minecraft/grass-top.png",
  grassSide: "../../assets/textures/minecraft/grass-side.png",
  dirt: "../../assets/textures/minecraft/dirt.png",
  oakLogSide: "../../assets/textures/minecraft/oak-log.png",
  oakLogTop: "../../assets/textures/minecraft/oak-log-top.png",
  oakLeaves: "../../assets/textures/minecraft/oak-leaves.png",
  oakPlanks: "../../assets/textures/minecraft/oak-planks.png",
};

function createFallbackTexture(color) {
  const data = new Uint8Array(color);
  const texture = new THREE.DataTexture(data, 1, 1, THREE.RGBFormat);
  texture.needsUpdate = true;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function loadTexture(url) {
  return new Promise((resolve, reject) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (texture) => {
        texture.magFilter = THREE.NearestFilter;
        texture.minFilter = THREE.NearestFilter;
        texture.colorSpace = THREE.SRGBColorSpace;
        resolve(texture);
      },
      undefined,
      () => {
        console.warn(`Texture missing: ${url}`);
        resolve(createFallbackTexture([255, 0, 255]));
      }
    );
  });
}

export async function loadBlockMaterials() {
  const [grassTop, grassSide, dirt, oakLogSide, oakLogTop, oakLeaves, oakPlanks] = await Promise.all([
    loadTexture(textureUrls.grassTop),
    loadTexture(textureUrls.grassSide),
    loadTexture(textureUrls.dirt),
    loadTexture(textureUrls.oakLogSide),
    loadTexture(textureUrls.oakLogTop),
    loadTexture(textureUrls.oakLeaves),
    loadTexture(textureUrls.oakPlanks),
  ]);

  const grass = [
    new THREE.MeshLambertMaterial({ map: grassSide }), // right
    new THREE.MeshLambertMaterial({ map: grassSide }), // left
    new THREE.MeshLambertMaterial({ map: grassTop }), // top
    new THREE.MeshLambertMaterial({ map: dirt }), // bottom
    new THREE.MeshLambertMaterial({ map: grassSide }), // front
    new THREE.MeshLambertMaterial({ map: grassSide }), // back
  ];

  const dirtMat = new THREE.MeshLambertMaterial({ map: dirt });
  const dirtSet = [dirtMat, dirtMat, dirtMat, dirtMat, dirtMat, dirtMat];

  const oakLogSideMat = new THREE.MeshLambertMaterial({ map: oakLogSide });
  const oakLogTopMat = new THREE.MeshLambertMaterial({ map: oakLogTop });
  const oakLog = [
    oakLogSideMat,
    oakLogSideMat,
    oakLogTopMat,
    oakLogTopMat,
    oakLogSideMat,
    oakLogSideMat,
  ];

  const oakLeavesMat = new THREE.MeshLambertMaterial({ map: oakLeaves });
  const oakLeavesSet = [oakLeavesMat, oakLeavesMat, oakLeavesMat, oakLeavesMat, oakLeavesMat, oakLeavesMat];

  const oakPlanksMat = new THREE.MeshLambertMaterial({ map: oakPlanks });
  const oakPlanksSet = [oakPlanksMat, oakPlanksMat, oakPlanksMat, oakPlanksMat, oakPlanksMat, oakPlanksMat];

  return {
    grass,
    dirt: dirtSet,
    oakLog,
    oakLeaves: oakLeavesSet,
    oakPlanks: oakPlanksSet,
  };
}
