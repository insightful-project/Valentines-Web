import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

/**
 * ProceduralRose Class
 * Encapsulated from index.html
 */
export class ProceduralRose {
    constructor(options = {}) {
        this.config = {
            color: options.color || 0x990005,
            sheenColor: options.sheenColor || 0xff4444,
            stemColor: options.stemColor || 0x1a2e0c,
            ...options
        };
        this.group = new THREE.Group();
        this.init();
    }

    init() {
        this.createMaterials();
        this.createStem();
        this.createSepals();
        this.createPetals();
    }

    createMaterials() {
        this.petalMat = new THREE.MeshPhysicalMaterial({
            color: this.config.color,
            roughness: 0.3, // Silkier, more reactive to lights
            metalness: 0.1, // Subtle highlight depth
            sheen: 1.4,     // Stronger velvet-like rim lighting
            sheenColor: this.config.sheenColor,
            sheenRoughness: 0.4,
            side: THREE.DoubleSide,
            transmission: 0.4, // More light passing through thin edges
            thickness: 1.2,
            attenuationColor: 0xff0000,
            attenuationDistance: 0.2,
            emissive: 0x110000, // Reduced glow for better shadow contrast
            emissiveIntensity: 0.15
        });
        this.stemMat = new THREE.MeshStandardMaterial({
            color: this.config.stemColor,
            roughness: 0.9
        });
    }

    createPetalGeometry(width, height, layerProgress) {
        const res = 32; // Optimized from 64 for much higher FPS on mobile
        const geo = new THREE.PlaneGeometry(width, height, res, res);
        const pos = geo.attributes.position;
        const uv = geo.attributes.uv;
        geo.translate(0, height / 2, 0);

        const v3 = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
            v3.fromBufferAttribute(pos, i);
            const u = uv.getX(i);
            const v = uv.getY(i);
            const xRel = (u - 0.5) * 2;
            const profile = Math.exp(-Math.pow(xRel, 2) / (0.7 + v * 0.4)) * Math.sin(v * Math.PI * 0.98);
            v3.x = xRel * (width / 2) * profile;
            const cup = (2.2 - layerProgress) * 1.5;
            v3.z += (xRel * xRel) * cup * v;
            v3.z += Math.abs(xRel) * 0.15 * v;
            v3.z -= Math.pow(v, 1.4) * (1.3 - layerProgress);
            if (v > 0.75) {
                const reflex = (v - 0.75) * 4;
                v3.z -= Math.pow(reflex, 2) * 0.35 * (0.5 + layerProgress);
            }
            v3.z += Math.sin(u * 30 + v * 20) * 0.012 * v;
            pos.setXYZ(i, v3.x, v3.y, v3.z);
        }
        geo.computeVertexNormals();
        return geo;
    }

    createPetals() {
        const GOLDEN_ANGLE = 137.5 * (Math.PI / 180);
        const layers = [
            { count: 6, w: 0.6, h: 1.1, tilt: 0.05, y: 1.2 },
            { count: 8, w: 1.0, h: 1.3, tilt: 0.18, y: 1.0 },
            { count: 10, w: 1.4, h: 1.6, tilt: 0.38, y: 0.7 },
            { count: 14, w: 1.9, h: 1.9, tilt: 0.60, y: 0.4 },
        ];
        let angle = 0;
        layers.forEach((layer, lIdx) => {
            const progress = lIdx / (layers.length - 1);
            for (let i = 0; i < layer.count; i++) {
                const geo = this.createPetalGeometry(layer.w, layer.h, progress);
                const mesh = new THREE.Mesh(geo, this.petalMat);
                const pivot = new THREE.Group();
                pivot.rotation.y = angle + (Math.random() * 0.1);
                mesh.position.z = 0.05 + (lIdx * 0.06);
                mesh.position.y = layer.y + (Math.random() * 0.05);
                mesh.rotation.x = layer.tilt + (Math.random() * 0.05);
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                pivot.add(mesh);
                this.group.add(pivot);
                angle += GOLDEN_ANGLE;
            }
        });
    }

    createStem() {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6, 16), this.stemMat);
        stem.position.y = -2.5;
        stem.castShadow = true;
        this.group.add(stem);
    }

    createSepals() {
        for (let i = 0; i < 5; i++) {
            const geo = new THREE.PlaneGeometry(0.4, 1.5, 10, 10);
            const pos = geo.attributes.position;
            geo.translate(0, 0.75, 0);
            for (let j = 0; j < pos.count; j++) {
                const y = pos.getY(j);
                const x = pos.getX(j);
                pos.setX(j, x * (1 - y / 1.6));
                pos.setZ(j, Math.sin(y * 2.5) * 0.25);
            }
            geo.computeVertexNormals();
            const sepal = new THREE.Mesh(geo, this.stemMat);
            sepal.rotation.y = (i / 5) * Math.PI * 2;
            sepal.rotation.x = Math.PI / 2.2;
            sepal.position.y = 0.3;
            this.group.add(sepal);
        }
    }

    getObject() {
        return this.group;
    }
}

/**
 * High-performance model initialization
 */
export async function initializeRoseModel(viewerId) {
    const viewer = document.getElementById(viewerId);
    if (!viewer) return;

    // Cinematic smoothness (lower values = more damping/momentum)
    viewer.interpolationDecay = 20;
    viewer.minCameraOrbit = "auto auto 150%"; // Allow closer zoom
    viewer.maxCameraOrbit = "auto auto 18m";  // reasonable zoom out limit
    viewer.cameraTarget = "0m 5rem 0m";
    viewer.cameraOrbit = "45deg 75deg 15m"; // Start further back to see the whole stem
    viewer.fieldOfView = "60deg";

    const rose = new ProceduralRose({ color: 0x990005 });
    const exporter = new GLTFExporter();

    exporter.parse(
        rose.getObject(),
        (gltf) => {
            const blob = new Blob([JSON.stringify(gltf)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            viewer.src = url;
        },
        (error) => {
            console.error('An error happened during GLTF export:', error);
        },
        { binary: false }
    );
}
