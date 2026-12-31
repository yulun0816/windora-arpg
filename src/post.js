// 畫面後製：亮的地方會暈光、調色、四角微暗。手機太慢時 game.js 會改成直接畫
import * as T from 'three';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sm = (fs, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 v;' + fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, x]) => [k, { value: x }])), depthTest: false, depthWrite: false, toneMapped: false });
export const makePost = rn => {
  const opt = { type: T.HalfFloatType, depthBuffer: false }, full = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), rt = [...Array(4)].map(() => new T.WebGLRenderTarget(4, 4, opt));
  const tri = new T.BufferGeometry; tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const q = new T.Mesh(tri), S = new T.Scene, C = new T.Camera; q.frustumCulled = false; S.add(q);
  const pre = sm('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=min(texture2D(t,v+p*vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.)).rgb,vec3(6.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(1.15,2.1,l);}gl_FragColor=vec4(c*.25,1.);}', { t: null, p: new T.Vector2 });
  const blur = sm('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+p*1.385).rgb+texture2D(t,v-p*1.385).rgb)*.316;c+=(texture2D(t,v+p*3.231).rgb+texture2D(t,v-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: null, p: new T.Vector2 });
  const out = sm(`uniform sampler2D t,a,b;uniform float asp;uniform vec4 rp;
    vec3 fit(vec3 v){return(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);}
    vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*(c/.6);c=fit(c);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
    void main(){vec2 v2=v;if(rp.z<1.){vec2 e=(v-rp.xy)*vec2(asp,1.);float l=length(e);v2-=e/(l+.001)*vec2(1./asp,1.)*sin(clamp((l-rp.z*.7)*26.,-3.14,3.14))*.012*rp.w*(1.-rp.z);}vec3 c=texture2D(t,v2).rgb+texture2D(a,v).rgb*.3+texture2D(b,v).rgb*.42;c=aces(c);
    c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41666))-.055,step(.0031308,c));
    float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.16);c=mix(c,c*c*(3.-2.*c),.28);c+=mix(vec3(-.012,-.006,.03),vec3(.022,.008,-.02),l);
    vec2 d=(v-.5)*vec2(min(asp,1.2),1.);c*=1.-.62*smoothstep(.3,.85,length(d));
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { t: null, a: null, b: null, asp: 1, rp: new T.Vector4(0, 0, 9, 0) });
  const none = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true;
  const rp = out.uniforms.rp.value, go = (m, to) => { q.material = m; rn.setRenderTarget(to); rn.render(S, C); };
  return {
    full, msaa(n) { if (full.samples !== n) { full.samples = n; full.dispose(); } },
    ripple(x, y, s) { rp.set(x, y, 0, s); }, tick(dt) { rp.z += dt * 1.9; },
    size(w, h) { full.setSize(w, h); rt.forEach((r, i) => { const k = i < 2 ? 4 : 10; r.setSize(Math.max(2, w / k | 0), Math.max(2, h / k | 0)); }); out.uniforms.asp.value = w / h; },
    // lite：省掉光暈，但調色照舊，畫面才不會突然變樣，也不用重編著色器
    render(scene, cam, lite) {
      rn.setRenderTarget(full); rn.render(scene, cam); const [a, a2, b, b2] = rt, u = blur.uniforms;
      if (lite) { out.uniforms.t.value = full.texture; out.uniforms.a.value = out.uniforms.b.value = none; return go(out, null); }
      pre.uniforms.t.value = full.texture; pre.uniforms.p.value.set(1 / full.width, 1 / full.height); go(pre, a);
      const bl = (from, to, x, y) => { u.t.value = from.texture; u.p.value.set(x / from.width, y / from.height); go(blur, to); };
      bl(a, a2, 1, 0); bl(a2, a, 0, 1); bl(a, b, 1, 0); bl(b, b2, 0, 1); bl(b2, b, 1.6, 0); bl(b, b2, 0, 1.6);
      out.uniforms.t.value = full.texture; out.uniforms.a.value = a.texture; out.uniforms.b.value = b2.texture; go(out, null);
    }
  };
};
