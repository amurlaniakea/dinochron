window.DINOCHRON_EXTRA_SPECIMENS = [
  {
    id: 'allosaurus-fragilis',
    name: 'Allosaurus fragilis',
    period: 'Jurasico Superior (~155-150 Ma)',
    lengthM: '8.5 - 9.7 m',
    skullOrBodyM: 'Craneo ~0.85 m / Femur ~0.85 m',
    massT: '1.5 - 2.3 t',
    reference: 'Madsen (1976), Utah Geol. Surv. Bull. 109.',
    color: 0xd8c7a3,
    buildGeometry(THREE) {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: this.color, roughness: 0.65 });
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 0.42), mat);
      jaw.position.set(0.25, 0.72, 0);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), mat);
      crest.position.set(0.42, 0.98, 0.16);
      g.add(jaw, crest);
      return g;
    },
    hotspots: [
      { id: 'lacrimal-crest', label: 'Crestas lagrimales', pos: [0.42, 0.98, 0.16], desc: 'Relieve oseo sobre las orbitas.' },
      { id: 'kinetic-jaw', label: 'Denticion aserrada', pos: [0.65, 0.68, 0.14], desc: 'Dientes comprimidos con denticulos.' }
    ]
  },
  {
    id: 'brachiosaurus-altithorax',
    name: 'Brachiosaurus altithorax',
    period: 'Jurasico Superior (~154-153 Ma)',
    lengthM: '18.0 - 21.0 m',
    skullOrBodyM: 'Humero ~2.04 m / Femur ~1.98 m',
    massT: '28.0 - 38.0 t',
    reference: 'Riggs (1903), Am. J. Sci. 15(88):299-306.',
    color: 0xcab892,
    buildGeometry(THREE) {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: this.color, roughness: 0.7 });
      const hum = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.95, 12), mat);
      hum.position.set(0.55, 1.15, 0);
      const fem = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.20, 1.75, 12), mat);
      fem.position.set(-0.55, 1.05, 0);
      g.add(hum, fem);
      return g;
    },
    hotspots: [
      { id: 'long-humerus', label: 'Humero alargado', pos: [0.55, 1.25, 0.12], desc: 'Extremidades anteriores mas largas.' },
      { id: 'columnar-femur', label: 'Femur columnar', pos: [-0.55, 1.08, 0.12], desc: 'Soporte gravitatorio de alta masa.' }
    ]
  }
];
