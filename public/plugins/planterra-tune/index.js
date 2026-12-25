var Jt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Et=Jt,Xt=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),c=Math.min(this._storageCapacity()-s,o),p=o-c;return this._copy(t,0,this.storage,s,c),this._copy(t,c,this.storage,0,p),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),c=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let p=Math.min(this._storageCapacity()-n,c),d=c-p;this._copy(this.storage,n,t,0,p),this._copy(this.storage,0,t,p,d)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,c){for(let p=0;p<c;p++)s[o+p]=t[n+p]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},Mt=Xt,Zt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*o;return t.getStorageForCapacity(c,s)}constructor(t,n,s,o,c=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=r.DefaultArrayCapacity:c=Math.max(c,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},ea=Zt;var ta=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((p,d)=>{let l=0;switch(p){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[p]=l,this._encodeEventType[p]=d,this._decodeEventType[d]=p}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:p}=t,d=this._encodeParameterId[p.id],{value:l,normalized:u}=p;this._eventBytesView.setUint16(n,d),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,u?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:p}=t,{currentBar:d,currentBarStarted:l,tempo:u,timeSigNumerator:g,timeSigDenominator:h,playing:m}=p;this._eventBytesView.setUint32(n,d),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,u),n+=8,this._eventBytesView.setUint8(n,g),n+=1,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:p}=t,{bytes:d}=p,l=0;for(;l<3;)this._eventBytesView.setUint8(n,d[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:g}=t;c=new TextEncoder().encode(g.instanceId)}else{let{data:g}=t;c=g.bytes}let p=c.length,d=this._eventSizeBytes[s];n=this._writeHeader(d+p,s,o),this._eventBytesView.setUint32(n,p),n+=4;let l=n+p;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,p).set(c),n+=p}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let p=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let d=this._decodeParameterId[o];return{type:n,time:s,data:{id:d,value:c,normalized:p}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let p=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let u=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:c,tempo:p,timeSigNumerator:d,timeSigDenominator:l,playing:u}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],c=0;for(;c<3;)o[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(o);if(c.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let d={instanceId:new TextDecoder().decode(c)};return{type:n,time:s,data:d}}else return{type:n,time:s,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,c=0;for(;c<n;){let p=t[c],d=this._encode(p),l=d.byteLength,u=0;if(s>=l)l===0?o++:u=this._rb.push(d);else break;s-=u,c++}return c-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(c),n-=s;let p=this._decode();p&&t.push(p)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},St=ta,aa=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},_e=aa,ra=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},na=ra,ia=e=>{let a=globalThis,r=(c,p)=>p===0?c:c**1.5**-p,i=(c,p)=>p===0?c:c**1.5**p,t=(c,p,d,l=0)=>r(p===0&&d===1?c:(c-p)/(d-p)||0,l),n=(c,p,d,l=0)=>p===0&&d===1?i(c,l):i(c,l)*(d-p)+p,s=(c,p,d)=>c>=p&&c<=d;class o{constructor(p,d={}){let{type:l,label:u,defaultValue:g,minValue:h,maxValue:m,discreteStep:P,exponent:x,choices:M,units:w}=d;l===void 0&&(l="float"),u===void 0&&(u=""),g===void 0&&(g=0),M===void 0&&(M=[]),l==="boolean"||l==="choice"?(P=1,h=0,M.length?m=M.length-1:m=1):(h===void 0&&(h=0),m===void 0&&(m=1),P===void 0&&(P=0),x===void 0&&(x=0),w===void 0&&(w=""));let A=`Param config error | ${p}: `;if(h>=m)throw Error(A.concat("minValue must be less than maxValue"));if(!s(g,h,m))throw Error(A.concat("defaultValue out of range"));if(P%1||P<0)throw Error(A.concat("discreteStep must be a non-negative integer"));if(P>0&&(h%1||m%1||g%1))throw Error(A.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!M.length)throw Error(A.concat("choice type parameter requires list of strings in choices"));this.id=p,this.label=u,this.type=l,this.defaultValue=g,this.minValue=h,this.maxValue=m,this.discreteStep=P,this.exponent=x,this.choices=M,this.units=w}normalize(p){return t(p,this.minValue,this.maxValue,this.exponent)}denormalize(p){return n(p,this.minValue,this.maxValue,this.exponent)}valueString(p){return this.choices?this.choices[p]:this.units!==""?`${p} ${this.units}`:`${p}`}}if(a.AudioWorkletProcessor){let c=a.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=o)}return o},sa=ia,oa=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:p}=s;this._discrete=!!p,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,c=t._tableReferences[s];if(c){let p=c.indexOf(o);p!==-1&&c.splice(p,1),c.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),c=this._tableKey,{id:p}=this.info;if(o!==c){if(t._tables[o]){let d=t._tableReferences[o];d?d.push(p):t._tableReferences[o]=[p]}else{let d=Math.abs(s);d=Math.pow(3-d,d*(d+2));let l=d===1,u=this._N,g=new Float32Array(u+1);if(l)for(let h=0;h<=u;++h)g[h]=h/u;else for(let h=0;h<=u;++h)g[h]=(h/u)**d;t._tables[o]=g,t._tableReferences[o]=[p]}this._removeTableReference(c),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let c=o-s,p=0,d=this._N-this._n;if(this._discrete||!d)p=c;else{if(d<c&&(p=Math.min(c-d,r),o-=p),o>s)if(this._inverted)for(let l=s;l<o;++l){let u=1-this._table[this._N-++this._n];this.values[l]=this._startValue+u*this._deltaValue}else for(let l=s;l<o;++l){let u=this._table[++this._n];this.values[l]=this._startValue+u*this._deltaValue}p>0&&(s=o,o+=p)}p>0&&(this.values.fill(this._endValue,s,o),this._filled+=p),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},la=oa,pa=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:c}=t;class p extends r{constructor(l){super();let{groupId:u,moduleId:g,instanceId:h,useSab:m}=l.processorOptions;if(!g)throw Error("must provide moduleId argument in processorOptions!");if(!h)throw Error("must provide instanceId argument in processorOptions!");this.groupId=u,this.moduleId=g,this.instanceId=h,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!m&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let u=0;for(;u<l.length;)this._eventQueue.push({id:0,event:l[u]}),u++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,u,g){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let h=this._getProcessingSlices(),m=0;for(;m<h.length;){let{range:P,events:x}=h[m],[M,w]=P,A=0;for(;A<x.length;)this._processEvent(x[A]),A++;this._interpolateParameterValues(M,w),this._process(M,w,l,u,g),m++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let u=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new c(u,256)})}_configureSab(){let u=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(u),this._eventReader.setParameterIds(u)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:u}})}async _onMessage(l){if(l.data.request){let{id:u,request:g,content:h}=l.data,m={id:u,response:g},P=g.split("/"),x=P[0],M=P[1];if(m.content="error",x==="get")if(M==="parameterInfo"){let{parameterIds:w}=h;w.length||(w=Object.keys(this._parameterInfo));let A={},k=0;for(;k<w.length;){let E=w[k];A[E]=this._parameterInfo[E],k++}m.content=A}else if(M==="parameterValues"){let{normalized:w,parameterIds:A}=h;m.content=this._getParameterValues(w,A)}else M==="state"?m.content=this._getState():M==="compensationDelay"&&(m.content=this.getCompensationDelay());else if(x==="set"){if(M==="parameterValues"){let{parameterValues:w}=h;this._setParameterValues(w,!0),delete m.content}else if(M==="state"){let{state:w}=h;this._setState(w),delete m.content}}else if(x==="add"){if(M==="event"){let{event:w}=h;this._eventQueue.push({id:u,event:w}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(x==="remove"){if(M==="events"){let w=this._eventQueue.map(A=>A.id);this.clearEvents(),m.content=w}}else if(x==="connect"){if(M==="events"){let{wamInstanceId:w,output:A}=h;this._connectEvents(w,A),delete m.content}}else if(x==="disconnect"){if(M==="events"){let{wamInstanceId:w,output:A}=h;this._disconnectEvents(w,A),delete m.content}}else if(x==="initialize"){if(M==="processor")this._initialize(),this._initialized=!0,delete m.content;else if(M==="eventSab"){let{mainToAudioEventSab:w,audioToMainEventSab:A}=h;this._audioToMainEventSab=A,this._mainToAudioEventSab=w;let k=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,k),this._eventReader=new s(n,this._mainToAudioEventSab,k),this._eventSabReady=!0,delete m.content}}this.port.postMessage(m)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,u){let g={};(!u||!u.length)&&(u=Object.keys(this._parameterState));let h=0;for(;h<u.length;){let m=u[h],P=this._parameterState[m];g[m]={id:m,value:l?P.normalizedValue:P.value,normalized:l},h++}return g}_setParameterValues(l,u){let g=Object.keys(l),h=0;for(;h<g.length;)this._setParameterValue(l[g[h]],u),h++}_setParameterValue(l,u){let{id:g,value:h,normalized:m}=l,P=this._parameterState[g];if(!P)return;m?P.normalizedValue=h:P.value=h;let x=this._parameterInterpolators[g];u?x.setEndValue(P.value):x.setStartValue(P.value)}_interpolateParameterValues(l,u){let g=Object.keys(this._parameterInterpolators),h=0;for(;h<g.length;)this._parameterInterpolators[g[h]].process(l,u),h++}_connectEvents(l,u){i.connectEvents(this.groupId,this.instanceId,l,u)}_disconnectEvents(l,u){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,u)}_getProcessingSlices(){let l="add/event",{currentTime:u,sampleRate:g}=a,h={};this._eventQueueRequiresSort&&(this._eventQueue.sort((w,A)=>w.event.time-A.event.time),this._eventQueueRequiresSort=!1);let m=0;for(;m<this._eventQueue.length;){let{id:w,event:A}=this._eventQueue[m],k=A.time-u,E=k>0?Math.round(k*g):0;if(E<this._samplesPerQuantum)h[E]?h[E].push(A):h[E]=[A],w?this.port.postMessage({id:w,response:l}):this._eventSabReady?this._eventWriter.write(A):this.port.postMessage({event:A}),this._eventQueue.shift(),m=-1;else break;m++}let P=[],x=Object.keys(h);x[0]!=="0"&&(x.unshift("0"),h[0]=[]);let M=x.length-1;for(m=0;m<x.length;){let w=x[m],A=parseInt(w),k=m<M?parseInt(x[m+1]):this._samplesPerQuantum;P.push({range:[A,k],events:h[w]}),m++}return P}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,u,g,h,m){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=p)),p},ca=pa,Ze=Mt(),et=St(),At=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await _e(r,Mt,a),await _e(r,St,a),await _e(r,ea,a),await _e(r,na,a),await _e(r,sa,a),await _e(r,la,a),await _e(r,ca,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,c)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||c()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=et.getStorageForEventCapacity(Ze,n),this._audioToMainEventSab=et.getStorageForEventCapacity(Ze,n),this._eventWriter=new et(Ze,this._mainToAudioEventSab,s),this._eventReader=new et(Ze,this._audioToMainEventSab,s);let o="initialize/eventSab",c=this._generateMessageId();new Promise((p,d)=>{this._pendingResponses[c]=p,this.port.postMessage({id:c,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(p=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var Y=e=>Math.max(0,Math.min(1,e)),re=(e,a,r)=>e<a?a:e>r?r:e;function Pe(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function Ae(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(i===0&&t===1)return Y(n(a));let s=(a-i)/(t-i||1);return Y(n(Number.isFinite(s)?s:0))}function tt(e,a){let r=Y(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=d=>i===0?d:Math.pow(d,Math.pow(1.5,i)),o=t===0&&n===1?s(r):s(r)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,p=o;return c>0&&(p=t+Math.round((o-t)/c)*c),re(p,t,n)}function Pt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-c)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=a.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function Rt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function st(e){let a=document.createElement("span");return a.textContent=e,a}var We=`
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
`,Ct={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},De="#FF8800",Dt="#FFB259",nt="#4ADE80";function Re(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function Wt(e,a,r,i,t){let n=Re(e,a,r,i),s=Re(e,a,r,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function da(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=Ct[e]||Ct.obsidian,o=-135+Y(t)*270,c=Re(50,50,39.6,o),p=Re(50,50,45.2,o),d=[];for(let l=0;l<=12;l++){let u=-135+270*l/12,g=l%2===0,h=Re(50,50,g?45.5:46.2,u),m=Re(50,50,g?49:48.2,u);d.push(`<line x1="${h.x.toFixed(2)}" y1="${h.y.toFixed(2)}" x2="${m.x.toFixed(2)}" y2="${m.y.toFixed(2)}" stroke="rgba(210,218,224,${g?.7:.36})" stroke-width="${g?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${De}"/>
        <stop offset="62%" stop-color="${Dt}"/>
        <stop offset="100%" stop-color="${nt}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${d.join("")}</g>
    <path d="${Wt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}" stroke="${nt}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${nt}"/>
    </g>
  `,n}var ua="riffbox-studio",ga=3,ot="kv",at=null;function zt(){return at||(at=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(ua,ga);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),at)}function bt(e){return`pluginUserPresets:${e}`}function Ot(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function $t(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,c=o,p=1;for(;r.has(c);)p+=1,c=`${o}-${p}`;r.add(c);let d=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:c,name:s,createdAt:d,values:Ot(n.values)})}return a}function Ht(e){return`riffbox:${bt(e)}`}function dt(e){try{let a=window.localStorage.getItem(Ht(e));return a?$t(JSON.parse(a)):[]}catch{return[]}}function rt(e,a){try{return window.localStorage.setItem(Ht(e),JSON.stringify(a)),!0}catch{return!1}}async function ha(e){let a=await zt();return a?new Promise(r=>{try{let i=a.transaction(ot,"readonly").objectStore(ot).get(bt(e));i.onsuccess=()=>r($t(i.result)),i.onerror=()=>r(dt(e))}catch{r(dt(e))}}):dt(e)}async function ma(e,a){let r=await zt();return r?new Promise(i=>{try{let t=r.transaction(ot,"readwrite");t.objectStore(ot).put(JSON.parse(JSON.stringify(a)),bt(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(rt(e,a)),t.onabort=()=>i(rt(e,a))}catch{i(rt(e,a))}}):rt(e,a)}var Vt=new WeakMap,qe=null,Ft=0;function ba(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=qe;return a&&!a.node?(a.node=e,Vt.set(e,a),qe=null,a):Vt.get(e)??null}function Gt(e,a){if(!e)return;let r=ba(e);r&&r.addControl(a)}function fa(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:Ot(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function wa(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=fa(r.presets),n=[],s=[],o="__custom",c=!1,p=!1,d="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let u=document.createElement("button");u.type="button",u.className="pp-wgk-preset-arrow pp-wgk-preset-prev",u.textContent="\u25C0",u.title="Previous preset",u.setAttribute("aria-label","Previous preset");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-next",g.textContent="\u25B6",g.title="Next preset",g.setAttribute("aria-label","Next preset");let h=document.createElement("span");h.className="pp-wgk-preset-pick";let m=document.createElement("select");m.className="pp-wgk-preset-select",m.setAttribute("aria-label","Preset"),m.title="Choose a factory or user preset",h.appendChild(m);let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-save",P.textContent="+ Save",P.title="Save the current knob positions as a custom preset",P.setAttribute("aria-label","Save current settings as a custom preset"),l.append(u,h,g,P);let x=document.createElement("form");x.className="pp-wgk-preset-form",x.hidden=!0;let M=document.createElement("input");M.type="text",M.className="pp-wgk-preset-input",M.maxLength=32,M.placeholder="Preset name",M.setAttribute("aria-label","New preset name"),M.autocomplete="off",M.spellcheck=!1;let w=document.createElement("button");w.type="submit",w.className="pp-wgk-preset-confirm",w.textContent="Save";let A=document.createElement("button");A.type="button",A.className="pp-wgk-preset-cancel",A.textContent="Cancel",x.append(M,w,A),a.append(l,x);let k=()=>[...t.map((_,v)=>({key:`f:${v}`,kind:"factory",name:_.name,values:_.values})),...n.map(_=>({key:`u:${_.id}`,kind:"user",name:_.name,values:_.values}))],E=()=>{let _=new Set,v=[];for(let f of s)_.has(f.paramId)||(_.add(f.paramId),v.push(f));return v},N=()=>{let _={};for(let v of E()){let f=v.getValue();Number.isFinite(f)&&(_[v.paramId]=f)}return _},F=(_,v)=>Object.prototype.hasOwnProperty.call(_,v.paramId)&&Number.isFinite(_[v.paramId])?_[v.paramId]:v.defaultValue,R=_=>{let v=E();if(v.length===0)return!1;for(let f of v){let B=f.getValue(),L=F(_.values,f);if(!Number.isFinite(B)||Math.abs(B-L)>Math.max(1e-4,Math.abs(L)*5e-4))return!1}return!0},I=()=>{let _=JSON.stringify([t.map(v=>v.name),n.map(v=>[v.id,v.name])]);if(_!==d){d=_,m.innerHTML="";let v=document.createElement("option");v.value="__custom",v.textContent="Custom",v.disabled=!0,m.appendChild(v);let f=document.createElement("optgroup");f.label="Factory Presets",t.forEach((L,G)=>{let ae=document.createElement("option");ae.value=`f:${G}`,ae.textContent=L.name,f.appendChild(ae)}),m.appendChild(f);let B=document.createElement("optgroup");if(B.label="User Saved Presets",n.length===0){let L=document.createElement("option");L.value="__none",L.textContent="No saved presets yet",L.disabled=!0,B.appendChild(L)}else n.forEach(L=>{let G=document.createElement("option");G.value=`u:${L.id}`,G.textContent=L.name,B.appendChild(G)});m.appendChild(B)}m.value=o,m.value!==o&&(m.value="__custom")},W=()=>{if(p||c)return;let v=k().find(f=>R(f));o=v?v.key:"__custom",I()},y=(_,v,f)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:_,presetKind:v,values:{...f}}}))}catch{}},C=_=>{p=!0;try{let v=new Map;for(let f of E())v.set(f.paramId,F(_.values,f));for(let f of s){let B=v.get(f.paramId);if(B!==void 0)try{f.apply(B)}catch{}}}finally{p=!1}o=_.key,I(),y(_.name,_.kind,N())},O=_=>{let v=k();if(v.length===0)return;let f=v.findIndex(G=>G.key===o),B=f<0?_>0?0:v.length-1:(f+_+v.length)%v.length;C(v[B]);let L=m.value;m.value=L};u.addEventListener("click",()=>O(-1)),g.addEventListener("click",()=>O(1)),m.addEventListener("change",()=>{let _=k().find(v=>v.key===m.value);_?C(_):I()});let H="",pe=()=>{let _=k().find(f=>f.key===o),v=`My Preset ${n.length+1}`;_&&_.name.toLowerCase()!=="init"&&(v=`${_.name} Custom`),n.some(f=>f.name.toLowerCase()===v.toLowerCase())&&(v=`My Preset ${n.length+1}`),H=v,M.value=v,x.hidden=!1,window.setTimeout(()=>{try{M.focus({preventScroll:!0}),M.select()}catch{}},0)},Q=()=>{x.hidden=!0},Ee=(_,v)=>{P.textContent=_,P.dataset.state=v?"saved":"error",window.setTimeout(()=>{c||(P.textContent="+ Save",delete P.dataset.state)},1300)},oe=async()=>{let _=M.value.trim().slice(0,32)||H||`My Preset ${n.length+1}`,v=N(),f=n.find(G=>G.name.toLowerCase()===_.toLowerCase()),B="";if(f)f.values=v,f.createdAt=Date.now(),B=`u:${f.id}`;else{Ft+=1;let G=`p${Date.now().toString(36)}${Ft.toString(36)}`;n.push({id:G,name:_,values:v,createdAt:Date.now()}),B=`u:${G}`}let L=await ma(i,n);c||(Q(),o=B,I(),Ee(L?"Saved":"Save failed",L),y(_,"user",v))};P.addEventListener("click",()=>{if(!x.hidden){Q();return}pe()}),A.addEventListener("click",()=>{Q();try{P.focus({preventScroll:!0})}catch{}}),M.addEventListener("keydown",_=>{_.key==="Escape"&&(_.preventDefault(),Q())}),x.addEventListener("submit",_=>{_.preventDefault(),oe()});let J=()=>{window.setTimeout(W,0)};e.addEventListener("pointerup",J),e.addEventListener("keyup",J),e.addEventListener("wheel",()=>window.setTimeout(W,30),{passive:!0});let me={node:null,element:l,addControl:_=>{s.push(_)}};return qe=me,I(),(async()=>{let _=await ha(i);if(c)return;n=_;let v=k();o.startsWith("u:")&&!v.some(f=>f.key===o)&&(o="__custom"),I(),W()})(),{element:l,destroy:()=>{c=!0,qe===me&&(qe=null),e.removeEventListener("pointerup",J),e.removeEventListener("keyup",J)}}}function Ut(e){Pe("pp-wgk-base",We);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let d of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${d}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let d=document.createElement("span");d.className="pp-wgk-kicker",d.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(d)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let d=st(e.subtitle);d.className="pp-wgk-subtitle",r.appendChild(d)}let o=wa(a,r,e);a.appendChild(r);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,a.appendChild(c));let p=document.createElement("div");return p.className="pp-wgk-body",a.appendChild(p),{root:a,body:p,header:r,titleEl:t,taglineEl:c,presetBar:o.element}}function jt(e=2,a={}){Pe("pp-wgk-base",We);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function qt(e){Pe("pp-wgk-base",We);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}function Kt(e=""){Pe("pp-wgk-base",We);let a=document.createElement("div");return a.className=`pp-wgk-panel${e?` ${e}`:""}`,a}var ut=0;function xa(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function ka(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function Yt(e,a,r,i={}){Pe("pp-wgk-base",We),ut+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${ut}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||De,s=i.size||70,o=i.cap||"obsidian",c=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":Dt),p=t.label||t.id,d=document.createElement("div");if(d.className="pp-wgk-knob",d.style.setProperty("--wgk-knob-size",`${s}px`),d.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let y=st(p.toUpperCase());y.className="pp-wgk-knob-label",y.title=p,d.appendChild(y)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",p);let u=Ae(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),g=da(o,n,c,ut,u);l.appendChild(g),d.appendChild(l);let h=null;i.showValue!==!1&&(h=st(""),h.className="pp-wgk-knob-value",d.appendChild(h));let m=g.querySelector(".pp-wgk-knob-arc"),P=g.querySelector(".pp-wgk-knob-arc-glow"),x=g.querySelector(".pp-wgk-knob-pointer"),M=document.createElement("span");M.className="pp-wgk-knob-aura",M.setAttribute("aria-hidden","true"),l.insertBefore(M,g),e&&Aa(e,d,l,P,m,n);let w=Number(t.minValue),A=Number(t.maxValue),k=Number(t.defaultValue),E=tt(t,Ae(t,Number.isFinite(r)?r:k)),N=()=>{let y=Ae(t,E),C=-135+y*270;if(m&&P)if(y>.004){let O=Wt(50,50,41.5,-135,C);m.setAttribute("d",O),P.setAttribute("d",O),m.style.opacity="1",P.style.opacity="0.7"}else m.setAttribute("d",""),P.setAttribute("d","");x&&x.setAttribute("transform",`rotate(${C.toFixed(2)} 50 50)`),h&&(h.textContent=Pt(t,E)),l.setAttribute("aria-valuemin",String(w)),l.setAttribute("aria-valuemax",String(A)),l.setAttribute("aria-valuenow",String(E)),l.setAttribute("aria-valuetext",Pt(t,E))},F=(y,C=!1)=>{if(!Number.isFinite(y))return;let O=tt(t,Ae(t,y));if(!C&&Math.abs(O-E)<1e-12){N();return}E=O,N(),C&&(i.onInput?i.onInput(E):Rt(e,t.id,E),ka(d,t.id,E))},R=(y,C=!1)=>F(tt(t,Y(y)),C),I=null;l.addEventListener("pointerdown",y=>{if(!(y.button!==void 0&&y.button!==0)){I={pointerId:y.pointerId,startY:y.clientY,startNorm:Ae(t,E)};try{l.setPointerCapture(y.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),y.preventDefault()}}),l.addEventListener("pointermove",y=>{if(!I||I.pointerId!==y.pointerId)return;let C=y.shiftKey?480:150;R(I.startNorm+(I.startY-y.clientY)/C,!0)});let W=y=>{!I||y&&I.pointerId!==y.pointerId||(I=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",W),l.addEventListener("pointercancel",W),l.addEventListener("lostpointercapture",W),l.addEventListener("wheel",y=>{y.preventDefault();let C=Ae(t,E),O=(y.deltaY<0?1:-1)*(y.shiftKey?.008:.025);R(C+O,!0)},{passive:!1}),l.addEventListener("dblclick",()=>F(k,!0)),l.addEventListener("keydown",y=>{let C=Ae(t,E);if(y.key==="ArrowUp"||y.key==="ArrowRight")C+=y.shiftKey?.1:.02;else if(y.key==="ArrowDown"||y.key==="ArrowLeft")C-=y.shiftKey?.1:.02;else if(y.key==="PageUp")C+=.1;else if(y.key==="PageDown")C-=.1;else if(y.key==="Home")C=0;else if(y.key==="End")C=1;else return;y.preventDefault(),R(C,!0)}),e&&Gt(e,{paramId:t.id,getValue:()=>E,apply:y=>F(y,!0),defaultValue:k}),xa(d,t.id,y=>F(y,!1)),N(),{el:d,info:t,getValue:()=>E,setValue:F,setFromCode:y=>{Number.isFinite(y)&&(E=tt(t,Ae(t,y)),N())}}}function lt(e,a,r={}){Pe("pp-wgk-base",We);let i=r.accent||De,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let s=[],o=re(Math.round(a),0,Math.max(0,e.length-1)),c=re(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),p=()=>{s.forEach((l,u)=>{let g=u===o;l.setAttribute("aria-pressed",String(g)),l.style.borderColor=g?i:"",l.style.background=g?r.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",l.style.color=g?r.variant==="push"?"":"#ffffff":"",l.style.boxShadow=g&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,u)=>{let g=document.createElement("button");g.type="button",g.className="pp-wgk-btn",g.title=l,g.setAttribute("aria-label",l);let h=st(l);h.style.display="block",h.style.overflow="hidden",h.style.textOverflow="ellipsis",h.style.whiteSpace="nowrap",g.appendChild(h),g.addEventListener("click",()=>{o!==u&&(o=u,p(),r.onChange&&r.onChange(o))}),s.push(g),t.appendChild(g)});let d=(l,u=!1)=>{let g=re(Math.round(l),0,Math.max(0,e.length-1));if(g===o){p();return}o=g,p(),u&&r.onChange&&r.onChange(o)};if(r.node&&r.paramId){let l=r.paramId;Gt(r.node,{paramId:l,getValue:()=>o,apply:u=>{let g=re(Math.round(u),0,Math.max(0,e.length-1));d(g,!0),Rt(r.node,l,g)},defaultValue:c})}return p(),{el:t,getIndex:()=>o,setIndex:d}}var Le=32,se=64,It=new WeakMap;function va(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function Nt(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?re(i,a,r):a}function Bt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(Le),wave:new Float32Array(se),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function ya(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function _a(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of s){let p=Number(i[c]);Number.isFinite(p)&&p>=0&&(t=Math.max(t,Math.min(1.5,p)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of o){let p=Number(i[c]);Number.isFinite(p)&&p>=0&&(n=Math.max(n,Math.min(1.5,p)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=Nt(t),e.meterPeak=Nt(n)}function Ea(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?re((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,ya(e),_a(e,a);let t=0,n=0,s=0,o=0,c=0,p=e.analyser;if(p)try{if(e.timeFloat){p.getFloatTimeDomainData(e.timeFloat);let x=e.timeFloat,M=0,w=0;for(let k=0;k<x.length;k++){let E=x[k];M+=E*E;let N=E<0?-E:E;N>w&&(w=N)}t=Math.sqrt(M/Math.max(1,x.length)),n=w;let A=Math.max(1,Math.floor(x.length/se));for(let k=0;k<se;k++)r.wave[k]=re(x[Math.min(x.length-1,k*A)]||0,-1,1)}else if(e.timeBytes){p.getByteTimeDomainData(e.timeBytes);let x=e.timeBytes,M=0,w=0;for(let k=0;k<x.length;k++){let E=(x[k]-128)/128;M+=E*E;let N=E<0?-E:E;N>w&&(w=N)}t=Math.sqrt(M/Math.max(1,x.length)),n=w;let A=Math.max(1,Math.floor(x.length/se));for(let k=0;k<se;k++)r.wave[k]=re(((x[Math.min(x.length-1,k*A)]||128)-128)/128,-1,1)}if(e.freq){p.getByteFrequencyData(e.freq);let x=e.freq.length,M=Math.max(2,Math.floor(x*.06)),w=Math.max(M+1,Math.floor(x*.28)),A=Math.max(w+1,Math.floor(x*.82)),k=(E,N)=>{let F=0,R=Math.min(x,N);for(let I=E;I<R;I++)F+=e.freq[I];return R>E?F/(R-E)/255:0};s=k(1,M),o=k(M,w),c=k(w,A);for(let E=0;E<Le;E++){let N=E/Le,F=(E+1)/Le,R=Math.max(1,Math.floor(1+Math.pow(N,1.8)*(x-2))),I=Math.max(R+1,Math.floor(1+Math.pow(F,1.8)*(x-2))),W=0;for(let y=R;y<Math.min(x,I);y++)W=Math.max(W,e.freq[y]);r.spectrum[E]=Math.pow(W/255,.82)}}}catch{}let d=Y(Math.max(t*2.8,e.meterLevel));n=Y(Math.max(n*1.35,e.meterPeak,d*.82));let l=d>.014||n>.03;if(!p)for(let x=0;x<Le;x++){let M=l?n*Math.pow(1-x/Le,.8)*(.55+.45*Math.sin(a*.004+x*.7)):0;r.spectrum[x]+=(Math.max(0,M)-r.spectrum[x])*.25}let u=re(i*28,.05,.7),g=re(i*6.5,.02,.25);r.level+=(d-r.level)*(d>r.level?u:g),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(Y(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(Y(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(Y(c*1.35)-r.high)*(c>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(d-e.slowLevel)*(d>e.slowLevel?.12:.045);let h=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let m=Y(Math.max(h*2.2,(n-e.slowLevel*.55)*1.15));r.transient=m,m>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,m*1.15)),e.springVel+=m*6.5),e.kick*=Math.exp(-i*4.8);let P=l?r.level*.55+r.peak*.65:0;return e.springVel+=(P-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=Y(Math.max(e.kick,e.spring*.55)),r}function Ma(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=Bt(e);return r.triedAnalyser=!0,r}let a=It.get(e);return a||(a=Bt(e),It.set(e,a)),a}function Lt(e){let a=Ma(e);return Ea(a,va())}var je=[],Sa=new WeakMap,Tt=new WeakMap,ht=new WeakMap,Ke=0,it=0;function Aa(e,a,r,i,t,n){je.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),Ia()}function Pa(e){let a=(e||De).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function gt(e,a){let[r,i,t]=Pa(e);return`rgba(${r},${i},${t},${Y(a).toFixed(3)})`}function Ca(e,a){if(!e||Tt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(se),new Float32Array(se),new Float32Array(se)],deadFrames:0};a.overlayList.push(n),Tt.set(e,n)}function Va(e,a,r,i){let t=ht.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},ht.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>Ca(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function Fa(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let c=r/1e3,p=a.level,d=a.peak,l=Math.min(1.4,a.spring),u=Y(p*.62+l*.48+d*.18),g=De;e.trails.pop();let h=new Float32Array(se);for(let k=0;k<se;k++){let E=a.wave[k]||0,N=Math.sin(c*2.2+k*.36)*.14+Math.sin(c*3.7+k*.91)*.05;h[k]=E*(.35+d*.9+l*.35)+N*(a.active?.25:.55)}e.trails.unshift(h),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let m=o*.58,P=o*(.04+Math.min(.14,u*.1+d*.055));for(let k=e.trails.length-1;k>=0;k--){let E=e.trails[k],N=(.1+u*.32)*(1-k*.3);n.beginPath();for(let F=0;F<se;F++){let R=F/(se-1)*s,I=m+E[F]*P;F===0?n.moveTo(R,I):n.lineTo(R,I)}n.strokeStyle=gt(g,N),n.lineWidth=Math.max(.7,(.8+u*1.35)*(1-k*.2)*(s/480)),n.lineJoin="round",n.shadowColor=g,n.shadowBlur=4+d*8+l*5,n.stroke()}let x=Le,M=Math.max(1,s*.0035),w=Math.max(1.2,(s-M*(x-1))/x-M),A=o*(.06+Math.min(.2,u*.15+l*.06));for(let k=0;k<x;k++){let E=a.spectrum[k]||0;!a.active&&E<.01&&(E=.05+.05*Math.max(0,Math.sin(c*2.4+k*.55)));let N=Math.pow(Y(E),.85)*(.35+u*.75),F=Math.max(1,N*A),R=k*(w+M),I=n.createLinearGradient(0,o,0,o-F);I.addColorStop(0,gt(De,.08+u*.18)),I.addColorStop(.65,gt(nt,.2+u*.3)),I.addColorStop(1,`rgba(74,222,128,${(.16+u*.42).toFixed(3)})`),n.fillStyle=I,n.shadowColor=g,n.shadowBlur=2+d*5,n.fillRect(R,o-F,w,F)}n.restore()}function mt(e){Ke=0;let a=!1;for(let r=je.length-1;r>=0;r--){let i=je[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&je.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&Va(t,i.node,i.accent,e);let n=Lt(i.node),s=Y(n.level*.52+n.peak*.42+n.kick*.55),o=re(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=re(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}je.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=ht.get(i);if(!t)return;let n=Lt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,Fa(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=Sa.get(s);if(!o)continue;let c=Number(s.dataset.ppSet||"0");e-c>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",Y(n.level*.5+n.kick*.7).toFixed(3))}}),a?(it=0,Ke=requestAnimationFrame(mt)):(it+=1,it<40&&(Ke=requestAnimationFrame(mt)))}function Ia(){typeof requestAnimationFrame=="function"&&(Ke||(it=0,Ke=requestAnimationFrame(mt)))}var Ye="#fb923c",ft="#38bdf8",Qt={identifier:"com.riffbox.wam.planterra-tune",name:"PocketProd Planterra Tune",vendor:"PocketProd.",description:"Classic fast hard-tune vocal pitch corrector with LED pitch graph, Flex-Tune and throat length.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","pitch","tune","vocal","autotune","correction"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Na=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=6.283185307179586,s=4096,o=s-1,c=16384,p=c-1,d=480,l=1024,u=[500,1300,2500,3500],g=[1,.8,.6,.45],h=[0,2,4,5,7,9,11],m=[0,2,3,5,7,8,10],P=[0,2,4,7,9];class x extends i{constructor(w){super(w),this._blocks=0,this._anW=0,this._lastDetect=-128}_generateWamParameterInfo(){return{key:new t("key",{type:"choice",label:"Key",defaultValue:0,minValue:0,maxValue:11,choices:["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"]}),scale:new t("scale",{type:"choice",label:"Scale",defaultValue:2,minValue:0,maxValue:3,choices:["Chromatic","Major","Minor","Pentatonic"]}),retune:new t("retune",{type:"float",label:"Retune Speed",defaultValue:0,minValue:0,maxValue:100,units:"ms"}),flexTune:new t("flexTune",{type:"float",label:"Flex-Tune",defaultValue:.3,minValue:0,maxValue:1,units:""}),vibrato:new t("vibrato",{type:"float",label:"Natural Vibrato",defaultValue:.25,minValue:0,maxValue:1,units:""}),throat:new t("throat",{type:"float",label:"Throat Length",defaultValue:0,minValue:-6,maxValue:6,units:"st"}),tracking:new t("tracking",{type:"choice",label:"Tracking",defaultValue:0,minValue:0,maxValue:1,choices:["Classic","Modern"]})}}_initialize(){super._initialize();let w=a.sampleRate||48e3;this._sr=w,this._an=new Float32Array(s),this._anW=0,this._lastDetect=-128,this._frame=new Float32Array(d+l),this._diff=new Float32Array(l+2),this._cmnd=new Float32Array(l+2),this._detMidi=0,this._targetMidi=0,this._conf=0,this._active=!1,this._smoothMidi=60,this._hasPitch=!1,this._hold=0,this._ratio=1,this._targetRatio=1,this._winMin=Math.max(96,Math.round(w*.004)),this._winMax=Math.min(4096,Math.max(this._winMin+64,Math.round(w*.0427))),this._win=Math.min(this._winMax,Math.max(this._winMin,1024)),this._winTarget=this._win,this._dryBlend=1,this._dryTarget=1,this._phase=0,this._dlL=new Float32Array(c),this._dlR=new Float32Array(c),this._dlW=0,this._fIc1L=new Float32Array(4),this._fIc2L=new Float32Array(4),this._fIc1R=new Float32Array(4),this._fIc2R=new Float32Array(4),this._blocks=0}_quantize(w,A,k){let E=(Math.round(k)%4+4)%4,N=(Math.round(A)%12+12)%12;if(E===0)return Math.round(w);let F=E===1?h:E===2?m:P,R=Math.floor((w-N)/12),I=w,W=1/0;for(let y=R-1;y<=R+1;y++)for(let C=0;C<F.length;C++){let O=N+F[C]+y*12,H=Math.abs(O-w);H<W-1e-9&&(W=H,I=O)}return Math.round(I)}_detect(w){let A=Math.max(8,Math.floor(w/1100)),k=Math.min(l-2,Math.max(A+12,Math.floor(w/65))),E=d+k,N=this._anW-E,F=this._frame,R=this._an;for(let f=0;f<E;f++)F[f]=R[N+f&o];let I=0;for(let f=0;f<d;f++){let B=F[f];I+=B*B}if(Math.sqrt(I/d)<.004){this._conf=0,this._active=!1;return}let y=this._diff;y[0]=0;for(let f=1;f<=k;f++){let B=0;for(let L=0;L<d;L++){let G=F[L]-F[L+f];B+=G*G}y[f]=B}let C=this._cmnd;C[0]=1;let O=0;for(let f=1;f<=k;f++)O+=y[f],C[f]=O>1e-12?y[f]*f/O:1;let H=-1;for(let f=A;f<k;f++)if(C[f]<.2&&C[f]<=C[f-1]&&C[f]<=C[f+1]){H=f;break}if(H<0){let f=1;for(let B=A;B<k;B++)C[B]<f&&(f=C[B],H=B)}if(H<1){this._conf=0,this._active=!1;return}let pe=C[H-1],Q=C[H],Ee=C[H+1],oe=pe-2*Q+Ee,J=0;Math.abs(oe)>1e-9&&(J=.5*(pe-Ee)/oe),J=Math.max(-.5,Math.min(.5,J));let me=H+J,be=Math.max(0,Math.min(1,1-Q)),_=w/Math.max(1e-6,me);if(!Number.isFinite(_)||_<45||_>1500){this._conf=0,this._active=!1;return}let v=69+12*Math.log2(_/440);if(!Number.isFinite(v)||v<28||v>100){this._conf=0,this._active=!1;return}this._conf=be,this._detMidi=v,this._active=be>.2,this._active&&(this._hasPitch?this._smoothMidi+=(v-this._smoothMidi)*.3:(this._smoothMidi=v,this._hasPitch=!0))}_process(w,A,k,E){let N=k[0],F=E[0];if(!F||F.length===0)return;let R=a.sampleRate||48e3,I=this._parameterInterpolators,W=b=>I[b].values[w],y=Math.round(W("key")),C=Math.round(W("scale")),O=W("retune"),H=Math.max(0,Math.min(1,W("flexTune"))),pe=Math.max(0,Math.min(1,W("vibrato"))),Q=Math.max(-6,Math.min(6,W("throat"))),Ee=W("tracking")>=.5,oe=!!(N&&N.length>0),J=oe?N.length:0,me=Math.min(2,F.length);if(this._anW-this._lastDetect>=128)if(this._lastDetect=this._anW,this._detect(R),this._active){this._hold=0;let b=this._quantize(this._smoothMidi,y,C),j=440*Math.pow(2,(this._smoothMidi-69)/12),ce=440*Math.pow(2,(this._detMidi-69)/12),S=440*Math.pow(2,(b-69)/12),T=1-H*.8,z=Math.pow(S/j,T)*Math.pow(ce/j,pe);Number.isFinite(z)||(z=1),this._targetRatio=Math.max(.25,Math.min(4,z)),this._targetMidi=b;let U=R/Math.max(45,j);this._winTarget=Math.max(this._winMin,Math.min(this._winMax,Math.round(U*2))),this._dryTarget=0}else this._hold++,this._hold>16&&(this._targetRatio=1,this._dryTarget=1,this._hold>80&&(this._hasPitch=!1));let be=Math.max(0,O),_=be<.5?1:1-Math.exp(-1/(be/1e3*.35*R));Ee&&this._active&&(_*=.35+.65*this._conf);let v=1-Math.exp(-1/(.004*R)),f=Math.abs(Q)>.05,B=f?.5+Math.min(.22,Math.abs(Q)/50):0,L=null;if(f){let b=Math.pow(2,Q/12);L=new Array(12);for(let j=0;j<4;j++){let ce=Math.min(R*.42,u[j]*b),S=Math.tan(Math.PI*ce/R),z=1/(1+S*(S+.32));L[j*3]=z,L[j*3+1]=S*z,L[j*3+2]=S*S*z}}let G=this._an,ae=this._dlL,fe=this._dlR,Ce=this._fIc1L,Me=this._fIc2L,Se=this._fIc1R,Ve=this._fIc2R,le=this._dlW,Te=this._anW,X=this._phase,Fe=this._ratio,Z=this._win,we=this._dryBlend,ze=this._targetRatio,Qe=this._winTarget,Ie=this._dryTarget;for(let b=w;b<A;b++){let j=oe?N[0][b]:0,ce=oe&&J>1?N[1][b]:j;G[Te&o]=(j+ce)*.5,Te++,ae[le&p]=j,fe[le&p]=ce,Fe+=(ze-Fe)*_,Z+=(Qe-Z)*6e-4,we+=(Ie-we)*v,X+=(1-Fe)/Z,X>=1?X-=Math.floor(X):X<0&&(X+=1+Math.floor(-X));let S=X,T=X+.5;T>=1&&(T-=1);let z=S*Z,U=T*Z,ee=.5-.5*Math.cos(n*S),Je=1-ee,q=Math.floor(le-z),K=le-z-q,de=Math.floor(le-U),ue=le-U-de,xe=ae[q&p],ge=ae[q+1&p],he=fe[q&p],Oe=fe[q+1&p],$e=ae[de&p],He=ae[de+1&p],ke=fe[de&p],ve=fe[de+1&p],ne=ee*(xe+(ge-xe)*K)+Je*($e+(He-$e)*ue),Ne=ee*(he+(Oe-he)*K)+Je*(ke+(ve-ke)*ue),ye=ne,Be=Ne;if(L){let te=0,ie=0;for(let $=0;$<4;$++){let vt=L[$*3],Xe=L[$*3+1],yt=L[$*3+2],_t=g[$]*.32,Ge=ne-Me[$],Ue=vt*Ce[$]+Xe*Ge,ct=Me[$]+Xe*Ce[$]+yt*Ge;Ce[$]=2*Ue-Ce[$],Me[$]=2*ct-Me[$],te+=Ue*_t,Ge=Ne-Ve[$],Ue=vt*Se[$]+Xe*Ge,ct=Ve[$]+Xe*Se[$]+yt*Ge,Se[$]=2*Ue-Se[$],Ve[$]=2*ct-Ve[$],ie+=Ue*_t}ye=ne*(1-B)+(ne*.4+te*1.15)*B,Be=Ne*(1-B)+(Ne*.4+ie*1.15)*B}let V=ye*(1-we)+j*we,D=Be*(1-we)+ce*we;Number.isFinite(V)||(V=0),Number.isFinite(D)||(D=0),V=Math.max(-1.2,Math.min(1.2,V)),D=Math.max(-1.2,Math.min(1.2,D)),me>0&&(F[0][b]=V),me>1&&(F[1][b]=D),le++}if(this._anW=Te,this._dlW=le,this._phase=X,this._ratio=Fe,this._win=Z,this._dryBlend=we,this._blocks++,this._blocks>=8){this._blocks=0;try{this.port.postMessage({__ppMeter:{midi:this._detMidi,targetMidi:this._targetMidi,conf:this._conf,corr:this._ratio,active:this._active?1:0}})}catch{}}}}if(!r.PocketProdPlanterraTuneProcessor){r.PocketProdPlanterraTuneProcessor=x;try{a.registerProcessor(e,x)}catch(M){console.warn(M)}}return x},pt=class extends At{static async addModules(a,r){await super.addModules(a,r),await _e(a.audioWorklet,Na,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={midi:0,targetMidi:0,conf:0,corr:1,active:0},this.port.addEventListener("message",r=>{let i=r.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},xt=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];var Ba=[null,[0,2,4,5,7,9,11],[0,2,3,5,7,8,10],[0,2,4,7,9]];function wt(e){let a=Math.round(e),r=(a%12+12)%12;return`${xt[r]}${Math.floor(a/12)-1}`}var kt=class extends Et{constructor(a,r){super(a,r),Object.assign(this._descriptor,Qt)}async createAudioNode(){await pt.addModules(this.audioContext,this.moduleId);let a=new pt(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},i={};try{let[S,T]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=S||{},i=T||{}}catch(S){console.warn("Planterra Tune GUI could not read parameters",S)}let t=new Map;for(let S of Object.values(r)){if(!S||typeof S!="object")continue;let T=typeof S.id=="string"&&S.id?S.id:"";T&&t.set(T,{...S,id:T})}let n=S=>{let T=i[S]?.value;return Number.isFinite(T)?T:t.get(S)?.defaultValue??0},s=(S,T)=>{t.get(S)&&Promise.resolve(a.setParameterValues({[S]:{id:S,value:T,normalized:!1}})).catch(()=>{})},o=Math.round(n("key")),c=Math.round(n("scale")),p=Math.round(n("tracking")),d=["Chromatic","Major","Minor","Pentatonic"],l=["Classic","Modern"];Pe("pp-planterra-gui-css",`
      .pp-pl-navy { --wgk-ink:#e8f1ff; --wgk-ink-soft:#9fb4d4; --wgk-line:rgba(56,189,248,0.25); --wgk-inset:rgba(0,0,0,0.28); --wgk-value-bg:rgba(2,7,16,0.8); }
      .pp-pl-display { display:flex; flex-direction:column; gap:8px; min-width:0; padding:9px; border-radius:12px; }
      .pp-pl-digits { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:5px; min-width:0; }
      .pp-pl-digit { display:flex; flex-direction:column; gap:2px; min-width:0; padding:5px 6px 6px; border-radius:7px; border:1px solid rgba(56,189,248,0.22); background:linear-gradient(180deg, rgba(4,12,24,0.95), rgba(2,6,13,0.98)); box-shadow:inset 0 2px 6px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.07); overflow:hidden; }
      .pp-pl-digit-label { font-size:7px; font-weight:700; letter-spacing:0.18em; color:#6f8cae; text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pp-pl-digit-value { font-family:"JetBrains Mono",ui-monospace,monospace; font-size:17px; font-weight:700; letter-spacing:0.04em; line-height:1.15; color:#fdba74; text-shadow:0 0 10px rgba(251,146,60,0.55); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pp-pl-digit--blue .pp-pl-digit-value { color:#7dd3fc; text-shadow:0 0 10px rgba(56,189,248,0.6); }
      .pp-pl-live { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:3px 8px; min-width:0; padding:4px 6px; border-radius:7px; border:1px solid rgba(56,189,248,0.14); background:rgba(2,8,18,0.55); font-family:"JetBrains Mono",ui-monospace,monospace; font-size:8.5px; font-weight:700; }
      .pp-pl-live-left { display:flex; flex-wrap:wrap; align-items:center; gap:3px 6px; min-width:0; }
      .pp-pl-live-label { font-size:7px; letter-spacing:0.14em; color:#6f8cae; }
      .pp-pl-det { color:#7dd3fc; text-shadow:0 0 8px rgba(56,189,248,0.55); }
      .pp-pl-tgt { color:#fdba74; text-shadow:0 0 8px rgba(251,146,60,0.55); }
      .pp-pl-live-arrow { color:#5f7796; }
      .pp-pl-leds { display:flex; flex-wrap:wrap; align-items:center; gap:4px 7px; }
      .pp-pl-led { display:inline-flex; align-items:center; gap:3px; font-size:7px; letter-spacing:0.1em; color:#86a0bf; }
      .pp-pl-led i { display:inline-block; width:7px; height:7px; border-radius:50%; background:#1e3a52; box-shadow:inset 0 1px 2px rgba(0,0,0,0.7); }
      .pp-pl-led.is-voice i { background:#38bdf8; box-shadow:0 0 8px #38bdf8; }
      .pp-pl-led.is-tune i { background:#fb923c; box-shadow:0 0 8px #fb923c; }
      .pp-pl-graph { display:block; width:100%; height:auto; border-radius:8px; border:1px solid rgba(56,189,248,0.22); background:#081326; box-shadow:inset 0 2px 8px rgba(0,0,0,0.7); }
      .pp-pl-choice-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:8px; min-width:0; }
      .pp-pl-mini-label { margin-bottom:3px; font-size:8px; font-weight:700; letter-spacing:0.15em; text-transform:uppercase; color:#9fb4d4; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      @media (max-width: 330px) { .pp-pl-choice-grid { grid-template-columns:minmax(0,1fr); } .pp-pl-digits { grid-template-columns:repeat(3,minmax(0,1fr)); } }
    `);let u=Ut({title:"Planterra Tune",subtitle:"CLASSIC HARD TUNE",tagline:"Instant scale snap with amber target tracking, blue voice tracking and tactile metallic controls.",variant:"silver",accent:Ye,presetId:Qt.identifier,presets:[{name:"Hard Melodic Trap (0ms)",values:{key:0,scale:2,retune:0,flexTune:.04,vibrato:0,throat:0,tracking:0}},{name:"Natural Emo Rap",values:{key:0,scale:2,retune:32,flexTune:.55,vibrato:.42,throat:0,tracking:1}},{name:"Clean Pop Polish",values:{key:0,scale:1,retune:12,flexTune:.32,vibrato:.25,throat:.5,tracking:1}},{name:"Classic Hard Tune",values:{key:0,scale:2,retune:0,flexTune:.1,vibrato:.05,throat:-1,tracking:0}},{name:"Drill Snap Tune",values:{key:0,scale:2,retune:0,flexTune:.02,vibrato:0,throat:-3,tracking:0}},{name:"Modern Pop Tune",values:{key:0,scale:1,retune:8,flexTune:.25,vibrato:.2,throat:.8,tracking:1}},{name:"Rage Hard Tune",values:{key:0,scale:2,retune:0,flexTune:0,vibrato:0,throat:2,tracking:0}},{name:"RnB Flex Lead",values:{key:0,scale:2,retune:22,flexTune:.48,vibrato:.5,throat:1,tracking:1}}]}),g=u.root;g.style.minWidth="0";let h=Kt("pp-wgk-panel--navy pp-pl-navy pp-pl-display"),m=document.createElement("div");m.className="pp-pl-digits";let P=document.createElement("div");P.className="pp-pl-digit";let x=document.createElement("span");x.className="pp-pl-digit-label",x.textContent="KEY";let M=document.createElement("span");M.className="pp-pl-digit-value",P.append(x,M);let w=document.createElement("div");w.className="pp-pl-digit pp-pl-digit--blue";let A=document.createElement("span");A.className="pp-pl-digit-label",A.textContent="SCALE";let k=document.createElement("span");k.className="pp-pl-digit-value",w.append(A,k);let E=document.createElement("div");E.className="pp-pl-digit";let N=document.createElement("span");N.className="pp-pl-digit-label",N.textContent="TRACK";let F=document.createElement("span");F.className="pp-pl-digit-value",E.append(N,F),m.append(P,w,E);let R=document.createElement("div");R.className="pp-pl-live";let I=document.createElement("div");I.className="pp-pl-live-left";let W=document.createElement("span");W.className="pp-pl-live-label",W.textContent="DETECTED";let y=document.createElement("span");y.className="pp-pl-det",y.textContent="--";let C=document.createElement("span");C.className="pp-pl-live-arrow",C.textContent="\u203A";let O=document.createElement("span");O.className="pp-pl-live-label",O.textContent="TARGET";let H=document.createElement("span");H.className="pp-pl-tgt",H.textContent="--",I.append(W,y,C,O,H);let pe=document.createElement("div");pe.className="pp-pl-leds";let Q=document.createElement("span");Q.className="pp-pl-led";let Ee=document.createElement("i"),oe=document.createElement("span");oe.textContent="VOICE",Q.append(Ee,oe);let J=document.createElement("span");J.className="pp-pl-led";let me=document.createElement("i"),be=document.createElement("span");be.textContent="IN TUNE",J.append(me,be),pe.append(Q,J),R.append(I,pe);let _=document.createElement("canvas");_.width=560,_.height=190,_.className="pp-pl-graph",_.setAttribute("aria-label","LED pitch tracking graph with amber target and blue detected traces"),h.append(m,R,_),u.body.appendChild(h);let v=()=>{M.textContent=xt[(o%12+12)%12],k.textContent=(d[c]||d[0]).toUpperCase(),F.textContent=(l[p]||l[0]).toUpperCase()},f=document.createElement("div");f.className="pp-pl-navy pp-pl-choice-grid",f.style.padding="8px",f.style.borderRadius="12px",f.style.background="linear-gradient(180deg, #142238, #071120)",f.style.border="1px solid rgba(56,189,248,0.25)";let B=document.createElement("div");B.style.gridColumn="1 / -1",B.style.minWidth="0";let L=document.createElement("div");L.className="pp-pl-mini-label",L.textContent="KEY";let G=lt(xt,o,{variant:"key",columns:6,accent:Ye,ariaLabel:"Key",node:a,paramId:"key",defaultIndex:0,onChange:S=>{o=S,s("key",o),v()}});B.append(L,G.el);let ae=document.createElement("div");ae.style.minWidth="0";let fe=document.createElement("div");fe.className="pp-pl-mini-label",fe.textContent="SCALE";let Ce=lt(d,c,{variant:"pill",columns:2,accent:Ye,ariaLabel:"Scale",node:a,paramId:"scale",defaultIndex:2,onChange:S=>{c=S,s("scale",S),v()}});ae.append(fe,Ce.el);let Me=document.createElement("div");Me.style.minWidth="0";let Se=document.createElement("div");Se.className="pp-pl-mini-label",Se.textContent="TRACKING";let Ve=lt(l,p,{variant:"pill",columns:1,accent:ft,ariaLabel:"Tracking",node:a,paramId:"tracking",defaultIndex:0,onChange:S=>{p=S,s("tracking",S),v()}});Me.append(Se,Ve.el),f.append(B,ae,Me),u.body.appendChild(f),u.body.appendChild(qt("Tactile Controls"));let le=jt(2,{narrowCols:1,gap:"12px 8px"}),Te=new Map,X=(S,T)=>{let z=t.get(S);if(!z)return;let U=Yt(a,z,n(S),{size:82,cap:"aluminum",pointerColor:"#1c2533",...T});Te.set(S,U),le.appendChild(U.el)};X("retune",{accent:Ye,format:S=>S<.5?"Hard \xB7 0 ms":`${Math.round(S)} ms`}),X("flexTune",{accent:ft,format:S=>`${Math.round(S*100)}%`}),X("vibrato",{accent:ft,format:S=>`${Math.round(S*100)}%`}),X("throat",{accent:Ye,format:S=>`${S>=0?"+":""}${S.toFixed(1)} st`}),u.body.appendChild(le),v();let Fe=S=>{let T=S&&S.detail&&S.detail.data;if(!T||!T.id)return;let z=t.get(T.id);if(!z)return;let U=Number(T.value);if(!Number.isFinite(U))return;T.normalized&&(U=z.minValue+U*(z.maxValue-z.minValue));let ee=Te.get(T.id);if(ee){ee.setFromCode(U);return}T.id==="key"?(o=(Math.round(U)%12+12)%12,G.setIndex(o),v()):T.id==="scale"?(c=Math.max(0,Math.min(3,Math.round(U))),Ce.setIndex(c),v()):T.id==="tracking"&&(p=Math.max(0,Math.min(1,Math.round(U))),Ve.setIndex(p),v())};a.addEventListener("wam-automation",Fe);let Z=[],we=168,ze=0,Qe=!0,Ie=60,b=_.getContext("2d"),j=S=>{let T=Ba[(c%4+4)%4];if(!T)return!0;let z=((Math.round(S)-o)%12+12)%12;return T.includes(z)},ce=()=>{if(!Qe)return;let S=typeof a.getMeterState=="function"?a.getMeterState():{midi:0,targetMidi:0,conf:0,corr:1,active:0},T=Number(S.conf)||0,z=!!S.active&&T>.15,U=Number(S.midi)||0,ee=Number(S.targetMidi)||0;Z.push({midi:U,target:ee,active:z}),Z.length>we&&Z.shift(),z&&ee>0&&(Ie+=(ee-Ie)*.25),y.textContent=z?wt(U):"--",H.textContent=z&&ee>0?wt(ee):"--",Q.classList.toggle("is-voice",z);let Je=z&&ee>0&&Math.abs(U-ee)<.35;if(J.classList.toggle("is-tune",Je),b){let q=_.width,K=_.height;b.clearRect(0,0,q,K);let de=b.createLinearGradient(0,0,0,K);de.addColorStop(0,"#0b1a31"),de.addColorStop(.5,"#071224"),de.addColorStop(1,"#040b18"),b.fillStyle=de,b.fillRect(0,0,q,K),b.strokeStyle="rgba(125,211,252,0.035)",b.lineWidth=1,b.beginPath();for(let V=1.5;V<K;V+=3)b.moveTo(0,V),b.lineTo(q,V);b.stroke();let ue=34,xe=12,ge=8,he=9,Oe=Ie-6.5,$e=Ie+6.5,He=(V,D)=>ue+V/Math.max(1,D-1)*(q-ue-xe),ke=V=>ge+(1-(V-Oe)/($e-Oe))*(K-ge-he);b.font='700 9px "JetBrains Mono", ui-monospace, monospace',b.textBaseline="middle";for(let V=Math.ceil(Oe);V<=Math.floor($e);V++){let D=Math.round(ke(V))+.5,te=j(V);b.strokeStyle=te?"rgba(251,146,60,0.16)":"rgba(148,163,184,0.07)",b.beginPath(),b.moveTo(ue,D),b.lineTo(q-xe,D),b.stroke();let ie=(V%12+12)%12===0;te&&(ie||V===Math.round(Ie))&&(b.fillStyle=ie?"rgba(203,213,225,0.85)":"rgba(253,186,116,0.9)",b.fillText(wt(V),4,D))}for(let V=0;V<=8;V++){let D=ue+(q-ue-xe)*V/8;b.strokeStyle="rgba(56,189,248,0.055)",b.beginPath(),b.moveTo(D,ge),b.lineTo(D,K-he),b.stroke()}let ve=Z.length;b.save(),b.beginPath(),b.rect(ue,0,q-ue-xe,K),b.clip(),b.strokeStyle="#fb923c",b.fillStyle="#fb923c",b.lineWidth=2,b.shadowColor="#fb923c",b.shadowBlur=10,b.beginPath();let ne=!1,Ne=0;for(let V=0;V<ve;V++){let D=Z[V];if(!D.active||D.target<=0){ne=!1;continue}let te=He(V,ve),ie=Math.max(ge+2,Math.min(K-he-2,ke(D.target)));ne?(b.lineTo(te,Ne),b.lineTo(te,ie)):(b.moveTo(te,ie),ne=!0),Ne=ie}b.stroke(),b.shadowBlur=0;for(let V=0;V<ve;V+=2){let D=Z[V];if(!D.active||D.target<=0)continue;let te=Math.max(ge+2,Math.min(K-he-2,ke(D.target)));b.fillStyle="#fdba74",b.beginPath(),b.arc(He(V,ve),te,1.7,0,Math.PI*2),b.fill()}b.strokeStyle="#38bdf8",b.lineWidth=2,b.shadowColor="#38bdf8",b.shadowBlur=10,b.beginPath(),ne=!1;for(let V=0;V<ve;V++){let D=Z[V];if(!D.active||D.midi<=0){ne=!1;continue}let te=He(V,ve),ie=Math.max(ge+2,Math.min(K-he-2,ke(D.midi)));ne?b.lineTo(te,ie):(b.moveTo(te,ie),ne=!0)}b.stroke(),b.shadowBlur=0,b.restore();let ye=Z[ve-1];if(ye&&ye.active&&ye.target>0){let V=Math.max(ge+2,Math.min(K-he-2,ke(ye.target)));if(b.fillStyle="#fdba74",b.shadowColor="#fb923c",b.shadowBlur=12,b.beginPath(),b.arc(q-xe-2,V,3.5,0,Math.PI*2),b.fill(),ye.midi>0){let D=Math.max(ge+2,Math.min(K-he-2,ke(ye.midi)));b.fillStyle="#7dd3fc",b.shadowColor="#38bdf8",b.beginPath(),b.arc(q-xe-2,D,2.7,0,Math.PI*2),b.fill()}b.shadowBlur=0}let Be=b.createLinearGradient(0,0,q*.7,K);Be.addColorStop(0,"rgba(255,255,255,0.08)"),Be.addColorStop(.28,"rgba(255,255,255,0.015)"),Be.addColorStop(.5,"rgba(255,255,255,0)"),b.fillStyle=Be,b.fillRect(0,0,q,K)}ze=requestAnimationFrame(ce)};return ze=requestAnimationFrame(ce),g.disconnectGui=()=>{Qe=!1,cancelAnimationFrame(ze),a.removeEventListener("wam-automation",Fe)},g}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{kt as default};
