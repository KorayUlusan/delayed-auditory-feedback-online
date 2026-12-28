import{r as $,g as U,D as tt,p as et,a as z}from"./DAFControls.astro_astro_type_script_index_0_lang.B5aoYxZV.js";import{L as R,r as nt,d as K}from"./loopbackText.I9H3jow6.js";import{I as _,r as S,a as st}from"./ui.C0Ir8y5g.js";const ot=200,rt=`
(function () {
  'use strict';

  const SAMPLES = ${ot};

  class BenchmarkProcessor extends AudioWorkletProcessor {
    constructor() {
      super();
      this._drifts = [];
      this._frame0 = -1;
      this._t0     = 0;
      this._done   = false;
    }

    process(_inputs, _outputs, _params) {
      if (this._done) return false;

      const wallMs = Date.now();

      if (this._frame0 === -1) {
        // Anchor: record the first quantum's frame count and wall time.
        // All subsequent drift measurements are relative to this pair.
        this._frame0 = currentFrame;
        this._t0     = wallMs;
        return true;
      }

      // Expected wall time = anchor + exact sample-accurate elapsed time.
      // currentFrame is integer samples — no resolution loss here.
      // Date.now() has 1ms resolution, but the DRIFT (deviation from expected)
      // still exposes scheduling pressure: a quantum consistently 5ms late
      // will show as drift ≈ +5ms regardless of Date.now() coarsening.
      const expectedMs = this._t0 + ((currentFrame - this._frame0) / sampleRate) * 1000;
      this._drifts.push(wallMs - expectedMs);

      if (this._drifts.length >= SAMPLES) {
        this._done = true;
        this.port.postMessage({ drifts: this._drifts });
        return false;
      }

      return true;
    }
  }

  registerProcessor('benchmark-processor', BenchmarkProcessor);
})();
`,F=new WeakMap;function at(t){let e=F.get(t);if(!e){const a=URL.createObjectURL(new Blob([rt],{type:"application/javascript"}));e=t.audioWorklet.addModule(a).finally(()=>URL.revokeObjectURL(a)),e.catch(()=>F.delete(t)),F.set(t,e)}return e}function it(t){return t.reduce((e,a)=>e+a,0)/t.length}function ct(t,e){const a=t.reduce((o,n)=>o+(n-e)**2,0)/t.length;return Math.sqrt(a)}function lt(t){const e=[...t].sort((a,o)=>a-o);return e[Math.floor(e.length*.95)]??e[e.length-1]??0}function ut(){const t=Date.now()+60;let e=Date.now(),a=1/0,o=0;for(;o<3;){const n=Date.now();if(n!==e&&(a=Math.min(a,n-e),e=n,o++),n>t)break}return a>=5}async function dt(t,e,a,o=$(t)){if(t.state!=="running")throw new Error(`AudioContext must be running (current state: ${t.state})`);const n=ut();n&&console.warn("Benchmark: Date.now() appears coarsened to ≥10 ms (likely Firefox with privacy.resistFingerprinting = true). Drift measurements will be meaningless — surfacing warning in result.");const i=(t.baseLatency??0)*1e3,f=(t.outputLatency??0)*1e3;let u=null;try{const E=e?.getAudioTracks?.()?.[0]?.getSettings?.();E?.latency&&(u=E.latency*1e3)}catch{}const m=i+f+(u??0),c=Math.round(t.baseLatency*t.sampleRate),h=128/t.sampleRate*1e3;await at(t);const l=await new Promise((E,r)=>{let M=null;const A=setTimeout(()=>{try{M?.disconnect()}catch{}r(new Error("Benchmark timed out"))},5e3);try{M=new AudioWorkletNode(t,"benchmark-processor",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[1]}),M.port.onmessage=L=>{clearTimeout(A);try{M.disconnect()}catch{}E(L.data.drifts)},M.onprocessorerror=L=>{clearTimeout(A);const q=L instanceof ErrorEvent&&L.message?L.message:"the audio processor stopped";r(new Error(`Benchmark worklet error: ${q}`))},M.connect(t.destination)}catch(L){clearTimeout(A),r(L)}});if(l.length<10)throw new Error(`Too few samples collected (${l.length})`);const b=l.map(Math.abs),g=it(l),d=ct(l,g),p=lt(b),y=Math.min(...l),k=Math.max(...l);return{sampleRate:t.sampleRate,baseLatencyMs:Math.round(i*10)/10,outputLatencyMs:Math.round(f*10)/10,inputLatencyMs:u!==null?Math.round(u*10)/10:null,fafLatencyMs:Math.round(a*10)/10,totalFloorMs:Math.round(m*10)/10,estimatedBufferSamples:c,dropouts:o&&{underrunEvents:o.underrunEvents,underrunMs:Math.round(o.underrunMs*10)/10,playedS:Math.round(o.playedS*10)/10},quantumMs:Math.round(h*100)/100,clockCoarsened:n,jitter:{minDriftMs:Math.round(y*10)/10,maxDriftMs:Math.round(k*10)/10,meanDriftMs:Math.round(g*10)/10,p95DriftMs:Math.round(p*10)/10,stddevMs:Math.round(d*10)/10,samples:l.length}}}const Lt=Object.freeze(Object.defineProperty({__proto__:null,runBenchmark:dt},Symbol.toStringTag,{value:"Module"})),C=.06,j=300,G=6e3,T=.005,V=.1,W=.8,X=.25,Y=8,ft=1e-5;function J(t,e=0,a){const o=Math.round(C*t),n=new Float32Array(a??o),i=Math.min(G,.45*t),f=Math.log(i/j);for(let u=0;u<n.length;u++){const m=u/t-e;m<0||m>C||(n[u]=V*ht(m)*Math.sin(2*Math.PI*j*C/f*(Math.exp(m/C*f)-1)))}return n}function ht(t){if(t<T)return Math.sin(Math.PI/2*(t/T))**2;const e=C-t;return e<T?Math.sin(Math.PI/2*(Math.max(0,e)/T))**2:1}function x(t,e,a){const o=t.length;for(let n=1,i=0;n<o;n++){let f=o>>1;for(;i&f;f>>=1)i^=f;i^=f,n<i&&([t[n],t[i]]=[t[i],t[n]],[e[n],e[i]]=[e[i],e[n]])}for(let n=2;n<=o;n<<=1){const i=(a?2:-2)*Math.PI/n,f=Math.cos(i),u=Math.sin(i),m=n>>1;for(let c=0;c<o;c+=n){let h=1,l=0;for(let b=0;b<m;b++){const g=c+b,d=g+m,p=t[d]*h-e[d]*l,y=t[d]*l+e[d]*h;t[d]=t[g]-p,e[d]=e[g]-y,t[g]=t[g]+p,e[g]=e[g]+y;const k=h*f-l*u;l=h*u+l*f,h=k}}}if(a)for(let n=0;n<o;n++)t[n]=t[n]/o,e[n]=e[n]/o}function Q(t,e,a){let o=1;for(;o<t.length+e.length;)o<<=1;const n=new Float64Array(o),i=new Float64Array(o),f=new Float64Array(o),u=new Float64Array(o);n.set(t),f.set(e),x(n,i,!1),x(f,u,!1);for(let c=0;c<o;c++){const h=c===0||c===o/2?1:c<o/2?2:0,l=(n[c]*f[c]+i[c]*u[c])*h,b=(i[c]*f[c]-n[c]*u[c])*h;n[c]=l,i[c]=b}x(n,i,!0);const m=new Float64Array(a+1);for(let c=0;c<=a;c++)m[c]=Math.hypot(n[c],i[c]);return m}function Z(t,e,a,o={}){const n=(r,M=0,A=0)=>({found:!1,reason:r,lagSamples:NaN,lagMs:NaN,coeff:M,peakRatio:A}),i=Math.min(Math.round((o.maxLagS??W)*a),t.length-e.length);if(i<1)return n("weak");let f=0;for(const r of t)f+=r*r;if(Math.sqrt(f/t.length)<ft)return n("silent");const u=Q(t,e,i);let m=0;for(const r of e)m+=r*r;const c=new Float64Array(t.length+1);for(let r=0;r<t.length;r++)c[r+1]=c[r]+t[r]*t[r];const h=r=>{const M=c[r+e.length]-c[r];return M>0?u[r]/Math.sqrt(m*M):0};let l=0;for(const r of u)l=Math.max(l,r);const b=[...u].sort((r,M)=>r-M)[u.length>>1],g=r=>b>0?r/b:r>0?1/0:0;let d=-1;for(let r=0;r<=i;r++){const M=u[r];if(!(M<.5*l)&&!(r>0&&u[r-1]>M||r<i&&u[r+1]>M)){d=r;break}}if(d<0||l===0)return n("weak");const p=Math.min(1,h(d)),y=g(u[d]);if(p<(o.minCoeff??X)||y<(o.minPeakRatio??Y))return n("weak",p,y);let k=0;if(d>0&&d<i){const r=Math.log(u[d-1]),M=Math.log(u[d]),A=Math.log(u[d+1]),L=r-2*M+A;Number.isFinite(L)&&L<0&&(k=Math.max(-.5,Math.min(.5,.5*(r-A)/L)))}const E=d+k;return{found:!0,lagSamples:E,lagMs:E/a*1e3,coeff:p,peakRatio:y}}function N(t){const e=[...t].sort((o,n)=>o-n),a=e.length>>1;return e.length%2?e[a]:(e[a-1]+e[a])/2}const D=()=>new DOMException("The measurement was cancelled.","AbortError");function mt(t,e){return new Promise((a,o)=>{if(e?.aborted){o(D());return}const n=()=>{clearTimeout(i),o(D())},i=setTimeout(()=>{e?.removeEventListener("abort",n),a()},t);e?.addEventListener("abort",n,{once:!0})})}async function pt(t,e={}){const a=Math.max(1,e.runs??5),o=Math.min(a,e.minFound??3),n=e.maxLagS??W,i=t.sampleRate,f=J(i),u=f.length+Math.ceil((n+.02)*i),m=[];let c=0,h=0;for(let d=0;d<a;d++){if(e.signal?.aborted)throw D();d>0&&await mt(e.gapMs??250,e.signal);const p=await t.playAndRecord(f,u,e.signal);h++;const y=Z(p,f,i,{maxLagS:n});if(y.found?m.push(y):y.reason==="silent"&&c++,e.onProgress?.(h,a),h===2&&m.length===0||m.length+(a-h)<o)break}const l=m.map(d=>d.lagMs);if(m.length<o)return{ok:!1,reason:c===h?"silent":"weak",runsMs:l,attempts:h};const b=Math.min(...l),g=Math.max(...l);return{ok:!0,runsMs:l,attempts:h,medianMs:N(l),minMs:b,maxMs:g,spreadMs:g-b,coeff:N(m.map(d=>d.coeff))}}const _t=Object.freeze(Object.defineProperty({__proto__:null,MAX_LAG_S:W,MIN_COEFF:X,MIN_PEAK_RATIO:Y,PROBE_F0:j,PROBE_F1:G,PROBE_PEAK:V,PROBE_S:C,abortError:D,correlationEnvelope:Q,detectProbe:Z,makeProbe:J,measureRoundTrip:pt,median:N},Symbol.toStringTag,{value:"Module"})),H=.15,B={checkMs:500,stalledMs:1500,lateS:3,capMs:15e3},Mt=`
class DafLoopRecorder extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const o = options.processorOptions;
    this.start = o.startFrame;
    this.buf = new Float32Array(o.length);
    this.done = false;
    this.port.onmessage = () => { this.done = true; };
  }
  process(inputs) {
    if (this.done) return false;
    const ch = inputs[0] && inputs[0][0];
    const n = ch ? ch.length : 128;
    const end = this.start + this.buf.length;
    for (let i = 0; i < n; i++) {
      const at = currentFrame + i - this.start;
      if (at >= 0 && at < this.buf.length) this.buf[at] = ch ? ch[i] : 0;
    }
    if (currentFrame + n >= end) {
      this.done = true;
      this.port.postMessage(this.buf, [this.buf.buffer]);
      return false;
    }
    return true;
  }
}
registerProcessor('daf-loop-recorder', DafLoopRecorder);
`,I=new WeakMap;function gt(t){let e=I.get(t);if(!e){const a=URL.createObjectURL(new Blob([Mt],{type:"text/javascript"}));e=t.audioWorklet.addModule(a).finally(()=>URL.revokeObjectURL(a)),e.catch(()=>I.delete(t)),I.set(t,e)}return e}function bt(t,e){return{sampleRate:t.sampleRate,async playAndRecord(a,o,n){if(n?.aborted||(await gt(t),n?.aborted))throw D();const i=t.sampleRate,f=Math.ceil((t.currentTime+H)*i),u=new AudioWorkletNode(t,"daf-loop-recorder",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:"explicit",processorOptions:{startFrame:f,length:o}}),m=new AudioBuffer({length:a.length,sampleRate:i,numberOfChannels:1});m.copyToChannel(a,0);const c=new AudioBufferSourceNode(t,{buffer:m});let h=null,l,b;try{return await new Promise((g,d)=>{u.port.onmessage=r=>g(r.data),u.onprocessorerror=()=>d(new Error("The recorder stopped with an error.")),h=()=>d(D()),n?.addEventListener("abort",h,{once:!0});const p=()=>d(new Error("No recording came back (the audio stopped?).")),y=(f+o)/i;let k=t.currentTime,E=performance.now();l=setInterval(()=>{const r=t.currentTime,M=performance.now();r!==k&&(k=r,E=M),(t.state==="closed"||M-E>=B.stalledMs||r>y+B.lateS)&&p()},B.checkMs),b=setTimeout(p,(H+o/i)*1e3+B.capMs),e.input.connect(u),u.connect(t.destination),c.connect(e.output),c.start(f/i)})}finally{clearInterval(l),clearTimeout(b),h&&n?.removeEventListener("abort",h);try{c.stop()}catch{}try{u.port.postMessage("stop")}catch{}for(const g of[c,u])try{g.disconnect()}catch{}try{e.input.disconnect(u)}catch{}}}}}const At=Object.freeze(Object.defineProperty({__proto__:null,RECORDING_WAIT:B,createContextLoop:bt},Symbol.toStringTag,{value:"Module"})),P={bench:"Delay details",benchBusy:"Reading…",loopBusy:"Measuring…",loopAgain:"Measure again"};function yt(t,e){const a=t.id(_.benchmarkBtn,HTMLButtonElement),o=t.id(_.benchmarkContainer),n=t.id(_.benchmarkInactiveMsg),i=t.id(_.dafButton),f=t.id(_.dropoutWarn),u=t.id(_.clockCoarsenedWarn),m=t.id(_.loopback),c=t.id(_.loopbackBtn,HTMLButtonElement),h=S(m,'[data-part="loop-status"]'),l=(s,w=!1)=>{h.classList.toggle("warn-box",w),h.textContent=s},b=S(m,'[data-part="loop-result"]'),g=S(t.id(_.checkDelay),'[data-part="start-first"]'),d=S(t.id(_.checkDelay),'[data-part="bench-said"]');t.id(_.benchmarkExplainMode).addEventListener(st,s=>{o.dataset.explain=s.detail.value});const p=(s,w)=>{S(o,`[data-bench="${s}"]`).textContent=w};let y=!1;const k=(s,w)=>{y=s;for(const v of[a,c])s?v.setAttribute("aria-disabled","true"):v.removeAttribute("aria-disabled");s?w.setAttribute("aria-busy","true"):w.removeAttribute("aria-busy")};S(n,'[data-part="start-link"]').addEventListener("click",s=>{s.preventDefault(),i.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"}),i.focus(),i.toggleAttribute("data-highlight",!0),setTimeout(()=>i.removeAttribute("data-highlight"),1800)}),e.state.subscribe(s=>{s.phase==="running"&&(n.hidden=!0,h.textContent===R.cancelled&&l(""))});const E=s=>s==="starting"||s==="switching"||s==="stopping",r=()=>new Promise(s=>{const w=e.state.get();if(!E(w.phase))return s(w);l(z.starting);const v=e.state.subscribe(O=>{E(O.phase)||(v(),s(O))})}),M=async()=>{const s=await r();return h.textContent===z.starting&&l(""),s.phase==="running"?!0:(s.phase==="interrupted"?(l(""),n.hidden=!1,g.replaceChildren(n)):s.note?.type==="error"&&l(s.note.message,!0),!1)},A=async()=>{if(!(y||!await M()||y)){k(!0,a),a.textContent=P.benchBusy;try{const s=await e.runBenchmark();p("sampleRate",s.sampleRate.toLocaleString()+" Hz"),p("estimatedBuffer",s.estimatedBufferSamples+" samples"),p("baseLatency",s.baseLatencyMs>0?s.baseLatencyMs+" ms":"0 ms (not reported by this browser)"),p("outputLatency",s.outputLatencyMs+" ms"),p("inputLatency",s.inputLatencyMs!==null?s.inputLatencyMs+" ms":"n/a"),p("fafLatency",s.fafLatencyMs>0?s.fafLatencyMs+" ms":"off"),p("totalFloor",s.totalFloorMs+" ms"),p("dropouts",K(s.dropouts)),p("quantumMs",s.quantumMs+" ms"),p("jitterSamples",String(s.jitter.samples)),p("jitterStddev",s.jitter.stddevMs+" ms"),p("driftRange",Math.round((s.jitter.maxDriftMs-s.jitter.minDriftMs)*10)/10+" ms"),f.hidden=!s.dropouts?.underrunEvents,u.hidden=!s.clockCoarsened,o.hidden=!1;const w=`Delay details below. Device delay, the browser's estimate: ${s.totalFloorMs} ms. Dropouts: ${K(s.dropouts)}.`;d.textContent=d.textContent===w?`${w} `:w}catch(s){console.warn("Benchmark failed:",s)}finally{k(!1,a),a.textContent=P.bench}}},L=(s,w)=>{S(b,`[data-loop="${s}"]`).textContent=w};return{browserFigures:A,measure:async()=>{if(!(y||!await M()||y)){k(!0,c),c.textContent=P.loopBusy,b.hidden=!0,l(R.progress(0,5));try{const s=await e.measureRoundTrip({onProgress:(w,v)=>{w<v&&l(R.progress(w,v))}});if(s.ok){const w=nt(s,U.get().delay,e.state.get().latency?.fafMs??0);for(const[v,O]of Object.entries(w))L(v,O);l(R.done(s.medianMs,s.runsMs.length)),b.hidden=!1,t.root.dispatchEvent(new CustomEvent(tt,{detail:{ms:s.medianMs}}))}else l((s.reason==="silent"?R.silent:R.weak)+(et(U.get())?R.processing:""),!0)}catch(s){console.warn("Round-trip measurement failed:",s),s?.name==="AbortError"?l(R.cancelled):l(R.failed(s?.message??String(s)),!0)}finally{k(!1,c),c.textContent=P.loopAgain}}}}}const vt=Object.freeze(Object.defineProperty({__proto__:null,setupBenchmark:yt},Symbol.toStringTag,{value:"Module"}));export{vt as a,Lt as b,At as c,_t as l};
