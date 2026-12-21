type Location = { lat: number; lon: number };
const rad = Math.PI / 180;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

// Inverse orthographic projection into the Natural Earth land mask.
function paintLand(image: ImageData, mask: Uint8Array, yaw: number, c: number, d: number) {
  const {width, data} = image;
  const pixels = new Uint32Array(data.buffer);
  pixels.fill(0);
  const offset = 2160 + yaw * 720 / Math.PI;
  for (let j = 0; j < width; j++) {
    const y = 1 - (2*j+1)/width;
    const half = Math.sqrt(1-y*y);
    const start = Math.ceil((1-half)*width/2-.5);
    for (let i = start; i < width-start; i++) {
      const x = (2*i+1)/width - 1;
      const z = Math.sqrt(Math.max(0, 1-x*x-y*y));
      const row = Math.min(719, Math.floor(360 + Math.asin(clamp(c*y+d*z,-1,1))*720/Math.PI));
      const col = Math.floor(offset + Math.atan2(x, c*z-d*y)*720/Math.PI) % 1440;
      const bit = row*1440 + col;
      if (mask[bit >> 3] & (1 << (bit & 7))) pixels[j*width+i] = 0xff1b2222;
    }
  }
}

export function createGlobe(stage: HTMLDivElement, places: Location[], initial: number) {
  const canvas = stage.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const pins = Array.from(stage.querySelectorAll("button"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 760px), (orientation: portrait)");
  const texture = document.createElement("canvas");
  const surface = texture.getContext("2d")!;
  let image: ImageData;
  const plane = new Path2D("M30 0 Q28 -4 17 -4 L8 -4 -11 -19 -18 -19 -8 -4 -23 -3 -30 -8 -33 -8 -30 0 -33 8 -30 8 -23 3 -8 4 -18 19 -11 19 8 4 17 4 Q28 4 30 0Z");
  let mask: Uint8Array | undefined;

  let width = 0, height = 0, cx = 0, cy = 0, radius = 0;
  let yaw = 0, pitch = 0, selected = initial;
  let visible = false, started = false, frame = 0, last = 0;
  let vx = 0, vy = 0;
  let drag: { x: number; y: number; time: number; id: number } | null = null;
  let turn: { yaw: number; pitch: number; dx: number; dy: number; start: number } | null = null;

  function draw() {
    const c = Math.cos(pitch), d = Math.sin(pitch);
    ctx.clearRect(0, 0, width, height);
    const ink = "#22221b";
    const lime = "#bde900";
    const paper = getComputedStyle(stage).getPropertyValue("--background").trim();
    function orbit(start: number) {
      ctx.beginPath();
      ctx.ellipse(cx-radius*.09, cy-radius*.15, radius*1.19, radius*.32, -.46, start, start+Math.PI);
      ctx.strokeStyle = lime;
      ctx.lineWidth = Math.max(1, radius*.003);
      ctx.stroke();
    }
    orbit(Math.PI);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = paper;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.clip();
    if (mask) {
      // Use a smaller texture during rotation and refine once motion settles.
      const size = Math.min(frame || drag ? 540 : 1600, Math.ceil(radius*3.5));
      if (!image || image.width !== size) {
        texture.width = texture.height = size;
        image = surface.createImageData(size, size);
      }
      paintLand(image, mask, yaw % (2*Math.PI), c, d);
      surface.putImageData(image, 0, 0);
      ctx.drawImage(texture, cx-radius, cy-radius, 2*radius, 2*radius);
    }

    // Orthographic projection. Rotate around the polar axis, then tilt toward the viewer.
    function project(lat: number, lon: number) {
      const ring = Math.cos(lat), y = Math.sin(lat), z = ring * Math.cos(lon - yaw);
      return [cx + radius * ring * Math.sin(lon - yaw), cy - radius * (c*y - d*z), d*y + c*z];
    }
    ctx.beginPath();
    function gridLine(latitude: boolean, value: number) {
      let drawing = false;
      const limit = latitude ? 180 : 90;
      for (let i = -limit; i <= limit; i += 2) {
        const [x,y,z] = latitude ? project(value * rad, i * rad) : project(i * rad, value * rad);
        if (z >= 0) {
          if (drawing) ctx.lineTo(x,y);
          else ctx.moveTo(x,y);
        }
        drawing = z >= 0;
      }
    }
    for (let lat = -75; lat <= 75; lat += 15) gridLine(true, lat);
    for (let lon = -180; lon < 180; lon += 20) gridLine(false, lon);
    ctx.globalCompositeOperation = "difference";
    ctx.lineWidth = Math.max(.8, radius*.0023);
    ctx.strokeStyle = "#feff91";
    ctx.stroke();
    ctx.restore();
    orbit(0);
    ctx.save();
    ctx.translate(cx-radius*1.015, cy+radius*.448);
    ctx.rotate(-.18);
    ctx.scale(radius/450,radius/450);
    ctx.fillStyle = ink;
    ctx.fill(plane);
    ctx.restore();
    places.forEach(({lat,lon},i) => {
      const [x,y,z] = project(lat*rad, lon*rad);
      const pin = pins[i];
      pin.hidden = z <= 0 || x < 12 || x > width-12 || y < 15 || y > height-15;
      if (pin.hidden) return;
      pin.style.left = x + "px";
      pin.style.top = y + "px";
      pin.dataset.left = String(x > width - width*(compact.matches ? .31 : .38));
    });
  }

  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(update);
  }

  function update(time: number) {
    frame = 0;
    const dt = clamp(time-last, 0, 40);
    last = time;
    if (turn) {
      const t = reduced.matches ? 1 : clamp((time-turn.start)/1100, 0, 1);
      const ease = t*t*(3-2*t);
      yaw = turn.yaw + ease*turn.dx;
      pitch = turn.pitch + ease*turn.dy;
      if (t === 1) turn = null;
      else schedule();
    } else if (!drag && !reduced.matches && Math.abs(vx)+Math.abs(vy) > .000015) {
      yaw += vx*dt;
      pitch = clamp(pitch+vy*dt,-1.5,1.5);
      vx *= Math.exp(-dt/225);
      vy *= Math.exp(-dt/225);
      schedule();
    }
    draw();
  }

  function focus(index: number) {
    selected = index;
    vx = vy = 0;
    const {lat,lon} = places[index];
    const delta = Math.asin((compact.matches ? .16 : .35)/Math.cos(lat*rad));
    const dx = lon*rad - delta - yaw;
    const front = Math.cos(lat*rad)*Math.cos(delta);
    const up = Math.sin(lat*rad);
    const target = Math.atan2(up,front) - Math.asin(.09 / Math.hypot(front,up));
    turn = { yaw, pitch, dx: Math.atan2(Math.sin(dx),Math.cos(dx)), dy: target-pitch, start: performance.now() };
    schedule();
  }

  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    radius = Math.min(width*(compact.matches ? .392 : .387), height*.484);
    cx = width*(compact.matches ? .5 : .464);
    cy = height*.5;
    focus(selected);
    if (turn) {
      yaw += turn.dx;
      pitch += turn.dy;
      turn = null;
    }
    schedule();
  }

  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    turn = null;
    vx = vy = 0;
    drag = {x:e.clientX,y:e.clientY,time:e.timeStamp,id:e.pointerId};
  }
  function move(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const dt = Math.max(e.timeStamp-drag.time, 8);
    const dx = (drag.x-e.clientX)*1.45/radius;
    const dy = (e.clientY-drag.y)*1.45/radius;
    yaw += dx;
    pitch = clamp(pitch+dy,-1.5,1.5);
    vx = clamp(dx/dt,-.004,.004);
    vy = clamp(dy/dt,-.004,.004);
    drag = {x:e.clientX,y:e.clientY,time:e.timeStamp,id:e.pointerId};
    schedule();
  }
  function up(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    if (e.type === "pointercancel" || e.timeStamp-drag.time > 80) vx = vy = 0;
    drag = null;
    schedule();
  }

  const controller = new AbortController();
  const {signal} = controller;
  canvas.addEventListener("pointerdown", down, {signal});
  canvas.addEventListener("pointermove", move, {signal});
  canvas.addEventListener("pointerup", up, {signal});
  canvas.addEventListener("pointercancel", up, {signal});
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) return;
    if (!started) {
      started = true;
      if (!reduced.matches) yaw -= .32;
      focus(selected);
    }
    schedule();
  });
  resize();
  observer.observe(stage);
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(stage);
  fetch("/b2b/land.bin", {signal}).then(response => {
    if (!response.ok) throw new Error("Missing land mask");
    return response.arrayBuffer();
  }).then(data => {
    mask = new Uint8Array(data);

    schedule();
  }).catch(() => {
    // Keep country selection and product links available even without map data.
    if (!signal.aborted) schedule();
  });
  return {
    focus,
    destroy() {
      controller.abort();
      observer.disconnect();
      sizeObserver.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
