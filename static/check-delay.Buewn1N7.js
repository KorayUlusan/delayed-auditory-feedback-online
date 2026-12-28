import{r as Z,c as q,D as $,p as tt,a as U}from"./DAFControls.astro_astro_type_script_index_0_lang.8wQojWgp.js";import{L as v,r as et,d as z}from"./loopbackText.I9H3jow6.js";import{I as L,r as R,a as nt}from"./ui.C0Ir8y5g.js";const ot=200,st=`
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
`,F=new WeakMap;function rt(t){let e=F.get(t);if(!e){const a=URL.createObjectURL(new Blob([st],{type:"application/javascript"}));e=t.audioWorklet.addModule(a).finally(()=>URL.revokeObjectURL(a)),e.catch(()=>F.delete(t)),F.set(t,e)}return e}function at(t){return t.reduce((e,a)=>e+a,0)/t.length}function it(t,e){const a=t.reduce((s,n)=>s+(n-e)**2,0)/t.length;return Math.sqrt(a)}function ct(t){const e=[...t].sort((a,s)=>a-s);return e[Math.floor(e.length*.95)]??e[e.length-1]??0}function lt(){const t=Date.now()+60;let e=Date.now(),a=1/0,s=0;for(;s<3;){const n=Date.now();if(n!==e&&(a=Math.min(a,n-e),e=n,s++),n>t)break}return a>=5}async function ut(t,e,a,s=Z(t)){if(t.state!=="running")throw new Error(`AudioContext must be running (current state: ${t.state})`);const n=lt();n&&console.warn("Benchmark: Date.now() appears coarsened to ≥10 ms (likely Firefox with privacy.resistFingerprinting = true). Drift measurements will be meaningless — surfacing warning in result.");const i=(t.baseLatency??0)*1e3,h=(t.outputLatency??0)*1e3;let u=null;try{const E=e?.getAudioTracks?.()?.[0]?.getSettings?.();E?.latency&&(u=E.latency*1e3)}catch{}const m=i+h+(u??0),c=Math.round(t.baseLatency*t.sampleRate),d=128/t.sampleRate*1e3;await rt(t);const f=await new Promise((E,r)=>{let p=null;const A=setTimeout(()=>{try{p?.disconnect()}catch{}r(new Error("Benchmark timed out"))},5e3);try{p=new AudioWorkletNode(t,"benchmark-processor",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[1]}),p.port.onmessage=_=>{clearTimeout(A);try{p.disconnect()}catch{}E(_.data.drifts)},p.onprocessorerror=_=>{clearTimeout(A);const o=_ instanceof ErrorEvent&&_.message?_.message:"the audio processor stopped";r(new Error(`Benchmark worklet error: ${o}`))},p.connect(t.destination)}catch(_){clearTimeout(A),r(_)}});if(f.length<10)throw new Error(`Too few samples collected (${f.length})`);const y=f.map(Math.abs),M=at(f),l=it(f,M),g=ct(y),b=Math.min(...f),k=Math.max(...f);return{sampleRate:t.sampleRate,baseLatencyMs:Math.round(i*10)/10,outputLatencyMs:Math.round(h*10)/10,inputLatencyMs:u!==null?Math.round(u*10)/10:null,fafLatencyMs:Math.round(a*10)/10,totalFloorMs:Math.round(m*10)/10,estimatedBufferSamples:c,dropouts:s&&{underrunEvents:s.underrunEvents,underrunMs:Math.round(s.underrunMs*10)/10,playedS:Math.round(s.playedS*10)/10},quantumMs:Math.round(d*100)/100,clockCoarsened:n,jitter:{minDriftMs:Math.round(b*10)/10,maxDriftMs:Math.round(k*10)/10,meanDriftMs:Math.round(M*10)/10,p95DriftMs:Math.round(g*10)/10,stddevMs:Math.round(l*10)/10,samples:f.length}}}const Et=Object.freeze(Object.defineProperty({__proto__:null,runBenchmark:ut},Symbol.toStringTag,{value:"Module"})),D=.06,j=300,H=6e3,T=.005,G=.1,W=.8,V=.25,X=8,dt=1e-5;function Y(t,e=0,a){const s=Math.round(D*t),n=new Float32Array(a??s),i=Math.min(H,.45*t),h=Math.log(i/j);for(let u=0;u<n.length;u++){const m=u/t-e;m<0||m>D||(n[u]=G*ft(m)*Math.sin(2*Math.PI*j*D/h*(Math.exp(m/D*h)-1)))}return n}function ft(t){if(t<T)return Math.sin(Math.PI/2*(t/T))**2;const e=D-t;return e<T?Math.sin(Math.PI/2*(Math.max(0,e)/T))**2:1}function x(t,e,a){const s=t.length;for(let n=1,i=0;n<s;n++){let h=s>>1;for(;i&h;h>>=1)i^=h;i^=h,n<i&&([t[n],t[i]]=[t[i],t[n]],[e[n],e[i]]=[e[i],e[n]])}for(let n=2;n<=s;n<<=1){const i=(a?2:-2)*Math.PI/n,h=Math.cos(i),u=Math.sin(i),m=n>>1;for(let c=0;c<s;c+=n){let d=1,f=0;for(let y=0;y<m;y++){const M=c+y,l=M+m,g=t[l]*d-e[l]*f,b=t[l]*f+e[l]*d;t[l]=t[M]-g,e[l]=e[M]-b,t[M]=t[M]+g,e[M]=e[M]+b;const k=d*h-f*u;f=d*u+f*h,d=k}}}if(a)for(let n=0;n<s;n++)t[n]=t[n]/s,e[n]=e[n]/s}function J(t,e,a){let s=1;for(;s<t.length+e.length;)s<<=1;const n=new Float64Array(s),i=new Float64Array(s),h=new Float64Array(s),u=new Float64Array(s);n.set(t),h.set(e),x(n,i,!1),x(h,u,!1);for(let c=0;c<s;c++){const d=c===0||c===s/2?1:c<s/2?2:0,f=(n[c]*h[c]+i[c]*u[c])*d,y=(i[c]*h[c]-n[c]*u[c])*d;n[c]=f,i[c]=y}x(n,i,!0);const m=new Float64Array(a+1);for(let c=0;c<=a;c++)m[c]=Math.hypot(n[c],i[c]);return m}function Q(t,e,a,s={}){const n=(r,p=0,A=0)=>({found:!1,reason:r,lagSamples:NaN,lagMs:NaN,coeff:p,peakRatio:A}),i=Math.min(Math.round((s.maxLagS??W)*a),t.length-e.length);if(i<1)return n("weak");let h=0;for(const r of t)h+=r*r;if(Math.sqrt(h/t.length)<dt)return n("silent");const u=J(t,e,i);let m=0;for(const r of e)m+=r*r;const c=new Float64Array(t.length+1);for(let r=0;r<t.length;r++)c[r+1]=c[r]+t[r]*t[r];const d=r=>{const p=c[r+e.length]-c[r];return p>0?u[r]/Math.sqrt(m*p):0};let f=0;for(const r of u)f=Math.max(f,r);const y=[...u].sort((r,p)=>r-p)[u.length>>1],M=r=>y>0?r/y:r>0?1/0:0;let l=-1;for(let r=0;r<=i;r++){const p=u[r];if(!(p<.5*f)&&!(r>0&&u[r-1]>p||r<i&&u[r+1]>p)){l=r;break}}if(l<0||f===0)return n("weak");const g=Math.min(1,d(l)),b=M(u[l]);if(g<(s.minCoeff??V)||b<(s.minPeakRatio??X))return n("weak",g,b);let k=0;if(l>0&&l<i){const r=Math.log(u[l-1]),p=Math.log(u[l]),A=Math.log(u[l+1]),_=r-2*p+A;Number.isFinite(_)&&_<0&&(k=Math.max(-.5,Math.min(.5,.5*(r-A)/_)))}const E=l+k;return{found:!0,lagSamples:E,lagMs:E/a*1e3,coeff:g,peakRatio:b}}function N(t){const e=[...t].sort((s,n)=>s-n),a=e.length>>1;return e.length%2?e[a]:(e[a-1]+e[a])/2}const S=()=>new DOMException("The measurement was cancelled.","AbortError");function ht(t,e){return new Promise((a,s)=>{if(e?.aborted){s(S());return}const n=()=>{clearTimeout(i),s(S())},i=setTimeout(()=>{e?.removeEventListener("abort",n),a()},t);e?.addEventListener("abort",n,{once:!0})})}async function mt(t,e={}){const a=Math.max(1,e.runs??5),s=Math.min(a,e.minFound??3),n=e.maxLagS??W,i=t.sampleRate,h=Y(i),u=h.length+Math.ceil((n+.02)*i),m=[];let c=0,d=0;for(let l=0;l<a;l++){if(e.signal?.aborted)throw S();l>0&&await ht(e.gapMs??250,e.signal);const g=await t.playAndRecord(h,u,e.signal);d++;const b=Q(g,h,i,{maxLagS:n});if(b.found?m.push(b):b.reason==="silent"&&c++,e.onProgress?.(d,a),d===2&&m.length===0||m.length+(a-d)<s)break}const f=m.map(l=>l.lagMs);if(m.length<s)return{ok:!1,reason:c===d?"silent":"weak",runsMs:f,attempts:d};const y=Math.min(...f),M=Math.max(...f);return{ok:!0,runsMs:f,attempts:d,medianMs:N(f),minMs:y,maxMs:M,spreadMs:M-y,coeff:N(m.map(l=>l.coeff))}}const _t=Object.freeze(Object.defineProperty({__proto__:null,MAX_LAG_S:W,MIN_COEFF:V,MIN_PEAK_RATIO:X,PROBE_F0:j,PROBE_F1:H,PROBE_PEAK:G,PROBE_S:D,abortError:S,correlationEnvelope:J,detectProbe:Q,makeProbe:Y,measureRoundTrip:mt,median:N},Symbol.toStringTag,{value:"Module"})),K=.15,B={checkMs:500,stalledMs:1500,lateS:3,capMs:15e3},pt=`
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
`,I=new WeakMap;function Mt(t){let e=I.get(t);if(!e){const a=URL.createObjectURL(new Blob([pt],{type:"text/javascript"}));e=t.audioWorklet.addModule(a).finally(()=>URL.revokeObjectURL(a)),e.catch(()=>I.delete(t)),I.set(t,e)}return e}function gt(t,e){return{sampleRate:t.sampleRate,async playAndRecord(a,s,n){if(n?.aborted||(await Mt(t),n?.aborted))throw S();const i=t.sampleRate,h=Math.ceil((t.currentTime+K)*i),u=new AudioWorkletNode(t,"daf-loop-recorder",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:"explicit",processorOptions:{startFrame:h,length:s}}),m=new AudioBuffer({length:a.length,sampleRate:i,numberOfChannels:1});m.copyToChannel(a,0);const c=new AudioBufferSourceNode(t,{buffer:m});let d=null,f,y;try{return await new Promise((M,l)=>{u.port.onmessage=r=>M(r.data),u.onprocessorerror=()=>l(new Error("The recorder stopped with an error.")),d=()=>l(S()),n?.addEventListener("abort",d,{once:!0});const g=()=>l(new Error("No recording came back (the audio stopped?).")),b=(h+s)/i;let k=t.currentTime,E=performance.now();f=setInterval(()=>{const r=t.currentTime,p=performance.now();r!==k&&(k=r,E=p),(t.state==="closed"||p-E>=B.stalledMs||r>b+B.lateS)&&g()},B.checkMs),y=setTimeout(g,(K+s/i)*1e3+B.capMs),e.input.connect(u),u.connect(t.destination),c.connect(e.output),c.start(h/i)})}finally{clearInterval(f),clearTimeout(y),d&&n?.removeEventListener("abort",d);try{c.stop()}catch{}try{u.port.postMessage("stop")}catch{}for(const M of[c,u])try{M.disconnect()}catch{}try{e.input.disconnect(u)}catch{}}}}}const Lt=Object.freeze(Object.defineProperty({__proto__:null,RECORDING_WAIT:B,createContextLoop:gt},Symbol.toStringTag,{value:"Module"})),P={bench:"Delay details",benchBusy:"Reading…",loopBusy:"Measuring…",loopAgain:"Measure again"};function bt(t,e){const a=t.id(L.benchmarkBtn,HTMLButtonElement),s=t.id(L.benchmarkContainer),n=t.id(L.benchmarkInactiveMsg),i=t.id(L.dafButton),h=t.id(L.dropoutWarn),u=t.id(L.clockCoarsenedWarn),m=t.id(L.loopback),c=t.id(L.loopbackBtn,HTMLButtonElement),d=R(m,'[data-part="loop-status"]'),f=R(m,'[data-part="loop-result"]'),y=R(t.id(L.checkDelay),'[data-part="start-first"]'),M=R(t.id(L.checkDelay),'[data-part="bench-said"]');t.id(L.benchmarkExplainMode).addEventListener(nt,o=>{s.dataset.explain=o.detail.value});const l=(o,w)=>{R(s,`[data-bench="${o}"]`).textContent=w};let g=!1;const b=(o,w)=>{g=o;for(const C of[a,c])o?C.setAttribute("aria-disabled","true"):C.removeAttribute("aria-disabled");o?w.setAttribute("aria-busy","true"):w.removeAttribute("aria-busy")};R(n,'[data-part="start-link"]').addEventListener("click",o=>{o.preventDefault(),i.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"}),i.focus(),i.toggleAttribute("data-highlight",!0),setTimeout(()=>i.removeAttribute("data-highlight"),1800)}),e.state.subscribe(o=>{o.phase==="running"&&(n.hidden=!0,d.textContent===v.cancelled&&(d.textContent=""))});const k=o=>o==="starting"||o==="switching"||o==="stopping",E=()=>new Promise(o=>{const w=e.state.get();if(!k(w.phase))return o(w);d.textContent=U.starting;const C=e.state.subscribe(O=>{k(O.phase)||(C(),o(O))})}),r=async()=>{const o=await E();return d.textContent===U.starting&&(d.textContent=""),o.phase==="running"?!0:(o.phase==="interrupted"?(d.textContent="",n.hidden=!1,y.replaceChildren(n)):o.note?.type==="error"&&(d.textContent=o.note.message),!1)},p=async()=>{if(!(g||!await r()||g)){b(!0,a),a.textContent=P.benchBusy;try{const o=await e.runBenchmark();l("sampleRate",o.sampleRate.toLocaleString()+" Hz"),l("estimatedBuffer",o.estimatedBufferSamples+" samples"),l("baseLatency",o.baseLatencyMs>0?o.baseLatencyMs+" ms":"0 ms (not reported by this browser)"),l("outputLatency",o.outputLatencyMs+" ms"),l("inputLatency",o.inputLatencyMs!==null?o.inputLatencyMs+" ms":"n/a"),l("fafLatency",o.fafLatencyMs>0?o.fafLatencyMs+" ms":"off"),l("totalFloor",o.totalFloorMs+" ms"),l("dropouts",z(o.dropouts)),l("quantumMs",o.quantumMs+" ms"),l("jitterSamples",String(o.jitter.samples)),l("jitterStddev",o.jitter.stddevMs+" ms"),l("driftRange",Math.round((o.jitter.maxDriftMs-o.jitter.minDriftMs)*10)/10+" ms"),h.hidden=!o.dropouts?.underrunEvents,u.hidden=!o.clockCoarsened,s.hidden=!1;const w=`Delay details below. Device delay, the browser's estimate: ${o.totalFloorMs} ms. Dropouts: ${z(o.dropouts)}.`;M.textContent=M.textContent===w?`${w} `:w}catch(o){console.warn("Benchmark failed:",o)}finally{b(!1,a),a.textContent=P.bench}}},A=(o,w)=>{R(f,`[data-loop="${o}"]`).textContent=w};return{browserFigures:p,measure:async()=>{if(!(g||!await r()||g)){b(!0,c),c.textContent=P.loopBusy,f.hidden=!0,d.textContent=v.progress(0,5);try{const o=await e.measureRoundTrip({onProgress:(w,C)=>{w<C&&(d.textContent=v.progress(w,C))}});if(o.ok){const w=et(o,q.get().delay,e.state.get().latency?.fafMs??0);for(const[C,O]of Object.entries(w))A(C,O);d.textContent=v.done(o.medianMs,o.runsMs.length),f.hidden=!1,t.root.dispatchEvent(new CustomEvent($,{detail:{ms:o.medianMs}}))}else d.textContent=(o.reason==="silent"?v.silent:v.weak)+(tt(q.get())?v.processing:"")}catch(o){console.warn("Round-trip measurement failed:",o),d.textContent=o?.name==="AbortError"?v.cancelled:v.failed(o?.message??String(o))}finally{b(!1,c),c.textContent=P.loopAgain}}}}}const At=Object.freeze(Object.defineProperty({__proto__:null,setupBenchmark:bt},Symbol.toStringTag,{value:"Module"}));export{At as a,Et as b,Lt as c,_t as l};
