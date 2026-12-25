var Rt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},ot=Rt,Lt=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===n)return 0;let i=Math.min(this._availableWrite(n,o),t.length),p=Math.min(this._storageCapacity()-o,i),c=i-p;return this._copy(t,0,this.storage,o,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(o+i)%this._storageCapacity()),i}pop(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===n)return 0;let i=!Number.isInteger(t),p=Math.min(this._availableRead(n,o),i?t.length:t);if(i){let c=Math.min(this._storageCapacity()-n,p),u=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,u)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let o=t-n-1;return n>=t&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(t,n,o,i,p){for(let c=0;c<p;c++)o[i+c]=t[n+c]}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=r)}return r},lt=Lt,Nt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,o,i=void 0){if(i===void 0?i=r.DefaultArrayCapacity:i=Math.max(i,r.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*i;return t.getStorageForCapacity(p,o)}constructor(t,n,o,i,p=void 0){if(!i.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=i,this._arrayElementSizeBytes=i.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),this._arrayArray=new i(this._arrayLength),this._rb=new t(this._sab,i)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(t)!=this._arrayLength&&(o=!1),o}read(t,n){if(t.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;n&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let i=!1;return this._rb.pop(t)===this._arrayLength&&(i=!0),i}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=r)}return r},Dt=Nt;var Tt=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,o=void 0){o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent);let i=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o)*n;return t.getStorageForCapacity(i,Uint8Array)}constructor(t,n,o,i=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,u)=>{let l=0;switch(c){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=l,this._encodeEventType[c]=u,this._decodeEventType[u]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=n,i===void 0?i=r.DefaultExtraBytesPerEvent:i=Math.max(i,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+i,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,o){let i=0;return this._eventBytesView.setUint32(i,t),i+=4,this._eventBytesView.setUint8(i,this._encodeEventType[n]),i+=1,this._eventBytesView.setFloat64(i,Number.isFinite(o)?o:-1),i+=8,i}_encode(t){let n=0,{type:o,time:i}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[o];n=this._writeHeader(p,o,i);let{data:c}=t,u=this._encodeParameterId[c.id],{value:l,normalized:m}=c;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[o];n=this._writeHeader(p,o,i);let{data:c}=t,{currentBar:u,currentBarStarted:l,tempo:m,timeSigNumerator:h,timeSigDenominator:f,playing:b}=c;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,m),n+=8,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,f),n+=1,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[o];n=this._writeHeader(p,o,i);let{data:c}=t,{bytes:u}=c,l=0;for(;l<3;)this._eventBytesView.setUint8(n,u[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:h}=t;p=new TextEncoder().encode(h.instanceId)}else{let{data:h}=t;p=h.bytes}let c=p.length,u=this._eventSizeBytes[o];n=this._writeHeader(u+c,o,i),this._eventBytesView.setUint32(n,c),n+=4;let l=n+c;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let o=this._eventBytesView.getFloat64(t);switch(o===-1&&(o=void 0),t+=8,n){case"wam-automation":{let i=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(i in this._decodeParameterId))break;let u=this._decodeParameterId[i];return{type:n,time:o,data:{id:u,value:p,normalized:c}}}case"wam-transport":{let i=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let m=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:o,data:{currentBar:i,currentBarStarted:p,tempo:c,timeSigNumerator:u,timeSigDenominator:l,playing:m}}}case"wam-mpe":case"wam-midi":{let i=[0,0,0],p=0;for(;p<3;)i[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:o,data:{bytes:i}}}case"wam-osc":case"wam-sysex":case"wam-info":{let i=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(i);if(p.set(new Uint8Array(this._eventBytes,t,i)),t+=i,n==="wam-info"){let u={instanceId:new TextDecoder().decode(p)};return{type:n,time:o,data:u}}else return{type:n,time:o,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,o=this._rb.availableWrite,i=0,p=0;for(;p<n;){let c=t[p],u=this._encode(c),l=u.byteLength,m=0;if(o>=l)l===0?i++:m=this._rb.push(u);else break;o-=m,p++}return p-i}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,o=0;for(;n>0;){o=this._rb.pop(this._eventSizeArray),n-=o;let i=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,i-4);o=this._rb.pop(p),n-=o;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let o=-1;n in this._parameterCodes?o=this._parameterCodes[n]:(o=this._generateParameterCode(),this._parameterCodes[n]=o),this._encodeParameterId[n]=o,this._decodeParameterId[o]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=r)}return r},pt=Tt,zt=(e,a,...r)=>{let s=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},ue=zt,Wt=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=r)}return r},$t=Wt,Ot=e=>{let a=globalThis,r=(p,c)=>c===0?p:p**1.5**-c,s=(p,c)=>c===0?p:p**1.5**c,t=(p,c,u,l=0)=>r(c===0&&u===1?p:(p-c)/(u-c)||0,l),n=(p,c,u,l=0)=>c===0&&u===1?s(p,l):s(p,l)*(u-c)+c,o=(p,c,u)=>p>=c&&p<=u;class i{constructor(c,u={}){let{type:l,label:m,defaultValue:h,minValue:f,maxValue:b,discreteStep:M,exponent:w,choices:v,units:E}=u;l===void 0&&(l="float"),m===void 0&&(m=""),h===void 0&&(h=0),v===void 0&&(v=[]),l==="boolean"||l==="choice"?(M=1,f=0,v.length?b=v.length-1:b=1):(f===void 0&&(f=0),b===void 0&&(b=1),M===void 0&&(M=0),w===void 0&&(w=0),E===void 0&&(E=""));let S=`Param config error | ${c}: `;if(f>=b)throw Error(S.concat("minValue must be less than maxValue"));if(!o(h,f,b))throw Error(S.concat("defaultValue out of range"));if(M%1||M<0)throw Error(S.concat("discreteStep must be a non-negative integer"));if(M>0&&(f%1||b%1||h%1))throw Error(S.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!v.length)throw Error(S.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=m,this.type=l,this.defaultValue=h,this.minValue=f,this.maxValue=b,this.discreteStep=M,this.exponent=w,this.choices=v,this.units=E}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=i)}return i},Ht=Ot,Ut=e=>{let a=globalThis,r=128,s="0_0";class t{static _tables;static _tableReferences;constructor(o,i,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(r),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=o;this._discrete=!!c,this._N=this._discrete?0:i,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===s)return;let{id:i}=this.info,p=t._tableReferences[o];if(p){let c=p.indexOf(i);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[o],delete t._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let i=[this._N,o].join("_"),p=this._tableKey,{id:c}=this.info;if(i!==p){if(t._tables[i]){let u=t._tableReferences[i];u?u.push(c):t._tableReferences[i]=[c]}else{let u=Math.abs(o);u=Math.pow(3-u,u*(u+2));let l=u===1,m=this._N,h=new Float32Array(m+1);if(l)for(let f=0;f<=m;++f)h[f]=f/m;else for(let f=0;f<=m;++f)h[f]=(f/m)**u;t._tables[i]=h,t._tableReferences[i]=[c]}this._removeTableReference(p),this._skew=o,this._tableKey=i,this._table=t._tables[this._tableKey]}}setStartValue(o,i=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,i?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,i){if(this.done)return;let p=i-o,c=0,u=this._N-this._n;if(this._discrete||!u)c=p;else{if(u<p&&(c=Math.min(p-u,r),i-=c),i>o)if(this._inverted)for(let l=o;l<i;++l){let m=1-this._table[this._N-++this._n];this.values[l]=this._startValue+m*this._deltaValue}else for(let l=o;l<i;++l){let m=this._table[++this._n];this.values[l]=this._startValue+m*this._deltaValue}c>0&&(o=i,i+=c)}c>0&&(this.values.fill(this._endValue,o,i),this._filled+=c),this._currentValue=this.values[i-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Gt=Ut,qt=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:s}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:o,WamParameter:i,WamParameterInterpolator:p}=t;class c extends r{constructor(l){super();let{groupId:m,moduleId:h,instanceId:f,useSab:b}=l.processorOptions;if(!h)throw Error("must provide moduleId argument in processorOptions!");if(!f)throw Error("must provide instanceId argument in processorOptions!");this.groupId=m,this.moduleId=h,this.instanceId=f,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!b&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let m=0;for(;m<l.length;)this._eventQueue.push({id:0,event:l[m]}),m++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){s.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,m,h){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let f=this._getProcessingSlices(),b=0;for(;b<f.length;){let{range:M,events:w}=f[b],[v,E]=M,S=0;for(;S<w.length;)this._processEvent(w[S]),S++;this._interpolateParameterValues(v,E),this._process(v,E,l,m,h),b++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let m=this._parameterInfo[l];this._parameterState[l]=new i(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(m,256)})}_configureSab(){let m=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(m),this._eventReader.setParameterIds(m)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:m}})}async _onMessage(l){if(l.data.request){let{id:m,request:h,content:f}=l.data,b={id:m,response:h},M=h.split("/"),w=M[0],v=M[1];if(b.content="error",w==="get")if(v==="parameterInfo"){let{parameterIds:E}=f;E.length||(E=Object.keys(this._parameterInfo));let S={},x=0;for(;x<E.length;){let A=E[x];S[A]=this._parameterInfo[A],x++}b.content=S}else if(v==="parameterValues"){let{normalized:E,parameterIds:S}=f;b.content=this._getParameterValues(E,S)}else v==="state"?b.content=this._getState():v==="compensationDelay"&&(b.content=this.getCompensationDelay());else if(w==="set"){if(v==="parameterValues"){let{parameterValues:E}=f;this._setParameterValues(E,!0),delete b.content}else if(v==="state"){let{state:E}=f;this._setState(E),delete b.content}}else if(w==="add"){if(v==="event"){let{event:E}=f;this._eventQueue.push({id:m,event:E}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(v==="events"){let E=this._eventQueue.map(S=>S.id);this.clearEvents(),b.content=E}}else if(w==="connect"){if(v==="events"){let{wamInstanceId:E,output:S}=f;this._connectEvents(E,S),delete b.content}}else if(w==="disconnect"){if(v==="events"){let{wamInstanceId:E,output:S}=f;this._disconnectEvents(E,S),delete b.content}}else if(w==="initialize"){if(v==="processor")this._initialize(),this._initialized=!0,delete b.content;else if(v==="eventSab"){let{mainToAudioEventSab:E,audioToMainEventSab:S}=f;this._audioToMainEventSab=S,this._mainToAudioEventSab=E;let x=Object.keys(this._parameterInfo);this._eventWriter=new o(n,this._audioToMainEventSab,x),this._eventReader=new o(n,this._mainToAudioEventSab,x),this._eventSabReady=!0,delete b.content}}this.port.postMessage(b)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,m){let h={};(!m||!m.length)&&(m=Object.keys(this._parameterState));let f=0;for(;f<m.length;){let b=m[f],M=this._parameterState[b];h[b]={id:b,value:l?M.normalizedValue:M.value,normalized:l},f++}return h}_setParameterValues(l,m){let h=Object.keys(l),f=0;for(;f<h.length;)this._setParameterValue(l[h[f]],m),f++}_setParameterValue(l,m){let{id:h,value:f,normalized:b}=l,M=this._parameterState[h];if(!M)return;b?M.normalizedValue=f:M.value=f;let w=this._parameterInterpolators[h];m?w.setEndValue(M.value):w.setStartValue(M.value)}_interpolateParameterValues(l,m){let h=Object.keys(this._parameterInterpolators),f=0;for(;f<h.length;)this._parameterInterpolators[h[f]].process(l,m),f++}_connectEvents(l,m){s.connectEvents(this.groupId,this.instanceId,l,m)}_disconnectEvents(l,m){if(typeof l>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,l,m)}_getProcessingSlices(){let l="add/event",{currentTime:m,sampleRate:h}=a,f={};this._eventQueueRequiresSort&&(this._eventQueue.sort((E,S)=>E.event.time-S.event.time),this._eventQueueRequiresSort=!1);let b=0;for(;b<this._eventQueue.length;){let{id:E,event:S}=this._eventQueue[b],x=S.time-m,A=x>0?Math.round(x*h):0;if(A<this._samplesPerQuantum)f[A]?f[A].push(S):f[A]=[S],E?this.port.postMessage({id:E,response:l}):this._eventSabReady?this._eventWriter.write(S):this.port.postMessage({event:S}),this._eventQueue.shift(),b=-1;else break;b++}let M=[],w=Object.keys(f);w[0]!=="0"&&(w.unshift("0"),f[0]=[]);let v=w.length-1;for(b=0;b<w.length;){let E=w[b],S=parseInt(E),x=b<v?parseInt(w[b+1]):this._samplesPerQuantum;M.push({range:[S,x],events:f[E]}),b++}return M}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,m,h,f,b){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},jt=qt,ze=lt(),We=pt(),ct=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await ue(r,lt,a),await ue(r,pt,a),await ue(r,Dt,a),await ue(r,$t,a),await ue(r,Ht,a),await ue(r,Gt,a),await ue(r,jt,a)}constructor(e,a){let{audioContext:r,groupId:s,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:s,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let s=e[a],t="add/event",n=this._generateMessageId(),o=!1;new Promise((i,p)=>{this._pendingResponses[n]=i,this._pendingEvents[n]=()=>{o||p()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(i=>{o=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(i=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:s,eventSab:t}=a;if(r){let{id:n,content:o}=a,i=this._pendingResponses[n];i&&(delete this._pendingResponses[n],i(o))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:o}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=We.getStorageForEventCapacity(ze,n),this._audioToMainEventSab=We.getStorageForEventCapacity(ze,n),this._eventWriter=new We(ze,this._mainToAudioEventSab,o),this._eventReader=new We(ze,this._audioToMainEventSab,o);let i="initialize/eventSab",p=this._generateMessageId();new Promise((c,u)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:i,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var U=e=>Math.max(0,Math.min(1,e)),Q=(e,a,r)=>e<a?a:e>r?r:e;function Ee(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function fe(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=i=>r===0?i:Math.pow(i,Math.pow(1.5,-r));if(s===0&&t===1)return U(n(a));let o=(a-s)/(t-s||1);return U(n(Number.isFinite(o)?o:0))}function $e(e,a){let r=U(a),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=u=>s===0?u:Math.pow(u,Math.pow(1.5,s)),i=t===0&&n===1?o(r):o(r)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=i;return p>0&&(c=t+Math.round((i-t)/p)*p),Q(c,t,n)}function dt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),o=2;t>=500?o=0:t>=20||n>=100?o=1:t>=1?o=2:o=3;let i=a.toFixed(o);return i.includes(".")&&(i=i.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${i} ${e.units}`:i}function kt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function qe(e){let a=document.createElement("span");return a.textContent=e,a}var De=`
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
`,ut={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Ve="#FF8800",vt="#FFB259",Ue="#4ADE80";function Pe(e,a,r,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function yt(e,a,r,s,t){let n=Pe(e,a,r,s),o=Pe(e,a,r,t),i=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${i} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function Kt(e,a,r,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let o=ut[e]||ut.obsidian,i=-135+U(t)*270,p=Pe(50,50,39.6,i),c=Pe(50,50,45.2,i),u=[];for(let l=0;l<=12;l++){let m=-135+270*l/12,h=l%2===0,f=Pe(50,50,h?45.5:46.2,m),b=Pe(50,50,h?49:48.2,m);u.push(`<line x1="${f.x.toFixed(2)}" y1="${f.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="rgba(210,218,224,${h?.7:.36})" stroke-width="${h?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${s}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${o[0]}"/>
        <stop offset="46%" stop-color="${o[1]}"/>
        <stop offset="100%" stop-color="${o[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${s}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${s}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${Ve}"/>
        <stop offset="62%" stop-color="${vt}"/>
        <stop offset="100%" stop-color="${Ue}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${yt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${Ue}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Ue}"/>
    </g>
  `,n}var Yt="riffbox-studio",Qt=3,je="kv",Oe=null;function _t(){return Oe||(Oe=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=s=>{a||(a=!0,e(s))};try{let s=indexedDB.open(Yt,Qt);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>r(s.result),s.onerror=()=>r(null),s.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),Oe)}function et(e){return`pluginUserPresets:${e}`}function Et(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,s]of Object.entries(e)){let t=Number(s);r&&Number.isFinite(t)&&(a[r]=t)}return a}function Mt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,o=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!o)continue;let i=typeof n.id=="string"&&n.id?n.id:`p${s}`,p=i,c=1;for(;r.has(p);)c+=1,p=`${i}-${c}`;r.add(p);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:p,name:o,createdAt:u,values:Et(n.values)})}return a}function At(e){return`riffbox:${et(e)}`}function Ye(e){try{let a=window.localStorage.getItem(At(e));return a?Mt(JSON.parse(a)):[]}catch{return[]}}function He(e,a){try{return window.localStorage.setItem(At(e),JSON.stringify(a)),!0}catch{return!1}}async function Jt(e){let a=await _t();return a?new Promise(r=>{try{let s=a.transaction(je,"readonly").objectStore(je).get(et(e));s.onsuccess=()=>r(Mt(s.result)),s.onerror=()=>r(Ye(e))}catch{r(Ye(e))}}):Ye(e)}async function Xt(e,a){let r=await _t();return r?new Promise(s=>{try{let t=r.transaction(je,"readwrite");t.objectStore(je).put(JSON.parse(JSON.stringify(a)),et(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(He(e,a)),t.onabort=()=>s(He(e,a))}catch{s(He(e,a))}}):He(e,a)}var gt=new WeakMap,Le=null,mt=0;function Zt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Le;return a&&!a.node?(a.node=e,gt.set(e,a),Le=null,a):gt.get(e)??null}function St(e,a){if(!e)return;let r=Zt(e);r&&r.addControl(a)}function ea(e){let a=[],r=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:Et(s.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function ta(e,a,r){let s=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=ea(r.presets),n=[],o=[],i="__custom",p=!1,c=!1,u="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let m=document.createElement("button");m.type="button",m.className="pp-wgk-preset-arrow pp-wgk-preset-prev",m.textContent="\u25C0",m.title="Previous preset",m.setAttribute("aria-label","Previous preset");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-next",h.textContent="\u25B6",h.title="Next preset",h.setAttribute("aria-label","Next preset");let f=document.createElement("span");f.className="pp-wgk-preset-pick";let b=document.createElement("select");b.className="pp-wgk-preset-select",b.setAttribute("aria-label","Preset"),b.title="Choose a factory or user preset",f.appendChild(b);let M=document.createElement("button");M.type="button",M.className="pp-wgk-preset-save",M.textContent="+ Save",M.title="Save the current knob positions as a custom preset",M.setAttribute("aria-label","Save current settings as a custom preset"),l.append(m,f,h,M);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let v=document.createElement("input");v.type="text",v.className="pp-wgk-preset-input",v.maxLength=32,v.placeholder="Preset name",v.setAttribute("aria-label","New preset name"),v.autocomplete="off",v.spellcheck=!1;let E=document.createElement("button");E.type="submit",E.className="pp-wgk-preset-confirm",E.textContent="Save";let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-cancel",S.textContent="Cancel",w.append(v,E,S),a.append(l,w);let x=()=>[...t.map((d,g)=>({key:`f:${g}`,kind:"factory",name:d.name,values:d.values})),...n.map(d=>({key:`u:${d.id}`,kind:"user",name:d.name,values:d.values}))],A=()=>{let d=new Set,g=[];for(let y of o)d.has(y.paramId)||(d.add(y.paramId),g.push(y));return g},V=()=>{let d={};for(let g of A()){let y=g.getValue();Number.isFinite(y)&&(d[g.paramId]=y)}return d},C=(d,g)=>Object.prototype.hasOwnProperty.call(d,g.paramId)&&Number.isFinite(d[g.paramId])?d[g.paramId]:g.defaultValue,R=d=>{let g=A();if(g.length===0)return!1;for(let y of g){let F=y.getValue(),P=C(d.values,y);if(!Number.isFinite(F)||Math.abs(F-P)>Math.max(1e-4,Math.abs(P)*5e-4))return!1}return!0},I=()=>{let d=JSON.stringify([t.map(g=>g.name),n.map(g=>[g.id,g.name])]);if(d!==u){u=d,b.innerHTML="";let g=document.createElement("option");g.value="__custom",g.textContent="Custom",g.disabled=!0,b.appendChild(g);let y=document.createElement("optgroup");y.label="Factory Presets",t.forEach((P,L)=>{let D=document.createElement("option");D.value=`f:${L}`,D.textContent=P.name,y.appendChild(D)}),b.appendChild(y);let F=document.createElement("optgroup");if(F.label="User Saved Presets",n.length===0){let P=document.createElement("option");P.value="__none",P.textContent="No saved presets yet",P.disabled=!0,F.appendChild(P)}else n.forEach(P=>{let L=document.createElement("option");L.value=`u:${P.id}`,L.textContent=P.name,F.appendChild(L)});b.appendChild(F)}b.value=i,b.value!==i&&(b.value="__custom")},T=()=>{if(c||p)return;let g=x().find(y=>R(y));i=g?g.key:"__custom",I()},_=(d,g,y)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:d,presetKind:g,values:{...y}}}))}catch{}},B=d=>{c=!0;try{let g=new Map;for(let y of A())g.set(y.paramId,C(d.values,y));for(let y of o){let F=g.get(y.paramId);if(F!==void 0)try{y.apply(F)}catch{}}}finally{c=!1}i=d.key,I(),_(d.name,d.kind,V())},G=d=>{let g=x();if(g.length===0)return;let y=g.findIndex(L=>L.key===i),F=y<0?d>0?0:g.length-1:(y+d+g.length)%g.length;B(g[F]);let P=b.value;b.value=P};m.addEventListener("click",()=>G(-1)),h.addEventListener("click",()=>G(1)),b.addEventListener("change",()=>{let d=x().find(g=>g.key===b.value);d?B(d):I()});let k="",ge=()=>{let d=x().find(y=>y.key===i),g=`My Preset ${n.length+1}`;d&&d.name.toLowerCase()!=="init"&&(g=`${d.name} Custom`),n.some(y=>y.name.toLowerCase()===g.toLowerCase())&&(g=`My Preset ${n.length+1}`),k=g,v.value=g,w.hidden=!1,window.setTimeout(()=>{try{v.focus({preventScroll:!0}),v.select()}catch{}},0)},ee=()=>{w.hidden=!0},ne=(d,g)=>{M.textContent=d,M.dataset.state=g?"saved":"error",window.setTimeout(()=>{p||(M.textContent="+ Save",delete M.dataset.state)},1300)},te=async()=>{let d=v.value.trim().slice(0,32)||k||`My Preset ${n.length+1}`,g=V(),y=n.find(L=>L.name.toLowerCase()===d.toLowerCase()),F="";if(y)y.values=g,y.createdAt=Date.now(),F=`u:${y.id}`;else{mt+=1;let L=`p${Date.now().toString(36)}${mt.toString(36)}`;n.push({id:L,name:d,values:g,createdAt:Date.now()}),F=`u:${L}`}let P=await Xt(s,n);p||(ee(),i=F,I(),ne(P?"Saved":"Save failed",P),_(d,"user",g))};M.addEventListener("click",()=>{if(!w.hidden){ee();return}ge()}),S.addEventListener("click",()=>{ee();try{M.focus({preventScroll:!0})}catch{}}),v.addEventListener("keydown",d=>{d.key==="Escape"&&(d.preventDefault(),ee())}),w.addEventListener("submit",d=>{d.preventDefault(),te()});let se=()=>{window.setTimeout(T,0)};e.addEventListener("pointerup",se),e.addEventListener("keyup",se),e.addEventListener("wheel",()=>window.setTimeout(T,30),{passive:!0});let me={node:null,element:l,addControl:d=>{o.push(d)}};return Le=me,I(),(async()=>{let d=await Jt(s);if(p)return;n=d;let g=x();i.startsWith("u:")&&!g.some(y=>y.key===i)&&(i="__custom"),I(),T()})(),{element:l,destroy:()=>{p=!0,Le===me&&(Le=null),e.removeEventListener("pointerup",se),e.removeEventListener("keyup",se)}}}function Pt(e){Ee("pp-wgk-base",De);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${u}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",t.append(n,o),s.appendChild(t),r.appendChild(s),e.subtitle){let u=qe(e.subtitle);u.className="pp-wgk-subtitle",r.appendChild(u)}let i=ta(a,r,e);a.appendChild(r);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:p,presetBar:i.element}}function tt(e=2,a={}){Ee("pp-wgk-base",De);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function at(e){Ee("pp-wgk-base",De);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var Qe=0;function aa(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function ra(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function Vt(e,a,r,s={}){Ee("pp-wgk-base",De),Qe+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Qe}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||Ve,o=s.size||70,i=s.cap||"obsidian",p=s.pointerColor||(i==="aluminum"||i==="cream"?"#1b2028":vt),c=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${o}px`),u.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let _=qe(c.toUpperCase());_.className="pp-wgk-knob-label",_.title=c,u.appendChild(_)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",c);let m=fe(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),h=Kt(i,n,p,Qe,m);l.appendChild(h),u.appendChild(l);let f=null;s.showValue!==!1&&(f=qe(""),f.className="pp-wgk-knob-value",u.appendChild(f));let b=h.querySelector(".pp-wgk-knob-arc"),M=h.querySelector(".pp-wgk-knob-arc-glow"),w=h.querySelector(".pp-wgk-knob-pointer"),v=document.createElement("span");v.className="pp-wgk-knob-aura",v.setAttribute("aria-hidden","true"),l.insertBefore(v,h),e&&ca(e,u,l,M,b,n);let E=Number(t.minValue),S=Number(t.maxValue),x=Number(t.defaultValue),A=$e(t,fe(t,Number.isFinite(r)?r:x)),V=()=>{let _=fe(t,A),B=-135+_*270;if(b&&M)if(_>.004){let G=yt(50,50,41.5,-135,B);b.setAttribute("d",G),M.setAttribute("d",G),b.style.opacity="1",M.style.opacity="0.7"}else b.setAttribute("d",""),M.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${B.toFixed(2)} 50 50)`),f&&(f.textContent=dt(t,A)),l.setAttribute("aria-valuemin",String(E)),l.setAttribute("aria-valuemax",String(S)),l.setAttribute("aria-valuenow",String(A)),l.setAttribute("aria-valuetext",dt(t,A))},C=(_,B=!1)=>{if(!Number.isFinite(_))return;let G=$e(t,fe(t,_));if(!B&&Math.abs(G-A)<1e-12){V();return}A=G,V(),B&&(s.onInput?s.onInput(A):kt(e,t.id,A),ra(u,t.id,A))},R=(_,B=!1)=>C($e(t,U(_)),B),I=null;l.addEventListener("pointerdown",_=>{if(!(_.button!==void 0&&_.button!==0)){I={pointerId:_.pointerId,startY:_.clientY,startNorm:fe(t,A)};try{l.setPointerCapture(_.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),_.preventDefault()}}),l.addEventListener("pointermove",_=>{if(!I||I.pointerId!==_.pointerId)return;let B=_.shiftKey?480:150;R(I.startNorm+(I.startY-_.clientY)/B,!0)});let T=_=>{!I||_&&I.pointerId!==_.pointerId||(I=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",T),l.addEventListener("pointercancel",T),l.addEventListener("lostpointercapture",T),l.addEventListener("wheel",_=>{_.preventDefault();let B=fe(t,A),G=(_.deltaY<0?1:-1)*(_.shiftKey?.008:.025);R(B+G,!0)},{passive:!1}),l.addEventListener("dblclick",()=>C(x,!0)),l.addEventListener("keydown",_=>{let B=fe(t,A);if(_.key==="ArrowUp"||_.key==="ArrowRight")B+=_.shiftKey?.1:.02;else if(_.key==="ArrowDown"||_.key==="ArrowLeft")B-=_.shiftKey?.1:.02;else if(_.key==="PageUp")B+=.1;else if(_.key==="PageDown")B-=.1;else if(_.key==="Home")B=0;else if(_.key==="End")B=1;else return;_.preventDefault(),R(B,!0)}),e&&St(e,{paramId:t.id,getValue:()=>A,apply:_=>C(_,!0),defaultValue:x}),aa(u,t.id,_=>C(_,!1)),V(),{el:u,info:t,getValue:()=>A,setValue:C,setFromCode:_=>{Number.isFinite(_)&&(A=$e(t,fe(t,_)),V())}}}function rt(e,a,r={}){Ee("pp-wgk-base",De);let s=r.accent||Ve,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",s);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let o=[],i=Q(Math.round(a),0,Math.max(0,e.length-1)),p=Q(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),c=()=>{o.forEach((l,m)=>{let h=m===i;l.setAttribute("aria-pressed",String(h)),l.style.borderColor=h?s:"",l.style.background=h?r.variant==="push"?"":`color-mix(in srgb, ${s} 24%, rgba(12,16,22,0.78))`:"",l.style.color=h?r.variant==="push"?"":"#ffffff":"",l.style.boxShadow=h&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${s} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,m)=>{let h=document.createElement("button");h.type="button",h.className="pp-wgk-btn",h.title=l,h.setAttribute("aria-label",l);let f=qe(l);f.style.display="block",f.style.overflow="hidden",f.style.textOverflow="ellipsis",f.style.whiteSpace="nowrap",h.appendChild(f),h.addEventListener("click",()=>{i!==m&&(i=m,c(),r.onChange&&r.onChange(i))}),o.push(h),t.appendChild(h)});let u=(l,m=!1)=>{let h=Q(Math.round(l),0,Math.max(0,e.length-1));if(h===i){c();return}i=h,c(),m&&r.onChange&&r.onChange(i)};if(r.node&&r.paramId){let l=r.paramId;St(r.node,{paramId:l,getValue:()=>i,apply:m=>{let h=Q(Math.round(m),0,Math.max(0,e.length-1));u(h,!0),kt(r.node,l,h)},defaultValue:p})}return c(),{el:t,getIndex:()=>i,setIndex:u}}var _e=32,X=64,ht=new WeakMap;function na(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function bt(e,a=0,r=1){let s=Number(e);return Number.isFinite(s)?Q(s,a,r):a}function ft(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(_e),wave:new Float32Array(X),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function sa(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let s=a.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(r=s)}}catch{}if(!r)try{let s=a&&a.context;if(s&&typeof s.createAnalyser=="function"&&typeof a.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function ia(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,s=null;try{r&&typeof r.getMeterState=="function"&&(s=r.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of o){let c=Number(s[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let i=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of i){let c=Number(s[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=bt(t),e.meterPeak=bt(n)}function oa(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let s=e.lastSample>0?Q((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,sa(e),ia(e,a);let t=0,n=0,o=0,i=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,v=0,E=0;for(let x=0;x<w.length;x++){let A=w[x];v+=A*A;let V=A<0?-A:A;V>E&&(E=V)}t=Math.sqrt(v/Math.max(1,w.length)),n=E;let S=Math.max(1,Math.floor(w.length/X));for(let x=0;x<X;x++)r.wave[x]=Q(w[Math.min(w.length-1,x*S)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,v=0,E=0;for(let x=0;x<w.length;x++){let A=(w[x]-128)/128;v+=A*A;let V=A<0?-A:A;V>E&&(E=V)}t=Math.sqrt(v/Math.max(1,w.length)),n=E;let S=Math.max(1,Math.floor(w.length/X));for(let x=0;x<X;x++)r.wave[x]=Q(((w[Math.min(w.length-1,x*S)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let w=e.freq.length,v=Math.max(2,Math.floor(w*.06)),E=Math.max(v+1,Math.floor(w*.28)),S=Math.max(E+1,Math.floor(w*.82)),x=(A,V)=>{let C=0,R=Math.min(w,V);for(let I=A;I<R;I++)C+=e.freq[I];return R>A?C/(R-A)/255:0};o=x(1,v),i=x(v,E),p=x(E,S);for(let A=0;A<_e;A++){let V=A/_e,C=(A+1)/_e,R=Math.max(1,Math.floor(1+Math.pow(V,1.8)*(w-2))),I=Math.max(R+1,Math.floor(1+Math.pow(C,1.8)*(w-2))),T=0;for(let _=R;_<Math.min(w,I);_++)T=Math.max(T,e.freq[_]);r.spectrum[A]=Math.pow(T/255,.82)}}}catch{}let u=U(Math.max(t*2.8,e.meterLevel));n=U(Math.max(n*1.35,e.meterPeak,u*.82));let l=u>.014||n>.03;if(!c)for(let w=0;w<_e;w++){let v=l?n*Math.pow(1-w/_e,.8)*(.55+.45*Math.sin(a*.004+w*.7)):0;r.spectrum[w]+=(Math.max(0,v)-r.spectrum[w])*.25}let m=Q(s*28,.05,.7),h=Q(s*6.5,.02,.25);r.level+=(u-r.level)*(u>r.level?m:h),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-s*5.2)),r.bass+=(U(o*1.25)-r.bass)*(o>r.bass?.45:.16),r.mid+=(U(i*1.2)-r.mid)*(i>r.mid?.45:.16),r.high+=(U(p*1.35)-r.high)*(p>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let f=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let b=U(Math.max(f*2.2,(n-e.slowLevel*.55)*1.15));r.transient=b,b>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,b*1.15)),e.springVel+=b*6.5),e.kick*=Math.exp(-s*4.8);let M=l?r.level*.55+r.peak*.65:0;return e.springVel+=(M-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=U(Math.max(e.kick,e.spring*.55)),r}function la(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=ft(e);return r.triedAnalyser=!0,r}let a=ht.get(e);return a||(a=ft(e),ht.set(e,a)),a}function wt(e){let a=la(e);return oa(a,na())}var Re=[],pa=new WeakMap,xt=new WeakMap,Xe=new WeakMap,Ne=0,Ge=0;function ca(e,a,r,s,t,n){Re.push({node:e,el:a,stage:r,glowEl:s,arcEl:t,accent:n,deadFrames:0}),ha()}function da(e){let a=(e||Ve).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function Je(e,a){let[r,s,t]=da(e);return`rgba(${r},${s},${t},${U(a).toFixed(3)})`}function ua(e,a){if(!e||xt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",r.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(X),new Float32Array(X),new Float32Array(X)],deadFrames:0};a.overlayList.push(n),xt.set(e,n)}function ga(e,a,r,s){let t=Xe.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Xe.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>ua(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function ma(e,a,r){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let o=t.width,i=t.height;n.clearRect(0,0,o,i);let p=r/1e3,c=a.level,u=a.peak,l=Math.min(1.4,a.spring),m=U(c*.62+l*.48+u*.18),h=Ve;e.trails.pop();let f=new Float32Array(X);for(let x=0;x<X;x++){let A=a.wave[x]||0,V=Math.sin(p*2.2+x*.36)*.14+Math.sin(p*3.7+x*.91)*.05;f[x]=A*(.35+u*.9+l*.35)+V*(a.active?.25:.55)}e.trails.unshift(f),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let b=i*.58,M=i*(.04+Math.min(.14,m*.1+u*.055));for(let x=e.trails.length-1;x>=0;x--){let A=e.trails[x],V=(.1+m*.32)*(1-x*.3);n.beginPath();for(let C=0;C<X;C++){let R=C/(X-1)*o,I=b+A[C]*M;C===0?n.moveTo(R,I):n.lineTo(R,I)}n.strokeStyle=Je(h,V),n.lineWidth=Math.max(.7,(.8+m*1.35)*(1-x*.2)*(o/480)),n.lineJoin="round",n.shadowColor=h,n.shadowBlur=4+u*8+l*5,n.stroke()}let w=_e,v=Math.max(1,o*.0035),E=Math.max(1.2,(o-v*(w-1))/w-v),S=i*(.06+Math.min(.2,m*.15+l*.06));for(let x=0;x<w;x++){let A=a.spectrum[x]||0;!a.active&&A<.01&&(A=.05+.05*Math.max(0,Math.sin(p*2.4+x*.55)));let V=Math.pow(U(A),.85)*(.35+m*.75),C=Math.max(1,V*S),R=x*(E+v),I=n.createLinearGradient(0,i,0,i-C);I.addColorStop(0,Je(Ve,.08+m*.18)),I.addColorStop(.65,Je(Ue,.2+m*.3)),I.addColorStop(1,`rgba(74,222,128,${(.16+m*.42).toFixed(3)})`),n.fillStyle=I,n.shadowColor=h,n.shadowBlur=2+u*5,n.fillRect(R,i-C,E,C)}n.restore()}function Ze(e){Ne=0;let a=!1;for(let r=Re.length-1;r>=0;r--){let s=Re[r];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&Re.splice(r,1);continue}s.deadFrames=0,a=!0;let t=s.el.closest(".pp-wgk");t&&ga(t,s.node,s.accent,e);let n=wt(s.node),o=U(n.level*.52+n.peak*.42+n.kick*.55),i=Q(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),s.stage.style.setProperty("--wgk-spring",i.toFixed(3)),s.stage.classList.toggle("is-hot",o>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=Q(.28+n.level*.32+i*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,i*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=i>.15?`drop-shadow(0 0 ${(2+i*6).toFixed(1)}px ${s.accent})`:"")}Re.forEach(r=>{if(!r.el.isConnected)return;let s=r.el.closest(".pp-wgk");if(!s)return;let t=Xe.get(s);if(!t)return;let n=wt(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let o of t.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(a=!0,ma(o,n,e));for(let o of t.meterList){if(!o.isConnected)continue;let i=pa.get(o);if(!i)continue;let p=Number(o.dataset.ppSet||"0");e-p>160&&i.set(n.level,Math.max(n.peak,n.kick)),o.style.setProperty("--wgk-pulse",U(n.level*.5+n.kick*.7).toFixed(3))}}),a?(Ge=0,Ne=requestAnimationFrame(Ze)):(Ge+=1,Ge<40&&(Ne=requestAnimationFrame(Ze)))}function ha(){typeof requestAnimationFrame=="function"&&(Ne||(Ge=0,Ne=requestAnimationFrame(Ze)))}var Ft={identifier:"com.riffbox.wam.pitchbend-vox",name:"PocketProd PitchBend Vox",vendor:"PocketProd.",description:"Zero-latency real-time Pitch and Formant shifter with 2 assignable LFO/envelope modulators for live pitch sweeps and Mix.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","vocal","pitch","formant","bender","lfo","envelope","shifter"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},ba=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=r,n=Math.PI,o=Math.PI*2,i=(b,M,w)=>b<M?M:b>w?w:b,p=4096,c=256,u=c*3+8,l=(b,M)=>b===1?Math.sin(o*M):b===2?1-4*Math.abs((M+.25)%1-.5):0,m=(b,M,w,v)=>{let E=Math.pow(10,w/40),S=2*n*b/v,x=Math.cos(S),A=Math.sin(S)/(2*Math.max(.2,M)),V=1+A/E;return[(1+A*E)/V,-2*x/V,(1-A*E)/V,-2*x/V,(1-A/E)/V]},h=(b,M)=>{let w=Math.floor(M),v=M-w,E=b[(w%p+p)%p],S=b[((w+1)%p+p)%p];return E+(S-E)*v};class f extends s{constructor(M){super(M),this._blocks=0}_generateWamParameterInfo(){return{pitch:new t("pitch",{type:"float",label:"Pitch",defaultValue:0,minValue:-12,maxValue:12,units:"st"}),formant:new t("formant",{type:"float",label:"Formant",defaultValue:0,minValue:-12,maxValue:12,units:"st"}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:1,minValue:0,maxValue:1,units:""}),m1Src:new t("m1Src",{type:"choice",label:"Mod 1 Source",defaultValue:1,minValue:0,maxValue:3,choices:["Off","LFO Sine","LFO Tri","Envelope"]}),m1Dest:new t("m1Dest",{type:"choice",label:"Mod 1 Dest",defaultValue:0,minValue:0,maxValue:1,choices:["Pitch","Formant"]}),m1Amt:new t("m1Amt",{type:"float",label:"Mod 1 Amount",defaultValue:4,minValue:-12,maxValue:12,units:"st"}),m1Rate:new t("m1Rate",{type:"float",label:"Mod 1 Rate",defaultValue:.4,minValue:.05,maxValue:8,units:"Hz"}),m2Src:new t("m2Src",{type:"choice",label:"Mod 2 Source",defaultValue:3,minValue:0,maxValue:3,choices:["Off","LFO Sine","LFO Tri","Envelope"]}),m2Dest:new t("m2Dest",{type:"choice",label:"Mod 2 Dest",defaultValue:1,minValue:0,maxValue:1,choices:["Pitch","Formant"]}),m2Amt:new t("m2Amt",{type:"float",label:"Mod 2 Amount",defaultValue:3,minValue:-12,maxValue:12,units:"st"}),m2Rate:new t("m2Rate",{type:"float",label:"Mod 2 Rate",defaultValue:1.2,minValue:.05,maxValue:8,units:"Hz"})}}_initialize(){super._initialize(),this._ringL=new Float32Array(p),this._ringR=new Float32Array(p),this._writePos=0,this._primed=!1,this._gAA=0,this._gBA=c/2,this._gAR=0,this._gBR=0,this._fz1L=new Float32Array(3),this._fz2L=new Float32Array(3),this._fz1R=new Float32Array(3),this._fz2R=new Float32Array(3),this._coefs=new Float32Array(15),this._env=0,this._phase1=0,this._phase2=.25,this._lastM1=0,this._lastM2=0,this._lastPitch=0,this._lastFormant=0,this._meterLevel=0,this._blocks=0}_process(M,w,v,E){let S=v[0],x=E[0];if(!x||x.length===0)return;let A=this._parameterInterpolators,V=K=>A[K].values[M],C=a.sampleRate||48e3,R=i(V("pitch"),-12,12),I=i(V("formant"),-12,12),T=i(V("mix"),0,1),_=Math.max(0,Math.min(3,Math.round(V("m1Src")))),B=Math.max(0,Math.min(1,Math.round(V("m1Dest")))),G=i(V("m1Amt"),-12,12),k=i(V("m1Rate"),.05,8),ge=Math.max(0,Math.min(3,Math.round(V("m2Src")))),ee=Math.max(0,Math.min(1,Math.round(V("m2Dest")))),ne=i(V("m2Amt"),-12,12),te=i(V("m2Rate"),.05,8),se=!!(S&&S.length>0),me=se?S[0]:null,Me=se&&S.length>1?S[1]:me,d=x[0],g=x.length>1?x[1]:null,y=this._ringL,F=this._ringR,P=this._fz1L,L=this._fz2L,D=this._fz1R,$=this._fz2R,z=this._coefs,W=this._writePos,we=this._gAA,Ae=this._gBA,O=this._gAR,j=this._gBR;this._primed||(O=((W-u)%p+p)%p,j=O,this._primed=!0);let N=this._env,ie=this._phase1,J=this._phase2,Se=0,he=0,oe=R,ae=I,Fe=0,be=()=>{let K=Math.pow(2,i(ae,-19,19)/12),le=[650,1100,2600],xe=[4.5,5.5,5],re=[2.5,3,3.2];for(let H=0;H<3;H++){let pe=i(le[H]*K,120,9e3),Y=m(pe,re[H],xe[H],C);z[H*5]=Y[0],z[H*5+1]=Y[1],z[H*5+2]=Y[2],z[H*5+3]=Y[3],z[H*5+4]=Y[4]}};be();for(let K=M;K<w;K++){let le=me?me[K]:0,xe=Me?Me[K]:le,re=Number.isFinite(le)?le:0,H=Number.isFinite(xe)?xe:0;y[W]=re,F[W]=H,W=(W+1)%p;let pe=Math.max(Math.abs(re),Math.abs(H));N=pe>N?pe+(N-pe)*.01:pe+(N-pe)*5e-4;let Y=i(N*3.5,0,1);ie+=k/C,ie>=1&&(ie-=1),J+=te/C,J>=1&&(J-=1),Se=_===3?Y:l(_,ie),he=ge===3?Y:l(ge,J),oe=R+(B===0?Se*G:0)+(ee===0?he*ne:0),ae=I+(B===1?Se*G:0)+(ee===1?he*ne:0),oe=i(oe,-19,19),ae=i(ae,-19,19),(K-M&31)===0&&be();let ke=Math.pow(2,oe/12);we>=c&&(we=0,O=((W-u)%p+p)%p),Ae>=c&&(Ae=0,j=((W-u)%p+p)%p);let ve=.5-.5*Math.cos(o*we/c),Ce=1-ve,Te=h(y,O)*ve+h(y,j)*Ce,Ct=h(F,O)*ve+h(F,j)*Ce;we+=1,Ae+=1,O+=ke,j+=ke,O>=p&&(O-=p),j>=p&&(j-=p);let st=((W-u)%p+p)%p,It=y[st],Bt=F[st],Ie=Te;for(let q=0;q<3;q++){let Z=q*5,ye=z[Z]*Ie+P[q];P[q]=z[Z+1]*Ie-z[Z+3]*ye+L[q],L[q]=z[Z+2]*Ie-z[Z+4]*ye,Ie=ye}let Be=Ct;for(let q=0;q<3;q++){let Z=q*5,ye=z[Z]*Be+D[q];D[q]=z[Z+1]*Be-z[Z+3]*ye+$[q],$[q]=z[Z+2]*Be-z[Z+4]*ye,Be=ye}let ce=It*(1-T)+Ie*T,de=Bt*(1-T)+Be*T;ce>1.4?ce=1.4+Math.tanh(ce-1.4)*.1:ce<-1.4&&(ce=-1.4-Math.tanh(-ce-1.4)*.1),de>1.4?de=1.4+Math.tanh(de-1.4)*.1:de<-1.4&&(de=-1.4-Math.tanh(-de-1.4)*.1),d[K]=Number.isFinite(ce)?ce:0,g&&(g[K]=Number.isFinite(de)?de:0);let it=Math.max(Math.abs(ce),Math.abs(de));it>Fe&&(Fe=it)}if(this._writePos=W,this._gAA=we,this._gBA=Ae,this._gAR=O,this._gBR=j,this._env=N,this._phase1=ie,this._phase2=J,this._lastM1=Se,this._lastM2=he,this._lastPitch=oe,this._lastFormant=ae,this._meterLevel=this._meterLevel*.75+Math.min(1,Fe)*.25,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{level:this._meterLevel,m1:this._lastM1,m2:this._lastM2,pitch:this._lastPitch,formant:this._lastFormant}})}catch{}}}}return r.PocketProdPitchBendVoxProcessor||(r.PocketProdPitchBendVoxProcessor=f,a.registerProcessor(e,f)),f},Ke=class extends ct{static async addModules(a,r){await super.addModules(a,r),await ue(a.audioWorklet,ba,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={level:0,m1:0,m2:0,pitch:0,formant:0},this.port.addEventListener("message",r=>{let s=r.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},nt=class extends ot{constructor(a,r){super(a,r),Object.assign(this._descriptor,Ft)}async createAudioNode(){await Ke.addModules(this.audioContext,this.moduleId);let a=new Ke(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r="#60a5fa",s=["Off","LFO Sine","LFO Tri","Envelope"],t=["Pitch","Formant"],n={},o={};try{let[d,g]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);n=d||{},o=g||{}}catch(d){console.warn("PitchBend Vox GUI could not read parameters",d)}let i=new Map;for(let d of Object.values(n)){if(!d||typeof d!="object")continue;let g=typeof d.id=="string"&&d.id?d.id:"";g&&i.set(g,{...d,id:g})}let p=d=>{let g=o[d]?.value;return Number.isFinite(g)?g:i.get(d)?.defaultValue??0},c=(d,g)=>{i.get(d)&&Promise.resolve(a.setParameterValues({[d]:{id:d,value:g,normalized:!1}})).catch(()=>{})},u=(d,g,y)=>Math.max(g,Math.min(y,Number.isFinite(d)?d:g)),l=Pt({title:"PitchBend Vox",subtitle:"LIVE PITCH MODULATOR",tagline:"Low-latency granular pitch and formant shifter with two assignable LFO / envelope modulators.",accent:r,variant:"obsidian",screws:!0,presetId:Ft.identifier,presets:[{name:"Hard Melodic Trap (0ms)",values:{pitch:0,formant:0,mix:1,m1Src:0,m1Dest:0,m1Amt:0,m1Rate:1,m2Src:0,m2Dest:1,m2Amt:0,m2Rate:1}},{name:"Natural Emo Rap",values:{pitch:0,formant:-1,mix:1,m1Src:3,m1Dest:0,m1Amt:.4,m1Rate:.4,m2Src:0,m2Dest:1,m2Amt:0,m2Rate:1}},{name:"Clean Pop Polish",values:{pitch:0,formant:.5,mix:1,m1Src:1,m1Dest:0,m1Amt:.15,m1Rate:5,m2Src:0,m2Dest:1,m2Amt:0,m2Rate:1}},{name:"Deep Demon Formant (-5 st)",values:{pitch:-5,formant:-5,mix:1,m1Src:0,m1Dest:0,m1Amt:0,m1Rate:1,m2Src:0,m2Dest:1,m2Amt:0,m2Rate:1}},{name:"Chipmunk Harmony (+7 st)",values:{pitch:7,formant:7,mix:1,m1Src:0,m1Dest:0,m1Amt:0,m1Rate:1,m2Src:0,m2Dest:1,m2Amt:0,m2Rate:1}},{name:"Rage Ad-Lib Drop",values:{pitch:0,formant:0,mix:1,m1Src:3,m1Dest:0,m1Amt:-12,m1Rate:2.5,m2Src:3,m2Dest:1,m2Amt:-4,m2Rate:2}},{name:"Vibrato Drip",values:{pitch:0,formant:0,mix:1,m1Src:1,m1Dest:0,m1Amt:3,m1Rate:5.6,m2Src:2,m2Dest:1,m2Amt:1,m2Rate:.3}},{name:"Robot Envelope",values:{pitch:-12,formant:3,mix:1,m1Src:3,m1Dest:0,m1Amt:12,m1Rate:2,m2Src:0,m2Dest:1,m2Amt:0,m2Rate:1}}]}),m=l.root,h=l.body;m.classList.add("pp-pbv"),m.style.background="radial-gradient(120% 90% at 20% 0%, rgba(37,99,235,0.28), transparent 56%), radial-gradient(90% 75% at 86% 0%, rgba(56,189,248,0.13), transparent 58%), linear-gradient(160deg, #10203a 0%, #070d18 54%, #0d1a2f 100%)",m.style.borderColor="rgba(96,165,250,0.3)",m.style.setProperty("--wgk-ink","#eef6ff"),m.style.setProperty("--wgk-ink-soft","#93abc9"),m.style.setProperty("--wgk-line","rgba(96,165,250,0.22)"),m.style.setProperty("--wgk-inset","rgba(4,10,20,0.44)"),m.style.setProperty("--wgk-value-bg","rgba(4,10,22,0.86)"),Ee("pp-pbv-style",`.pp-pbv::before{display:none !important;}
.pp-pbv .pp-wgk-tagline{color:#9db7d9;}
.pp-pbv-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(96,165,250,0.24);background:rgba(4,12,26,0.55);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-pbv-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#dbeafe;letter-spacing:0.02em;}
.pp-pbv-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#60a5fa;letter-spacing:0.05em;}
.pp-pbv-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(96,165,250,0.28);background:#060f1d;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.44);}
.pp-pbv-mod{display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px;border-radius:11px;border:1px solid rgba(96,165,250,0.22);background:linear-gradient(180deg, rgba(15,35,64,0.52), rgba(5,12,24,0.6));box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);}
.pp-pbv-mod-title{display:flex;align-items:center;gap:6px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8.5px;font-weight:700;letter-spacing:0.1em;color:var(--pbv-mod-accent, #38bdf8);}
.pp-pbv-mod-dot{width:6px;height:6px;border-radius:50%;background:var(--pbv-mod-accent, #38bdf8);box-shadow:0 0 8px var(--pbv-mod-accent, #38bdf8);flex:none;}
.pp-pbv-mod .pp-wgk-knob-label{font-size:8px;}
@media (max-width:350px){.pp-pbv .pp-wgk-title-wrap{flex-basis:100%;}.pp-pbv .pp-wgk-subtitle{text-align:left;}}`);let f=document.createElement("div");f.className="pp-pbv-strip";let b=document.createElement("span"),M=document.createElement("span");f.append(b,M),h.appendChild(f);let w=document.createElement("canvas");w.width=540,w.height=220,w.className="pp-pbv-canvas",w.setAttribute("aria-label","PitchBend Vox live modulation scope with two LFO and envelope traces"),h.appendChild(w);let v=d=>`${d>=0?"+":""}${d.toFixed(1)} st`,E=d=>`${Math.round(d*100)}%`;h.appendChild(at("Base Shift"));let S=tt(3,{narrowCols:2,gap:"8px 6px"}),x=new Map,A=[],V=(d,g,y)=>{let F=i.get(g);if(!F)return null;let P=Vt(a,F,p(g),y);return x.set(g,P),A.push(P),d.appendChild(P.el),P};V(S,"pitch",{accent:"#60a5fa",size:64,cap:"obsidian",label:"Pitch",format:v}),V(S,"formant",{accent:"#a78bfa",size:64,cap:"obsidian",label:"Formant",format:v}),V(S,"mix",{accent:"#f2ede2",size:64,cap:"cream",label:"Mix",format:E}),h.appendChild(S),h.appendChild(at("Modulators"));let C=[u(Math.round(p("m1Src")),0,3),u(Math.round(p("m2Src")),0,3)],R=[u(Math.round(p("m1Dest")),0,1),u(Math.round(p("m2Dest")),0,1)],I=[],T=document.createElement("div");T.className="pp-pbv-modlist",T.style.cssText="display:flex;flex-direction:column;gap:8px;min-width:0;";for(let d=0;d<2;d++){let g=d+1,y=d===0?"#38bdf8":"#a78bfa",F=document.createElement("div");F.className="pp-pbv-mod",F.style.setProperty("--pbv-mod-accent",y);let P=document.createElement("div");P.className="pp-pbv-mod-title";let L=document.createElement("span");L.className="pp-pbv-mod-dot",P.append(L,document.createTextNode(`MODULATOR ${g} \xB7 ${t[R[d]].toUpperCase()}`));let D=rt(s,C[d],{accent:y,variant:"pill",columns:2,ariaLabel:`Mod ${g} source`,node:a,paramId:`m${g}Src`,defaultIndex:Math.round(i.get(`m${g}Src`)?.defaultValue??0),onChange:W=>{C[d]=W,c(`m${g}Src`,W),B()}}),$=rt(t,R[d],{accent:y,variant:"pill",columns:2,ariaLabel:`Mod ${g} destination`,node:a,paramId:`m${g}Dest`,defaultIndex:Math.round(i.get(`m${g}Dest`)?.defaultValue??0),onChange:W=>{R[d]=W,c(`m${g}Dest`,W),B()}}),z=tt(2,{gap:"8px 6px"});V(z,`m${g}Amt`,{accent:y,size:58,cap:"obsidian",label:`Mod ${g} Amount`,format:v}),V(z,`m${g}Rate`,{accent:"#f2ede2",size:58,cap:"obsidian",label:`Mod ${g} Rate`,format:W=>`${W.toFixed(2)} Hz`}),F.append(P,D.el,$.el,z),T.appendChild(F),I.push({title:P,srcRow:D,destRow:$,dot:L})}h.appendChild(T);let _=(d,g=0)=>{let y=x.get(d),F=y?y.getValue():p(d);return Number.isFinite(F)?F:g},B=()=>{let d=_("pitch",0),g=_("formant",0),y=_("mix",1),F=Math.max(-12,Math.min(12,d+(C[0]!==0&&R[0]===0?_("m1Amt",0)*.6:0)+(C[1]!==0&&R[1]===0?_("m2Amt",0)*.35:0))),P=Math.max(-12,Math.min(12,g+(C[0]!==0&&R[0]===1?_("m1Amt",0)*.6:0)+(C[1]!==0&&R[1]===1?_("m2Amt",0)*.35:0)));b.textContent=`PITCH ${v(F)} \xB7 FORMANT ${v(P)}`,b.title="Base pitch and formant shift with two live modulators",M.textContent=`MIX ${Math.round(y*100)}% \xB7 2 MOD`;for(let L=0;L<2;L++)I[L].title.lastChild.textContent=`MODULATOR ${L+1} \xB7 ${t[R[L]].toUpperCase()}`};B();let G=d=>{let g=d&&d.detail&&d.detail.data;if(!g||!g.id)return;let y=i.get(g.id);if(!y)return;let F=Number(g.value);if(!Number.isFinite(F))return;g.normalized&&(F=y.minValue+F*(y.maxValue-y.minValue));let P=/^m([12])Src$/.exec(g.id);if(P){let $=parseInt(P[1],10)-1;C[$]=u(Math.round(F),0,3),I[$].srcRow.setIndex(C[$]),B();return}let L=/^m([12])Dest$/.exec(g.id);if(L){let $=parseInt(L[1],10)-1;R[$]=u(Math.round(F),0,1),I[$].destRow.setIndex(R[$]),B();return}let D=x.get(g.id);D&&(D.setFromCode(F),B())};a.addEventListener("wam-automation",G);let k=w.getContext("2d"),ge=0,ee=!0,ne=0,te=0,se=-1,me=(d,g)=>{let y=(g%1+1)%1;return d===1?Math.sin(Math.PI*2*y):d===2?1-4*Math.abs((y+.25)%1-.5):0},Me=()=>{if(!ee)return;ne+=.016;let d=typeof a.getMeterState=="function"?a.getMeterState():{level:0,m1:0,m2:0,pitch:0,formant:0},g=u(d.level,0,1);if(te+=(g-te)*.15,se++%12===0&&B(),k){let y=w.width,F=w.height,P=22,L=22,D=y-P-L;k.clearRect(0,0,y,F);let $=k.createLinearGradient(0,0,y,F);$.addColorStop(0,"#0c1e3a"),$.addColorStop(.55,"#060f1e"),$.addColorStop(1,"#0a1830"),k.fillStyle=$,k.fillRect(0,0,y,F);let z=Number.isFinite(d.pitch)?d.pitch:_("pitch",0),W=Number.isFinite(d.formant)?d.formant:_("formant",0),we=Number.isFinite(d.m1)?u(d.m1,-1,1):0,Ae=Number.isFinite(d.m2)?u(d.m2,-1,1):0;k.font='700 10px "JetBrains Mono", ui-monospace, monospace',k.textBaseline="top",k.textAlign="left",k.fillStyle="#93c5fd",k.fillText("LIVE MODULATION SCOPE",P,8),k.textAlign="right",k.fillStyle="#dbeafe",k.fillText(`PITCH ${v(z)} \xB7 FORMANT ${v(W)}`,y-L,8);let O=[82,166],j=62;for(let N=0;N<2;N++){let ie=N+1,J=C[N],Se=R[N],he=_(`m${ie}Amt`,0),oe=Math.max(.05,_(`m${ie}Rate`,.5)),ae=N===0?"#38bdf8":"#a78bfa",Fe="rgba(147,197,253,0.18)",be=O[N]-j*.5,K=O[N]+j*.5;k.fillStyle="rgba(255,255,255,0.022)",k.fillRect(P,be,D,j),k.strokeStyle="rgba(96,165,250,0.16)",k.lineWidth=1,k.strokeRect(P+.5,be+.5,D-1,j-1),k.strokeStyle="rgba(255,255,255,0.1)",k.beginPath(),k.moveTo(P,O[N]),k.lineTo(P+D,O[N]),k.stroke(),k.strokeStyle="rgba(96,165,250,0.08)";for(let re=1;re<4;re++){let H=P+D/4*re;k.beginPath(),k.moveTo(H,be),k.lineTo(H,K),k.stroke()}k.font='700 9px "JetBrains Mono", ui-monospace, monospace',k.textBaseline="top",k.textAlign="left",k.fillStyle=J===0?"rgba(147,197,253,0.55)":ae,k.fillText(`MOD ${ie} \xB7 ${s[J].toUpperCase()} \u2192 ${t[Se].toUpperCase()}`,P+6,be-14),k.textAlign="right",k.fillStyle="rgba(219,234,254,0.78)",k.fillText(`AMT ${v(he)} \xB7 ${J===3?"ENV":oe.toFixed(2)+" Hz"}`,P+D-6,be-14);let le=Math.min(1,Math.sqrt(Math.abs(he)/12))*j*.42,xe=he<0?-1:1;if(J!==0&&le>.01){k.beginPath();for(let Y=0;Y<=150;Y++){let ke=Y/150,ve;if(J===3){let Te=(ke*Math.max(1,Math.round(oe*1.8))+ne*.28)%1;ve=Math.sin(Te*Math.PI)*Math.exp(-Te*3.1)}else ve=me(J,ke*oe*1.6+ne*.34*(N===0?.8:1.05));let Ce=O[N]-xe*ve*le;Y===0?k.moveTo(P+ke*D,Ce):k.lineTo(P+ke*D,Ce)}k.save(),k.shadowColor=ae,k.shadowBlur=8+te*8,k.strokeStyle=ae,k.lineWidth=2.2,k.lineJoin="round",k.stroke(),k.restore();let re=N===0?we:Ae,H=P+ne*.18*(N+1)%1*D,pe=O[N]-xe*re*le;k.beginPath(),k.arc(H,pe,3.4+te*2.2,0,Math.PI*2),k.fillStyle="#f8fbff",k.fill(),k.strokeStyle=ae,k.lineWidth=2,k.stroke()}else k.strokeStyle=Fe,k.lineWidth=1.4,k.setLineDash([5,4]),k.beginPath(),k.moveTo(P+4,O[N]),k.lineTo(P+D-4,O[N]),k.stroke(),k.setLineDash([])}k.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',k.textBaseline="bottom",k.fillStyle="rgba(147,197,253,0.66)",k.textAlign="left",k.fillText("SINE / TRI / ENVELOPE \xB7 2 ASSIGNABLE MODS",P,F-5),k.textAlign="right",k.fillStyle=te>.05?"#7dd3fc":"rgba(147,197,253,0.55)",k.fillText(te>.05?"\u25CF LIVE":"\u25CB READY",y-L,F-5)}ge=requestAnimationFrame(Me)};return ge=requestAnimationFrame(Me),m.disconnectGui=()=>{ee=!1,cancelAnimationFrame(ge),a.removeEventListener("wam-automation",G)},m}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{nt as default};
