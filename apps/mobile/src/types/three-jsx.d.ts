import 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      Canvas: any;
      PerspectiveCamera: any;
      OrbitControls: any;
      ambientLight: any;
      directionalLight: any;
      gridHelper: any;
      mesh: any;
      boxGeometry: any;
      meshStandardMaterial: any;
      meshBasicMaterial: any;
      planeGeometry: any;
      sphereGeometry: any;
      cylinderGeometry: any;
      group: any;
      Html: any;
      ambientLight: any;
      directionalLight: any;
      pointLight: any;
      spotLight: any;
      hemisphereLight: any;
    }
  }
}