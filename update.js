// Tank Battel Arena 3D by SKJ
// Lightweight environment and driving upgrade.

(()=>{
  // Keep the arena compact.
  const baseResize = resize;

  resize = function(h){
    baseResize(Math.min(42, Math.max(36, h)));
  };

  // Modern environment.
  const oldProp = prop;

  const addBox = (g,w,h,d,c,x,y,z) =>
    box(w,h,d,c,x,y,z,g);

  const addCylinder = (g,r1,r2,h,c,x,y,z) =>
    cyl(r1,r2,h,c,x,y,z,g,10);

  prop = function(type,x,z){

    // Modern house
    if(type === 'house'){
      const g = new THREE.Group();
      g.position.set(x,0,z);
      world.add(g);

      const palette = [
        '#b9b5a8',
        '#c8b89c',
        '#9da9ad',
        '#c7c3b8'
      ];

      const wall =
        palette[Math.abs(Math.floor(x*3+z*7)) % palette.length];

      addBox(g,7,3.3,6,wall,0,1.65,0);
      addBox(g,7.3,.22,6.3,'#45494d',0,3.35,0);
      addBox(g,7.5,.22,6.5,'#343a40',0,3.48,0);

      // Roof and entrance
      addBox(g,7.1,.45,.18,'#777d80',0,3.65,3.05);
      addBox(g,7.1,.45,.18,'#777d80',0,3.65,-3.05);
      addBox(g,1.05,2,.12,'#59412f',-1.8,1,3.06);

      // Windows
      for(const wx of [-.1,2.0]){
        addBox(g,1.35,1.15,.1,'#5d8794',wx,2.05,3.07);
        addBox(g,1.48,.12,.16,'#e5e7e7',wx,2.68,3.08);
        addBox(g,.12,1.25,.16,'#e5e7e7',wx,2.05,3.08);
      }

      addBox(g,.1,1.05,1.25,'#5d8794',3.56,2,-1.1);
      addBox(g,2,.18,.8,'#777d80',-1.8,.12,3.45);

      solids.push({x,z,g,type,w:4.0});
      return g;
    }

    // Parked car
    if(type === 'car'){
      const g = new THREE.Group();
      g.position.set(x,0,z);
      world.add(g);

      const colors = [
        '#263f55',
        '#8b3029',
        '#b8bfc2',
        '#6d7651',
        '#d0a33b'
      ];

      const color =
        colors[Math.abs(Math.floor(x*5+z*2)) % colors.length];

      addBox(g,2.15,.65,4.15,color,0,.85,0);
      addBox(g,1.85,.75,2.05,'#263b49',0,1.48,-.05);
      addBox(g,1.9,.12,1.95,'#8ba8b5',0,1.88,-.05);
      addBox(g,2.18,.16,.22,'#e4e2cf',0,.88,2.08);
      addBox(g,2.18,.16,.22,'#a52e25',0,.88,-2.08);

      // Wheels
      for(const sx of [-1,1]){
        for(const sz of [-1.35,1.35]){
          const wheel =
            addCylinder(g,.43,.43,.28,'#202326',sx*1.08,.48,sz);

          wheel.rotation.z = Math.PI/2;

          addCylinder(
            g,.19,.19,.3,'#858b8e',
            sx*1.09,.48,sz
          ).rotation.z = Math.PI/2;
        }
      }

      solids.push({x,z,g,type,w:2.35});
      return g;
    }

    // Preserve all other original scenery.
    return oldProp(type,x,z);
  };

})();
