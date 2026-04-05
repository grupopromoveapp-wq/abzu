// =============================================================
// 3D Viewport — Babylon.js
// Um "mundo inicial" estilo Unity/Unreal com grid, eixos e cubo
// =============================================================

// ---------- Inicialização ----------

const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true, { antialias: true });

// Redimensiona automaticamente ao mudar tamanho da janela
window.addEventListener("resize", () => engine.resize());

// ---------- Funções de criação ----------

/**
 * Cria e retorna a cena principal com câmera e iluminação.
 */
function createScene() {
  const scene = new BABYLON.Scene(engine);

  // Cor de fundo neutra (cinza escuro, estilo editor)
  scene.clearColor = new BABYLON.Color4(0.18, 0.18, 0.22, 1);

  // --- Câmera ArcRotate ---
  // alpha/beta posicionam a câmera em perspectiva isométrica agradável
  const camera = new BABYLON.ArcRotateCamera(
    "camera",
    -Math.PI / 3,   // alpha  — rotação horizontal
    Math.PI / 3,    // beta   — rotação vertical
    25,             // radius — distância do alvo
    new BABYLON.Vector3(0, 0, 0), // alvo no centro do mundo
    scene
  );
  camera.lowerRadiusLimit = 3;   // zoom mínimo
  camera.upperRadiusLimit = 150; // zoom máximo
  camera.wheelPrecision = 10;    // sensibilidade do scroll
  camera.attachControl(canvas, true);

  // --- Iluminação hemisférica ---
  // Simula luz ambiente vinda de cima/baixo
  const light = new BABYLON.HemisphericLight(
    "hemiLight",
    new BABYLON.Vector3(0, 1, 0),
    scene
  );
  light.intensity = 1.0;
  light.groundColor = new BABYLON.Color3(0.3, 0.3, 0.35);

  return scene;
}

/**
 * Cria o ground 100×100 com GridMaterial.
 * - Cada quadrado = 1 unidade
 * - Linhas destacadas a cada 10 unidades
 * - Cores neutras
 */
function createGrid(scene) {
  // Material de grid (requer babylonjs.materials)
  const gridMat = new BABYLON.GridMaterial("gridMat", scene);
  gridMat.majorUnitFrequency = 10;                          // destaque a cada 10 u
  gridMat.minorUnitVisibility = 0.45;                       // visibilidade das linhas menores
  gridMat.gridRatio = 1;                                    // 1 unidade = 1 quadrado
  gridMat.backFaceCulling = false;
  gridMat.mainColor = new BABYLON.Color3(0.95, 0.95, 0.95); // cor das linhas principais
  gridMat.lineColor = new BABYLON.Color3(0.95, 0.95, 0.95); // cor das linhas do grid
  gridMat.opacity = 0.98;

  // Plano do ground
  const ground = BABYLON.MeshBuilder.CreateGround(
    "ground",
    { width: 100, height: 100, subdivisions: 1 },
    scene
  );
  ground.material = gridMat;
  ground.position.y = 0;

  return ground;
}

/**
 * Cria linhas de referência dos eixos X (vermelho), Y (verde), Z (azul)
 * partindo da origem (0,0,0).
 */
function createAxes(scene) {
  const axisLength = 8; // comprimento de cada eixo

  // Função auxiliar: cria uma linha de eixo
  function makeAxis(name, start, end, color) {
    const line = BABYLON.MeshBuilder.CreateLines(
      name,
      { points: [start, end] },
      scene
    );
    line.color = color;
    line.isPickable = false;
    return line;
  }

  // Eixo X — vermelho
  makeAxis(
    "axisX",
    BABYLON.Vector3.Zero(),
    new BABYLON.Vector3(axisLength, 0, 0),
    new BABYLON.Color3(1, 0.2, 0.2)
  );

  // Eixo Y — verde
  makeAxis(
    "axisY",
    BABYLON.Vector3.Zero(),
    new BABYLON.Vector3(0, axisLength, 0),
    new BABYLON.Color3(0.2, 1, 0.2)
  );

  // Eixo Z — azul
  makeAxis(
    "axisZ",
    BABYLON.Vector3.Zero(),
    new BABYLON.Vector3(0, 0, axisLength),
    new BABYLON.Color3(0.2, 0.4, 1)
  );
}

/**
 * Cria um cubo de referência no centro da cena (1×1×1)
 * para dar noção de escala.
 */
function createReferenceCube(scene) {
  const cube = BABYLON.MeshBuilder.CreateBox(
    "refCube",
    { size: 1 },
    scene
  );
  cube.position = new BABYLON.Vector3(0, 0.5, 0); // apoia no grid

  const mat = new BABYLON.StandardMaterial("cubeMat", scene);
  mat.diffuseColor = new BABYLON.Color3(0.6, 0.6, 0.65);
  mat.specularColor = new BABYLON.Color3(0.3, 0.3, 0.3);
  mat.alpha = 0.85;
  cube.material = mat;

  return cube;
}

// ---------- Montagem da cena ----------

const scene = createScene();
createGrid(scene);
createAxes(scene);
createReferenceCube(scene);

// ---------- Render loop ----------

engine.runRenderLoop(() => {
  scene.render();
});
