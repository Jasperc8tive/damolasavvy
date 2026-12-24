/**
 * Kola silk, drawn live (decision D16). One small WebGL program with no
 * library, used in two ways:
 *  - `curtain`: a silk curtain across the frame that parts from the middle;
 *  - `drawn`: a website printed on cloth and drawn across from the right. Its
 *    folds flatten as it arrives, so at rest it is exactly the picture.
 * Colours come from the --ds-* tokens. If WebGL is missing, createSilk returns
 * null and the page shows public/brand-assets/silk.webp instead.
 */
const VERTEX = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";

const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform vec2 size;      // frame, CSS pixels
uniform float time, open, mode, drawn;
uniform vec2 light;     // pointer, 0..1, eased
uniform vec3 deep, kola, wine, rose, brass;
uniform sampler2D film;
uniform vec2 filmSize;

float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float noise(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(i),hash(i+1.),f);}
float noise2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;
  return mix(mix(hash(n),hash(n+1.),f.x),mix(hash(n+57.),hash(n+58.),f.x),f.y);}

/* Height of the cloth. s runs along the cloth in folds, y from the rail (1) to the floor (0). */
float cloth(float s,float y,float t){
  float fall=1.-y;
  float sway=(noise2(vec2(s*.33+3.,y*.9-t*.11))-.5)*(.5+1.1*fall);
  float a=s+sway+1.3*noise(s*.41+7.);
  float w=6.2831*a;
  float gather=.72+.28*smoothstep(0.,.7,fall);
  float h=sin(w)*.62+sin(w*.5+1.7)*.30;
  h+=.17*sin(w*2.+2.2*noise(s*.9+2.)+fall*1.4)*gather;
  h+=.085*sin(w*3.3+fall*3.1+t*.22);
  h+=.10*(noise2(vec2(s*2.1,y*2.6+t*.09))-.5)*fall*2.;
  return h;
}

vec3 silk(float s,float y,float perPx,float squeeze,float t){
  float e=1.6*perPx;
  float h=cloth(s,y,t);
  float hx=(cloth(s+e,y,t)-h)/e;                 // slope along the cloth, per fold
  float hy=(cloth(s,y+.006,t)-h)/.006;
  float k=.30*squeeze;
  vec3 n=normalize(vec3(-hx*k,-hy*.055,1.));
  vec2 at=vec2((light.x-.5)*1.1,(light.y-.5)*.5);
  vec3 l=normalize(vec3(-.52+at.x,.34+at.y,.78));
  float d=clamp(dot(n,l),0.,1.);
  float hollow=smoothstep(-1.05,.75,h);          // folds shade one another
  vec3 c=mix(deep,kola,smoothstep(.05,.62,d));
  c=mix(c,wine,smoothstep(.6,.96,d)*.8);
  c*=mix(.34,1.,hollow);
  vec3 half_=normalize(l+vec3(0.,0.,1.));
  float sheen=pow(clamp(dot(n,half_),0.,1.),34.)*hollow;
  float edge=pow(clamp(1.-n.z,0.,1.),2.2)*hollow;
  c+=mix(wine,brass,.34)*sheen*.36;
  c+=mix(rose,brass,.6)*pow(sheen,4.)*.26;
  c+=wine*edge*.22;
  return c;
}

