import * as THREE from "three";

const canvas = document.querySelector("#hero-canvas");
const host = document.querySelector(".hero");
const artHost = document.querySelector(".hero-art");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canvas && host && artHost && window.WebGLRenderingContext) {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 6.7);

    const ambientLight = new THREE.AmbientLight(0x9fe9dc, 1.3);
    scene.add(ambientLight);
    const keyLight = new THREE.PointLight(0x6cf0d4, 33, 12);
    keyLight.position.set(-2.2, 2.2, 3.2);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x638dff, 26, 10);
    rimLight.position.set(2.6, -1.5, -2.2);
    scene.add(rimLight);

    const sculpture = new THREE.Group();
    scene.add(sculpture);

    const coreGeometry = new THREE.IcosahedronGeometry(1.17, 3);
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x17433f,
      metalness: 0.68,
      roughness: 0.28,
      clearcoat: 0.8,
      clearcoatRoughness: 0.24,
      flatShading: true,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    sculpture.add(core);

    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0x8cffe5,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const wireframe = new THREE.Mesh(coreGeometry, wireframeMaterial);
    wireframe.scale.setScalar(1.006);
    sculpture.add(wireframe);

    const haloOneMaterial = new THREE.MeshBasicMaterial({
      color: 0x5ce4c5,
      transparent: true,
      opacity: 0.62,
    });
    const haloOne = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.008, 8, 160), haloOneMaterial);
    haloOne.rotation.set(1.14, 0.24, -0.5);
    sculpture.add(haloOne);
    const haloTwoMaterial = new THREE.MeshBasicMaterial({ color: 0x7897ff, transparent: true, opacity: 0.42 });
    const haloTwo = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.006, 8, 160), haloTwoMaterial);
    haloTwo.rotation.set(0.35, 1.18, 0.8);
    sculpture.add(haloTwo);

    const nodeGeometry = new THREE.SphereGeometry(0.055, 12, 12);
    const nodeMaterial = new THREE.MeshStandardMaterial({
      color: 0x8fffe4,
      emissive: 0x2a9f88,
      emissiveIntensity: 1.1,
      roughness: 0.25,
    });
    const nodes = [];
    [[-1.6, 0.18, 0.2], [1.32, 0.68, -0.3], [0.55, -1.62, 0.15], [-0.75, 1.48, -0.35]].forEach((position) => {
      const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
      node.position.set(...position);
      sculpture.add(node);
      nodes.push(node);
    });

    const particlePositions = new Float32Array(1260);
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xb3f4ed,
        size: 0.022,
        transparent: true,
        opacity: 0.68,
        sizeAttenuation: true,
      }),
    );
    scene.add(particles);
    const particleMaterial = particles.material;

    const pointer = new THREE.Vector2();
    const targetRotation = new THREE.Vector2();
    let frameId = 0;

    function syncTheme() {
      const isLight = document.documentElement.dataset.theme === "light";
      coreMaterial.color.setHex(isLight ? 0x65c9ae : 0x17433f);
      wireframeMaterial.color.setHex(isLight ? 0x075f53 : 0x8cffe5);
      wireframeMaterial.opacity = isLight ? 0.42 : 0.2;
      haloOneMaterial.color.setHex(isLight ? 0x087c6d : 0x5ce4c5);
      haloOneMaterial.opacity = isLight ? 0.74 : 0.62;
      haloTwoMaterial.color.setHex(isLight ? 0x4168c9 : 0x7897ff);
      haloTwoMaterial.opacity = isLight ? 0.6 : 0.42;
      nodeMaterial.color.setHex(isLight ? 0x087c6d : 0x8fffe4);
      nodeMaterial.emissive.setHex(isLight ? 0x174e43 : 0x2a9f88);
      nodeMaterial.emissiveIntensity = isLight ? 0.65 : 1.1;
      particleMaterial.color.setHex(isLight ? 0x164f68 : 0xb3f4ed);
      particleMaterial.size = isLight ? 0.032 : 0.022;
      particleMaterial.opacity = isLight ? 1 : 0.78;
      ambientLight.color.setHex(isLight ? 0xffffff : 0x9fe9dc);
      keyLight.color.setHex(isLight ? 0x45bba0 : 0x6cf0d4);
      rimLight.color.setHex(isLight ? 0x5478d1 : 0x638dff);
      renderer.render(scene, camera);
    }

    function resize() {
      const { width, height } = host.getBoundingClientRect();
      const artBounds = artHost.getBoundingClientRect();
      if (!width || !height || !artBounds.width || !artBounds.height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.zoom = artBounds.height / height;
      camera.updateProjectionMatrix();
      const viewHeight = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z) / camera.zoom;
      const viewWidth = viewHeight * camera.aspect;
      const artCenter = (artBounds.left + artBounds.width / 2 - host.getBoundingClientRect().left) / width;
      sculpture.position.x = (artCenter - 0.5) * viewWidth;
      keyLight.position.x = sculpture.position.x - 2.2;
      rimLight.position.x = sculpture.position.x + 2.6;
      for (let index = 0; index < particlePositions.length; index += 3) {
        particlePositions[index] = (Math.random() - 0.5) * viewWidth * 0.84;
        particlePositions[index + 1] = (Math.random() - 0.5) * viewHeight * 0.84;
        particlePositions[index + 2] = Math.random() * 1.5 - 1;
      }
      particleGeometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    }

    function animate(time = 0) {
      const seconds = time * 0.001;
      sculpture.rotation.y += (targetRotation.x - sculpture.rotation.y) * 0.035;
      sculpture.rotation.x += (targetRotation.y - sculpture.rotation.x) * 0.035;
      if (!reducedMotion) {
        core.rotation.y = seconds * 0.12;
        core.rotation.x = Math.sin(seconds * 0.16) * 0.12;
        wireframe.rotation.copy(core.rotation);
        haloOne.rotation.z = seconds * 0.08;
        haloTwo.rotation.x = 0.35 + Math.sin(seconds * 0.12) * 0.12;
        particles.rotation.y = seconds * 0.018;
        nodes.forEach((node, index) => {
          node.scale.setScalar(0.85 + (Math.sin(seconds * 1.4 + index) + 1) * 0.16);
        });
      }
      renderer.render(scene, camera);
      if (!reducedMotion && !document.hidden) {
        frameId = window.requestAnimationFrame(animate);
      }
    }

    function handlePointerMove(event) {
      const bounds = artHost.getBoundingClientRect();
      pointer.x = THREE.MathUtils.clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1, 1);
      pointer.y = THREE.MathUtils.clamp(((event.clientY - bounds.top) / bounds.height) * 2 - 1, -1, 1);
      targetRotation.set(pointer.x * 0.23, pointer.y * 0.16);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        window.cancelAnimationFrame(frameId);
        return;
      }
      if (!reducedMotion) frameId = window.requestAnimationFrame(animate);
    }

    const resizeObserver = new ResizeObserver(resize);
    const themeObserver = new MutationObserver(syncTheme);
    resizeObserver.observe(host);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    host.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    syncTheme();
    resize();
    if (reducedMotion) {
      renderer.render(scene, camera);
    } else {
      frameId = window.requestAnimationFrame(animate);
    }
  } catch (error) {
    console.error("The animated hero scene could not be initialized.", error);
  }
}
