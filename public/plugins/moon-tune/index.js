var Tt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},dt=Tt,zt=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),c=Math.min(this._storageCapacity()-s,o),d=o-c;return this._copy(t,0,this.storage,s,c),this._copy(t,c,this.storage,0,d),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),c=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let d=Math.min(this._storageCapacity()-n,c),g=c-d;this._copy(this.storage,n,t,0,d),this._copy(this.storage,0,t,d,g)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,c){for(let d=0;d<c;d++)s[o+d]=t[n+d]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},ut=zt,Wt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*o;return t.getStorageForCapacity(c,s)}constructor(t,n,s,o,c=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=r.DefaultArrayCapacity:c=Math.max(c,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},Dt=Wt;var $t=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,g)=>{let p=0;switch(d){case"wam-automation":p=r.WamAutomationEventBytes;break;case"wam-transport":p=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":p=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":p=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=p,this._encodeEventType[d]=g,this._decodeEventType[g]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,g=this._encodeParameterId[d.id],{value:p,normalized:m}=d;this._eventBytesView.setUint16(n,g),n+=2,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,{currentBar:g,currentBarStarted:p,tempo:m,timeSigNumerator:h,timeSigDenominator:b,playing:f}=d;this._eventBytesView.setUint32(n,g),n+=4,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setFloat64(n,m),n+=8,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,b),n+=1,this._eventBytesView.setUint8(n,f?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,{bytes:g}=d,p=0;for(;p<3;)this._eventBytesView.setUint8(n,g[p]),n+=1,p++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:h}=t;c=new TextEncoder().encode(h.instanceId)}else{let{data:h}=t;c=h.bytes}let d=c.length,g=this._eventSizeBytes[s];n=this._writeHeader(g+d,s,o),this._eventBytesView.setUint32(n,d),n+=4;let p=n+d;p>this._eventBytesAvailable&&console.error(`Event requires ${p} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,d).set(c),n+=d}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let g=this._decodeParameterId[o];return{type:n,time:s,data:{id:g,value:c,normalized:d}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getUint8(t);t+=1;let p=this._eventBytesView.getUint8(t);t+=1;let m=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:c,tempo:d,timeSigNumerator:g,timeSigDenominator:p,playing:m}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],c=0;for(;c<3;)o[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(o);if(c.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let g={instanceId:new TextDecoder().decode(c)};return{type:n,time:s,data:g}}else return{type:n,time:s,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,c=0;for(;c<n;){let d=t[c],g=this._encode(d),p=g.byteLength,m=0;if(s>=p)p===0?o++:m=this._rb.push(g);else break;s-=m,c++}return c-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(c),n-=s;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},gt=$t,Ot=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},se=Ot,Gt=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},Ht=Gt,Ut=e=>{let a=globalThis,r=(c,d)=>d===0?c:c**1.5**-d,i=(c,d)=>d===0?c:c**1.5**d,t=(c,d,g,p=0)=>r(d===0&&g===1?c:(c-d)/(g-d)||0,p),n=(c,d,g,p=0)=>d===0&&g===1?i(c,p):i(c,p)*(g-d)+d,s=(c,d,g)=>c>=d&&c<=g;class o{constructor(d,g={}){let{type:p,label:m,defaultValue:h,minValue:b,maxValue:f,discreteStep:S,exponent:w,choices:y,units:x}=g;p===void 0&&(p="float"),m===void 0&&(m=""),h===void 0&&(h=0),y===void 0&&(y=[]),p==="boolean"||p==="choice"?(S=1,b=0,y.length?f=y.length-1:f=1):(b===void 0&&(b=0),f===void 0&&(f=1),S===void 0&&(S=0),w===void 0&&(w=0),x===void 0&&(x=""));let A=`Param config error | ${d}: `;if(b>=f)throw Error(A.concat("minValue must be less than maxValue"));if(!s(h,b,f))throw Error(A.concat("defaultValue out of range"));if(S%1||S<0)throw Error(A.concat("discreteStep must be a non-negative integer"));if(S>0&&(b%1||f%1||h%1))throw Error(A.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(p==="choice"&&!y.length)throw Error(A.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=m,this.type=p,this.defaultValue=h,this.minValue=b,this.maxValue=f,this.discreteStep=S,this.exponent=w,this.choices=y,this.units=x}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return n(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(a.AudioWorkletProcessor){let c=a.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=o)}return o},jt=Ut,qt=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=s;this._discrete=!!d,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,c=t._tableReferences[s];if(c){let d=c.indexOf(o);d!==-1&&c.splice(d,1),c.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),c=this._tableKey,{id:d}=this.info;if(o!==c){if(t._tables[o]){let g=t._tableReferences[o];g?g.push(d):t._tableReferences[o]=[d]}else{let g=Math.abs(s);g=Math.pow(3-g,g*(g+2));let p=g===1,m=this._N,h=new Float32Array(m+1);if(p)for(let b=0;b<=m;++b)h[b]=b/m;else for(let b=0;b<=m;++b)h[b]=(b/m)**g;t._tables[o]=h,t._tableReferences[o]=[d]}this._removeTableReference(c),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let c=o-s,d=0,g=this._N-this._n;if(this._discrete||!g)d=c;else{if(g<c&&(d=Math.min(c-g,r),o-=d),o>s)if(this._inverted)for(let p=s;p<o;++p){let m=1-this._table[this._N-++this._n];this.values[p]=this._startValue+m*this._deltaValue}else for(let p=s;p<o;++p){let m=this._table[++this._n];this.values[p]=this._startValue+m*this._deltaValue}d>0&&(s=o,o+=d)}d>0&&(this.values.fill(this._endValue,s,o),this._filled+=d),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Kt=qt,Yt=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:c}=t;class d extends r{constructor(p){super();let{groupId:m,moduleId:h,instanceId:b,useSab:f}=p.processorOptions;if(!h)throw Error("must provide moduleId argument in processorOptions!");if(!b)throw Error("must provide instanceId argument in processorOptions!");this.groupId=m,this.moduleId=h,this.instanceId=b,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!f&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...p){let m=0;for(;m<p.length;)this._eventQueue.push({id:0,event:p[m]}),m++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...p){i.emitEvents(this,...p)}clearEvents(){this._eventQueue=[]}process(p,m,h){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let b=this._getProcessingSlices(),f=0;for(;f<b.length;){let{range:S,events:w}=b[f],[y,x]=S,A=0;for(;A<w.length;)this._processEvent(w[A]),A++;this._interpolateParameterValues(y,x),this._process(y,x,p,m,h),f++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(p=>{let m=this._parameterInfo[p];this._parameterState[p]=new o(this._parameterInfo[p]),this._parameterInterpolators[p]=new c(m,256)})}_configureSab(){let m=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(m),this._eventReader.setParameterIds(m)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:m}})}async _onMessage(p){if(p.data.request){let{id:m,request:h,content:b}=p.data,f={id:m,response:h},S=h.split("/"),w=S[0],y=S[1];if(f.content="error",w==="get")if(y==="parameterInfo"){let{parameterIds:x}=b;x.length||(x=Object.keys(this._parameterInfo));let A={},k=0;for(;k<x.length;){let _=x[k];A[_]=this._parameterInfo[_],k++}f.content=A}else if(y==="parameterValues"){let{normalized:x,parameterIds:A}=b;f.content=this._getParameterValues(x,A)}else y==="state"?f.content=this._getState():y==="compensationDelay"&&(f.content=this.getCompensationDelay());else if(w==="set"){if(y==="parameterValues"){let{parameterValues:x}=b;this._setParameterValues(x,!0),delete f.content}else if(y==="state"){let{state:x}=b;this._setState(x),delete f.content}}else if(w==="add"){if(y==="event"){let{event:x}=b;this._eventQueue.push({id:m,event:x}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(y==="events"){let x=this._eventQueue.map(A=>A.id);this.clearEvents(),f.content=x}}else if(w==="connect"){if(y==="events"){let{wamInstanceId:x,output:A}=b;this._connectEvents(x,A),delete f.content}}else if(w==="disconnect"){if(y==="events"){let{wamInstanceId:x,output:A}=b;this._disconnectEvents(x,A),delete f.content}}else if(w==="initialize"){if(y==="processor")this._initialize(),this._initialized=!0,delete f.content;else if(y==="eventSab"){let{mainToAudioEventSab:x,audioToMainEventSab:A}=b;this._audioToMainEventSab=A,this._mainToAudioEventSab=x;let k=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,k),this._eventReader=new s(n,this._mainToAudioEventSab,k),this._eventSabReady=!0,delete f.content}}this.port.postMessage(f)}else p.data.destroy&&this.destroy()}_onTransport(p){console.error("_onTransport not implemented!")}_onMidi(p){console.error("_onMidi not implemented!")}_onSysex(p){console.error("_onMidi not implemented!")}_onMpe(p){console.error("_onMpe not implemented!")}_onOsc(p){console.error("_onOsc not implemented!")}_setState(p){p.parameterValues&&this._setParameterValues(p.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(p,m){let h={};(!m||!m.length)&&(m=Object.keys(this._parameterState));let b=0;for(;b<m.length;){let f=m[b],S=this._parameterState[f];h[f]={id:f,value:p?S.normalizedValue:S.value,normalized:p},b++}return h}_setParameterValues(p,m){let h=Object.keys(p),b=0;for(;b<h.length;)this._setParameterValue(p[h[b]],m),b++}_setParameterValue(p,m){let{id:h,value:b,normalized:f}=p,S=this._parameterState[h];if(!S)return;f?S.normalizedValue=b:S.value=b;let w=this._parameterInterpolators[h];m?w.setEndValue(S.value):w.setStartValue(S.value)}_interpolateParameterValues(p,m){let h=Object.keys(this._parameterInterpolators),b=0;for(;b<h.length;)this._parameterInterpolators[h[b]].process(p,m),b++}_connectEvents(p,m){i.connectEvents(this.groupId,this.instanceId,p,m)}_disconnectEvents(p,m){if(typeof p>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,p,m)}_getProcessingSlices(){let p="add/event",{currentTime:m,sampleRate:h}=a,b={};this._eventQueueRequiresSort&&(this._eventQueue.sort((x,A)=>x.event.time-A.event.time),this._eventQueueRequiresSort=!1);let f=0;for(;f<this._eventQueue.length;){let{id:x,event:A}=this._eventQueue[f],k=A.time-m,_=k>0?Math.round(k*h):0;if(_<this._samplesPerQuantum)b[_]?b[_].push(A):b[_]=[A],x?this.port.postMessage({id:x,response:p}):this._eventSabReady?this._eventWriter.write(A):this.port.postMessage({event:A}),this._eventQueue.shift(),f=-1;else break;f++}let S=[],w=Object.keys(b);w[0]!=="0"&&(w.unshift("0"),b[0]=[]);let y=w.length-1;for(f=0;f<w.length;){let x=w[f],A=parseInt(x),k=f<y?parseInt(w[f+1]):this._samplesPerQuantum;S.push({range:[A,k],events:b[x]}),f++}return S}_processEvent(p){switch(p.type){case"wam-automation":this._setParameterValue(p.data,!0);break;case"wam-transport":this._onTransport(p.data);break;case"wam-midi":this._onMidi(p.data);break;case"wam-sysex":this._onSysex(p.data);break;case"wam-mpe":this._onMpe(p.data);break;case"wam-osc":this._onOsc(p.data);break;default:break}}_process(p,m,h,b,f){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},Qt=Yt,Le=ut(),Re=gt(),ht=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await se(r,ut,a),await se(r,gt,a),await se(r,Dt,a),await se(r,Ht,a),await se(r,jt,a),await se(r,Kt,a),await se(r,Qt,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,c)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||c()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=Re.getStorageForEventCapacity(Le,n),this._audioToMainEventSab=Re.getStorageForEventCapacity(Le,n),this._eventWriter=new Re(Le,this._mainToAudioEventSab,s),this._eventReader=new Re(Le,this._audioToMainEventSab,s);let o="initialize/eventSab",c=this._generateMessageId();new Promise((d,g)=>{this._pendingResponses[c]=d,this.port.postMessage({id:c,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(p=>{this._onEvent(p)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var G=e=>Math.max(0,Math.min(1,e)),Y=(e,a,r)=>e<a?a:e>r?r:e;function fe(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function le(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(i===0&&t===1)return G(n(a));let s=(a-i)/(t-i||1);return G(n(Number.isFinite(s)?s:0))}function Te(e,a){let r=G(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=g=>i===0?g:Math.pow(g,Math.pow(1.5,i)),o=t===0&&n===1?s(r):s(r)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=o;return c>0&&(d=t+Math.round((o-t)/c)*c),Y(d,t,n)}function mt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-c)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=a.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function Et(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Oe(e){let a=document.createElement("span");return a.textContent=e,a}var Fe=`
.pp-wgk {
  --wgk-ink: #fbf7ff;
  --wgk-ink-soft: #e0cff7;
  --wgk-line: rgba(255, 255, 255, 0.34);
  --wgk-inset: rgba(24, 8, 52, 0.32);
  --wgk-value-bg: rgba(20, 6, 44, 0.55);
  --wgk-accent: #5ce1e6;
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  padding: 15px 13px 13px;
  border-radius: 16px;
  border: 1px solid var(--wgk-line);
  color: var(--wgk-ink);
  font-family: "Space Grotesk", "Segoe UI", system-ui, sans-serif;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -1px 0 rgba(0, 0, 0, 0.45), 0 10px 24px rgba(0, 0, 0, 0.4);
  overflow: hidden;
  box-sizing: border-box;
}
.pp-wgk *, .pp-wgk *::before, .pp-wgk *::after { box-sizing: border-box; }
.pp-wgk::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: linear-gradient(118deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.035) 16%, transparent 34%, rgba(255,255,255,0.025) 68%, transparent 82%);
  opacity: 0.7;
}
.pp-wgk--obsidian {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.014) 0 1px, rgba(0,0,0,0.06) 1px 2px, transparent 2px 4px),
    radial-gradient(120% 90% at 18% 0%, rgba(52, 78, 98, 0.24), transparent 55%),
    linear-gradient(155deg, #161b22 0%, #080a0e 46%, #10141b 78%, #06080b 100%);
  --wgk-line: rgba(255,255,255,0.09);
}
.pp-wgk--black {
  background:
    repeating-linear-gradient(0deg, rgba(255,255,255,0.012) 0 1px, rgba(0,0,0,0.07) 1px 3px),
    radial-gradient(130% 90% at 20% 0%, rgba(88, 96, 110, 0.16), transparent 50%),
    linear-gradient(160deg, #17191d 0%, #090a0c 52%, #101216 100%);
  --wgk-line: rgba(255,255,255,0.08);
}
.pp-wgk--aluminum {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.24) 0 1px, rgba(0,0,0,0.045) 1px 2px, rgba(255,255,255,0.08) 2px 3px),
    repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, rgba(0,0,0,0.025) 1px 3px),
    linear-gradient(180deg, #f0ede4 0%, #d6d2c6 27%, #bdb8aa 54%, #9f9a8c 81%, #8c887c 100%);
  --wgk-ink: #24231f;
  --wgk-ink-soft: #4f4a40;
  --wgk-line: rgba(40, 36, 28, 0.35);
  --wgk-inset: rgba(40, 36, 28, 0.16);
  --wgk-value-bg: rgba(28, 25, 20, 0.86);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.85), inset 0 -2px 4px rgba(0,0,0,0.3), 0 10px 24px rgba(0,0,0,0.4);
}
.pp-wgk--silver {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.26) 0 1px, rgba(0,0,0,0.05) 1px 2px, rgba(255,255,255,0.09) 2px 4px),
    linear-gradient(180deg, #eceff3 0%, #cdd2da 30%, #aeb5c0 61%, #8d95a2 86%, #7b8390 100%);
  --wgk-ink: #0f1c33;
  --wgk-ink-soft: #3d4d68;
  --wgk-line: rgba(12, 25, 48, 0.28);
  --wgk-inset: rgba(8, 20, 42, 0.14);
  --wgk-value-bg: rgba(9, 19, 39, 0.88);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -2px 4px rgba(0,0,0,0.32), 0 10px 24px rgba(0,0,0,0.42);
}
.pp-wgk--slate {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.05) 1px 3px),
    linear-gradient(180deg, #2b333e 0%, #1a2029 40%, #10151c 100%);
  --wgk-line: rgba(255,255,255,0.09);
}
.pp-wgk--purple {
  background:
    radial-gradient(120% 100% at 15% 0%, rgba(124, 58, 237, 0.26), transparent 54%),
    radial-gradient(100% 85% at 92% 10%, rgba(34, 211, 238, 0.14), transparent 58%),
    linear-gradient(155deg, #211636 0%, #0e0a18 48%, #171126 100%);
  --wgk-line: rgba(196, 181, 253, 0.2);
}
.pp-wgk--glass {
  background:
    radial-gradient(100% 85% at 50% 0%, rgba(76, 29, 149, 0.22), transparent 62%),
    linear-gradient(180deg, rgba(15, 18, 30, 0.7), rgba(4, 6, 12, 0.92));
  --wgk-line: rgba(167, 139, 250, 0.2);
}
.pp-wgk--console {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 1px, rgba(0,0,0,0.05) 1px 2px, transparent 2px 4px),
    linear-gradient(180deg, #34312c 0%, #211f1c 34%, #171614 100%);
  --wgk-line: rgba(255,255,255,0.1);
}
.pp-wgk--borderless {
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  overflow: visible;
}
.pp-wgk--borderless::before { display: none; }
.pp-wgk--borderless .pp-wgk-screw { display: none; }
.pp-wgk-screw {
  position: absolute;
  z-index: 3;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #f1eee6, #8c8a82 52%, #3d3a35);
  box-shadow: inset 0 1px 1px rgba(255,255,255,0.65), 0 1px 2px rgba(0,0,0,0.55);
  pointer-events: none;
  opacity: 0.85;
}
.pp-wgk-screw::after {
  content: "";
  position: absolute;
  left: 1px;
  right: 1px;
  top: 3.4px;
  height: 1.2px;
  background: rgba(25, 24, 22, 0.7);
  transform: rotate(-28deg);
}
.pp-wgk-screw--tl { top: 6px; left: 6px; }
.pp-wgk-screw--tr { top: 6px; right: 6px; }
.pp-wgk-screw--bl { bottom: 6px; left: 6px; }
.pp-wgk-screw--br { bottom: 6px; right: 6px; }
.pp-wgk-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 3px 10px;
  min-width: 0;
}
.pp-wgk-title-wrap { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 130px; }
.pp-wgk-kicker { font-size: 7.5px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: var(--wgk-ink-soft); line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pp-wgk-title { display: inline-flex; align-items: center; gap: 7px; min-width: 0; font-size: 21px; font-weight: 700; letter-spacing: 0.04em; line-height: 1.1; color: var(--wgk-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-wgk-title-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--wgk-accent); box-shadow: 0 0 10px var(--wgk-accent); }
.pp-wgk-subtitle { flex: 0 1 auto; max-width: 100%; font-size: 8px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--wgk-accent); text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.4; }
.pp-wgk-tagline { margin-top: -3px; font-size: 9px; line-height: 1.35; color: var(--wgk-ink-soft); }
.pp-wgk-body { display: flex; flex-direction: column; gap: 9px; min-width: 0; }
.pp-wgk-section { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 8px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: var(--wgk-ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-wgk-section::after { content: ""; flex: 1 1 auto; min-width: 12px; height: 1px; background: linear-gradient(90deg, var(--wgk-line), transparent); }
.pp-wgk-panel { min-width: 0; padding: 8px; border-radius: 11px; border: 1px solid var(--wgk-line); background: var(--wgk-inset); box-shadow: inset 0 1px 0 rgba(255,255,255,0.05); }
.pp-wgk-panel--navy { border-color: rgba(56, 189, 248, 0.3); background: radial-gradient(120% 120% at 20% 0%, #172b4d 0%, #0a162b 54%, #050c19 100%); color: #e2edff; box-shadow: inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -2px 6px rgba(0,0,0,0.55), 0 3px 8px rgba(0,0,0,0.35); }
.pp-wgk-grid { display: grid; grid-template-columns: repeat(var(--wgk-cols, 2), minmax(0, 1fr)); gap: var(--wgk-gap, 8px); align-items: start; min-width: 0; }
@media (max-width: 330px) {
  .pp-wgk-grid[data-narrow="true"] { grid-template-columns: repeat(var(--wgk-narrow, 1), minmax(0, 1fr)); }
}
.pp-wgk-knob { display: flex; flex-direction: column; align-items: center; gap: 3px; width: 100%; min-width: 0; user-select: none; -webkit-user-select: none; }
.pp-wgk-knob-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--wgk-ink-soft); line-height: 1.25; }
.pp-wgk-knob-stage { position: relative; width: 100%; max-width: var(--wgk-knob-size, 72px); aspect-ratio: 1 / 1; border-radius: 50%; touch-action: none; cursor: ns-resize; outline: none; filter: drop-shadow(0 3px 4px rgba(0,0,0,0.35)); --wgk-pulse: 0; --wgk-spring: 0; }
.pp-wgk-knob-stage:focus-visible { box-shadow: 0 0 0 2px var(--wgk-accent), 0 0 12px var(--wgk-accent); }
.pp-wgk-knob-stage.is-hot { filter: drop-shadow(0 3px 4px rgba(0,0,0,0.35)) drop-shadow(0 0 calc(5px + var(--wgk-pulse, 0) * 13px) color-mix(in srgb, var(--wgk-accent) 72%, transparent)); }
.pp-wgk-knob-aura { position: absolute; inset: -9%; z-index: 0; border-radius: 50%; pointer-events: none; background: radial-gradient(circle, color-mix(in srgb, var(--wgk-accent) 72%, transparent) 0%, color-mix(in srgb, var(--wgk-accent) 34%, transparent) 42%, transparent 70%); opacity: calc(0.13 + var(--wgk-pulse, 0) * 0.72); transform: scale(calc(0.9 + var(--wgk-spring, 0) * 0.24)); filter: blur(5px); }
.pp-wgk-knob-svg { position: relative; z-index: 1; display: block; width: 100%; height: 100%; overflow: visible; }
.pp-wgk-knob-value { max-width: 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 5px; border-radius: 4px; background: var(--wgk-value-bg); color: var(--wgk-accent); font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 8.5px; font-weight: 700; line-height: 1.4; text-align: center; box-shadow: inset 0 1px 2px rgba(0,0,0,0.45); }
.pp-wgk-fader { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 100%; min-width: 0; user-select: none; -webkit-user-select: none; }
.pp-wgk-fader-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 8.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--wgk-ink-soft); line-height: 1.25; }
.pp-wgk-fader-stage { position: relative; width: 46px; max-width: 100%; height: var(--wgk-fader-h, 160px); border-radius: 12px; border: 1px solid var(--wgk-line); background: linear-gradient(90deg, rgba(0,0,0,0.35), rgba(255,255,255,0.04) 50%, rgba(0,0,0,0.35)); box-shadow: inset 0 2px 6px rgba(0,0,0,0.55); touch-action: none; cursor: ns-resize; outline: none; }
.pp-wgk-fader-stage:focus-visible { box-shadow: 0 0 0 2px var(--wgk-accent), inset 0 2px 6px rgba(0,0,0,0.55); }
.pp-wgk-fader-slot { position: absolute; left: 50%; top: 12px; bottom: 12px; width: 5px; margin-left: -2.5px; border-radius: 3px; background: #06080c; box-shadow: inset 0 1px 3px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.08); overflow: hidden; }
.pp-wgk-fader-fill { position: absolute; left: 0; right: 0; bottom: 0; height: 50%; border-radius: 3px; background: linear-gradient(0deg, var(--wgk-accent), color-mix(in srgb, var(--wgk-accent) 38%, #0b1220)); box-shadow: 0 0 10px var(--wgk-accent); opacity: 0.85; }
.pp-wgk-fader-ticks { position: absolute; inset: 10px 4px; pointer-events: none; background: repeating-linear-gradient(0deg, transparent 0 14px, var(--wgk-line) 14px 15px); opacity: 0.55; }
.pp-wgk-fader-thumb { position: absolute; left: 50%; width: 36px; height: 22px; margin-left: -18px; margin-bottom: -11px; bottom: 50%; border-radius: 6px; border: 1px solid rgba(255,255,255,0.28); background: linear-gradient(180deg, #f0f3f7 0%, #a9b1bc 38%, #4d5663 46%, #2a3039 62%, #6a7480 100%); box-shadow: 0 3px 7px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.65); pointer-events: none; }
.pp-wgk-fader-thumb::after { content: ""; position: absolute; left: 7px; right: 7px; top: 10px; height: 2px; border-radius: 1px; background: var(--wgk-accent); box-shadow: 0 0 7px var(--wgk-accent); }
.pp-wgk-fader-value { max-width: 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 5px; border-radius: 4px; background: var(--wgk-value-bg); color: var(--wgk-accent); font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 8.5px; font-weight: 700; line-height: 1.4; text-align: center; }
.pp-wgk-switch { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.pp-wgk-switch-label { font-size: 8px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: var(--wgk-ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pp-wgk-switch-btn { display: flex; align-items: center; justify-content: space-between; gap: 7px; width: 100%; min-width: 0; min-height: 38px; padding: 5px 8px; border-radius: 9px; border: 1px solid var(--wgk-line); background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(0,0,0,0.24)); color: var(--wgk-ink); font-family: inherit; cursor: pointer; touch-action: manipulation; box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 4px rgba(0,0,0,0.28); }
.pp-wgk-switch-btn:focus-visible { outline: 2px solid var(--wgk-accent); outline-offset: 2px; }
.pp-wgk-switch-rail { position: relative; flex: none; width: 40px; height: 21px; border-radius: 999px; background: linear-gradient(180deg, #10141b, #262d38); box-shadow: inset 0 2px 4px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.12); transition: background 140ms ease, box-shadow 140ms ease; }
.pp-wgk-switch-knob { position: absolute; top: 2px; left: 2px; width: 17px; height: 17px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffffff, #b6bdc8 55%, #535c69); box-shadow: 0 2px 4px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.8); transition: transform 140ms ease; }
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-knob { transform: translateX(19px); }
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-rail { background: color-mix(in srgb, var(--wgk-accent) 55%, #0a1320); box-shadow: inset 0 2px 4px rgba(0,0,0,0.45), 0 0 9px color-mix(in srgb, var(--wgk-accent) 48%, transparent); }
.pp-wgk-switch-text { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: right; font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--wgk-ink); }
.pp-wgk-btns { display: grid; grid-template-columns: repeat(var(--wgk-btn-cols, 2), minmax(0, 1fr)); gap: 4px; min-width: 0; }
.pp-wgk-btn { min-width: 0; min-height: 34px; padding: 0 4px; border-radius: 8px; border: 1px solid var(--wgk-line); background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(0,0,0,0.2)); color: var(--wgk-ink-soft); font-family: inherit; font-size: 9px; font-weight: 700; letter-spacing: 0.04em; cursor: pointer; touch-action: manipulation; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: inset 0 1px 0 rgba(255,255,255,0.09), 0 2px 4px rgba(0,0,0,0.24); }
.pp-wgk-btn:focus-visible { outline: 2px solid var(--wgk-accent); outline-offset: 1px; }
.pp-wgk-btns--pill .pp-wgk-btn { border-radius: 999px; }
.pp-wgk-btns--key .pp-wgk-btn { min-height: 31px; border-radius: 6px; font-family: "JetBrains Mono", ui-monospace, monospace; }
.pp-wgk-btns--push .pp-wgk-btn { min-height: 41px; border-radius: 5px; padding: 0 2px; font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; letter-spacing: 0.02em; border-color: rgba(255,255,255,0.16); background: linear-gradient(180deg, #3a3f47 0%, #1c2026 45%, #0d0f12 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), 0 3px 5px rgba(0,0,0,0.55); }
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] { background: linear-gradient(180deg, color-mix(in srgb, var(--wgk-accent) 72%, #fff 8%), color-mix(in srgb, var(--wgk-accent) 52%, #000 25%)); border-color: var(--wgk-accent); color: #061018; box-shadow: inset 0 1px 0 rgba(255,255,255,0.55), 0 0 12px color-mix(in srgb, var(--wgk-accent) 55%, transparent); }
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] span { color: #061018; }
.pp-wgk-ledmeter { position: relative; display: inline-flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
.pp-wgk-reactive-wrap { position: relative; display: block; width: 100%; min-width: 0; line-height: 0; }
.pp-wgk-reactive-trail { position: absolute !important; inset: 0; width: 100% !important; height: 100% !important; pointer-events: none; mix-blend-mode: screen; background: transparent !important; border: 0 !important; box-shadow: none !important; border-radius: inherit; opacity: calc(0.46 + var(--wgk-peak, 0) * 0.3); }
.pp-wgk--live .pp-wgk-title-dot { animation: pp-wgk-dot-breathe 1.2s ease-in-out infinite; }
@keyframes pp-wgk-dot-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.35); } }
.pp-wgk-ledmeter-label { font-size: 7.5px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--wgk-ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.pp-wgk-ledmeter-track { display: flex; gap: 2px; padding: 3px; border-radius: 5px; border: 1px solid var(--wgk-line); background: rgba(0,0,0,0.46); box-shadow: inset 0 2px 5px rgba(0,0,0,0.7); }
.pp-wgk-ledmeter--vertical .pp-wgk-ledmeter-track { flex-direction: column-reverse; width: var(--wgk-led-w, 18px); }
.pp-wgk-ledmeter--vertical .pp-wgk-led { width: 100%; height: 4px; border-radius: 1px; }
.pp-wgk-ledmeter--horizontal .pp-wgk-ledmeter-track { flex-direction: row; height: var(--wgk-led-h, 14px); }
.pp-wgk-ledmeter--horizontal .pp-wgk-led { flex: 1 1 0; min-width: 2px; height: 100%; border-radius: 1px; }

/* ---- Purple Frutiger Aero skin: frosted amethyst faceplates ---- */
.pp-wgk.pp-wgk--obsidian:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--black:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--aluminum:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--silver:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--slate:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--glass:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--purple:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--console:not(.pp-wgk--borderless) {
  --wgk-ink: #fbf7ff;
  --wgk-ink-soft: #e0cff7;
  --wgk-line: rgba(255, 255, 255, 0.38);
  --wgk-inset: rgba(24, 8, 52, 0.34);
  --wgk-value-bg: rgba(18, 5, 40, 0.6);
  background:
    radial-gradient(120% 90% at 14% 0%, rgba(92, 225, 230, 0.24), transparent 52%),
    radial-gradient(110% 90% at 92% 8%, rgba(255, 110, 199, 0.22), transparent 54%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.06) 38%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(160deg, #5a2aa0 0%, #3b1869 48%, #240f4a 100%) !important;
  border: 1px solid rgba(255, 255, 255, 0.48) !important;
  color: var(--wgk-ink) !important;
  box-shadow:
    0 16px 36px rgba(12, 2, 30, 0.5),
    0 0 26px rgba(199, 125, 255, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.62),
    inset 0 -2px 10px rgba(20, 5, 44, 0.35) !important;
}
.pp-wgk::before {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.08) 24%, transparent 46%),
    radial-gradient(120% 80% at 14% 0%, rgba(92, 225, 230, 0.2), transparent 55%) !important;
  opacity: 1;
}
.pp-wgk-screw {
  background: radial-gradient(circle at 35% 30%, #ffffff, #d9b8ff 52%, #7c3aed);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 0 8px rgba(199, 125, 255, 0.7), 0 1px 2px rgba(14, 3, 34, 0.55);
  opacity: 0.95;
}
.pp-wgk-screw::after { background: rgba(60, 24, 120, 0.65); }
.pp-wgk-kicker { color: #a9f4f7; text-shadow: 0 0 10px rgba(92, 225, 230, 0.6); }
.pp-wgk-title { color: #ffffff; text-shadow: 0 1px 12px rgba(199, 125, 255, 0.65); }
.pp-wgk-title-dot { width: 9px; height: 9px; box-shadow: 0 0 10px var(--wgk-accent), 0 0 22px rgba(199, 125, 255, 0.85); }
.pp-wgk-subtitle { color: #a9f4f7; text-shadow: 0 0 10px rgba(92, 225, 230, 0.55); }
.pp-wgk-tagline { color: #ecdfff; }
.pp-wgk-section { color: #d6c3f5; }
.pp-wgk-section::after { background: linear-gradient(90deg, rgba(92, 225, 230, 0.6), rgba(199, 125, 255, 0.3), transparent); }
.pp-wgk-panel,
.pp-wgk-panel--navy {
  border: 1px solid rgba(255, 255, 255, 0.34);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.04) 60%, rgba(255, 255, 255, 0.02) 100%),
    radial-gradient(120% 110% at 18% 0%, rgba(92, 225, 230, 0.22), transparent 56%),
    rgba(28, 10, 60, 0.5);
  color: #fbf7ff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -2px 6px rgba(14, 3, 34, 0.35), 0 4px 10px rgba(14, 3, 34, 0.25);
}
.pp-wgk-knob-label,
.pp-wgk-fader-label,
.pp-wgk-switch-label,
.pp-wgk-ledmeter-label { color: #ecdfff; text-shadow: 0 1px 4px rgba(20, 5, 44, 0.55); }
.pp-wgk-knob-stage { filter: drop-shadow(0 4px 6px rgba(10, 2, 28, 0.5)); }
.pp-wgk-knob-stage.is-hot { filter: drop-shadow(0 4px 6px rgba(10, 2, 28, 0.5)) drop-shadow(0 0 calc(6px + var(--wgk-pulse, 0) * 14px) color-mix(in srgb, var(--wgk-accent) 80%, transparent)); }
.pp-wgk-knob-value,
.pp-wgk-fader-value {
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  padding: 1px 7px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04) 50%, rgba(255, 255, 255, 0.02)), rgba(18, 5, 40, 0.62);
  color: #a9f4f7;
  text-shadow: 0 0 8px rgba(92, 225, 230, 0.65);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 2px 6px rgba(10, 2, 28, 0.35);
}
.pp-wgk-fader-stage {
  border: 1px solid rgba(255, 255, 255, 0.36);
  border-radius: 14px;
  background:
    linear-gradient(90deg, rgba(16, 5, 38, 0.72), rgba(104, 54, 178, 0.55) 50%, rgba(16, 5, 38, 0.72));
  box-shadow: inset 0 2px 7px rgba(8, 1, 24, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 6px 14px rgba(12, 2, 30, 0.35);
}
.pp-wgk-fader-slot {
  width: 7px;
  margin-left: -3.5px;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(8, 1, 24, 0.85), rgba(30, 10, 66, 0.75));
  box-shadow: inset 0 1px 4px rgba(4, 0, 16, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.16);
}
.pp-wgk-fader-fill {
  border-radius: 999px;
  background: linear-gradient(0deg, var(--wgk-accent), #c77dff 55%, #ff6ec7 100%);
  box-shadow: 0 0 12px var(--wgk-accent), 0 0 20px rgba(199, 125, 255, 0.55);
  opacity: 1;
}
.pp-wgk-fader-ticks { opacity: 0.4; }
.pp-wgk-fader-thumb {
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  background: linear-gradient(180deg, #ffffff 0%, #f3e6ff 30%, #c79bff 46%, #7c3aed 54%, #a877ff 100%);
  box-shadow: 0 4px 12px rgba(14, 3, 34, 0.55), 0 0 16px rgba(199, 125, 255, 0.7), inset 0 2px 0 rgba(255, 255, 255, 0.95), inset 0 -4px 6px rgba(70, 25, 130, 0.6);
}
.pp-wgk-fader-thumb::after {
  top: 9px;
  height: 3px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 0 9px var(--wgk-accent), 0 0 16px rgba(92, 225, 230, 0.8);
}
.pp-wgk-switch-btn {
  border: 1px solid rgba(255, 255, 255, 0.42);
  border-radius: 999px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.08) 48%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(180deg, rgba(120, 68, 196, 0.6), rgba(60, 26, 122, 0.62));
  color: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55), 0 4px 10px rgba(14, 3, 34, 0.32);
}
.pp-wgk-switch-rail {
  background: linear-gradient(180deg, rgba(10, 2, 28, 0.8), rgba(60, 26, 122, 0.7));
  box-shadow: inset 0 2px 4px rgba(4, 0, 16, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.24);
}
.pp-wgk-switch-knob {
  background: radial-gradient(circle at 35% 30%, #ffffff, #f0e2ff 55%, #c77dff);
  box-shadow: 0 2px 5px rgba(14, 3, 34, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.95);
}
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-rail {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0.05) 50%, rgba(255, 255, 255, 0.02)),
    linear-gradient(180deg, #8b5cf6, #3fc8d8);
  box-shadow: inset 0 2px 4px rgba(14, 3, 34, 0.4), 0 0 14px rgba(92, 225, 230, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.45);
}
.pp-wgk-btn {
  position: relative;
  overflow: hidden;
  border-radius: 999px !important;
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.1) 46%, rgba(255, 255, 255, 0.04) 100%),
    linear-gradient(180deg, rgba(130, 76, 204, 0.64), rgba(64, 28, 128, 0.66));
  color: #fbf7ff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.58), 0 4px 10px rgba(14, 3, 34, 0.3);
}
.pp-wgk-btn:hover {
  filter: brightness(1.14);
  border-color: rgba(255, 255, 255, 0.78);
  box-shadow: 0 0 16px rgba(199, 125, 255, 0.45), 0 0 10px rgba(92, 225, 230, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.75);
}
.pp-wgk-btns--push .pp-wgk-btn {
  border-radius: 12px !important;
  border-color: rgba(255, 255, 255, 0.46);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.12) 44%, rgba(255, 255, 255, 0.04) 54%, rgba(255, 255, 255, 0.12) 100%),
    linear-gradient(180deg, #8b5cf6 0%, #5b21b6 55%, #3b1869 100%);
  color: #ffffff;
  box-shadow: 0 5px 12px rgba(14, 3, 34, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.7), inset 0 -3px 6px rgba(24, 6, 52, 0.45);
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.16) 44%, rgba(255, 255, 255, 0.05) 54%, rgba(255, 255, 255, 0.16) 100%),
    linear-gradient(180deg, #c77dff 0%, #7c3aed 46%, #3fc8d8 100%);
  border-color: rgba(255, 255, 255, 0.85);
  color: #ffffff;
  box-shadow: 0 0 18px rgba(92, 225, 230, 0.6), 0 0 26px rgba(199, 125, 255, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] span { color: #ffffff; }
.pp-wgk-ledmeter-track {
  border: 1px solid rgba(255, 255, 255, 0.34);
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(14, 4, 34, 0.72), rgba(48, 20, 94, 0.55));
  box-shadow: inset 0 2px 5px rgba(6, 1, 18, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.pp-wgk-ledmeter--vertical .pp-wgk-led,
.pp-wgk-ledmeter--horizontal .pp-wgk-led { border-radius: 999px; }
.pp-wgk-reactive-trail { mix-blend-mode: screen; opacity: calc(0.55 + var(--wgk-peak, 0) * 0.3); }

/* ---- Built-in plugin preset bar (Purple Frutiger Aero) ---- */
.pp-wgk-presetbar {
  flex: 1 0 100%;
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  padding: 4px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.08) 46%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(180deg, rgba(92, 225, 230, 0.22), rgba(59, 24, 105, 0.6));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 4px 12px rgba(10, 2, 28, 0.35);
}
.pp-wgk-presetbar[hidden] { display: none; }
.pp-wgk-preset-arrow {
  flex: none;
  width: 27px;
  height: 27px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.62);
  background:
    radial-gradient(circle at 35% 26%, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.18) 38%, transparent 60%),
    linear-gradient(180deg, rgba(199, 125, 255, 0.92), rgba(92, 60, 168, 0.92) 52%, rgba(46, 18, 96, 0.95));
  color: #ffffff;
  font-family: inherit;
  font-size: 9px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
  text-shadow: 0 1px 3px rgba(20, 5, 44, 0.7);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.78), 0 2px 6px rgba(10, 2, 28, 0.42);
}
.pp-wgk-preset-arrow:hover,
.pp-wgk-preset-save:hover,
.pp-wgk-preset-confirm:hover,
.pp-wgk-preset-cancel:hover { filter: brightness(1.14); }
.pp-wgk-preset-arrow:focus-visible,
.pp-wgk-preset-save:focus-visible,
.pp-wgk-preset-confirm:focus-visible,
.pp-wgk-preset-cancel:focus-visible,
.pp-wgk-preset-select:focus-visible { outline: 2px solid var(--wgk-accent); outline-offset: 1px; }
.pp-wgk-preset-pick { position: relative; flex: 1 1 auto; min-width: 0; display: flex; align-items: center; }
.pp-wgk-preset-select {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  min-width: 0;
  height: 27px;
  padding: 0 22px 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0.05) 52%, rgba(255, 255, 255, 0.02)),
    rgba(18, 5, 40, 0.62);
  color: #a9f4f7;
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-overflow: ellipsis;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), inset 0 -1px 2px rgba(8, 1, 24, 0.4);
  text-shadow: 0 0 8px rgba(92, 225, 230, 0.55);
}
.pp-wgk-preset-select option,
.pp-wgk-preset-select optgroup { background: #2a1150; color: #fbf7ff; font-weight: 600; }
.pp-wgk-preset-pick::after {
  content: "\\25BE";
  position: absolute;
  right: 9px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  font-size: 9px;
  color: #e9d5ff;
  text-shadow: 0 0 6px rgba(199, 125, 255, 0.8);
}
.pp-wgk-preset-save {
  flex: none;
  height: 27px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.1) 48%, rgba(255, 255, 255, 0.03)),
    linear-gradient(180deg, #ff8fd6 0%, #d946ef 46%, #7c3aed 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
  text-shadow: 0 1px 3px rgba(70, 15, 100, 0.6);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 3px 8px rgba(14, 3, 34, 0.4), 0 0 12px rgba(255, 110, 199, 0.32);
}
.pp-wgk-preset-save[data-state="saved"] { filter: brightness(1.22); }
.pp-wgk-preset-form { flex: 1 0 100%; display: flex; align-items: center; gap: 5px; min-width: 0; }
.pp-wgk-preset-form[hidden] { display: none; }
.pp-wgk-preset-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 27px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background: rgba(18, 5, 40, 0.68);
  color: #ffffff;
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  outline: none;
  box-shadow: inset 0 2px 4px rgba(8, 1, 24, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.pp-wgk-preset-input::placeholder { color: rgba(224, 207, 247, 0.6); }
.pp-wgk-preset-input:focus-visible { border-color: var(--wgk-accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--wgk-accent) 45%, transparent), inset 0 2px 4px rgba(8, 1, 24, 0.5); }
.pp-wgk-preset-confirm,
.pp-wgk-preset-cancel {
  flex: none;
  height: 27px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  font-family: inherit;
  font-size: 9px;
  font-weight: 700;
  color: #ffffff;
  cursor: pointer;
  touch-action: manipulation;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.05)),
    linear-gradient(180deg, rgba(130, 76, 204, 0.8), rgba(64, 28, 128, 0.85));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 2px 6px rgba(10, 2, 28, 0.4);
}
.pp-wgk-preset-confirm {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0.08)),
    linear-gradient(180deg, #8b5cf6, #3fc8d8);
  border-color: rgba(255, 255, 255, 0.7);
}
@media (max-width: 330px) {
  .pp-wgk-preset-save { padding: 0 8px; }
}

/* ---- FL Studio skin: graphite faceplates, tangerine and lime LEDs ---- */
.pp-wgk { --wgk-accent: #FF8800 !important; --wgk-lime: #4ADE80; }
.pp-wgk input[type="range"] { accent-color: #FF8800; }
.pp-wgk.pp-wgk--obsidian:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--black:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--aluminum:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--silver:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--slate:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--glass:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--purple:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--console:not(.pp-wgk--borderless) {
  --wgk-ink: #E3E8EC;
  --wgk-ink-soft: #9AA5AE;
  --wgk-line: #111315;
  --wgk-inset: #1F2326;
  --wgk-value-bg: #15181A;
  border-radius: 3px !important;
  background: linear-gradient(180deg, #30363B 0%, #262B2F 44%, #23272B 46%, #1C2023 100%) !important;
  border: 1px solid #111315 !important;
  color: var(--wgk-ink) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -1px 0 rgba(0, 0, 0, 0.55), 0 8px 20px rgba(0, 0, 0, 0.45) !important;
}
.pp-wgk .pp-wgk-body canvas,
.pp-wgk canvas {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: #0B0D0E !important;
  box-shadow: inset 0 2px 7px rgba(0, 0, 0, 0.8), 0 1px 0 rgba(255, 255, 255, 0.05) !important;
}
.pp-wgk .pp-wgk-reactive-wrap {
  border-radius: 3px;
  overflow: hidden;
}
.pp-wgk canvas.pp-wgk-reactive-trail {
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}
.pp-wgk::before { background: none !important; opacity: 0 !important; }
.pp-wgk-screw { display: none !important; }
.pp-wgk-kicker { color: #FFB259 !important; text-shadow: none !important; letter-spacing: 0.16em; }
.pp-wgk-title { color: #F2F5F7 !important; text-shadow: none !important; }
.pp-wgk-title-dot { width: 8px !important; height: 8px !important; background: #4ADE80 !important; box-shadow: 0 0 8px rgba(74, 222, 128, 0.75) !important; }
.pp-wgk-subtitle { color: #FFB259 !important; text-shadow: none !important; }
.pp-wgk-tagline { color: #9AA5AE !important; }
.pp-wgk-section { color: #A7B0B8 !important; text-shadow: none !important; }
.pp-wgk-section::after { background: linear-gradient(90deg, #3A4147, transparent) !important; }
.pp-wgk-panel,
.pp-wgk-panel--navy {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: #15181A !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.6) !important;
}
.pp-wgk-knob-label,
.pp-wgk-fader-label,
.pp-wgk-switch-label,
.pp-wgk-ledmeter-label { color: #A7B0B8 !important; text-shadow: none !important; }
.pp-wgk-knob-stage { filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.5)) !important; }
.pp-wgk-knob-value,
.pp-wgk-fader-value {
  border: 1px solid #111315 !important;
  border-radius: 2px !important;
  background: #101214 !important;
  color: #4ADE80 !important;
  text-shadow: 0 0 6px rgba(74, 222, 128, 0.35) !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6) !important;
}
.pp-wgk-fader-stage {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: linear-gradient(90deg, #0B0D0E, #23282C 50%, #0B0D0E) !important;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.8) !important;
}
.pp-wgk-fader-slot {
  border-radius: 2px !important;
  background: #101214 !important;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.9) !important;
}
.pp-wgk-fader-fill {
  border-radius: 1px !important;
  background: linear-gradient(0deg, #FF8800, #FFB259) !important;
  box-shadow: none !important;
  opacity: 1 !important;
}
.pp-wgk-fader-ticks { opacity: 0.35 !important; }
.pp-wgk-fader-thumb {
  border-radius: 2px !important;
  border: 1px solid #0B0D0E !important;
  background: linear-gradient(180deg, #79828B 0%, #4C555D 44%, #2B3035 52%, #3A4148 100%) !important;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.3) !important;
}
.pp-wgk-fader-thumb::after {
  top: 50% !important;
  height: 2px !important;
  margin-top: -1px;
  border-radius: 1px !important;
  background: #FF8800 !important;
  box-shadow: 0 0 4px rgba(255, 136, 0, 0.7) !important;
}
.pp-wgk-switch-btn {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: linear-gradient(180deg, #3A4148, #2A2F34) !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
}
.pp-wgk-switch-rail {
  border-radius: 2px !important;
  background: #101214 !important;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.8) !important;
}
.pp-wgk-switch-knob {
  border-radius: 1px !important;
  background: radial-gradient(circle at 35% 30%, #ffffff, #b6bdc8 55%, #535c69) !important;
}
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-rail {
  background: #4ADE80 !important;
  box-shadow: 0 0 8px rgba(74, 222, 128, 0.6) !important;
}
.pp-wgk-btn {
  border-radius: 3px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #3E464D 0%, #32383E 50%, #2A2F34 100%) !important;
  color: #DDE3E8 !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.4) !important;
}
.pp-wgk-btn:hover {
  filter: brightness(1.12) !important;
  border-color: #111315 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
}
.pp-wgk-btns--push .pp-wgk-btn {
  border-radius: 2px !important;
  border-color: #111315 !important;
  background: linear-gradient(180deg, #3E464D 0%, #32383E 50%, #2A2F34 100%) !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.4) !important;
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] {
  background: linear-gradient(180deg, #FFA033 0%, #FF8800 55%, #E07400 100%) !important;
  border-color: #111315 !important;
  color: #1B1205 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 8px rgba(255, 136, 0, 0.45) !important;
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] span { color: #1B1205 !important; }
.pp-wgk-btns:not(.pp-wgk-btns--push) .pp-wgk-btn[aria-pressed="true"] {
  background: linear-gradient(180deg, #FFA033 0%, #FF8800 55%, #E07400 100%) !important;
  border-color: #111315 !important;
  color: #1B1205 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 8px rgba(255, 136, 0, 0.4) !important;
}
.pp-wgk-btns:not(.pp-wgk-btns--push) .pp-wgk-btn[aria-pressed="true"] span { color: #1B1205 !important; }
.pp-wgk-ledmeter-track {
  border: 1px solid #111315 !important;
  border-radius: 2px !important;
  background: #101214 !important;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.8) !important;
}
.pp-wgk-ledmeter--vertical .pp-wgk-led,
.pp-wgk-ledmeter--horizontal .pp-wgk-led { border-radius: 1px !important; }
.pp-wgk-presetbar {
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  padding: 3px 4px !important;
  background: linear-gradient(180deg, #2E3338 0%, #23272B 100%) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 1px 2px rgba(0, 0, 0, 0.45) !important;
}
.pp-wgk-preset-arrow {
  width: 25px !important;
  height: 25px !important;
  border-radius: 50% !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #3E454C, #2A2F34) !important;
  color: #FFB259 !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 1px 2px rgba(0, 0, 0, 0.45) !important;
}
.pp-wgk-preset-arrow:hover {
  background: linear-gradient(180deg, #FFA033, #E07400) !important;
  color: #1B1205 !important;
}
.pp-wgk-preset-select {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #171A1C, #101214) !important;
  color: #E3E8EC !important;
  padding: 0 22px 0 11px !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.75), 0 1px 0 rgba(255, 255, 255, 0.05) !important;
}
.pp-wgk-preset-select:focus-visible {
  outline: 2px solid #FF8800 !important;
  outline-offset: 1px;
}
.pp-wgk-preset-pick { border-radius: 999px; overflow: hidden; }
.pp-wgk-preset-select option,
.pp-wgk-preset-select optgroup { background: #282D32 !important; color: #E3E8EC !important; }
.pp-wgk-preset-pick::after { color: #FF8800 !important; text-shadow: none !important; }
.pp-wgk-preset-save {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #FFA033 0%, #FF8800 52%, #E07400 100%) !important;
  color: #1B1205 !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 8px rgba(255, 136, 0, 0.3) !important;
}
.pp-wgk-preset-input {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: #101214 !important;
  color: #ffffff !important;
  padding: 0 11px !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6) !important;
}
.pp-wgk-preset-input::placeholder { color: #7B868E !important; }
.pp-wgk-preset-confirm,
.pp-wgk-preset-cancel {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #3E464D, #2A2F34) !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1) !important;
}
.pp-wgk-preset-confirm { background: linear-gradient(180deg, #FFA033, #E07400) !important; color: #1B1205 !important; }
`,bt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ve="#FF8800",Mt="#FFB259",De="#4ADE80";function ke(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function St(e,a,r,i,t){let n=ke(e,a,r,i),s=ke(e,a,r,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Jt(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=bt[e]||bt.obsidian,o=-135+G(t)*270,c=ke(50,50,39.6,o),d=ke(50,50,45.2,o),g=[];for(let p=0;p<=12;p++){let m=-135+270*p/12,h=p%2===0,b=ke(50,50,h?45.5:46.2,m),f=ke(50,50,h?49:48.2,m);g.push(`<line x1="${b.x.toFixed(2)}" y1="${b.y.toFixed(2)}" x2="${f.x.toFixed(2)}" y2="${f.y.toFixed(2)}" stroke="rgba(210,218,224,${h?.7:.36})" stroke-width="${h?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${i}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${s[0]}"/>
        <stop offset="46%" stop-color="${s[1]}"/>
        <stop offset="100%" stop-color="${s[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${i}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${i}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${ve}"/>
        <stop offset="62%" stop-color="${Mt}"/>
        <stop offset="100%" stop-color="${De}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${g.join("")}</g>
    <path d="${St(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${De}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${De}"/>
    </g>
  `,n}var Xt="riffbox-studio",Zt=3,Ge="kv",ze=null;function At(){return ze||(ze=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(Xt,Zt);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),ze)}function et(e){return`pluginUserPresets:${e}`}function Pt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function Ct(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,c=o,d=1;for(;r.has(c);)d+=1,c=`${o}-${d}`;r.add(c);let g=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:c,name:s,createdAt:g,values:Pt(n.values)})}return a}function Ft(e){return`riffbox:${et(e)}`}function Ye(e){try{let a=window.localStorage.getItem(Ft(e));return a?Ct(JSON.parse(a)):[]}catch{return[]}}function We(e,a){try{return window.localStorage.setItem(Ft(e),JSON.stringify(a)),!0}catch{return!1}}async function ea(e){let a=await At();return a?new Promise(r=>{try{let i=a.transaction(Ge,"readonly").objectStore(Ge).get(et(e));i.onsuccess=()=>r(Ct(i.result)),i.onerror=()=>r(Ye(e))}catch{r(Ye(e))}}):Ye(e)}async function ta(e,a){let r=await At();return r?new Promise(i=>{try{let t=r.transaction(Ge,"readwrite");t.objectStore(Ge).put(JSON.parse(JSON.stringify(a)),et(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(We(e,a)),t.onabort=()=>i(We(e,a))}catch{i(We(e,a))}}):We(e,a)}var ft=new WeakMap,Pe=null,wt=0;function aa(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Pe;return a&&!a.node?(a.node=e,ft.set(e,a),Pe=null,a):ft.get(e)??null}function Vt(e,a){if(!e)return;let r=aa(e);r&&r.addControl(a)}function ra(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:Pt(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function na(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=ra(r.presets),n=[],s=[],o="__custom",c=!1,d=!1,g="",p=document.createElement("div");p.className="pp-wgk-presetbar",p.setAttribute("role","group"),p.setAttribute("aria-label","Plugin presets");let m=document.createElement("button");m.type="button",m.className="pp-wgk-preset-arrow pp-wgk-preset-prev",m.textContent="\u25C0",m.title="Previous preset",m.setAttribute("aria-label","Previous preset");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-next",h.textContent="\u25B6",h.title="Next preset",h.setAttribute("aria-label","Next preset");let b=document.createElement("span");b.className="pp-wgk-preset-pick";let f=document.createElement("select");f.className="pp-wgk-preset-select",f.setAttribute("aria-label","Preset"),f.title="Choose a factory or user preset",b.appendChild(f);let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-save",S.textContent="+ Save",S.title="Save the current knob positions as a custom preset",S.setAttribute("aria-label","Save current settings as a custom preset"),p.append(m,b,h,S);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let y=document.createElement("input");y.type="text",y.className="pp-wgk-preset-input",y.maxLength=32,y.placeholder="Preset name",y.setAttribute("aria-label","New preset name"),y.autocomplete="off",y.spellcheck=!1;let x=document.createElement("button");x.type="submit",x.className="pp-wgk-preset-confirm",x.textContent="Save";let A=document.createElement("button");A.type="button",A.className="pp-wgk-preset-cancel",A.textContent="Cancel",w.append(y,x,A),a.append(p,w);let k=()=>[...t.map((M,E)=>({key:`f:${E}`,kind:"factory",name:M.name,values:M.values})),...n.map(M=>({key:`u:${M.id}`,kind:"user",name:M.name,values:M.values}))],_=()=>{let M=new Set,E=[];for(let P of s)M.has(P.paramId)||(M.add(P.paramId),E.push(P));return E},l=()=>{let M={};for(let E of _()){let P=E.getValue();Number.isFinite(P)&&(M[E.paramId]=P)}return M},I=(M,E)=>Object.prototype.hasOwnProperty.call(M,E.paramId)&&Number.isFinite(M[E.paramId])?M[E.paramId]:E.defaultValue,N=M=>{let E=_();if(E.length===0)return!1;for(let P of E){let D=P.getValue(),$=I(M.values,P);if(!Number.isFinite(D)||Math.abs(D-$)>Math.max(1e-4,Math.abs($)*5e-4))return!1}return!0},V=()=>{let M=JSON.stringify([t.map(E=>E.name),n.map(E=>[E.id,E.name])]);if(M!==g){g=M,f.innerHTML="";let E=document.createElement("option");E.value="__custom",E.textContent="Custom",E.disabled=!0,f.appendChild(E);let P=document.createElement("optgroup");P.label="Factory Presets",t.forEach(($,T)=>{let j=document.createElement("option");j.value=`f:${T}`,j.textContent=$.name,P.appendChild(j)}),f.appendChild(P);let D=document.createElement("optgroup");if(D.label="User Saved Presets",n.length===0){let $=document.createElement("option");$.value="__none",$.textContent="No saved presets yet",$.disabled=!0,D.appendChild($)}else n.forEach($=>{let T=document.createElement("option");T.value=`u:${$.id}`,T.textContent=$.name,D.appendChild(T)});f.appendChild(D)}f.value=o,f.value!==o&&(f.value="__custom")},B=()=>{if(d||c)return;let E=k().find(P=>N(P));o=E?E.key:"__custom",V()},u=(M,E,P)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:M,presetKind:E,values:{...P}}}))}catch{}},v=M=>{d=!0;try{let E=new Map;for(let P of _())E.set(P.paramId,I(M.values,P));for(let P of s){let D=E.get(P.paramId);if(D!==void 0)try{P.apply(D)}catch{}}}finally{d=!1}o=M.key,V(),u(M.name,M.kind,l())},C=M=>{let E=k();if(E.length===0)return;let P=E.findIndex(T=>T.key===o),D=P<0?M>0?0:E.length-1:(P+M+E.length)%E.length;v(E[D]);let $=f.value;f.value=$};m.addEventListener("click",()=>C(-1)),h.addEventListener("click",()=>C(1)),f.addEventListener("change",()=>{let M=k().find(E=>E.key===f.value);M?v(M):V()});let L="",R=()=>{let M=k().find(P=>P.key===o),E=`My Preset ${n.length+1}`;M&&M.name.toLowerCase()!=="init"&&(E=`${M.name} Custom`),n.some(P=>P.name.toLowerCase()===E.toLowerCase())&&(E=`My Preset ${n.length+1}`),L=E,y.value=E,w.hidden=!1,window.setTimeout(()=>{try{y.focus({preventScroll:!0}),y.select()}catch{}},0)},O=()=>{w.hidden=!0},F=(M,E)=>{S.textContent=M,S.dataset.state=E?"saved":"error",window.setTimeout(()=>{c||(S.textContent="+ Save",delete S.dataset.state)},1300)},z=async()=>{let M=y.value.trim().slice(0,32)||L||`My Preset ${n.length+1}`,E=l(),P=n.find(T=>T.name.toLowerCase()===M.toLowerCase()),D="";if(P)P.values=E,P.createdAt=Date.now(),D=`u:${P.id}`;else{wt+=1;let T=`p${Date.now().toString(36)}${wt.toString(36)}`;n.push({id:T,name:M,values:E,createdAt:Date.now()}),D=`u:${T}`}let $=await ta(i,n);c||(O(),o=D,V(),F($?"Saved":"Save failed",$),u(M,"user",E))};S.addEventListener("click",()=>{if(!w.hidden){O();return}R()}),A.addEventListener("click",()=>{O();try{S.focus({preventScroll:!0})}catch{}}),y.addEventListener("keydown",M=>{M.key==="Escape"&&(M.preventDefault(),O())}),w.addEventListener("submit",M=>{M.preventDefault(),z()});let H=()=>{window.setTimeout(B,0)};e.addEventListener("pointerup",H),e.addEventListener("keyup",H),e.addEventListener("wheel",()=>window.setTimeout(B,30),{passive:!0});let U={node:null,element:p,addControl:M=>{s.push(M)}};return Pe=U,V(),(async()=>{let M=await ea(i);if(c)return;n=M;let E=k();o.startsWith("u:")&&!E.some(P=>P.key===o)&&(o="__custom"),V(),B()})(),{element:p,destroy:()=>{c=!0,Pe===U&&(Pe=null),e.removeEventListener("pointerup",H),e.removeEventListener("keyup",H)}}}function It(e){fe("pp-wgk-base",Fe);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let g of["tl","tr","bl","br"]){let p=document.createElement("span");p.className=`pp-wgk-screw pp-wgk-screw--${g}`,a.appendChild(p)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let g=document.createElement("span");g.className="pp-wgk-kicker",g.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(g)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let g=Oe(e.subtitle);g.className="pp-wgk-subtitle",r.appendChild(g)}let o=na(a,r,e);a.appendChild(r);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,a.appendChild(c));let d=document.createElement("div");return d.className="pp-wgk-body",a.appendChild(d),{root:a,body:d,header:r,titleEl:t,taglineEl:c,presetBar:o.element}}function Bt(e=2,a={}){fe("pp-wgk-base",Fe);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function He(e){fe("pp-wgk-base",Fe);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var Qe=0;function ia(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function sa(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function Nt(e,a,r,i={}){fe("pp-wgk-base",Fe),Qe+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Qe}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||ve,s=i.size||70,o=i.cap||"obsidian",c=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":Mt),d=t.label||t.id,g=document.createElement("div");if(g.className="pp-wgk-knob",g.style.setProperty("--wgk-knob-size",`${s}px`),g.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let u=Oe(d.toUpperCase());u.className="pp-wgk-knob-label",u.title=d,g.appendChild(u)}let p=document.createElement("div");p.className="pp-wgk-knob-stage",p.tabIndex=0,p.setAttribute("role","slider"),p.setAttribute("aria-label",d);let m=le(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),h=Jt(o,n,c,Qe,m);p.appendChild(h),g.appendChild(p);let b=null;i.showValue!==!1&&(b=Oe(""),b.className="pp-wgk-knob-value",g.appendChild(b));let f=h.querySelector(".pp-wgk-knob-arc"),S=h.querySelector(".pp-wgk-knob-arc-glow"),w=h.querySelector(".pp-wgk-knob-pointer"),y=document.createElement("span");y.className="pp-wgk-knob-aura",y.setAttribute("aria-hidden","true"),p.insertBefore(y,h),e&&ga(e,g,p,S,f,n);let x=Number(t.minValue),A=Number(t.maxValue),k=Number(t.defaultValue),_=Te(t,le(t,Number.isFinite(r)?r:k)),l=()=>{let u=le(t,_),v=-135+u*270;if(f&&S)if(u>.004){let C=St(50,50,41.5,-135,v);f.setAttribute("d",C),S.setAttribute("d",C),f.style.opacity="1",S.style.opacity="0.7"}else f.setAttribute("d",""),S.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${v.toFixed(2)} 50 50)`),b&&(b.textContent=mt(t,_)),p.setAttribute("aria-valuemin",String(x)),p.setAttribute("aria-valuemax",String(A)),p.setAttribute("aria-valuenow",String(_)),p.setAttribute("aria-valuetext",mt(t,_))},I=(u,v=!1)=>{if(!Number.isFinite(u))return;let C=Te(t,le(t,u));if(!v&&Math.abs(C-_)<1e-12){l();return}_=C,l(),v&&(i.onInput?i.onInput(_):Et(e,t.id,_),sa(g,t.id,_))},N=(u,v=!1)=>I(Te(t,G(u)),v),V=null;p.addEventListener("pointerdown",u=>{if(!(u.button!==void 0&&u.button!==0)){V={pointerId:u.pointerId,startY:u.clientY,startNorm:le(t,_)};try{p.setPointerCapture(u.pointerId)}catch{}p.style.cursor="grabbing",p.focus({preventScroll:!0}),u.preventDefault()}}),p.addEventListener("pointermove",u=>{if(!V||V.pointerId!==u.pointerId)return;let v=u.shiftKey?480:150;N(V.startNorm+(V.startY-u.clientY)/v,!0)});let B=u=>{!V||u&&V.pointerId!==u.pointerId||(V=null,p.style.cursor="ns-resize")};return p.addEventListener("pointerup",B),p.addEventListener("pointercancel",B),p.addEventListener("lostpointercapture",B),p.addEventListener("wheel",u=>{u.preventDefault();let v=le(t,_),C=(u.deltaY<0?1:-1)*(u.shiftKey?.008:.025);N(v+C,!0)},{passive:!1}),p.addEventListener("dblclick",()=>I(k,!0)),p.addEventListener("keydown",u=>{let v=le(t,_);if(u.key==="ArrowUp"||u.key==="ArrowRight")v+=u.shiftKey?.1:.02;else if(u.key==="ArrowDown"||u.key==="ArrowLeft")v-=u.shiftKey?.1:.02;else if(u.key==="PageUp")v+=.1;else if(u.key==="PageDown")v-=.1;else if(u.key==="Home")v=0;else if(u.key==="End")v=1;else return;u.preventDefault(),N(v,!0)}),e&&Vt(e,{paramId:t.id,getValue:()=>_,apply:u=>I(u,!0),defaultValue:k}),ia(g,t.id,u=>I(u,!1)),l(),{el:g,info:t,getValue:()=>_,setValue:I,setFromCode:u=>{Number.isFinite(u)&&(_=Te(t,le(t,u)),l())}}}function tt(e,a,r={}){fe("pp-wgk-base",Fe);let i=r.accent||ve,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let s=[],o=Y(Math.round(a),0,Math.max(0,e.length-1)),c=Y(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),d=()=>{s.forEach((p,m)=>{let h=m===o;p.setAttribute("aria-pressed",String(h)),p.style.borderColor=h?i:"",p.style.background=h?r.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",p.style.color=h?r.variant==="push"?"":"#ffffff":"",p.style.boxShadow=h&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((p,m)=>{let h=document.createElement("button");h.type="button",h.className="pp-wgk-btn",h.title=p,h.setAttribute("aria-label",p);let b=Oe(p);b.style.display="block",b.style.overflow="hidden",b.style.textOverflow="ellipsis",b.style.whiteSpace="nowrap",h.appendChild(b),h.addEventListener("click",()=>{o!==m&&(o=m,d(),r.onChange&&r.onChange(o))}),s.push(h),t.appendChild(h)});let g=(p,m=!1)=>{let h=Y(Math.round(p),0,Math.max(0,e.length-1));if(h===o){d();return}o=h,d(),m&&r.onChange&&r.onChange(o)};if(r.node&&r.paramId){let p=r.paramId;Vt(r.node,{paramId:p,getValue:()=>o,apply:m=>{let h=Y(Math.round(m),0,Math.max(0,e.length-1));g(h,!0),Et(r.node,p,h)},defaultValue:c})}return d(),{el:t,getIndex:()=>o,setIndex:g}}var be=32,Z=64,xt=new WeakMap;function oa(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function kt(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?Y(i,a,r):a}function vt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(be),wave:new Float32Array(Z),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function la(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function pa(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of s){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of o){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(n=Math.max(n,Math.min(1.5,d)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=kt(t),e.meterPeak=kt(n)}function ca(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?Y((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,la(e),pa(e,a);let t=0,n=0,s=0,o=0,c=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,y=0,x=0;for(let k=0;k<w.length;k++){let _=w[k];y+=_*_;let l=_<0?-_:_;l>x&&(x=l)}t=Math.sqrt(y/Math.max(1,w.length)),n=x;let A=Math.max(1,Math.floor(w.length/Z));for(let k=0;k<Z;k++)r.wave[k]=Y(w[Math.min(w.length-1,k*A)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,y=0,x=0;for(let k=0;k<w.length;k++){let _=(w[k]-128)/128;y+=_*_;let l=_<0?-_:_;l>x&&(x=l)}t=Math.sqrt(y/Math.max(1,w.length)),n=x;let A=Math.max(1,Math.floor(w.length/Z));for(let k=0;k<Z;k++)r.wave[k]=Y(((w[Math.min(w.length-1,k*A)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let w=e.freq.length,y=Math.max(2,Math.floor(w*.06)),x=Math.max(y+1,Math.floor(w*.28)),A=Math.max(x+1,Math.floor(w*.82)),k=(_,l)=>{let I=0,N=Math.min(w,l);for(let V=_;V<N;V++)I+=e.freq[V];return N>_?I/(N-_)/255:0};s=k(1,y),o=k(y,x),c=k(x,A);for(let _=0;_<be;_++){let l=_/be,I=(_+1)/be,N=Math.max(1,Math.floor(1+Math.pow(l,1.8)*(w-2))),V=Math.max(N+1,Math.floor(1+Math.pow(I,1.8)*(w-2))),B=0;for(let u=N;u<Math.min(w,V);u++)B=Math.max(B,e.freq[u]);r.spectrum[_]=Math.pow(B/255,.82)}}}catch{}let g=G(Math.max(t*2.8,e.meterLevel));n=G(Math.max(n*1.35,e.meterPeak,g*.82));let p=g>.014||n>.03;if(!d)for(let w=0;w<be;w++){let y=p?n*Math.pow(1-w/be,.8)*(.55+.45*Math.sin(a*.004+w*.7)):0;r.spectrum[w]+=(Math.max(0,y)-r.spectrum[w])*.25}let m=Y(i*28,.05,.7),h=Y(i*6.5,.02,.25);r.level+=(g-r.level)*(g>r.level?m:h),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(G(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(G(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(G(c*1.35)-r.high)*(c>r.high?.45:.16),r.active=p,r.time=a/1e3,e.slowLevel+=(g-e.slowLevel)*(g>e.slowLevel?.12:.045);let b=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let f=G(Math.max(b*2.2,(n-e.slowLevel*.55)*1.15));r.transient=f,f>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,f*1.15)),e.springVel+=f*6.5),e.kick*=Math.exp(-i*4.8);let S=p?r.level*.55+r.peak*.65:0;return e.springVel+=(S-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=G(Math.max(e.kick,e.spring*.55)),r}function da(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=vt(e);return r.triedAnalyser=!0,r}let a=xt.get(e);return a||(a=vt(e),xt.set(e,a)),a}function yt(e){let a=da(e);return ca(a,oa())}var Ae=[],ua=new WeakMap,_t=new WeakMap,Xe=new WeakMap,Ce=0,$e=0;function ga(e,a,r,i,t,n){Ae.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),wa()}function ha(e){let a=(e||ve).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Je(e,a){let[r,i,t]=ha(e);return`rgba(${r},${i},${t},${G(a).toFixed(3)})`}function ma(e,a){if(!e||_t.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(Z),new Float32Array(Z),new Float32Array(Z)],deadFrames:0};a.overlayList.push(n),_t.set(e,n)}function ba(e,a,r,i){let t=Xe.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Xe.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>ma(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function fa(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let c=r/1e3,d=a.level,g=a.peak,p=Math.min(1.4,a.spring),m=G(d*.62+p*.48+g*.18),h=ve;e.trails.pop();let b=new Float32Array(Z);for(let k=0;k<Z;k++){let _=a.wave[k]||0,l=Math.sin(c*2.2+k*.36)*.14+Math.sin(c*3.7+k*.91)*.05;b[k]=_*(.35+g*.9+p*.35)+l*(a.active?.25:.55)}e.trails.unshift(b),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let f=o*.58,S=o*(.04+Math.min(.14,m*.1+g*.055));for(let k=e.trails.length-1;k>=0;k--){let _=e.trails[k],l=(.1+m*.32)*(1-k*.3);n.beginPath();for(let I=0;I<Z;I++){let N=I/(Z-1)*s,V=f+_[I]*S;I===0?n.moveTo(N,V):n.lineTo(N,V)}n.strokeStyle=Je(h,l),n.lineWidth=Math.max(.7,(.8+m*1.35)*(1-k*.2)*(s/480)),n.lineJoin="round",n.shadowColor=h,n.shadowBlur=4+g*8+p*5,n.stroke()}let w=be,y=Math.max(1,s*.0035),x=Math.max(1.2,(s-y*(w-1))/w-y),A=o*(.06+Math.min(.2,m*.15+p*.06));for(let k=0;k<w;k++){let _=a.spectrum[k]||0;!a.active&&_<.01&&(_=.05+.05*Math.max(0,Math.sin(c*2.4+k*.55)));let l=Math.pow(G(_),.85)*(.35+m*.75),I=Math.max(1,l*A),N=k*(x+y),V=n.createLinearGradient(0,o,0,o-I);V.addColorStop(0,Je(ve,.08+m*.18)),V.addColorStop(.65,Je(De,.2+m*.3)),V.addColorStop(1,`rgba(74,222,128,${(.16+m*.42).toFixed(3)})`),n.fillStyle=V,n.shadowColor=h,n.shadowBlur=2+g*5,n.fillRect(N,o-I,x,I)}n.restore()}function Ze(e){Ce=0;let a=!1;for(let r=Ae.length-1;r>=0;r--){let i=Ae[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Ae.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&ba(t,i.node,i.accent,e);let n=yt(i.node),s=G(n.level*.52+n.peak*.42+n.kick*.55),o=Y(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=Y(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}Ae.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=Xe.get(i);if(!t)return;let n=yt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,fa(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=ua.get(s);if(!o)continue;let c=Number(s.dataset.ppSet||"0");e-c>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",G(n.level*.5+n.kick*.7).toFixed(3))}}),a?($e=0,Ce=requestAnimationFrame(Ze)):($e+=1,$e<40&&(Ce=requestAnimationFrame(Ze)))}function wa(){typeof requestAnimationFrame=="function"&&(Ce||($e=0,Ce=requestAnimationFrame(Ze)))}var ee="#22d3ee",Lt={identifier:"com.riffbox.wam.moon-tune",name:"PocketProd Moon Tune",vendor:"PocketProd.",description:"Modern real-time pitch correction with YIN tracking, scale lock, formant shift and stereo doubler.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","vocal","pitch","tune","correction"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},xa=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=6.283185307179586,s=[[0,1,2,3,4,5,6,7,8,9,10,11],[0,2,4,5,7,9,11],[0,2,3,5,7,8,10],[0,2,4,7,9]],o=[550,1450,2650,3600],c=[4.5,5.5,5.5,6],d=[.55,.5,.38,.26],g=(m,h,b)=>m<h?h:m>b?b:m;class p extends i{constructor(h){super(h),this._blocks=0}_generateWamParameterInfo(){return{root:new t("root",{type:"choice",label:"Root",defaultValue:0,minValue:0,maxValue:11,choices:["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"]}),scale:new t("scale",{type:"choice",label:"Scale",defaultValue:2,minValue:0,maxValue:4,choices:["Chromatic","Major","Minor","Pentatonic"]}),retune:new t("retune",{type:"float",label:"Retune Speed",defaultValue:18,minValue:0,maxValue:100,units:"ms"}),stabilizer:new t("stabilizer",{type:"float",label:"Note Stabilizer",defaultValue:.55,minValue:0,maxValue:1,units:""}),humanize:new t("humanize",{type:"float",label:"Humanize",defaultValue:.12,minValue:0,maxValue:1,units:""}),formant:new t("formant",{type:"float",label:"Formant Shift",defaultValue:0,minValue:-6,maxValue:6,units:"st"}),doubler:new t("doubler",{type:"float",label:"Doubler / Spread",defaultValue:.25,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let h=a.sampleRate||48e3;this._sr=h,this._abuf=new Float32Array(2048),this._aW=0,this._decSum=0,this._decCount=0,this._sinceAnalyze=0,this._yinW=512,this._tauMin=Math.max(2,Math.floor(h*.5/1100)),this._tauMax=Math.min(this._abuf.length-this._yinW-2,Math.floor(h*.5/55)),this._yin=new Float32Array(this._tauMax+2),this._work=new Float32Array(this._yinW+this._tauMax+4);let b=1<<Math.ceil(Math.log2(Math.max(4096,h*.5)));this._buf=new Float32Array(b),this._mask=b-1,this._w=0,this._phase=0,this._ratio=1,this._targetRatio=1,this._lastTargetRatio=1,this._hold=0,this._win=Math.min(Math.round(h*.024),Math.round(h*.03)),this._winTarget=this._win,this._detMidi=-1,this._meterMidi=-1,this._meterTarget=-1,this._conf=0;let f=1<<Math.ceil(Math.log2(Math.max(2048,h*.06)));this._dbuf=new Float32Array(f),this._dmask=f-1,this._dw=0,this._lfo1=0,this._lfo2=0,this._hLfo1=.13,this._hLfo2=.57,this._fB0=new Float32Array(4),this._fA1=new Float32Array(4),this._fA2=new Float32Array(4),this._fS0=new Float32Array(4),this._fS1=new Float32Array(4),this._blocks=0}_snap(h,b,f){let S=s[f]||s[0],w=h-b,y=Math.floor(w/12),x=w-y*12,A=0,k=1e9;for(let _=-1;_<=1;_++)for(let l=0;l<S.length;l++){let I=S[l]+_*12,N=Math.abs(I-x);N<k&&(k=N,A=I)}return b+y*12+A}_analyze(h,b,f,S){let w=this._yinW,y=this._tauMin,x=this._tauMax,A=w+x+1,k=this._work,_=this._abuf,l=_.length,N=((this._aW-A)%l+l)%l;for(let F=0;F<A;F++)k[F]=_[N],N++,N>=l&&(N=0);let V=0;for(let F=x;F<x+w;F+=2){let z=k[F];V+=z*z}if(V=Math.sqrt(V/(w*.5)),V<.003){this._hold>0?(this._hold-=192,this._targetRatio=this._lastTargetRatio,this._conf*=.85):(this._targetRatio=1,this._detMidi=-1,this._meterMidi=-1,this._meterTarget=-1,this._conf=0);return}let B=this._yin;B[0]=1;let u=0;for(let F=1;F<=x;F++){let z=0;for(let H=0;H<w;H++){let U=k[H]-k[H+F];z+=U*U}u+=z,B[F]=u>1e-12?z*F/u:1}let v=-1;for(let F=y;F<x;F++)if(B[F]<.15&&B[F]<=B[F-1]&&B[F]<=B[F+1]){v=F;break}if(v<0){let F=1e9;for(let z=y;z<x;z++)B[z]<F&&(F=B[z],v=z)}if(v<0)return;let C=v;if(v>1&&v<x){let F=B[v-1],z=B[v],H=B[v+1],U=F-2*z+H;if(Math.abs(U)>1e-9){let re=.5*(F-H)/U;re>-1&&re<1&&(C=v+re)}}let L=g(1-B[v],0,1),R=S*.5/C;if(L>.5&&R>45&&R<1300){let F=69+12*Math.log2(R/440),z=this._snap(F,h,b),U=440*Math.pow(2,(z-69)/12)/R;U=g(U,.5,2);let re=g((L-.35)/.35,0,1),M=1+(U-1)*re;this._targetRatio=M,this._lastTargetRatio=M,this._hold=f*.22*S,this._detMidi=z,this._meterMidi=F,this._meterTarget=z,this._conf=L;let E=S/Math.max(40,R);this._winTarget=g(Math.round(E*2.1),Math.round(S*.004),Math.round(S*.045))}else this._hold>0?(this._hold-=192,this._targetRatio=this._lastTargetRatio,this._conf*=.85):(this._targetRatio=1,this._detMidi=-1,this._meterMidi=-1,this._meterTarget=-1,this._conf=0)}_process(h,b,f,S){let w=f[0],y=S[0];if(!y||y.length===0)return;let x=this._sr||a.sampleRate,A=this._parameterInterpolators,k=Q=>A[Q].values[h],_=g(Math.round(k("root")),0,11),l=g(Math.round(k("scale")),0,3),I=g(k("retune"),0,100),N=g(k("stabilizer"),0,1),V=g(k("humanize"),0,1),B=g(k("formant"),-6,6),u=g(k("doubler"),0,1),v=!!(w&&w.length>0),C=v?w.length:0,L=Math.min(2,y.length),R=b-h,O=I<=.25?1:1-Math.exp(-1/(I*.001*x)),F=this._win;this._hLfo1+=.37*R/x,this._hLfo1>=1&&(this._hLfo1-=1),this._hLfo2+=.61*R/x,this._hLfo2>=1&&(this._hLfo2-=1);let z=V*6*(.6*Math.sin(n*this._hLfo1)+.4*Math.sin(n*this._hLfo2)),H=Math.pow(2,z/1200),U=Math.abs(B)>.05,re=Math.min(1,Math.abs(B)/6);if(U){let Q=Math.pow(2,B/12),ue=x*.42;for(let J=0;J<4;J++){let ge=g(o[J]*Q,90,ue),oe=n*ge/x,W=Math.exp(-Math.PI*(ge/c[J])/x),q=Math.sqrt(Math.max(1e-6,1-2*W*Math.cos(2*oe)+W*W));this._fA1[J]=2*W*Math.cos(oe),this._fA2[J]=-W*W,this._fB0[J]=d[J]*(1-W)*q}}let M=(.011+45e-5*Math.sin(n*this._lfo1))*x,E=(.019+5e-4*Math.sin(n*this._lfo2))*x;this._lfo1+=.31*R/x,this._lfo1>=1&&(this._lfo1-=1),this._lfo2+=.47*R/x,this._lfo2>=1&&(this._lfo2-=1);let P=(.011+45e-5*Math.sin(n*this._lfo1))*x,D=(.019+5e-4*Math.sin(n*this._lfo2))*x,$=(P-M)/Math.max(1,R),T=(D-E)/Math.max(1,R),j=this._buf,pe=this._mask,ce=this._dbuf,ne=this._dmask,Ie=this._abuf,de=F;for(let Q=h;Q<b;Q++){let ue=v?w[0][Q]:0,J=v&&C>1?w[1][Q]:ue,ge=(ue+J)*.5;this._decSum+=ge,this._decCount++,this._decCount>=2&&(Ie[this._aW]=this._decSum*.5,this._decSum=0,this._decCount=0,this._aW=this._aW+1&2047,this._sinceAnalyze++,this._sinceAnalyze>=96&&(this._sinceAnalyze=0,this._analyze(_,l,N,x),this._win+=(this._winTarget-this._win)*.02,de=this._win)),this._ratio+=(this._targetRatio-this._ratio)*O;let oe=this._ratio*H;j[this._w]=ge,this._phase+=(1-oe)/de,this._phase>=1?this._phase-=1:this._phase<0&&(this._phase+=1);let W=this._phase*de,q=this._phase+.5;q>=1&&(q-=1);let ye=q*de,ie=this._w-W,te=Math.floor(ie),X=ie-te,_e=j[te&pe]*(1-X)+j[te+1&pe]*X,we=this._w-ye,xe=Math.floor(we),Ee=we-xe,Be=j[xe&pe]*(1-Ee)+j[xe+1&pe]*Ee,Me=.5-.5*Math.cos(n*this._phase),Se=_e*Me+Be*(1-Me);if(this._w=this._w+1&pe,U){let pt=0;for(let ae=0;ae<4;ae++){let ct=this._fB0[ae]*Se+this._fA1[ae]*this._fS0[ae]+this._fA2[ae]*this._fS1[ae];this._fS1[ae]=this._fS0[ae],this._fS0[ae]=ct,pt+=ct}Se+=pt*.8*re}ce[this._dw]=Se;let rt=this._dw-M,qe=Math.floor(rt),nt=rt-qe,it=ce[qe&ne]*(1-nt)+ce[qe+1&ne]*nt,st=this._dw-E,Ke=Math.floor(st),ot=st-Ke,lt=ce[Ke&ne]*(1-ot)+ce[Ke+1&ne]*ot;this._dw=this._dw+1&ne,M+=$,E+=T;let Ne=u,he=Se*(1-.22*Ne)+(it*.9+lt*.35)*Ne*.75,me=Se*(1-.22*Ne)+(it*.35+lt*.9)*Ne*.75;Number.isFinite(he)||(he=0),Number.isFinite(me)||(me=0),he=he>1.4?1.4:he<-1.4?-1.4:he,me=me>1.4?1.4:me<-1.4?-1.4:me,L>0&&(y[0][Q]=he),L>1&&(y[1][Q]=me)}if(this._blocks++,this._blocks>=6){this._blocks=0;try{this.port.postMessage({__ppMeter:{midi:this._meterMidi,targetMidi:this._meterTarget,conf:this._conf,corr:this._ratio}})}catch{}}}}if(!r.PocketProdMoonTuneProcessor){r.PocketProdMoonTuneProcessor=p;try{a.registerProcessor(e,p)}catch(m){console.warn(m)}}return p},je=class extends ht{static async addModules(a,r){await super.addModules(a,r),await se(a.audioWorklet,xa,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={midi:-1,targetMidi:-1,conf:0,corr:1},this.port.addEventListener("message",r=>{let i=r.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},Ve=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Ue=[[0,1,2,3,4,5,6,7,8,9,10,11],[0,2,4,5,7,9,11],[0,2,3,5,7,8,10],[0,2,4,7,9]],K=6.283185307179586,Rt=e=>{let a=Math.round(e);return`${Ve[(a%12+12)%12]}${Math.floor(a/12)-1}`},at=class extends dt{constructor(a,r){super(a,r),Object.assign(this._descriptor,Lt)}async createAudioNode(){await je.addModules(this.audioContext,this.moduleId);let a=new je(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},i={};try{let[u,v]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=u||{},i=v||{}}catch(u){console.warn("Moon Tune GUI could not read parameters",u)}let t=new Map;for(let u of Object.values(r)){if(!u||typeof u!="object")continue;let v=typeof u.id=="string"&&u.id?u.id:"";v&&t.set(v,{...u,id:v})}let n=u=>{let v=i[u]?.value;return Number.isFinite(v)?v:t.get(u)?.defaultValue??0},s=(u,v)=>{t.get(u)&&Promise.resolve(a.setParameterValues({[u]:{id:u,value:v,normalized:!1}})).catch(()=>{})},o=(Math.round(n("root"))%12+12)%12,c=Math.max(0,Math.min(3,Math.round(n("scale")))),d=["Chromatic","Major","Minor","Pentatonic"];fe("pp-moon-gui-css",`
      .pp-moon-stage { display:flex; justify-content:center; min-width:0; }
      .pp-moon-canvas { display:block; width:100%; max-width:318px; height:auto; border-radius:50%; border:1px solid rgba(34,211,238,0.2); background:radial-gradient(120% 100% at 50% 0%, #16212d, #060b12 72%); box-shadow: 0 0 0 1px rgba(0,0,0,0.65), 0 10px 26px rgba(0,0,0,0.45), 0 0 34px rgba(34,211,238,0.09); touch-action:manipulation; }
      .pp-moon-matrix { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:5px; min-width:0; }
      .pp-moon-pill { display:flex; align-items:center; justify-content:center; gap:4px; min-width:0; min-height:31px; padding:0 4px; border-radius:999px; border:1px solid rgba(148,163,184,0.18); background:rgba(255,255,255,0.03); font-family:"JetBrains Mono",ui-monospace,monospace; font-size:9px; font-weight:700; transition: background 120ms ease, box-shadow 120ms ease, color 120ms ease; }
      .pp-moon-pill span:first-child { flex:none; width:4px; height:4px; border-radius:50%; }
      .pp-moon-pill span:last-child { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      @media (max-width: 330px) { .pp-moon-matrix { grid-template-columns:repeat(4,minmax(0,1fr)); } }
    `);let g=It({title:"Moon Tune",subtitle:"REAL-TIME PITCH",tagline:"Lock the voice to a scale with a live pitch ring, orbiting note indicators and central deviation needle.",variant:"obsidian",accent:ee,presetId:Lt.identifier,presets:[{name:"Hard Melodic Trap (0ms)",values:{root:0,scale:2,retune:0,stabilizer:.97,humanize:0,formant:0,doubler:.12}},{name:"Natural Emo Rap",values:{root:0,scale:2,retune:38,stabilizer:.42,humanize:.28,formant:-.5,doubler:.2}},{name:"Clean Pop Polish",values:{root:0,scale:1,retune:14,stabilizer:.72,humanize:.08,formant:.5,doubler:.22}},{name:"Pop Radio Glide",values:{root:0,scale:1,retune:9,stabilizer:.8,humanize:.05,formant:.8,doubler:.28}},{name:"Drill Hard Tune",values:{root:0,scale:2,retune:0,stabilizer:1,humanize:0,formant:-1.5,doubler:.1}},{name:"RnB Smooth Tune",values:{root:0,scale:2,retune:28,stabilizer:.55,humanize:.16,formant:.6,doubler:.35}},{name:"Rage Hard Tune",values:{root:0,scale:2,retune:0,stabilizer:.95,humanize:0,formant:1.6,doubler:.08}},{name:"Wide Stacked Lead",values:{root:0,scale:2,retune:6,stabilizer:.85,humanize:.04,formant:.2,doubler:.7}}]}),p=g.root;p.style.minWidth="0";let m=document.createElement("div");m.className="pp-moon-stage";let h=document.createElement("canvas");h.width=600,h.height=600,h.className="pp-moon-canvas",h.setAttribute("aria-label","Circular pitch wheel with orbiting note indicators and pitch deviation needle"),m.appendChild(h),g.body.appendChild(m),g.body.appendChild(He("Root / Key"));let b=tt(Ve,o,{node:a,paramId:"root",defaultIndex:0,variant:"key",columns:6,accent:ee,ariaLabel:"Root key",onChange:u=>{o=u,s("root",o),y()}});g.body.appendChild(b.el),g.body.appendChild(He("Scale"));let f=tt(d,c,{node:a,paramId:"scale",defaultIndex:2,variant:"pill",columns:4,accent:ee,ariaLabel:"Scale",onChange:u=>{c=u,s("scale",c),y()}});g.body.appendChild(f.el);let S=document.createElement("div");S.className="pp-moon-matrix",S.setAttribute("aria-label","Scale matrix");let w=Ve.map((u,v)=>{let C=document.createElement("div");C.className="pp-moon-pill";let L=document.createElement("span"),R=document.createElement("span");return R.textContent=u,C.append(L,R),S.appendChild(C),{pill:C,dot:L,name:R,pc:v}});g.body.appendChild(S);let y=()=>{let u=Ue[c]||Ue[0];w.forEach(({pill:v,dot:C,pc:L})=>{let R=((L-o)%12+12)%12,O=u.includes(R),F=L===o;v.style.borderColor=F?"rgba(224,250,255,0.95)":O?"rgba(34,211,238,0.58)":"rgba(148,163,184,0.16)",v.style.background=O?F?"linear-gradient(180deg, rgba(34,211,238,0.42), rgba(34,211,238,0.16))":"rgba(34,211,238,0.12)":"rgba(255,255,255,0.025)",v.style.color=O?F?"#ffffff":"#a5f3fc":"#5f6c80",v.style.boxShadow=F?"0 0 12px rgba(34,211,238,0.42)":O?"0 0 6px rgba(34,211,238,0.16)":"none",C.style.background=O?ee:"rgba(100,116,139,0.35)",C.style.boxShadow=O?`0 0 6px ${ee}`:"none",v.title=`${Ve[L]} ${O?"in scale":"out of scale"}`})};g.body.appendChild(He("Vocal Shaping"));let x=Bt(3,{narrowCols:2,gap:"9px 6px"}),A=new Map,k=(u,v)=>{let C=t.get(u);if(!C)return;let L=Nt(a,C,n(u),{size:78,cap:"obsidian",accent:ee,...v});A.set(u,L),x.appendChild(L.el)};k("retune",{format:u=>u<10?`${u.toFixed(1)} ms`:`${Math.round(u)} ms`}),k("stabilizer",{accent:"#5ce1b9",format:u=>`${Math.round(u*100)}%`}),k("humanize",{accent:"#5ce1b9",format:u=>`${Math.round(u*100)}%`}),k("formant",{accent:"#94a3b8",format:u=>`${u>=0?"+":""}${u.toFixed(1)} st`}),k("doubler",{accent:"#a78bfa",format:u=>`${Math.round(u*100)}%`}),g.body.appendChild(x),y();let _=u=>{let v=u&&u.detail&&u.detail.data;if(!v||!v.id)return;let C=t.get(v.id);if(!C)return;let L=Number(v.value);if(!Number.isFinite(L))return;v.normalized&&(L=C.minValue+L*(C.maxValue-C.minValue));let R=A.get(v.id);if(R){R.setFromCode(L);return}v.id==="root"?(o=(Math.round(L)%12+12)%12,b.setIndex(o),y()):v.id==="scale"&&(c=Math.max(0,Math.min(3,Math.round(L))),f.setIndex(c),y())};a.addEventListener("wam-automation",_);let l=h.getContext("2d"),I=0,N=!0,V=0,B=()=>{if(!N)return;let u=typeof a.getMeterState=="function"?a.getMeterState():{midi:-1,targetMidi:-1,conf:0},v=Number.isFinite(u.midi)&&u.midi>=0,C=Number.isFinite(u.targetMidi)&&u.targetMidi>=0?u.targetMidi:-1,L=Math.max(0,Math.min(1,Number(u.conf)||0)),R=v&&C>=0?Math.max(-50,Math.min(50,(u.midi-C)*100)):0;V+=(R-V)*.18;let O=Ue[c]||Ue[0],F=performance.now()/1e3;if(l){l.clearRect(0,0,600,600),l.save(),l.beginPath(),l.arc(300,300,298,0,K),l.clip();let M=l.createRadialGradient(300,210,24,300,300,300);M.addColorStop(0,"#17232f"),M.addColorStop(.5,"#0a111a"),M.addColorStop(1,"#04070c"),l.fillStyle=M,l.fillRect(0,0,600,600),l.strokeStyle="rgba(34,211,238,0.11)",l.lineWidth=1.4,l.setLineDash([3,9]),l.beginPath(),l.arc(300,300,264,0,K),l.stroke(),l.setLineDash([]),l.strokeStyle="rgba(148,163,184,0.12)",l.beginPath(),l.arc(300,300,196,0,K),l.stroke(),l.restore();let E=158;if(l.save(),l.shadowColor="rgba(34,211,238,0.55)",l.shadowBlur=16,l.strokeStyle="rgba(34,211,238,0.22)",l.lineWidth=10,l.beginPath(),l.arc(300,300,E,0,K),l.stroke(),l.restore(),l.strokeStyle="rgba(34,211,238,0.42)",l.lineWidth=2,l.beginPath(),l.arc(300,300,E,0,K),l.stroke(),v&&L>.02&&(l.save(),l.shadowColor=ee,l.shadowBlur=18,l.strokeStyle="#67e8f9",l.lineWidth=5,l.lineCap="round",l.beginPath(),l.arc(300,300,E,-Math.PI/2,-Math.PI/2+K*L),l.stroke(),l.restore()),C>=0){let W=(Math.round(C)%12+12)%12,q=-Math.PI/2+W/12*K;l.save(),l.shadowColor=ee,l.shadowBlur=20,l.strokeStyle="#e0faff",l.lineWidth=7,l.lineCap="round",l.beginPath(),l.arc(300,300,E,q-.1,q+.1),l.stroke(),l.restore()}for(let W=0;W<12;W++){let q=-Math.PI/2+W/12*K,ye=((W-o)%12+12)%12,ie=O.includes(ye),te=W===o,X=C>=0&&(Math.round(C)%12+12)%12===W,_e=Math.cos(q),we=Math.sin(q),xe=E+10,Ee=X?E+32:184;l.strokeStyle=X?"#e0faff":ie?"rgba(34,211,238,0.72)":"rgba(100,116,139,0.35)",l.lineWidth=X?2.6:te?2.2:1.3,l.beginPath(),l.moveTo(300+_e*xe,300+we*xe),l.lineTo(300+_e*Ee,300+we*Ee),l.stroke();let Be=300+_e*217,Me=300+we*217;l.save(),X&&(l.shadowColor=ee,l.shadowBlur=22),l.beginPath(),l.arc(Be,Me,20,0,K),l.fillStyle=X?"#22d3ee":ie?te?"rgba(34,211,238,0.3)":"rgba(34,211,238,0.13)":"rgba(15,23,42,0.85)",l.fill(),l.strokeStyle=X?"#f0fdff":te?"#e0faff":ie?"rgba(34,211,238,0.78)":"rgba(100,116,139,0.32)",l.lineWidth=X||te?2.2:1.1,l.stroke(),l.restore(),l.fillStyle=X?"#04212a":ie?te?"#ffffff":"#a5f3fc":"#64748b",l.font=`${X||te?"700":"600"} 15px "JetBrains Mono", ui-monospace, monospace`,l.textAlign="center",l.textBaseline="middle",l.fillText(Ve[W],Be,Me+.5)}if(v){let W=(u.midi%12+12)%12,q=-Math.PI/2+W/12*K,ye=300+Math.cos(q)*186,ie=300+Math.sin(q)*186;l.save(),l.shadowColor="#5ce1b9",l.shadowBlur=18,l.beginPath(),l.arc(ye,ie,5.2+Math.sin(F*5)*.7,0,K),l.fillStyle="#d8fff7",l.fill(),l.strokeStyle="#5ce1b9",l.lineWidth=2,l.stroke(),l.restore()}let P=l.createRadialGradient(270,248,8,300,300,130);P.addColorStop(0,"#1b2a39"),P.addColorStop(.64,"#0b131c"),P.addColorStop(1,"#05080d"),l.beginPath(),l.arc(300,300,126,0,K),l.fillStyle=P,l.fill(),l.strokeStyle=v?"rgba(34,211,238,0.5)":"rgba(148,163,184,0.24)",l.lineWidth=2,l.stroke(),l.beginPath(),l.arc(300,300,116,0,K),l.strokeStyle="rgba(255,255,255,0.055)",l.lineWidth=1,l.stroke();let D=v&&C>=0?(u.midi-C)*100:0,$=v?`${L>.55?"LOCKED":"TRACKING"} \xB7 ${D>=0?"+":""}${D.toFixed(0)} ct`:"LISTENING";l.textAlign="center",l.textBaseline="middle",l.fillStyle=v?Math.abs(D)<15?"#5ce1b9":ee:"rgba(148,163,184,0.72)",l.font='700 12px "JetBrains Mono", ui-monospace, monospace',l.fillText($,300,218),l.fillStyle=v?"#f2ede2":"rgba(148,163,184,0.55)",l.font='700 64px "Space Grotesk", system-ui, sans-serif',l.fillText(v?Rt(u.midi):"\u2014",300,272),l.fillStyle=ee,l.font='700 19px "JetBrains Mono", ui-monospace, monospace',l.fillText(`\u2192 ${C>=0?Rt(C):"\u2014"}`,300,316);let T=378,j=42,pe=-55,ce=55,ne=W=>(W-90)*Math.PI/180;l.strokeStyle="rgba(148,163,184,0.22)",l.lineWidth=3,l.lineCap="round",l.beginPath(),l.arc(300,T,j,ne(pe),ne(ce)),l.stroke();let Ie={x:300,y:T-j-4},de={x:300,y:T-j+5};l.strokeStyle="rgba(224,250,255,0.8)",l.lineWidth=1.5,l.beginPath(),l.moveTo(de.x,de.y),l.lineTo(Ie.x,Ie.y),l.stroke(),l.fillStyle="rgba(148,163,184,0.65)",l.font='600 9px "JetBrains Mono", ui-monospace, monospace',l.fillText("-50",261,T-24),l.fillText("+50",339,T-24),l.fillText("0",300,T-j-10);let Q=Math.max(-55,Math.min(55,V/50*50)),ue=ne(Q),J=300+Math.sin(ue)*(j+1),ge=T-Math.cos(ue)*(j+1),oe=v?Math.abs(V)<10?"#5ce1b9":"#fbbf24":"rgba(148,163,184,0.65)";l.save(),l.shadowColor=oe,l.shadowBlur=v?12:0,l.strokeStyle=oe,l.lineWidth=2.6,l.lineCap="round",l.beginPath(),l.moveTo(300,T),l.lineTo(J,ge),l.stroke(),l.restore(),l.beginPath(),l.arc(300,T,4.2,0,K),l.fillStyle="#0b131c",l.fill(),l.strokeStyle=oe,l.lineWidth=1.8,l.stroke()}I=requestAnimationFrame(B)};return I=requestAnimationFrame(B),p.disconnectGui=()=>{N=!1,cancelAnimationFrame(I),a.removeEventListener("wam-automation",_)},p}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{at as default};
