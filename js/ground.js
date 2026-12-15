/* The ground of the tilted view.

   When the map is laid back like a sheet upon a table, its ground is no longer a plain
   picture that can be copied to the screen: what is far must be drawn smaller than what is
   near.  The ground is therefore first drawn flat, as before, into off-screen pictures
   ("layers"), and this file hands those pictures to the graphics card (WebGL), which lays
   each of them down in perspective.  view.js decides what the layers hold and where the
   eye stands; everything that stands upright on the ground is drawn afterwards by view.js
   on the ordinary canvas above this one.

   If the device has no WebGL, Ground.init() says so and the game keeps to the flat map. */
(function () {
  'use strict';

  var canvas = null, gl = null, gl2 = false, prog = null, buf = null, loc = null;
  var aniso = null, anisoMax = 1, lost = false;
  var quad = new Float32Array(16);
  var table = [0.81, 0.75, 0.6];           // where no layer lies, the table shows: bare paper

  var VERT = [
    'attribute vec2 aMap;',          // a corner of the layer, in the units of the map
    'attribute vec2 aUV;',
    'uniform vec4 uCam;',            // the eye: x, y on the map; nearness; k (how fast things shrink with distance)
    'uniform vec4 uView;',           // the point of the screen the eye looks at (x, y); the screen's width and height
    'uniform float uC;',             // how much the ground is flattened by the tilt
    'varying vec2 vUV;',
    'void main() {',
    '  float X = (aMap.x - uCam.x) * uCam.z;',
    '  float Y = (aMap.y - uCam.y) * uCam.z;',
    '  float w = 1.0 - uCam.w * Y;',
    '  gl_Position = vec4((uView.x * w + X) * 2.0 / uView.z - w, w - (uView.y * w + uC * Y) * 2.0 / uView.w, 0.0, w);',
    '  vUV = aUV;',
    '}'
  ].join('\n');

  var FRAG = [
    'precision mediump float;',
    'uniform sampler2D uTex;',
    'uniform float uFade;',          // how wide a border of the layer melts away (0 = none)
    'varying vec2 vUV;',
    'void main() {',
    '  vec4 t = texture2D(uTex, vUV);',
    '  float e = min(min(vUV.x, 1.0 - vUV.x), min(vUV.y, 1.0 - vUV.y));',
    '  float a = uFade > 0.0 ? smoothstep(0.0, uFade, e) : 1.0;',
    '  gl_FragColor = vec4(t.rgb * a, a);',
    '}'
  ].join('\n');

  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  }

  function setup() {
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
      gl.useProgram(prog);
      loc = {
        map: gl.getAttribLocation(prog, 'aMap'), uv: gl.getAttribLocation(prog, 'aUV'),
        cam: gl.getUniformLocation(prog, 'uCam'), view: gl.getUniformLocation(prog, 'uView'),
        c: gl.getUniformLocation(prog, 'uC'), fade: gl.getUniformLocation(prog, 'uFade'), tex: gl.getUniformLocation(prog, 'uTex')
      };
      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, quad, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(loc.map);
      gl.enableVertexAttribArray(loc.uv);
      gl.vertexAttribPointer(loc.map, 2, gl.FLOAT, false, 16, 0);
      gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 16, 8);
      gl.uniform1i(loc.tex, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(table[0], table[1], table[2], 1);
      aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      anisoMax = aniso ? Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1) : 1;
      Ground.maxSize = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048);
      return true;
    } catch (e) {
      return false;
    }
  }

  var Ground = {
    ok: false,
    maxSize: 2048,
    /* raised whenever the graphics card has forgotten the pictures it was given */
    epoch: 1,

    init: function (el) {
      canvas = el;
      var want = { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'low-power' };
      try {
        gl = canvas.getContext('webgl2', want);
        gl2 = !!gl;
        if (!gl) gl = canvas.getContext('webgl', want) || canvas.getContext('experimental-webgl', want);
      } catch (e) { gl = null; }
      if (!gl) return false;
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; });
      canvas.addEventListener('webglcontextrestored', function () { lost = false; Ground.ok = setup(); Ground.epoch++; });
      Ground.ok = setup();
      return Ground.ok;
    },

    /* the size of the picture, in the dots of the screen */
    size: function (w, h) {
      if (!canvas) return;
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
    },

    /* Give a layer's picture to the graphics card.  layer: { canvas, tex, epoch } */
    upload: function (layer) {
      if (!Ground.ok || lost) return;
      if (!layer.tex || layer.epoch !== Ground.epoch) { layer.tex = gl.createTexture(); layer.epoch = Ground.epoch; }
      gl.bindTexture(gl.TEXTURE_2D, layer.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer.canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (gl2) {
        /* smaller copies of the picture, so that the far ground does not glitter as it moves */
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, anisoMax);
    },

    /* Lay the layers down, the farthest first.
       list: [{ tex, epoch, rect: { x0, y0, x1, y1 }, fade }]; cam: { x, y, zoom };
       P: { fx, fy, c, k } the eye; vw, vh: the size of the window. */
    draw: function (list, cam, P, vw, vh) {
      if (!Ground.ok || lost) return false;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform4f(loc.cam, cam.x, cam.y, cam.zoom, P.k);
      gl.uniform4f(loc.view, P.fx, P.fy, vw, vh);
      gl.uniform1f(loc.c, P.c);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      for (var i = 0; i < list.length; i++) {
        var l = list[i], r = l.rect;
        if (!l.tex || l.epoch !== Ground.epoch) continue;
        quad[0] = r.x0; quad[1] = r.y0; quad[2] = 0; quad[3] = 0;
        quad[4] = r.x1; quad[5] = r.y0; quad[6] = 1; quad[7] = 0;
        quad[8] = r.x0; quad[9] = r.y1; quad[10] = 0; quad[11] = 1;
        quad[12] = r.x1; quad[13] = r.y1; quad[14] = 1; quad[15] = 1;
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, quad);
        gl.bindTexture(gl.TEXTURE_2D, l.tex);
        gl.uniform1f(loc.fade, l.fade || 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      return true;
    },

    /* the colour of the table on which the sheet lies: r, g, b from 0 to 1 */
    table: function (r, g, b) {
      table = [r, g, b];
      if (Ground.ok && !lost) gl.clearColor(r, g, b, 1);
    },

    clear: function () {
      if (!Ground.ok || lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },

    /* for looking in from outside, when testing on a new kind of device */
    state: function () { return { ok: Ground.ok, webgl2: gl2, lost: lost, anisotropy: anisoMax, maxSize: Ground.maxSize, epoch: Ground.epoch }; }
  };

  window.Ground = Ground;
})();
