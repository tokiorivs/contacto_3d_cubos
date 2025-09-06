import * as THREE from 'https://cdn.skypack.dev/three@0.132.2';
import { EffectComposer } from 'https://cdn.skypack.dev/three@0.132.2/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.skypack.dev/three@0.132.2/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.skypack.dev/three@0.132.2/examples/jsm/postprocessing/UnrealBloomPass.js';

// 1. Configuración básica de la escena
const scene = new THREE.Scene();
const container = document.querySelector('.main-container');
const canvas = document.getElementById('bg-canvas');

const sizes = {
    width: container.clientWidth,
    height: container.clientHeight
};

// 2. Cámara
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100);
camera.position.z = 30; // Ajustamos la posición de la cámara para ver las partículas
scene.add(camera);

// 3. Renderer
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// 4. Post-procesado para el efecto Bloom (Neón)
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(sizes.width, sizes.height), 1.5, 0.4, 0.85);
bloomPass.threshold = 0;
bloomPass.strength = 1.2; // Intensidad del brillo
bloomPass.radius = 0.5;

const composer = new EffectComposer(renderer);
composer.setSize(sizes.width, sizes.height);
composer.addPass(renderScene);
composer.addPass(bloomPass);

// 5. Crear los cubos
const cubeCount = 100; // Número de cubos
const cubes = [];

// Paleta de colores neón
const colorPalette = [
    new THREE.Color(0xffff00), // Amarillo
    new THREE.Color(0x00aaff), // Azul
    new THREE.Color(0xff00ff), // Rosa
    new THREE.Color(0x00ff00), // Verde
    new THREE.Color(0xff3300)  // Naranja
];

const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);

for (let i = 0; i < cubeCount; i++) {
    const randomColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];

    const cubeMaterial = new THREE.MeshStandardMaterial({
        color: randomColor,
        emissive: randomColor, // Hacemos que el material emita luz del mismo color
        emissiveIntensity: 2,
        metalness: 0,
        roughness: 0.5
    });

    const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);

    // Posición y tamaño aleatorios
    cube.position.x = (Math.random() - 0.5) * 60;
    cube.position.y = (Math.random() - 0.5) * 100;
    cube.position.z = (Math.random() - 0.5) * 60;

    const scale = (Math.random() * 1.5 + 0.5) * 0.3;
    cube.scale.set(scale, scale, scale);

    // Rotación aleatoria
    cube.rotation.x = Math.random() * Math.PI;
    cube.rotation.y = Math.random() * Math.PI;

    // Guardamos velocidades de rotación para la animación
    cube.userData.rotationSpeed = {
        x: (Math.random() - 0.5) * 0.01,
        y: (Math.random() - 0.5) * 0.01
    };

    cubes.push(cube);
    scene.add(cube);
}

// 6. Animación
const clock = new THREE.Clock();

const animate = () => {
    // Animación de cubos ascendentes
    cubes.forEach(cube => {
        cube.position.y += 0.05; // Mover hacia arriba
        cube.rotation.x += cube.userData.rotationSpeed.x;
        cube.rotation.y += cube.userData.rotationSpeed.y;

        // Si el cubo supera el límite superior, lo reiniciamos abajo
        if (cube.position.y > 50) {
            cube.position.y = -50;
        }
    });

    // Renderizar la escena
    composer.render();

    // Llamar a animate en el siguiente frame
    window.requestAnimationFrame(animate);
};

animate();