void main(){
  float ratio=size.x/size.y;
  if(mode<.5){
    /* Two halves, each gathered towards its own side. */
    float side=v.x<.5?0.:1.;
    float x=side<.5?v.x:1.-v.x;                  // distance from the side
    float lag=(1.-v.y);
    float o=clamp(open*1.18-.18*lag*(1.-open),0.,1.);
    float reach=.5*(1.-o)+(o>0.?.012*sin(v.y*5.+side*2.)*o*(1.-o)*4.:0.);
    if(o>=1.){gl_FragColor=vec4(0.);return;}
    if(x>reach){
      float gap=(x-reach)*size.x;
      float sh=.62*exp(-gap/90.)*smoothstep(0.,.08,o);
      gl_FragColor=vec4(0.,0.,0.,sh);return;
    }
    float folds=max(2.6,ratio*3.5);              // folds in one half when closed
    float m=x/reach;
    float s=m*folds+side*31.;
    float perPx=folds/(reach*size.x);
    float squeeze=1.+1.5*o;
    vec3 c=silk(s,v.y,perPx,squeeze,time);
    float pool=smoothstep(1.25,.1,distance(vec2(v.x*1.1,v.y),vec2(.80+.10*(light.x-.5),.86)));
    c*=mix(.5,1.16,pool);
    c*=1.-.72*smoothstep(.86,1.,m);              // the two halves meet in a fold
    gl_FragColor=vec4(c,1.);
    return;
  }
  /* A printed cloth drawn in from the right. */
  float e0=drawn;
  float loose=sin(3.14159*min(1.,e0))*.5+.5*(1.-e0);
  float e=e0+(noise(v.y*3.+time*.5)-.5)*.05*(1.-e0)*step(.001,e0)-.05*(1.-v.y)*e0*(1.-e0);
  float left=1.-e;
  if(v.x<left||e<=.001){
    float gap=(left-v.x)*size.x;
    gl_FragColor=vec4(0.,0.,0.,.6*exp(-gap/80.)*smoothstep(0.,.06,e0)*(1.-e0*e0));return;
  }
  float m=(v.x-left)/e;
  float amp=(1.-smoothstep(.35,1.,e0));
  amp=max(amp,.55*(1.-smoothstep(.7,1.,e0)));
  float folds=max(4.,ratio*4.2);
  float w=6.2831*(m*folds+.35*noise(m*folds*.7)+.16*sin(v.y*3.+time)*(1.-v.y));
  float slope=cos(w)+.35*cos(w*2.+1.);
  float height=.5+.5*sin(w);
  vec2 uv=vec2(m+amp*.35/folds*sin(w)*.32,1.-v.y);
  float fr=filmSize.x/filmSize.y;
  vec2 fit=ratio>fr?vec2(1.,fr/ratio):vec2(ratio/fr,1.);
  uv=vec2((uv.x-.5)*fit.x+.5,uv.y*fit.y);
  vec3 c=texture2D(film,clamp(uv,0.,1.)).rgb;
  float shade=1.+amp*(-.42*slope-.42*(1.-height));
  c=c*max(shade,.1)+amp*.10*pow(max(0.,-slope*.75),3.)*vec3(1.,.93,.9);
  c*=1.-.5*amp*smoothstep(.03,0.,m);
  gl_FragColor=vec4(c,1.);
}`;

const COLOURS = ["deep", "kola", "wine", "rose", "brass"] as const;

export type SilkFrame = {
  /** Where to draw, in CSS pixels from the top left. Defaults to the whole canvas. */
  box?: { x: number; y: number; width: number; height: number };
  time: number;
  light: [number, number];
} & ({ open: number } | { drawn: number; film: HTMLVideoElement | HTMLImageElement });

const rgb = (hex: string) => {
  const n = parseInt(hex.trim().slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function createSilk(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = Object.fromEntries(
    ["size", "time", "open", "mode", "drawn", "light", "filmSize"].map((n) => [n, at(n)]),
  ) as Record<string, WebGLUniformLocation | null>;

  const style = getComputedStyle(canvas);
  for (const name of COLOURS) gl.uniform3fv(at(name), rgb(style.getPropertyValue(`--ds-${name}`)));

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, value);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0]));

  return {
    /** `scale` below 1 draws fewer pixels: soft cloth hides it, and laptops stay cool. */
    resize(width: number, height: number, scale: number) {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    },
    draw(frame: SilkFrame) {
      const scale = canvas.width / canvas.clientWidth;
      const box = frame.box ?? { x: 0, y: 0, width: canvas.clientWidth, height: canvas.clientHeight };
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.viewport(
        Math.round(box.x * scale),
        Math.round(canvas.height - (box.y + box.height) * scale),
        Math.round(box.width * scale),
        Math.round(box.height * scale),
      );
      gl.uniform2f(u.size, box.width, box.height);
      gl.uniform1f(u.time, frame.time);
      gl.uniform2f(u.light, frame.light[0], frame.light[1]);
      if ("film" in frame) {
        const { film } = frame;
        const [w, h] = film instanceof HTMLVideoElement ? [film.videoWidth, film.videoHeight] : [film.naturalWidth, film.naturalHeight];
        if (w) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, film);
          gl.uniform2f(u.filmSize, w, h);
        }
        gl.uniform1f(u.mode, 1);
        gl.uniform1f(u.drawn, frame.drawn);
      } else {
        gl.uniform1f(u.mode, 0);
        gl.uniform1f(u.open, frame.open);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

export type Silk = NonNullable<ReturnType<typeof createSilk>>;
