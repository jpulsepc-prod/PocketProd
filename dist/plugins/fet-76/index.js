var Ft=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Ye=Ft,It=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),p=Math.min(this._storageCapacity()-s,o),c=o-p;return this._copy(t,0,this.storage,s,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),p=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let c=Math.min(this._storageCapacity()-n,p),d=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,d)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,p){for(let c=0;c<p;c++)s[o+c]=t[n+c]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},Qe=It,Bt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*o;return t.getStorageForCapacity(p,s)}constructor(t,n,s,o,p=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},Nt=Bt;var Lt=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,d)=>{let l=0;switch(c){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=l,this._encodeEventType[c]=d,this._decodeEventType[d]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,d=this._encodeParameterId[c.id],{value:l,normalized:u}=c;this._eventBytesView.setUint16(n,d),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,u?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,{currentBar:d,currentBarStarted:l,tempo:u,timeSigNumerator:g,timeSigDenominator:h,playing:b}=c;this._eventBytesView.setUint32(n,d),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,u),n+=8,this._eventBytesView.setUint8(n,g),n+=1,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,{bytes:d}=c,l=0;for(;l<3;)this._eventBytesView.setUint8(n,d[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:g}=t;p=new TextEncoder().encode(g.instanceId)}else{let{data:g}=t;p=g.bytes}let c=p.length,d=this._eventSizeBytes[s];n=this._writeHeader(d+c,s,o),this._eventBytesView.setUint32(n,c),n+=4;let l=n+c;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let d=this._decodeParameterId[o];return{type:n,time:s,data:{id:d,value:p,normalized:c}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let u=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:p,tempo:c,timeSigNumerator:d,timeSigDenominator:l,playing:u}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],p=0;for(;p<3;)o[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(o);if(p.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let d={instanceId:new TextDecoder().decode(p)};return{type:n,time:s,data:d}}else return{type:n,time:s,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,p=0;for(;p<n;){let c=t[p],d=this._encode(c),l=d.byteLength,u=0;if(s>=l)l===0?o++:u=this._rb.push(d);else break;s-=u,p++}return p-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(p),n-=s;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},Je=Lt,Rt=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},Z=Rt,Tt=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},Wt=Tt,Dt=e=>{let a=globalThis,r=(p,c)=>c===0?p:p**1.5**-c,i=(p,c)=>c===0?p:p**1.5**c,t=(p,c,d,l=0)=>r(c===0&&d===1?p:(p-c)/(d-c)||0,l),n=(p,c,d,l=0)=>c===0&&d===1?i(p,l):i(p,l)*(d-c)+c,s=(p,c,d)=>p>=c&&p<=d;class o{constructor(c,d={}){let{type:l,label:u,defaultValue:g,minValue:h,maxValue:b,discreteStep:S,exponent:w,choices:_,units:x}=d;l===void 0&&(l="float"),u===void 0&&(u=""),g===void 0&&(g=0),_===void 0&&(_=[]),l==="boolean"||l==="choice"?(S=1,h=0,_.length?b=_.length-1:b=1):(h===void 0&&(h=0),b===void 0&&(b=1),S===void 0&&(S=0),w===void 0&&(w=0),x===void 0&&(x=""));let E=`Param config error | ${c}: `;if(h>=b)throw Error(E.concat("minValue must be less than maxValue"));if(!s(g,h,b))throw Error(E.concat("defaultValue out of range"));if(S%1||S<0)throw Error(E.concat("discreteStep must be a non-negative integer"));if(S>0&&(h%1||b%1||g%1))throw Error(E.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!_.length)throw Error(E.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=u,this.type=l,this.defaultValue=g,this.minValue=h,this.maxValue=b,this.discreteStep=S,this.exponent=w,this.choices=_,this.units=x}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=o)}return o},zt=Dt,$t=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=s;this._discrete=!!c,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,p=t._tableReferences[s];if(p){let c=p.indexOf(o);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),p=this._tableKey,{id:c}=this.info;if(o!==p){if(t._tables[o]){let d=t._tableReferences[o];d?d.push(c):t._tableReferences[o]=[c]}else{let d=Math.abs(s);d=Math.pow(3-d,d*(d+2));let l=d===1,u=this._N,g=new Float32Array(u+1);if(l)for(let h=0;h<=u;++h)g[h]=h/u;else for(let h=0;h<=u;++h)g[h]=(h/u)**d;t._tables[o]=g,t._tableReferences[o]=[c]}this._removeTableReference(p),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let p=o-s,c=0,d=this._N-this._n;if(this._discrete||!d)c=p;else{if(d<p&&(c=Math.min(p-d,r),o-=c),o>s)if(this._inverted)for(let l=s;l<o;++l){let u=1-this._table[this._N-++this._n];this.values[l]=this._startValue+u*this._deltaValue}else for(let l=s;l<o;++l){let u=this._table[++this._n];this.values[l]=this._startValue+u*this._deltaValue}c>0&&(s=o,o+=c)}c>0&&(this.values.fill(this._endValue,s,o),this._filled+=c),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Ot=$t,Ut=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:p}=t;class c extends r{constructor(l){super();let{groupId:u,moduleId:g,instanceId:h,useSab:b}=l.processorOptions;if(!g)throw Error("must provide moduleId argument in processorOptions!");if(!h)throw Error("must provide instanceId argument in processorOptions!");this.groupId=u,this.moduleId=g,this.instanceId=h,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!b&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let u=0;for(;u<l.length;)this._eventQueue.push({id:0,event:l[u]}),u++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,u,g){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let h=this._getProcessingSlices(),b=0;for(;b<h.length;){let{range:S,events:w}=h[b],[_,x]=S,E=0;for(;E<w.length;)this._processEvent(w[E]),E++;this._interpolateParameterValues(_,x),this._process(_,x,l,u,g),b++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let u=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(u,256)})}_configureSab(){let u=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(u),this._eventReader.setParameterIds(u)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:u}})}async _onMessage(l){if(l.data.request){let{id:u,request:g,content:h}=l.data,b={id:u,response:g},S=g.split("/"),w=S[0],_=S[1];if(b.content="error",w==="get")if(_==="parameterInfo"){let{parameterIds:x}=h;x.length||(x=Object.keys(this._parameterInfo));let E={},v=0;for(;v<x.length;){let y=x[v];E[y]=this._parameterInfo[y],v++}b.content=E}else if(_==="parameterValues"){let{normalized:x,parameterIds:E}=h;b.content=this._getParameterValues(x,E)}else _==="state"?b.content=this._getState():_==="compensationDelay"&&(b.content=this.getCompensationDelay());else if(w==="set"){if(_==="parameterValues"){let{parameterValues:x}=h;this._setParameterValues(x,!0),delete b.content}else if(_==="state"){let{state:x}=h;this._setState(x),delete b.content}}else if(w==="add"){if(_==="event"){let{event:x}=h;this._eventQueue.push({id:u,event:x}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(_==="events"){let x=this._eventQueue.map(E=>E.id);this.clearEvents(),b.content=x}}else if(w==="connect"){if(_==="events"){let{wamInstanceId:x,output:E}=h;this._connectEvents(x,E),delete b.content}}else if(w==="disconnect"){if(_==="events"){let{wamInstanceId:x,output:E}=h;this._disconnectEvents(x,E),delete b.content}}else if(w==="initialize"){if(_==="processor")this._initialize(),this._initialized=!0,delete b.content;else if(_==="eventSab"){let{mainToAudioEventSab:x,audioToMainEventSab:E}=h;this._audioToMainEventSab=E,this._mainToAudioEventSab=x;let v=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,v),this._eventReader=new s(n,this._mainToAudioEventSab,v),this._eventSabReady=!0,delete b.content}}this.port.postMessage(b)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,u){let g={};(!u||!u.length)&&(u=Object.keys(this._parameterState));let h=0;for(;h<u.length;){let b=u[h],S=this._parameterState[b];g[b]={id:b,value:l?S.normalizedValue:S.value,normalized:l},h++}return g}_setParameterValues(l,u){let g=Object.keys(l),h=0;for(;h<g.length;)this._setParameterValue(l[g[h]],u),h++}_setParameterValue(l,u){let{id:g,value:h,normalized:b}=l,S=this._parameterState[g];if(!S)return;b?S.normalizedValue=h:S.value=h;let w=this._parameterInterpolators[g];u?w.setEndValue(S.value):w.setStartValue(S.value)}_interpolateParameterValues(l,u){let g=Object.keys(this._parameterInterpolators),h=0;for(;h<g.length;)this._parameterInterpolators[g[h]].process(l,u),h++}_connectEvents(l,u){i.connectEvents(this.groupId,this.instanceId,l,u)}_disconnectEvents(l,u){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,u)}_getProcessingSlices(){let l="add/event",{currentTime:u,sampleRate:g}=a,h={};this._eventQueueRequiresSort&&(this._eventQueue.sort((x,E)=>x.event.time-E.event.time),this._eventQueueRequiresSort=!1);let b=0;for(;b<this._eventQueue.length;){let{id:x,event:E}=this._eventQueue[b],v=E.time-u,y=v>0?Math.round(v*g):0;if(y<this._samplesPerQuantum)h[y]?h[y].push(E):h[y]=[E],x?this.port.postMessage({id:x,response:l}):this._eventSabReady?this._eventWriter.write(E):this.port.postMessage({event:E}),this._eventQueue.shift(),b=-1;else break;b++}let S=[],w=Object.keys(h);w[0]!=="0"&&(w.unshift("0"),h[0]=[]);let _=w.length-1;for(b=0;b<w.length;){let x=w[b],E=parseInt(x),v=b<_?parseInt(w[b+1]):this._samplesPerQuantum;S.push({range:[E,v],events:h[x]}),b++}return S}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,u,g,h,b){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Gt=Ut,fe=Qe(),we=Je(),Xe=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await Z(r,Qe,a),await Z(r,Je,a),await Z(r,Nt,a),await Z(r,Wt,a),await Z(r,zt,a),await Z(r,Ot,a),await Z(r,Gt,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,p)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||p()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=we.getStorageForEventCapacity(fe,n),this._audioToMainEventSab=we.getStorageForEventCapacity(fe,n),this._eventWriter=new we(fe,this._mainToAudioEventSab,s),this._eventReader=new we(fe,this._audioToMainEventSab,s);let o="initialize/eventSab",p=this._generateMessageId();new Promise((c,d)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var W=e=>Math.max(0,Math.min(1,e)),U=(e,a,r)=>e<a?a:e>r?r:e;function ae(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function te(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(i===0&&t===1)return W(n(a));let s=(a-i)/(t-i||1);return W(n(Number.isFinite(s)?s:0))}function xe(e,a){let r=W(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=d=>i===0?d:Math.pow(d,Math.pow(1.5,i)),o=t===0&&n===1?s(r):s(r)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=o;return p>0&&(c=t+Math.round((o-t)/p)*p),U(c,t,n)}function Ze(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=a.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function lt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Ee(e){let a=document.createElement("span");return a.textContent=e,a}var ce=`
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
`,et={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ie="#FF8800",pt="#FFB259",ye="#4ADE80",Ht="#FF4D3D",jt="#FFC83D";function pe(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function ct(e,a,r,i,t){let n=pe(e,a,r,i),s=pe(e,a,r,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function qt(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=et[e]||et.obsidian,o=-135+W(t)*270,p=pe(50,50,39.6,o),c=pe(50,50,45.2,o),d=[];for(let l=0;l<=12;l++){let u=-135+270*l/12,g=l%2===0,h=pe(50,50,g?45.5:46.2,u),b=pe(50,50,g?49:48.2,u);d.push(`<line x1="${h.x.toFixed(2)}" y1="${h.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="rgba(210,218,224,${g?.7:.36})" stroke-width="${g?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${ie}"/>
        <stop offset="62%" stop-color="${pt}"/>
        <stop offset="100%" stop-color="${ye}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${d.join("")}</g>
    <path d="${ct(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${ye}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${ye}"/>
    </g>
  `,n}var Kt="riffbox-studio",Yt=3,Me="kv",ke=null;function dt(){return ke||(ke=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(Kt,Yt);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),ke)}function Te(e){return`pluginUserPresets:${e}`}function ut(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function gt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,p=o,c=1;for(;r.has(p);)c+=1,p=`${o}-${c}`;r.add(p);let d=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:p,name:s,createdAt:d,values:ut(n.values)})}return a}function mt(e){return`riffbox:${Te(e)}`}function Ie(e){try{let a=window.localStorage.getItem(mt(e));return a?gt(JSON.parse(a)):[]}catch{return[]}}function ve(e,a){try{return window.localStorage.setItem(mt(e),JSON.stringify(a)),!0}catch{return!1}}async function Qt(e){let a=await dt();return a?new Promise(r=>{try{let i=a.transaction(Me,"readonly").objectStore(Me).get(Te(e));i.onsuccess=()=>r(gt(i.result)),i.onerror=()=>r(Ie(e))}catch{r(Ie(e))}}):Ie(e)}async function Jt(e,a){let r=await dt();return r?new Promise(i=>{try{let t=r.transaction(Me,"readwrite");t.objectStore(Me).put(JSON.parse(JSON.stringify(a)),Te(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(ve(e,a)),t.onabort=()=>i(ve(e,a))}catch{i(ve(e,a))}}):ve(e,a)}var tt=new WeakMap,ue=null,at=0;function Xt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=ue;return a&&!a.node?(a.node=e,tt.set(e,a),ue=null,a):tt.get(e)??null}function ht(e,a){if(!e)return;let r=Xt(e);r&&r.addControl(a)}function Zt(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:ut(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function ea(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Zt(r.presets),n=[],s=[],o="__custom",p=!1,c=!1,d="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let u=document.createElement("button");u.type="button",u.className="pp-wgk-preset-arrow pp-wgk-preset-prev",u.textContent="\u25C0",u.title="Previous preset",u.setAttribute("aria-label","Previous preset");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-next",g.textContent="\u25B6",g.title="Next preset",g.setAttribute("aria-label","Next preset");let h=document.createElement("span");h.className="pp-wgk-preset-pick";let b=document.createElement("select");b.className="pp-wgk-preset-select",b.setAttribute("aria-label","Preset"),b.title="Choose a factory or user preset",h.appendChild(b);let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-save",S.textContent="+ Save",S.title="Save the current knob positions as a custom preset",S.setAttribute("aria-label","Save current settings as a custom preset"),l.append(u,h,g,S);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let _=document.createElement("input");_.type="text",_.className="pp-wgk-preset-input",_.maxLength=32,_.placeholder="Preset name",_.setAttribute("aria-label","New preset name"),_.autocomplete="off",_.spellcheck=!1;let x=document.createElement("button");x.type="submit",x.className="pp-wgk-preset-confirm",x.textContent="Save";let E=document.createElement("button");E.type="button",E.className="pp-wgk-preset-cancel",E.textContent="Cancel",w.append(_,x,E),a.append(l,w);let v=()=>[...t.map((f,k)=>({key:`f:${k}`,kind:"factory",name:f.name,values:f.values})),...n.map(f=>({key:`u:${f.id}`,kind:"user",name:f.name,values:f.values}))],y=()=>{let f=new Set,k=[];for(let P of s)f.has(P.paramId)||(f.add(P.paramId),k.push(P));return k},I=()=>{let f={};for(let k of y()){let P=k.getValue();Number.isFinite(P)&&(f[k.paramId]=P)}return f},F=(f,k)=>Object.prototype.hasOwnProperty.call(f,k.paramId)&&Number.isFinite(f[k.paramId])?f[k.paramId]:k.defaultValue,R=f=>{let k=y();if(k.length===0)return!1;for(let P of k){let L=P.getValue(),V=F(f.values,P);if(!Number.isFinite(L)||Math.abs(L-V)>Math.max(1e-4,Math.abs(V)*5e-4))return!1}return!0},C=()=>{let f=JSON.stringify([t.map(k=>k.name),n.map(k=>[k.id,k.name])]);if(f!==d){d=f,b.innerHTML="";let k=document.createElement("option");k.value="__custom",k.textContent="Custom",k.disabled=!0,b.appendChild(k);let P=document.createElement("optgroup");P.label="Factory Presets",t.forEach((V,N)=>{let z=document.createElement("option");z.value=`f:${N}`,z.textContent=V.name,P.appendChild(z)}),b.appendChild(P);let L=document.createElement("optgroup");if(L.label="User Saved Presets",n.length===0){let V=document.createElement("option");V.value="__none",V.textContent="No saved presets yet",V.disabled=!0,L.appendChild(V)}else n.forEach(V=>{let N=document.createElement("option");N.value=`u:${V.id}`,N.textContent=V.name,L.appendChild(N)});b.appendChild(L)}b.value=o,b.value!==o&&(b.value="__custom")},D=()=>{if(c||p)return;let k=v().find(P=>R(P));o=k?k.key:"__custom",C()},A=(f,k,P)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:f,presetKind:k,values:{...P}}}))}catch{}},B=f=>{c=!0;try{let k=new Map;for(let P of y())k.set(P.paramId,F(f.values,P));for(let P of s){let L=k.get(P.paramId);if(L!==void 0)try{P.apply(L)}catch{}}}finally{c=!1}o=f.key,C(),A(f.name,f.kind,I())},T=f=>{let k=v();if(k.length===0)return;let P=k.findIndex(N=>N.key===o),L=P<0?f>0?0:k.length-1:(P+f+k.length)%k.length;B(k[L]);let V=b.value;b.value=V};u.addEventListener("click",()=>T(-1)),g.addEventListener("click",()=>T(1)),b.addEventListener("change",()=>{let f=v().find(k=>k.key===b.value);f?B(f):C()});let j="",re=()=>{let f=v().find(P=>P.key===o),k=`My Preset ${n.length+1}`;f&&f.name.toLowerCase()!=="init"&&(k=`${f.name} Custom`),n.some(P=>P.name.toLowerCase()===k.toLowerCase())&&(k=`My Preset ${n.length+1}`),j=k,_.value=k,w.hidden=!1,window.setTimeout(()=>{try{_.focus({preventScroll:!0}),_.select()}catch{}},0)},m=()=>{w.hidden=!0},ee=(f,k)=>{S.textContent=f,S.dataset.state=k?"saved":"error",window.setTimeout(()=>{p||(S.textContent="+ Save",delete S.dataset.state)},1300)},q=async()=>{let f=_.value.trim().slice(0,32)||j||`My Preset ${n.length+1}`,k=I(),P=n.find(N=>N.name.toLowerCase()===f.toLowerCase()),L="";if(P)P.values=k,P.createdAt=Date.now(),L=`u:${P.id}`;else{at+=1;let N=`p${Date.now().toString(36)}${at.toString(36)}`;n.push({id:N,name:f,values:k,createdAt:Date.now()}),L=`u:${N}`}let V=await Jt(i,n);p||(m(),o=L,C(),ee(V?"Saved":"Save failed",V),A(f,"user",k))};S.addEventListener("click",()=>{if(!w.hidden){m();return}re()}),E.addEventListener("click",()=>{m();try{S.focus({preventScroll:!0})}catch{}}),_.addEventListener("keydown",f=>{f.key==="Escape"&&(f.preventDefault(),m())}),w.addEventListener("submit",f=>{f.preventDefault(),q()});let K=()=>{window.setTimeout(D,0)};e.addEventListener("pointerup",K),e.addEventListener("keyup",K),e.addEventListener("wheel",()=>window.setTimeout(D,30),{passive:!0});let X={node:null,element:l,addControl:f=>{s.push(f)}};return ue=X,C(),(async()=>{let f=await Qt(i);if(p)return;n=f;let k=v();o.startsWith("u:")&&!k.some(P=>P.key===o)&&(o="__custom"),C(),D()})(),{element:l,destroy:()=>{p=!0,ue===X&&(ue=null),e.removeEventListener("pointerup",K),e.removeEventListener("keyup",K)}}}function bt(e){ae("pp-wgk-base",ce);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let d of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${d}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let d=document.createElement("span");d.className="pp-wgk-kicker",d.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(d)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let d=Ee(e.subtitle);d.className="pp-wgk-subtitle",r.appendChild(d)}let o=ea(a,r,e);a.appendChild(r);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:p,presetBar:o.element}}function ft(e=2,a={}){ae("pp-wgk-base",ce);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function wt(e){ae("pp-wgk-base",ce);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var Be=0;function ta(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function aa(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function xt(e,a,r,i={}){ae("pp-wgk-base",ce),Be+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Be}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||ie,s=i.size||70,o=i.cap||"obsidian",p=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":pt),c=t.label||t.id,d=document.createElement("div");if(d.className="pp-wgk-knob",d.style.setProperty("--wgk-knob-size",`${s}px`),d.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let A=Ee(c.toUpperCase());A.className="pp-wgk-knob-label",A.title=c,d.appendChild(A)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",c);let u=te(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),g=qt(o,n,p,Be,u);l.appendChild(g),d.appendChild(l);let h=null;i.showValue!==!1&&(h=Ee(""),h.className="pp-wgk-knob-value",d.appendChild(h));let b=g.querySelector(".pp-wgk-knob-arc"),S=g.querySelector(".pp-wgk-knob-arc-glow"),w=g.querySelector(".pp-wgk-knob-pointer"),_=document.createElement("span");_.className="pp-wgk-knob-aura",_.setAttribute("aria-hidden","true"),l.insertBefore(_,g),e&&oa(e,d,l,S,b,n);let x=Number(t.minValue),E=Number(t.maxValue),v=Number(t.defaultValue),y=xe(t,te(t,Number.isFinite(r)?r:v)),I=()=>{let A=te(t,y),B=-135+A*270;if(b&&S)if(A>.004){let T=ct(50,50,41.5,-135,B);b.setAttribute("d",T),S.setAttribute("d",T),b.style.opacity="1",S.style.opacity="0.7"}else b.setAttribute("d",""),S.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${B.toFixed(2)} 50 50)`),h&&(h.textContent=Ze(t,y)),l.setAttribute("aria-valuemin",String(x)),l.setAttribute("aria-valuemax",String(E)),l.setAttribute("aria-valuenow",String(y)),l.setAttribute("aria-valuetext",Ze(t,y))},F=(A,B=!1)=>{if(!Number.isFinite(A))return;let T=xe(t,te(t,A));if(!B&&Math.abs(T-y)<1e-12){I();return}y=T,I(),B&&(i.onInput?i.onInput(y):lt(e,t.id,y),aa(d,t.id,y))},R=(A,B=!1)=>F(xe(t,W(A)),B),C=null;l.addEventListener("pointerdown",A=>{if(!(A.button!==void 0&&A.button!==0)){C={pointerId:A.pointerId,startY:A.clientY,startNorm:te(t,y)};try{l.setPointerCapture(A.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),A.preventDefault()}}),l.addEventListener("pointermove",A=>{if(!C||C.pointerId!==A.pointerId)return;let B=A.shiftKey?480:150;R(C.startNorm+(C.startY-A.clientY)/B,!0)});let D=A=>{!C||A&&C.pointerId!==A.pointerId||(C=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",D),l.addEventListener("pointercancel",D),l.addEventListener("lostpointercapture",D),l.addEventListener("wheel",A=>{A.preventDefault();let B=te(t,y),T=(A.deltaY<0?1:-1)*(A.shiftKey?.008:.025);R(B+T,!0)},{passive:!1}),l.addEventListener("dblclick",()=>F(v,!0)),l.addEventListener("keydown",A=>{let B=te(t,y);if(A.key==="ArrowUp"||A.key==="ArrowRight")B+=A.shiftKey?.1:.02;else if(A.key==="ArrowDown"||A.key==="ArrowLeft")B-=A.shiftKey?.1:.02;else if(A.key==="PageUp")B+=.1;else if(A.key==="PageDown")B-=.1;else if(A.key==="Home")B=0;else if(A.key==="End")B=1;else return;A.preventDefault(),R(B,!0)}),e&&ht(e,{paramId:t.id,getValue:()=>y,apply:A=>F(A,!0),defaultValue:v}),ta(d,t.id,A=>F(A,!1)),I(),{el:d,info:t,getValue:()=>y,setValue:F,setFromCode:A=>{Number.isFinite(A)&&(y=xe(t,te(t,A)),I())}}}function kt(e,a,r={}){ae("pp-wgk-base",ce);let i=r.accent||ie,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let s=[],o=U(Math.round(a),0,Math.max(0,e.length-1)),p=U(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),c=()=>{s.forEach((l,u)=>{let g=u===o;l.setAttribute("aria-pressed",String(g)),l.style.borderColor=g?i:"",l.style.background=g?r.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",l.style.color=g?r.variant==="push"?"":"#ffffff":"",l.style.boxShadow=g&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,u)=>{let g=document.createElement("button");g.type="button",g.className="pp-wgk-btn",g.title=l,g.setAttribute("aria-label",l);let h=Ee(l);h.style.display="block",h.style.overflow="hidden",h.style.textOverflow="ellipsis",h.style.whiteSpace="nowrap",g.appendChild(h),g.addEventListener("click",()=>{o!==u&&(o=u,c(),r.onChange&&r.onChange(o))}),s.push(g),t.appendChild(g)});let d=(l,u=!1)=>{let g=U(Math.round(l),0,Math.max(0,e.length-1));if(g===o){c();return}o=g,c(),u&&r.onChange&&r.onChange(o)};if(r.node&&r.paramId){let l=r.paramId;ht(r.node,{paramId:l,getValue:()=>o,apply:u=>{let g=U(Math.round(u),0,Math.max(0,e.length-1));d(g,!0),lt(r.node,l,g)},defaultValue:p})}return c(),{el:t,getIndex:()=>o,setIndex:d}}function We(e={}){ae("pp-wgk-base",ce);let a=Math.max(2,e.segments||16),r=e.orientation||"vertical",i=e.accent||ie,t=e.warn||jt,n=e.hot||Ht,s=document.createElement("div");s.className=`pp-wgk-ledmeter pp-wgk-ledmeter--${r}`;let o=document.createElement("div");o.className="pp-wgk-ledmeter-label",o.textContent=e.label||"VU";let p=document.createElement("div");p.className="pp-wgk-ledmeter-track",r==="vertical"?p.style.setProperty("--wgk-led-w",`${e.width||18}px`):p.style.setProperty("--wgk-led-h",`${e.height||14}px`);let c=[];for(let g=0;g<a;g++){let h=document.createElement("span");h.className="pp-wgk-led",h.style.background="rgba(255,255,255,0.12)",p.appendChild(h),c.push(h)}s.append(o,p);let d={level:-1,peak:-1},l=(g,h=0)=>{s.dataset.ppSet=String(vt());let b=W(Number.isFinite(g)?g:0),S=W(Number.isFinite(h)?h:0);if(Math.abs(b-d.level)<.004&&Math.abs(S-d.peak)<.004)return;d.level=b,d.peak=S;let w=Math.round(b*a),_=S>.01?U(Math.round(S*a)-1,0,a-1):-1;for(let x=0;x<a;x++){let E=c[x],v=(x+.5)/a,y=v>.86?n:v>.66?t:i,I=x<w,F=x===_&&x>=w;I?(E.style.background=y,E.style.boxShadow=`0 0 6px ${y}`,E.style.opacity="1"):F?(E.style.background="#fff5f7",E.style.boxShadow=`0 0 6px ${y}`,E.style.opacity="1"):(E.style.background="rgba(255,255,255,0.12)",E.style.boxShadow="none",E.style.opacity="1")}};l(0,0);let u={el:s,set:l};return yt.set(s,u),u}var ne=32,H=64,rt=new WeakMap;function vt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function nt(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?U(i,a,r):a}function it(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ne),wave:new Float32Array(H),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function ra(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function na(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of s){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of o){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=nt(t),e.meterPeak=nt(n)}function ia(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?U((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,ra(e),na(e,a);let t=0,n=0,s=0,o=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,_=0,x=0;for(let v=0;v<w.length;v++){let y=w[v];_+=y*y;let I=y<0?-y:y;I>x&&(x=I)}t=Math.sqrt(_/Math.max(1,w.length)),n=x;let E=Math.max(1,Math.floor(w.length/H));for(let v=0;v<H;v++)r.wave[v]=U(w[Math.min(w.length-1,v*E)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,_=0,x=0;for(let v=0;v<w.length;v++){let y=(w[v]-128)/128;_+=y*y;let I=y<0?-y:y;I>x&&(x=I)}t=Math.sqrt(_/Math.max(1,w.length)),n=x;let E=Math.max(1,Math.floor(w.length/H));for(let v=0;v<H;v++)r.wave[v]=U(((w[Math.min(w.length-1,v*E)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let w=e.freq.length,_=Math.max(2,Math.floor(w*.06)),x=Math.max(_+1,Math.floor(w*.28)),E=Math.max(x+1,Math.floor(w*.82)),v=(y,I)=>{let F=0,R=Math.min(w,I);for(let C=y;C<R;C++)F+=e.freq[C];return R>y?F/(R-y)/255:0};s=v(1,_),o=v(_,x),p=v(x,E);for(let y=0;y<ne;y++){let I=y/ne,F=(y+1)/ne,R=Math.max(1,Math.floor(1+Math.pow(I,1.8)*(w-2))),C=Math.max(R+1,Math.floor(1+Math.pow(F,1.8)*(w-2))),D=0;for(let A=R;A<Math.min(w,C);A++)D=Math.max(D,e.freq[A]);r.spectrum[y]=Math.pow(D/255,.82)}}}catch{}let d=W(Math.max(t*2.8,e.meterLevel));n=W(Math.max(n*1.35,e.meterPeak,d*.82));let l=d>.014||n>.03;if(!c)for(let w=0;w<ne;w++){let _=l?n*Math.pow(1-w/ne,.8)*(.55+.45*Math.sin(a*.004+w*.7)):0;r.spectrum[w]+=(Math.max(0,_)-r.spectrum[w])*.25}let u=U(i*28,.05,.7),g=U(i*6.5,.02,.25);r.level+=(d-r.level)*(d>r.level?u:g),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(W(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(W(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(W(p*1.35)-r.high)*(p>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(d-e.slowLevel)*(d>e.slowLevel?.12:.045);let h=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let b=W(Math.max(h*2.2,(n-e.slowLevel*.55)*1.15));r.transient=b,b>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,b*1.15)),e.springVel+=b*6.5),e.kick*=Math.exp(-i*4.8);let S=l?r.level*.55+r.peak*.65:0;return e.springVel+=(S-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=W(Math.max(e.kick,e.spring*.55)),r}function sa(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=it(e);return r.triedAnalyser=!0,r}let a=rt.get(e);return a||(a=it(e),rt.set(e,a)),a}function st(e){let a=sa(e);return ia(a,vt())}var de=[],yt=new WeakMap,ot=new WeakMap,Le=new WeakMap,ge=0,_e=0;function oa(e,a,r,i,t,n){de.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),ua()}function la(e){let a=(e||ie).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Ne(e,a){let[r,i,t]=la(e);return`rgba(${r},${i},${t},${W(a).toFixed(3)})`}function pa(e,a){if(!e||ot.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(H),new Float32Array(H),new Float32Array(H)],deadFrames:0};a.overlayList.push(n),ot.set(e,n)}function ca(e,a,r,i){let t=Le.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Le.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>pa(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function da(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let p=r/1e3,c=a.level,d=a.peak,l=Math.min(1.4,a.spring),u=W(c*.62+l*.48+d*.18),g=ie;e.trails.pop();let h=new Float32Array(H);for(let v=0;v<H;v++){let y=a.wave[v]||0,I=Math.sin(p*2.2+v*.36)*.14+Math.sin(p*3.7+v*.91)*.05;h[v]=y*(.35+d*.9+l*.35)+I*(a.active?.25:.55)}e.trails.unshift(h),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let b=o*.58,S=o*(.04+Math.min(.14,u*.1+d*.055));for(let v=e.trails.length-1;v>=0;v--){let y=e.trails[v],I=(.1+u*.32)*(1-v*.3);n.beginPath();for(let F=0;F<H;F++){let R=F/(H-1)*s,C=b+y[F]*S;F===0?n.moveTo(R,C):n.lineTo(R,C)}n.strokeStyle=Ne(g,I),n.lineWidth=Math.max(.7,(.8+u*1.35)*(1-v*.2)*(s/480)),n.lineJoin="round",n.shadowColor=g,n.shadowBlur=4+d*8+l*5,n.stroke()}let w=ne,_=Math.max(1,s*.0035),x=Math.max(1.2,(s-_*(w-1))/w-_),E=o*(.06+Math.min(.2,u*.15+l*.06));for(let v=0;v<w;v++){let y=a.spectrum[v]||0;!a.active&&y<.01&&(y=.05+.05*Math.max(0,Math.sin(p*2.4+v*.55)));let I=Math.pow(W(y),.85)*(.35+u*.75),F=Math.max(1,I*E),R=v*(x+_),C=n.createLinearGradient(0,o,0,o-F);C.addColorStop(0,Ne(ie,.08+u*.18)),C.addColorStop(.65,Ne(ye,.2+u*.3)),C.addColorStop(1,`rgba(74,222,128,${(.16+u*.42).toFixed(3)})`),n.fillStyle=C,n.shadowColor=g,n.shadowBlur=2+d*5,n.fillRect(R,o-F,x,F)}n.restore()}function Re(e){ge=0;let a=!1;for(let r=de.length-1;r>=0;r--){let i=de[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&de.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&ca(t,i.node,i.accent,e);let n=st(i.node),s=W(n.level*.52+n.peak*.42+n.kick*.55),o=U(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=U(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}de.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=Le.get(i);if(!t)return;let n=st(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,da(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=yt.get(s);if(!o)continue;let p=Number(s.dataset.ppSet||"0");e-p>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",W(n.level*.5+n.kick*.7).toFixed(3))}}),a?(_e=0,ge=requestAnimationFrame(Re)):(_e+=1,_e<40&&(ge=requestAnimationFrame(Re)))}function ua(){typeof requestAnimationFrame=="function"&&(ge||(_e=0,ge=requestAnimationFrame(Re)))}var _t="#38bdf8",Et={identifier:"com.riffbox.wam.fet-76",name:"PocketProd FET-76 Limiter",vendor:"PocketProd.",description:"Ultra-fast FET compressor with Input, Output, 20-800 us Attack, 50-1100 ms Release, 4:1 to 20:1 plus ALL ratio buttons and needle GR meter.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","compressor","fet","limiter","1176","dynamics","attack","release"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},ga=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=(p,c,d)=>p<c?c:p>d?d:p,s=p=>Math.pow(10,p/20);class o extends i{constructor(c){super(c),this._blocks=0}_generateWamParameterInfo(){return{input:new t("input",{type:"float",label:"Input",defaultValue:12,minValue:-12,maxValue:30,units:"dB"}),output:new t("output",{type:"float",label:"Output",defaultValue:0,minValue:-24,maxValue:12,units:"dB"}),attack:new t("attack",{type:"float",label:"Attack",defaultValue:200,minValue:20,maxValue:800,units:"\xB5s"}),release:new t("release",{type:"float",label:"Release",defaultValue:300,minValue:50,maxValue:1100,units:"ms"}),ratio:new t("ratio",{type:"choice",label:"Ratio",defaultValue:0,minValue:0,maxValue:4,choices:["4:1","8:1","12:1","20:1","ALL"]})}}_initialize(){super._initialize(),this._env=0,this._meterGr=0,this._meterLevel=0,this._blocks=0}_process(c,d,l,u){let g=l[0],h=u[0];if(!h||h.length===0)return;let b=this._parameterInterpolators,S=M=>b[M].values[c],w=n(S("input"),-12,30),_=n(S("output"),-24,12),x=Math.max(0,Math.min(4,Math.round(S("ratio")))),E=[4,8,12,20,28][x],v=x===4,y=n(S("attack"),20,800)*1e-6*(v?.55:1),I=n(S("release"),50,1100)*.001*(v?1.35:1),F=s(w),R=s(_),C=v?-24:-20,D=a.sampleRate||48e3,A=Math.exp(-1/(Math.max(5e-6,y)*D)),B=Math.exp(-1/(Math.max(.01,I)*D)),T=!!(g&&g.length>0),j=T?g[0]:null,re=T&&g.length>1?g[1]:j,m=h[0],ee=h.length>1?h[1]:null,q=this._env,K=0,X=0;for(let M=c;M<d;M++){let f=j?j[M]:0,k=re?re[M]:f,P=Number.isFinite(f)?f:0,L=Number.isFinite(k)?k:0,V=Math.max(Math.abs(P),Math.abs(L))*F;q=V>q?V+(q-V)*A:V+(q-V)*B;let z=20*Math.log10(q+1e-9)-C,Y=z>0?z*(1-1/E):0;Y>K&&(K=Y);let Q=s(-Y)*F*R,O=P*Q,$=L*Q;O>1.4?O=1.4+Math.tanh(O-1.4)*.1:O<-1.4&&(O=-1.4-Math.tanh(-O-1.4)*.1),$>1.4?$=1.4+Math.tanh($-1.4)*.1:$<-1.4&&($=-1.4-Math.tanh(-$-1.4)*.1),m[M]=Number.isFinite(O)?O:0,ee&&(ee[M]=Number.isFinite($)?$:0);let se=Math.max(Math.abs(O),Math.abs($));se>X&&(X=se)}if(this._env=q,this._meterGr=this._meterGr*.72+K*.28,this._meterLevel=this._meterLevel*.7+Math.min(1,X)*.3,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{gr:this._meterGr,level:this._meterLevel}})}catch{}}}}return r.PocketProdFet76Processor||(r.PocketProdFet76Processor=o,a.registerProcessor(e,o)),o},Se=class extends Xe{static async addModules(a,r){await super.addModules(a,r),await Z(a.audioWorklet,ga,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={gr:0,level:0},this.port.addEventListener("message",r=>{let i=r.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},De=class extends Ye{constructor(a,r){super(a,r),Object.assign(this._descriptor,Et)}async createAudioNode(){await Se.addModules(this.audioContext,this.moduleId);let a=new Se(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r=["4:1","8:1","12:1","20:1","ALL"],i={},t={};try{let[M,f]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);i=M||{},t=f||{}}catch(M){console.warn("FET-76 GUI could not read parameters",M)}let n=new Map;for(let M of Object.values(i)){if(!M||typeof M!="object")continue;let f=typeof M.id=="string"&&M.id?M.id:"";f&&n.set(f,{...M,id:f})}let s=M=>{let f=t[M]?.value;return Number.isFinite(f)?f:n.get(M)?.defaultValue??0},o=(M,f)=>{n.get(M)&&Promise.resolve(a.setParameterValues({[M]:{id:M,value:f,normalized:!1}})).catch(()=>{})};ae("pp-fet-gui-css",`
      .pp-fet-readout { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:2px 8px; min-width:0; padding:6px 9px; border-radius:8px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, rgba(16,19,23,0.95), rgba(4,6,8,0.98)); box-shadow:inset 0 2px 6px rgba(0,0,0,0.65); font-family:"JetBrains Mono",ui-monospace,monospace; }
      .pp-fet-readout-main { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:8.5px; font-weight:700; color:#dbeafe; letter-spacing:0.02em; }
      .pp-fet-readout-right { flex:none; white-space:nowrap; font-size:8.5px; font-weight:700; color:#38bdf8; }
      .pp-fet-meter-card { display:grid; grid-template-columns:minmax(0,1fr) auto auto; align-items:center; gap:7px; min-width:0; padding:7px; border-radius:12px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, #1b1e23, #08090b 62%, #101216); box-shadow:inset 0 1px 0 rgba(255,255,255,0.09), inset 0 -2px 6px rgba(0,0,0,0.65), 0 5px 12px rgba(0,0,0,0.4); }
      .pp-fet-meter-bezel { min-width:0; padding:2px; border-radius:8px; background:linear-gradient(180deg, #34363b, #090a0c); box-shadow:inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 5px rgba(0,0,0,0.55); }
      .pp-fet-meter-canvas { display:block; width:100%; height:auto; border-radius:6px; border:1px solid rgba(0,0,0,0.85); }
      .pp-fet-leds { display:flex; align-items:stretch; gap:5px; }
      .pp-fet-ratio-head { display:flex; align-items:baseline; justify-content:space-between; gap:8px; min-width:0; font-size:8px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:var(--wgk-ink-soft); }
      .pp-fet-ratio-head span:last-child { flex:none; color:#7dd3fc; letter-spacing:0.08em; }
      .pp-fet-ratio-bank { padding:6px; border-radius:10px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, #1a1d22, #0b0c0f); box-shadow:inset 0 2px 5px rgba(0,0,0,0.55); }
      @media (max-width: 330px) { .pp-fet-meter-card { grid-template-columns:minmax(0,1fr) auto auto; gap:4px; padding:5px; } }
    `);let p=bt({title:"FET-76 Limiter",subtitle:"FET COMPRESSOR",tagline:"Black anodized studio limiter with classic ratio push-buttons, needle VU meter and segmented LED meters.",variant:"black",accent:_t,presetId:Et.identifier,presets:[{name:"Smooth Lead Vocal",values:{input:10,output:-1,attack:220,release:320,ratio:0}},{name:"Aggressive Rap Smash",values:{input:26,output:-6,attack:20,release:80,ratio:3}},{name:"All-Buttons Room Crush",values:{input:24,output:-6,attack:40,release:100,ratio:4}},{name:"808 Glue",values:{input:8,output:0,attack:300,release:400,ratio:0}},{name:"Drum Smash",values:{input:22,output:-4,attack:20,release:80,ratio:4}},{name:"Bass Control",values:{input:12,output:-1,attack:400,release:350,ratio:0}},{name:"Peak Limit",values:{input:28,output:-7,attack:20,release:50,ratio:3}},{name:"Vocal Level",values:{input:14,output:-2,attack:120,release:250,ratio:1}}]}),c=p.root;c.style.minWidth="0";let d=document.createElement("div");d.className="pp-fet-readout";let l=document.createElement("span");l.className="pp-fet-readout-main";let u=document.createElement("span");u.className="pp-fet-readout-right",d.append(l,u),p.body.appendChild(d);let g=document.createElement("div");g.className="pp-fet-meter-card";let h=document.createElement("div");h.className="pp-fet-meter-bezel";let b=document.createElement("canvas");b.width=1040,b.height=328,b.className="pp-fet-meter-canvas",b.setAttribute("aria-label","FET-76 analog needle VU meter"),h.appendChild(b);let S=document.createElement("div");S.className="pp-fet-leds";let w=We({segments:14,orientation:"vertical",width:14,accent:"#38bdf8",warn:"#fbbf24",hot:"#fb7185",label:"GR"}),_=We({segments:14,orientation:"vertical",width:14,accent:"#4ade80",warn:"#fde047",hot:"#fb7185",label:"OUT"});S.append(w.el,_.el),g.append(h,S),p.body.appendChild(g);let x=Math.max(0,Math.min(4,Math.round(s("ratio")))),E=document.createElement("div");E.className="pp-fet-ratio-bank";let v=document.createElement("div");v.className="pp-fet-ratio-head";let y=document.createElement("span");y.textContent="RATIO \xB7 PUSH BUTTONS";let I=document.createElement("span");I.textContent="ALL = 28:1",v.append(y,I);let F=kt(r,x,{variant:"push",accent:_t,ariaLabel:"Compression ratio",node:a,paramId:"ratio",defaultIndex:0,onChange:M=>{x=M,o("ratio",M),j()}});E.append(v,F.el),p.body.appendChild(E),p.body.appendChild(wt("FET Amplifier"));let R=ft(2,{narrowCols:1,gap:"10px 8px"}),C=new Map,D=new Map,A=(M,f)=>{let k=n.get(M);if(!k)return;let P=xt(a,k,s(M),{size:82,cap:"black",...f});C.set(M,P),D.set(M,P),R.appendChild(P.el)};A("input",{accent:"#38bdf8",format:M=>`${M>=0?"+":""}${M.toFixed(1)} dB`}),A("output",{accent:"#7dd3fc",format:M=>`${M>=0?"+":""}${M.toFixed(1)} dB`}),A("attack",{accent:"#fbbf24",format:M=>`${M<100?M.toFixed(1):Math.round(M)} \xB5s`}),A("release",{accent:"#fb923c",format:M=>`${Math.round(M)} ms`}),p.body.appendChild(R);let B=(M,f)=>{let k=D.get(M);return k&&Number.isFinite(k.getValue())?k.getValue():s(M)||f},T=0,j=()=>{let M=B("input",12),f=B("attack",200);l.textContent=`INPUT ${M>=0?"+":""}${M.toFixed(1)} dB \xB7 ATTACK ${Math.round(f)} \xB5s`,l.title=`Input ${M.toFixed(1)} dB, Attack ${Math.round(f)} microseconds`,u.textContent=`RATIO ${r[x]} \xB7 GR -${Math.min(20,T).toFixed(1)} dB`};j();let re=M=>{let f=M&&M.detail&&M.detail.data;if(!f||!f.id)return;let k=n.get(f.id);if(!k)return;let P=Number(f.value);if(!Number.isFinite(P))return;if(f.normalized&&(P=k.minValue+P*(k.maxValue-k.minValue)),f.id==="ratio"){x=Math.max(0,Math.min(4,Math.round(P))),F.setIndex(x),j();return}let L=C.get(f.id);L&&L.setFromCode(P),j()};a.addEventListener("wam-automation",re);let m=b.getContext("2d"),ee=0,q=!0,K=0,X=()=>{if(!q)return;K+=.016;let M=typeof a.getMeterState=="function"?a.getMeterState():{gr:0,level:0},f=Math.max(0,Math.min(24,Number.isFinite(M.gr)?M.gr:0)),k=Math.max(0,Math.min(1,Number.isFinite(M.level)?M.level:0));if(T+=(f-T)*.18,u.textContent=`RATIO ${r[x]} \xB7 GR -${Math.min(20,T).toFixed(1)} dB`,w.set(T/20,0),_.set(k,0),m){m.setTransform(2,0,0,2,0,0),m.clearRect(0,0,520,164);let V=m.createRadialGradient(260,162,12,260,88,310);V.addColorStop(0,"#fff8e6"),V.addColorStop(.56,"#f0e2bf"),V.addColorStop(.86,"#c9af7a"),V.addColorStop(1,"#8f7546"),m.fillStyle=V,m.fillRect(0,0,520,164),V=m.createLinearGradient(0,0,0,164),V.addColorStop(0,"rgba(50,32,8,0.38)"),V.addColorStop(.18,"rgba(50,32,8,0)"),V.addColorStop(.82,"rgba(50,32,8,0)"),V.addColorStop(1,"rgba(42,26,5,0.42)"),m.fillStyle=V,m.fillRect(0,0,520,164);let N=520/2,z=160,Y=117,Q=-52,O=52,$=G=>(G-90)*Math.PI/180,se=(G,J)=>{let oe=Q+G*(O-Q),le=$(oe);return[N+Math.cos(le)*J,z+Math.sin(le)*J]};m.beginPath(),m.arc(N,z,Y,$(Q),$(O)),m.strokeStyle="#3b2b17",m.lineWidth=1.8,m.stroke();let Ae=14/20;m.beginPath(),m.arc(N,z,Y,$(Q+Ae*(O-Q)),$(O)),m.strokeStyle="#b2331b",m.lineWidth=4,m.stroke();let ze=[0,2,4,6,8,10,12,14,16,18,20],Mt=new Set(ze.map(G=>Math.round(G/20*1e3)));for(let G=0;G<=40;G++){let J=G/40,oe=Mt.has(Math.round(J*1e3)),[le,Pt]=se(J,Y),[Vt,Ct]=se(J,Y-(oe?11:5));m.beginPath(),m.moveTo(le,Pt),m.lineTo(Vt,Ct),m.strokeStyle=J>=Ae?"#8e2714":"#3b2b17",m.lineWidth=oe?1.7:1,m.stroke()}m.fillStyle="#33230f",m.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',m.textAlign="center",m.textBaseline="middle";for(let G of ze){let J=G/20,[oe,le]=se(J,Y-22);m.fillStyle=J>=Ae?"#7d2110":"#33230f",m.fillText(String(G),oe,le)}m.fillStyle="rgba(52,35,13,0.86)",m.font='700 8px "Space Grotesk", system-ui, sans-serif',m.textAlign="center",m.fillText("GAIN REDUCTION \xB7 dB",N,15),m.fillStyle="rgba(52,35,13,0.58)",m.font='700 7px "Space Grotesk", system-ui, sans-serif',m.fillText("FET-76 \xB7 CLASSIC LIMITER",N,29);let $e=490,Oe=17;m.beginPath(),m.arc($e,Oe,4.5,0,Math.PI*2),T>15||k>.9?(m.save(),m.shadowColor="#ff4b1f",m.shadowBlur=10,m.fillStyle="#ff3b1f",m.fill(),m.restore()):(m.fillStyle="#7a2a15",m.fill()),m.strokeStyle="#3b2b17",m.lineWidth=1,m.stroke(),m.fillStyle="rgba(52,35,13,0.7)",m.font='700 6.5px "Space Grotesk", system-ui, sans-serif',m.textAlign="right",m.fillText("PEAK",$e-8,Oe+.5);let St=Math.min(1,T/20),At=Q+St*(O-Q),Ue=$(At),Ge=Math.sin(Ue),He=Math.cos(Ue),je=Y-4,qe=22,Pe=N+Ge*je,Ve=z-He*je,Ce=N-Ge*qe,Fe=z+He*qe;m.save(),m.strokeStyle="rgba(60,38,10,0.28)",m.lineWidth=2.6,m.lineCap="round",m.beginPath(),m.moveTo(Ce+2,Fe+2),m.lineTo(Pe+2,Ve+2),m.stroke(),m.restore();let me=m.createLinearGradient(Ce,Fe,Pe,Ve);me.addColorStop(0,"#3a2a18"),me.addColorStop(.55,"#1c1208"),me.addColorStop(1,"#7d1d10"),m.strokeStyle=me,m.lineWidth=2.4,m.lineCap="round",m.beginPath(),m.moveTo(Ce,Fe),m.lineTo(Pe,Ve),m.stroke();let Ke=11,he=m.createRadialGradient(N-3,z-5,1,N,z,Ke);he.addColorStop(0,"#8b7c63"),he.addColorStop(.55,"#3e3426"),he.addColorStop(1,"#141009"),m.beginPath(),m.arc(N,z,Ke,0,Math.PI*2),m.fillStyle=he,m.fill(),m.strokeStyle="rgba(0,0,0,0.65)",m.lineWidth=1.3,m.stroke(),m.beginPath(),m.arc(N,z,2.8,0,Math.PI*2),m.fillStyle="#d6ccb8",m.fill();let be=m.createLinearGradient(0,0,520*.62,164);be.addColorStop(0,"rgba(255,255,255,0.34)"),be.addColorStop(.26,"rgba(255,255,255,0.06)"),be.addColorStop(.48,"rgba(255,255,255,0)"),m.fillStyle=be,m.fillRect(0,0,520,164),m.fillStyle="rgba(52,35,13,0.82)",m.font='700 8px "JetBrains Mono", ui-monospace, monospace',m.textAlign="left",m.fillText(`-${Math.min(20,T).toFixed(1)} dB GR`,14,154),m.textAlign="right",m.fillText(`RATIO ${r[x]}`,506,154)}ee=requestAnimationFrame(X)};return ee=requestAnimationFrame(X),c.disconnectGui=()=>{q=!1,cancelAnimationFrame(ee),a.removeEventListener("wam-automation",re)},c}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{De as default};
