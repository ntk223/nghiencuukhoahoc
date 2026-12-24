import * as THREE from 'three';
import { gsap } from 'gsap';
import { createIcons, X, ChevronLeft, ChevronRight } from 'lucide';
import { resolvePhotoSrc } from './game.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Photo frames are lightweight camera-facing meshes; original files are used
// only in the viewer. Tree thumbnails stay small in GPU memory.
export function createTreePhotoOrnaments({ container, scene, camera, tree }) {
  const layer = document.createElement('div');
  layer.className = `tree-photo-targets${scene ? '' : ' is-fallback'}`;
  layer.setAttribute('role', 'group');
  layer.setAttribute('aria-label', 'Ảnh treo trên cây thông');
  layer.hidden = true;
  container.append(layer);

  const viewer = document.createElement('dialog');
  viewer.className = 'photo-viewer';
  viewer.setAttribute('aria-label', 'Xem ảnh trên cây thông');
  viewer.innerHTML = `
    <div class="photo-viewer-stage">
      <header class="photo-viewer-header">
        <p class="photo-viewer-caption"></p>
        <button class="photo-viewer-close" aria-label="Đóng ảnh"><i data-photo-icon="x"></i></button>
      </header>
      <img class="photo-viewer-image" alt="" />
      <nav class="photo-viewer-controls" aria-label="Chuyển ảnh">
        <button class="photo-viewer-prev" aria-label="Ảnh trước"><i data-photo-icon="chevron-left"></i></button>
        <span class="photo-viewer-counter" aria-live="polite"></span>
        <button class="photo-viewer-next" aria-label="Ảnh tiếp"><i data-photo-icon="chevron-right"></i></button>
      </nav>
    </div>`;
  document.body.append(viewer);
  createIcons({ nameAttr: 'data-photo-icon', icons: { X, ChevronLeft, ChevronRight }, attrs: { 'stroke-width': 1.4 } });
  const fullImage = viewer.querySelector('.photo-viewer-image');
  const caption = viewer.querySelector('.photo-viewer-caption');
  const counter = viewer.querySelector('.photo-viewer-counter');
  const closeButton = viewer.querySelector('.photo-viewer-close');
  const group = scene ? new THREE.Group() : null;
  if (group) scene.add(group);
  const nodes = [];
  let revealed = false;
  let destroyed = false;
  let current = 0;
  let lastFocus;

  function showImage(index) {
    current = (index + nodes.length) % nodes.length;
    const node = nodes[current];
    fullImage.src = node.src;
    fullImage.alt = node.caption || `Ảnh ${node.index + 1}`;
    caption.textContent = node.caption;
    counter.textContent = `${current + 1} / ${nodes.length}`;
  }

  function openImage(index) {
    lastFocus = document.activeElement;
    showImage(index);
    viewer.showModal();
    closeButton.focus();
  }

  closeButton.addEventListener('click', () => viewer.close());
  viewer.querySelector('.photo-viewer-prev').addEventListener('click', () => showImage(current - 1));
  viewer.querySelector('.photo-viewer-next').addEventListener('click', () => showImage(current + 1));
  viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showImage(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('close', () => {
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  });

  const projected = new THREE.Vector3();
  const toWorld = (x, y, width, height) => new THREE.Vector3(x / width * 2 - 1, 1 - y / height * 2, -0.5).unproject(camera);

  function layout() {
    if (!nodes.length || destroyed) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    let left = width * 0.35;
    let right = width * 0.65;
    let top = height * 0.3;
    let bottom = height * 0.64;
    if (tree) {
      tree.updateWorldMatrix(true, true);
      const bounds = new THREE.Box3().setFromObject(tree);
      // Project the tree's vertical axis, not the empty corners of a world
      // bounding box, so the frames stay attached to the branches.
      tree.getWorldPosition(projected);
      const tip = projected.clone().add(new THREE.Vector3(0, bounds.max.y - bounds.min.y, 0));
      projected.project(camera);
      bottom = (-projected.y * 0.5 + 0.5) * height;
      const centerX = (projected.x * 0.5 + 0.5) * width;
      tip.project(camera);
      top = (-tip.y * 0.5 + 0.5) * height;
      left = centerX - (bottom - top) * 0.36;
      right = centerX + (bottom - top) * 0.36;
    }
    const treeHeight = bottom - top;
    const centerX = (left + right) / 2;
    const frameHeight = Math.min(64, Math.max(52, treeHeight * 0.23));
    const frameWidth = frameHeight / 1.5;
    const firstY = top + treeHeight * 0.34;
    const secondY = Math.max(top + treeHeight * 0.76, firstY + frameHeight + 14);
    const worldSize = camera ? (camera.top - camera.bottom) / height * frameHeight / 1.5 : 1;
    nodes.forEach((node, position) => {
      const side = position % 2 === 0 ? -1 : 1;
      const offsetX = Math.max(treeHeight * (position < 2 ? 0.15 : 0.27), frameWidth / 2 + 9);
      const x = Math.min(width - 28, Math.max(28, centerX + side * offsetX));
      const y = position < 2 ? firstY : secondY;
      node.button.style.left = `${x}px`;
      node.button.style.top = `${y}px`;
      node.button.style.width = `${Math.max(44, frameWidth + 10)}px`;
      node.button.style.height = `${frameHeight + 10}px`;
      if (!node.frame) return;
      node.frame.position.copy(toWorld(x, y, width, height));
      node.frame.quaternion.copy(camera.quaternion);
      node.frame.rotateZ(side * -0.1);
      node.worldSize = worldSize;
      node.frame.scale.setScalar(worldSize * node.growth);
      // The string reaches up and inwards to a branch above the photo.
      const anchor = toWorld(x - side * 12, y - frameHeight / 2 - 19, width, height);
      const hook = toWorld(x, y - frameHeight / 2 + 2, width, height);
      node.cord.geometry.setFromPoints([anchor, hook]);
      node.cord.geometry.computeBoundingSphere();
    });
  }

  async function photoTexture(src) {
    const image = new Image();
    image.src = src;
    await image.decode();
    const thumbnail = document.createElement('canvas');
    thumbnail.width = 192;
    thumbnail.height = 288;
    const context = thumbnail.getContext('2d');
    const scale = Math.max(thumbnail.width / image.naturalWidth, thumbnail.height / image.naturalHeight);
    const w = thumbnail.width / scale;
    const h = thumbnail.height / scale;
    context.drawImage(image, (image.naturalWidth - w) / 2, (image.naturalHeight - h) / 2, w, h, 0, 0, 192, 288);
    const texture = new THREE.CanvasTexture(thumbnail);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  const observer = scene ? null : new ResizeObserver(layout);
  observer?.observe(container);

  return {
    layout,
    isOpen: () => viewer.open,
    async reveal(photos, { animate = true } = {}) {
      if (revealed || destroyed) return nodes.length;
      revealed = true;
      const loaded = await Promise.allSettled(photos.slice(0, 4).map(async (photo, index) => {
        const src = resolvePhotoSrc(photo.src, new URL(import.meta.env.BASE_URL, document.baseURI));
        if (!src) throw new Error('Empty photo');
        return { src, caption: photo.caption || '', index, texture: group ? await photoTexture(src) : null };
      }));
      if (destroyed) {
        loaded.forEach((result) => { if (result.status === 'fulfilled') result.value.texture?.dispose(); });
        return 0;
      }
      const frameGeometry = group ? new THREE.PlaneGeometry(1, 1.5) : null;
      const photoGeometry = group ? new THREE.PlaneGeometry(0.84, 1.26) : null;
      const frameMaterial = group ? new THREE.MeshBasicMaterial({ color: 0xfff7e9, depthTest: false, depthWrite: false, toneMapped: false }) : null;
      const cordMaterial = group ? new THREE.LineBasicMaterial({ color: 0xa87e51, depthTest: false, depthWrite: false, toneMapped: false }) : null;
      for (const result of loaded) {
        if (result.status !== 'fulfilled') continue;
        const node = { ...result.value, growth: reducedMotion || !animate ? 1 : 0.01, worldSize: 1 };
        const index = nodes.length;
        node.button = document.createElement('button');
        node.button.className = 'tree-photo-target';
        node.button.dataset.photo = String(node.index + 1);
        node.button.setAttribute('aria-label', `Xem ảnh ${node.index + 1}: ${node.caption}`);
        if (!group) {
          const image = document.createElement('img');
          image.src = node.src;
          image.alt = '';
          node.button.append(image);
        }
        node.button.addEventListener('click', () => openImage(index));
        layer.append(node.button);
        if (group) {
          node.frame = new THREE.Group();
          const border = new THREE.Mesh(frameGeometry, frameMaterial);
          border.renderOrder = 20;
          const image = new THREE.Mesh(photoGeometry, new THREE.MeshBasicMaterial({ map: node.texture, depthTest: false, depthWrite: false, toneMapped: false }));
          image.position.set(0, 0.045, 0.002);
          image.renderOrder = 21;
          node.frame.add(border, image);
          node.cord = new THREE.Line(new THREE.BufferGeometry(), cordMaterial);
          node.cord.renderOrder = 19;
          group.add(node.cord, node.frame);
        }
        nodes.push(node);
      }
      if (!nodes.length) {
        frameGeometry?.dispose(); photoGeometry?.dispose(); frameMaterial?.dispose(); cordMaterial?.dispose();
        return 0;
      }
      layer.hidden = false;
      layout();
      if (!reducedMotion && animate) nodes.forEach((node, index) => {
        gsap.to(node, { growth: 1, duration: 0.65, delay: index * 0.12, ease: 'back.out(1.15)', onUpdate: () => node.frame?.scale.setScalar(node.worldSize * node.growth) });
      });
      return nodes.length;
    },
    destroy() {
      destroyed = true;
      nodes.forEach((node) => gsap.killTweensOf(node));
      observer?.disconnect();
      viewer.remove();
      layer.remove();
    },
  };
}
