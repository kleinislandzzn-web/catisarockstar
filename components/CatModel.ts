
import * as THREE from 'three';
import { GestureType } from '../types';

export class LowPolyCat {
  group: THREE.Group;
  body: THREE.Mesh;
  head: THREE.Group;
  tail: THREE.Mesh;
  mouth: THREE.Mesh;
  lEye: THREE.Mesh;
  rEye: THREE.Mesh;
  
  private targetPositionZ = 0;
  private currentPositionZ = 0;

  constructor() {
    this.group = new THREE.Group();

    // Siamese Colors
    const bodyColor = 0xf5f5dc; 
    const pointColor = 0x3d2b1f; 
    const eyeColor = 0x4ca3ff; 
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xffb6c1, flatShading: true });

    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, flatShading: true });
    const pointMat = new THREE.MeshStandardMaterial({ color: pointColor, flatShading: true });
    const eyeMat = new THREE.MeshStandardMaterial({ color: eyeColor, flatShading: true });

    // Body
    this.body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 2), bodyMat);
    this.body.position.y = 0.4;
    this.group.add(this.body);

    // Head
    this.head = new THREE.Group();
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.9, 0.9), bodyMat);
    this.head.add(headMesh);
    this.head.position.set(0, 1.1, 1.2);
    this.group.add(this.head);

    // Dark Face Mask
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.1), pointMat);
    mask.position.set(0, -0.1, 0.46);
    this.head.add(mask);

    // Mouth (Rectangular)
    this.mouth = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.2), pinkMat);
    this.mouth.position.set(0, -0.35, 0.46);
    this.head.add(this.mouth);

    // Ears
    const earGeo = new THREE.ConeGeometry(0.2, 0.4, 4);
    const lEar = new THREE.Mesh(earGeo, pointMat);
    lEar.position.set(-0.35, 0.6, 0);
    const rEar = new THREE.Mesh(earGeo, pointMat);
    rEar.position.set(0.35, 0.6, 0);
    this.head.add(lEar, rEar);

    // Eyes
    const eyeGeo = new THREE.BoxGeometry(0.15, 0.15, 0.1);
    this.lEye = new THREE.Mesh(eyeGeo, eyeMat);
    this.lEye.position.set(-0.25, 0.1, 0.47);
    this.rEye = new THREE.Mesh(eyeGeo, eyeMat);
    this.rEye.position.set(0.25, 0.1, 0.47);
    this.head.add(this.lEye, this.rEye);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.3, 0.6, 0.3);
    const legPoss = [[-0.4, -0.3, 0.7], [0.4, -0.3, 0.7], [-0.4, -0.3, -0.7], [0.4, -0.3, -0.7]];
    legPoss.forEach(p => {
      const leg = new THREE.Mesh(legGeo, pointMat);
      leg.position.set(p[0], p[1], p[2]);
      this.body.add(leg);
    });

    // Tail
    this.tail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 1.5), pointMat);
    this.tail.position.set(0, 0.4, -1.3);
    this.tail.rotation.x = -0.3;
    this.group.add(this.tail);

    this.group.scale.set(1.5, 1.5, 1.5);
  }

  update(gesture: GestureType, handPos: THREE.Vector3 | null, time: number) {
    const breathe = Math.sin(time * 2) * 0.02;
    this.body.scale.y = 1 + breathe;
    this.tail.rotation.y = Math.sin(time * (gesture !== 'None' ? 8 : 2)) * 0.4;

    if (handPos && gesture !== 'None') {
      // Open eyes wide
      this.lEye.scale.y = THREE.MathUtils.lerp(this.lEye.scale.y, 1.0, 0.1);
      this.rEye.scale.y = THREE.MathUtils.lerp(this.rEye.scale.y, 1.0, 0.1);

      if (gesture === 'Open') {
        // Happy State - Distinctive medium-sized rectangular opening
        this.mouth.scale.y = 1.5; 
        
        this.head.lookAt(handPos.x, handPos.y + 0.5, handPos.z);
        this.head.rotation.x -= 0.3;
        this.group.position.y = Math.abs(Math.sin(time * 10)) * 0.05;
        this.targetPositionZ = 0.2;
      } else if (gesture === 'Fist') {
        // Feeding - Huge open rectangular mouth
        this.mouth.scale.y = 3.0; 
        
        this.head.lookAt(handPos);
        this.targetPositionZ = 1.0; 
      } else if (gesture === 'Point') {
        // Teasing - Thin slit mouth
        this.mouth.scale.y = 0.1;
        
        this.head.lookAt(handPos);
        this.targetPositionZ = 0;
      } else {
        this.targetPositionZ = 0;
      }
    } else {
      // Idle - Eyes closed/slit, Mouth slit
      this.lEye.scale.y = THREE.MathUtils.lerp(this.lEye.scale.y, 0.1, 0.05);
      this.rEye.scale.y = THREE.MathUtils.lerp(this.rEye.scale.y, 0.1, 0.05);
      
      this.mouth.scale.y = 0.1;
      
      this.targetPositionZ = 0;
      this.head.rotation.x = Math.sin(time * 0.5) * 0.1;
      this.head.rotation.y = Math.sin(time * 0.3) * 0.2;
    }

    // Smooth movement
    this.currentPositionZ = THREE.MathUtils.lerp(this.currentPositionZ, this.targetPositionZ, 0.1);
    this.group.position.z = this.currentPositionZ;
  }
}
