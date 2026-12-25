var Gt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},bt=Gt,Ht=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let i=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(i)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if((i+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,i),t.length),p=Math.min(this._storageCapacity()-i,o),c=o-p;return this._copy(t,0,this.storage,i,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(i+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if(i===n)return 0;let o=!Number.isInteger(t),p=Math.min(this._availableRead(n,i),o?t.length:t);if(o){let c=Math.min(this._storageCapacity()-n,p),d=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,d)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let i=t-n-1;return n>=t&&(i+=this._storageCapacity()),i}_storageCapacity(){return this._capacity}_copy(t,n,i,o,p){for(let c=0;c<p;c++)i[o+c]=t[n+c]}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=r)}return r},wt=Ht,qt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,i,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!i.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*o;return t.getStorageForCapacity(p,i)}constructor(t,n,i,o,p=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=i,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let i=!0;return this._rb.push(t)!=this._arrayLength&&(i=!1),i}read(t,n){if(t.length!==this._arrayLength)return!1;let i=this._rb.availableRead;if(i<this._arrayLength)return!1;n&&i>this._arrayLength&&this._rb.pop(i-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=r)}return r},jt=qt;var Kt=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,i=void 0){i===void 0?i=r.DefaultExtraBytesPerEvent:i=Math.max(i,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+i)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,i,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,d)=>{let l=0;switch(c){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=l,this._encodeEventType[c]=d,this._decodeEventType[d]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(i),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,i){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(i)?i:-1),o+=8,o}_encode(t){let n=0,{type:i,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[i];n=this._writeHeader(p,i,o);let{data:c}=t,d=this._encodeParameterId[c.id],{value:l,normalized:g}=c;this._eventBytesView.setUint16(n,d),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[i];n=this._writeHeader(p,i,o);let{data:c}=t,{currentBar:d,currentBarStarted:l,tempo:g,timeSigNumerator:f,timeSigDenominator:m,playing:b}=c;this._eventBytesView.setUint32(n,d),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,g),n+=8,this._eventBytesView.setUint8(n,f),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[i];n=this._writeHeader(p,i,o);let{data:c}=t,{bytes:d}=c,l=0;for(;l<3;)this._eventBytesView.setUint8(n,d[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:f}=t;p=new TextEncoder().encode(f.instanceId)}else{let{data:f}=t;p=f.bytes}let c=p.length,d=this._eventSizeBytes[i];n=this._writeHeader(d+c,i,o),this._eventBytesView.setUint32(n,c),n+=4;let l=n+c;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let i=this._eventBytesView.getFloat64(t);switch(i===-1&&(i=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let d=this._decodeParameterId[o];return{type:n,time:i,data:{id:d,value:p,normalized:c}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let g=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:i,data:{currentBar:o,currentBarStarted:p,tempo:c,timeSigNumerator:d,timeSigDenominator:l,playing:g}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],p=0;for(;p<3;)o[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:i,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(o);if(p.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let d={instanceId:new TextDecoder().decode(p)};return{type:n,time:i,data:d}}else return{type:n,time:i,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,i=this._rb.availableWrite,o=0,p=0;for(;p<n;){let c=t[p],d=this._encode(c),l=d.byteLength,g=0;if(i>=l)l===0?o++:g=this._rb.push(d);else break;i-=g,p++}return p-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,i=0;for(;n>0;){i=this._rb.pop(this._eventSizeArray),n-=i;let o=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,o-4);i=this._rb.pop(p),n-=i;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let i=-1;n in this._parameterCodes?i=this._parameterCodes[n]:(i=this._generateParameterCode(),this._parameterCodes[n]=i),this._encodeParameterId[n]=i,this._decodeParameterId[i]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=r)}return r},xt=Kt,Qt=(e,a,...r)=>{let s=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},ie=Qt,Yt=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=r)}return r},Jt=Yt,Xt=e=>{let a=globalThis,r=(p,c)=>c===0?p:p**1.5**-c,s=(p,c)=>c===0?p:p**1.5**c,t=(p,c,d,l=0)=>r(c===0&&d===1?p:(p-c)/(d-c)||0,l),n=(p,c,d,l=0)=>c===0&&d===1?s(p,l):s(p,l)*(d-c)+c,i=(p,c,d)=>p>=c&&p<=d;class o{constructor(c,d={}){let{type:l,label:g,defaultValue:f,minValue:m,maxValue:b,discreteStep:w,exponent:x,choices:E,units:M}=d;l===void 0&&(l="float"),g===void 0&&(g=""),f===void 0&&(f=0),E===void 0&&(E=[]),l==="boolean"||l==="choice"?(w=1,m=0,E.length?b=E.length-1:b=1):(m===void 0&&(m=0),b===void 0&&(b=1),w===void 0&&(w=0),x===void 0&&(x=0),M===void 0&&(M=""));let A=`Param config error | ${c}: `;if(m>=b)throw Error(A.concat("minValue must be less than maxValue"));if(!i(f,m,b))throw Error(A.concat("defaultValue out of range"));if(w%1||w<0)throw Error(A.concat("discreteStep must be a non-negative integer"));if(w>0&&(m%1||b%1||f%1))throw Error(A.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!E.length)throw Error(A.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=g,this.type=l,this.defaultValue=f,this.minValue=m,this.maxValue=b,this.discreteStep=w,this.exponent=x,this.choices=E,this.units=M}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=o)}return o},Zt=Xt,ea=e=>{let a=globalThis,r=128,s="0_0";class t{static _tables;static _tableReferences;constructor(i,o,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=i,this.values=new Float32Array(r),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=i;this._discrete=!!c,this._N=this._discrete?0:o,this._n=0,this._startValue=i.defaultValue,this._endValue=i.defaultValue,this._currentValue=i.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(i){if(i===s)return;let{id:o}=this.info,p=t._tableReferences[i];if(p){let c=p.indexOf(o);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[i],delete t._tableReferences[i])}}setSkew(i){if(this._skew===i||this._discrete)return;if(i<-1||i>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,i].join("_"),p=this._tableKey,{id:c}=this.info;if(o!==p){if(t._tables[o]){let d=t._tableReferences[o];d?d.push(c):t._tableReferences[o]=[c]}else{let d=Math.abs(i);d=Math.pow(3-d,d*(d+2));let l=d===1,g=this._N,f=new Float32Array(g+1);if(l)for(let m=0;m<=g;++m)f[m]=m/g;else for(let m=0;m<=g;++m)f[m]=(m/g)**d;t._tables[o]=f,t._tableReferences[o]=[c]}this._removeTableReference(p),this._skew=i,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(i,o=!0){this._n=this._N,this._startValue=i,this._endValue=i,this._currentValue=i,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(i),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(i){i!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=i,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(i,o){if(this.done)return;let p=o-i,c=0,d=this._N-this._n;if(this._discrete||!d)c=p;else{if(d<p&&(c=Math.min(p-d,r),o-=c),o>i)if(this._inverted)for(let l=i;l<o;++l){let g=1-this._table[this._N-++this._n];this.values[l]=this._startValue+g*this._deltaValue}else for(let l=i;l<o;++l){let g=this._table[++this._n];this.values[l]=this._startValue+g*this._deltaValue}c>0&&(i=o,o+=c)}c>0&&(this.values.fill(this._endValue,i,o),this._filled+=c),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(i){return this._endValue===i&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},ta=ea,aa=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:s}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:i,WamParameter:o,WamParameterInterpolator:p}=t;class c extends r{constructor(l){super();let{groupId:g,moduleId:f,instanceId:m,useSab:b}=l.processorOptions;if(!f)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=g,this.moduleId=f,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!b&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let g=0;for(;g<l.length;)this._eventQueue.push({id:0,event:l[g]}),g++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){s.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,g,f){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),b=0;for(;b<m.length;){let{range:w,events:x}=m[b],[E,M]=w,A=0;for(;A<x.length;)this._processEvent(x[A]),A++;this._interpolateParameterValues(E,M),this._process(E,M,l,g,f),b++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let g=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(g,256)})}_configureSab(){let g=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(g),this._eventReader.setParameterIds(g)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:g}})}async _onMessage(l){if(l.data.request){let{id:g,request:f,content:m}=l.data,b={id:g,response:f},w=f.split("/"),x=w[0],E=w[1];if(b.content="error",x==="get")if(E==="parameterInfo"){let{parameterIds:M}=m;M.length||(M=Object.keys(this._parameterInfo));let A={},k=0;for(;k<M.length;){let _=M[k];A[_]=this._parameterInfo[_],k++}b.content=A}else if(E==="parameterValues"){let{normalized:M,parameterIds:A}=m;b.content=this._getParameterValues(M,A)}else E==="state"?b.content=this._getState():E==="compensationDelay"&&(b.content=this.getCompensationDelay());else if(x==="set"){if(E==="parameterValues"){let{parameterValues:M}=m;this._setParameterValues(M,!0),delete b.content}else if(E==="state"){let{state:M}=m;this._setState(M),delete b.content}}else if(x==="add"){if(E==="event"){let{event:M}=m;this._eventQueue.push({id:g,event:M}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(x==="remove"){if(E==="events"){let M=this._eventQueue.map(A=>A.id);this.clearEvents(),b.content=M}}else if(x==="connect"){if(E==="events"){let{wamInstanceId:M,output:A}=m;this._connectEvents(M,A),delete b.content}}else if(x==="disconnect"){if(E==="events"){let{wamInstanceId:M,output:A}=m;this._disconnectEvents(M,A),delete b.content}}else if(x==="initialize"){if(E==="processor")this._initialize(),this._initialized=!0,delete b.content;else if(E==="eventSab"){let{mainToAudioEventSab:M,audioToMainEventSab:A}=m;this._audioToMainEventSab=A,this._mainToAudioEventSab=M;let k=Object.keys(this._parameterInfo);this._eventWriter=new i(n,this._audioToMainEventSab,k),this._eventReader=new i(n,this._mainToAudioEventSab,k),this._eventSabReady=!0,delete b.content}}this.port.postMessage(b)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,g){let f={};(!g||!g.length)&&(g=Object.keys(this._parameterState));let m=0;for(;m<g.length;){let b=g[m],w=this._parameterState[b];f[b]={id:b,value:l?w.normalizedValue:w.value,normalized:l},m++}return f}_setParameterValues(l,g){let f=Object.keys(l),m=0;for(;m<f.length;)this._setParameterValue(l[f[m]],g),m++}_setParameterValue(l,g){let{id:f,value:m,normalized:b}=l,w=this._parameterState[f];if(!w)return;b?w.normalizedValue=m:w.value=m;let x=this._parameterInterpolators[f];g?x.setEndValue(w.value):x.setStartValue(w.value)}_interpolateParameterValues(l,g){let f=Object.keys(this._parameterInterpolators),m=0;for(;m<f.length;)this._parameterInterpolators[f[m]].process(l,g),m++}_connectEvents(l,g){s.connectEvents(this.groupId,this.instanceId,l,g)}_disconnectEvents(l,g){if(typeof l>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,l,g)}_getProcessingSlices(){let l="add/event",{currentTime:g,sampleRate:f}=a,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((M,A)=>M.event.time-A.event.time),this._eventQueueRequiresSort=!1);let b=0;for(;b<this._eventQueue.length;){let{id:M,event:A}=this._eventQueue[b],k=A.time-g,_=k>0?Math.round(k*f):0;if(_<this._samplesPerQuantum)m[_]?m[_].push(A):m[_]=[A],M?this.port.postMessage({id:M,response:l}):this._eventSabReady?this._eventWriter.write(A):this.port.postMessage({event:A}),this._eventQueue.shift(),b=-1;else break;b++}let w=[],x=Object.keys(m);x[0]!=="0"&&(x.unshift("0"),m[0]=[]);let E=x.length-1;for(b=0;b<x.length;){let M=x[b],A=parseInt(M),k=b<E?parseInt(x[b+1]):this._samplesPerQuantum;w.push({range:[A,k],events:m[M]}),b++}return w}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,g,f,m,b){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},ra=aa,qe=wt(),je=xt(),kt=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await ie(r,wt,a),await ie(r,xt,a),await ie(r,jt,a),await ie(r,Jt,a),await ie(r,Zt,a),await ie(r,ta,a),await ie(r,ra,a)}constructor(e,a){let{audioContext:r,groupId:s,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:s,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let s=e[a],t="add/event",n=this._generateMessageId(),i=!1;new Promise((o,p)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{i||p()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(o=>{i=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:s,eventSab:t}=a;if(r){let{id:n,content:i}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(i))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:i}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(i),this._eventReader.setParameterIds(i);return}this._mainToAudioEventSab=je.getStorageForEventCapacity(qe,n),this._audioToMainEventSab=je.getStorageForEventCapacity(qe,n),this._eventWriter=new je(qe,this._mainToAudioEventSab,i),this._eventReader=new je(qe,this._audioToMainEventSab,i);let o="initialize/eventSab",p=this._generateMessageId();new Promise((c,d)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var U=e=>Math.max(0,Math.min(1,e)),X=(e,a,r)=>e<a?a:e>r?r:e;function Ee(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function ge(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(s===0&&t===1)return U(n(a));let i=(a-s)/(t-s||1);return U(n(Number.isFinite(i)?i:0))}function Ke(e,a){let r=U(a),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,i=d=>s===0?d:Math.pow(d,Math.pow(1.5,s)),o=t===0&&n===1?i(r):i(r)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=o;return p>0&&(c=t+Math.round((o-t)/p)*p),X(c,t,n)}function vt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),i=2;t>=500?i=0:t>=20||n>=100?i=1:t>=1?i=2:i=3;let o=a.toFixed(i);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function Ct(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Ze(e){let a=document.createElement("span");return a.textContent=e,a}var $e=`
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
`,yt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Ie="#FF8800",Ft="#FFB259",Je="#4ADE80";function Fe(e,a,r,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function It(e,a,r,s,t){let n=Fe(e,a,r,s),i=Fe(e,a,r,t),o=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${i.x.toFixed(2)} ${i.y.toFixed(2)}`}function na(e,a,r,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let i=yt[e]||yt.obsidian,o=-135+U(t)*270,p=Fe(50,50,39.6,o),c=Fe(50,50,45.2,o),d=[];for(let l=0;l<=12;l++){let g=-135+270*l/12,f=l%2===0,m=Fe(50,50,f?45.5:46.2,g),b=Fe(50,50,f?49:48.2,g);d.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="rgba(210,218,224,${f?.7:.36})" stroke-width="${f?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${s}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${i[0]}"/>
        <stop offset="46%" stop-color="${i[1]}"/>
        <stop offset="100%" stop-color="${i[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${s}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${s}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${Ie}"/>
        <stop offset="62%" stop-color="${Ft}"/>
        <stop offset="100%" stop-color="${Je}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${d.join("")}</g>
    <path d="${It(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${Je}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Je}"/>
    </g>
  `,n}var sa="riffbox-studio",ia=3,et="kv",Qe=null;function Bt(){return Qe||(Qe=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=s=>{a||(a=!0,e(s))};try{let s=indexedDB.open(sa,ia);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>r(s.result),s.onerror=()=>r(null),s.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),Qe)}function ht(e){return`pluginUserPresets:${e}`}function Nt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,s]of Object.entries(e)){let t=Number(s);r&&Number.isFinite(t)&&(a[r]=t)}return a}function Lt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,i=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!i)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${s}`,p=o,c=1;for(;r.has(p);)c+=1,p=`${o}-${c}`;r.add(p);let d=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:p,name:i,createdAt:d,values:Nt(n.values)})}return a}function Rt(e){return`riffbox:${ht(e)}`}function pt(e){try{let a=window.localStorage.getItem(Rt(e));return a?Lt(JSON.parse(a)):[]}catch{return[]}}function Ye(e,a){try{return window.localStorage.setItem(Rt(e),JSON.stringify(a)),!0}catch{return!1}}async function oa(e){let a=await Bt();return a?new Promise(r=>{try{let s=a.transaction(et,"readonly").objectStore(et).get(ht(e));s.onsuccess=()=>r(Lt(s.result)),s.onerror=()=>r(pt(e))}catch{r(pt(e))}}):pt(e)}async function la(e,a){let r=await Bt();return r?new Promise(s=>{try{let t=r.transaction(et,"readwrite");t.objectStore(et).put(JSON.parse(JSON.stringify(a)),ht(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(Ye(e,a)),t.onabort=()=>s(Ye(e,a))}catch{s(Ye(e,a))}}):Ye(e,a)}var _t=new WeakMap,We=null,Et=0;function pa(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=We;return a&&!a.node?(a.node=e,_t.set(e,a),We=null,a):_t.get(e)??null}function Tt(e,a){if(!e)return;let r=pa(e);r&&r.addControl(a)}function ca(e){let a=[],r=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:Nt(s.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function da(e,a,r){let s=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=ca(r.presets),n=[],i=[],o="__custom",p=!1,c=!1,d="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-prev",g.textContent="\u25C0",g.title="Previous preset",g.setAttribute("aria-label","Previous preset");let f=document.createElement("button");f.type="button",f.className="pp-wgk-preset-arrow pp-wgk-preset-next",f.textContent="\u25B6",f.title="Next preset",f.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let b=document.createElement("select");b.className="pp-wgk-preset-select",b.setAttribute("aria-label","Preset"),b.title="Choose a factory or user preset",m.appendChild(b);let w=document.createElement("button");w.type="button",w.className="pp-wgk-preset-save",w.textContent="+ Save",w.title="Save the current knob positions as a custom preset",w.setAttribute("aria-label","Save current settings as a custom preset"),l.append(g,m,f,w);let x=document.createElement("form");x.className="pp-wgk-preset-form",x.hidden=!0;let E=document.createElement("input");E.type="text",E.className="pp-wgk-preset-input",E.maxLength=32,E.placeholder="Preset name",E.setAttribute("aria-label","New preset name"),E.autocomplete="off",E.spellcheck=!1;let M=document.createElement("button");M.type="submit",M.className="pp-wgk-preset-confirm",M.textContent="Save";let A=document.createElement("button");A.type="button",A.className="pp-wgk-preset-cancel",A.textContent="Cancel",x.append(E,M,A),a.append(l,x);let k=()=>[...t.map((P,S)=>({key:`f:${S}`,kind:"factory",name:P.name,values:P.values})),...n.map(P=>({key:`u:${P.id}`,kind:"user",name:P.name,values:P.values}))],_=()=>{let P=new Set,S=[];for(let u of i)P.has(u.paramId)||(P.add(u.paramId),S.push(u));return S},F=()=>{let P={};for(let S of _()){let u=S.getValue();Number.isFinite(u)&&(P[S.paramId]=u)}return P},R=(P,S)=>Object.prototype.hasOwnProperty.call(P,S.paramId)&&Number.isFinite(P[S.paramId])?P[S.paramId]:S.defaultValue,T=P=>{let S=_();if(S.length===0)return!1;for(let u of S){let y=u.getValue(),V=R(P.values,u);if(!Number.isFinite(y)||Math.abs(y-V)>Math.max(1e-4,Math.abs(V)*5e-4))return!1}return!0},L=()=>{let P=JSON.stringify([t.map(S=>S.name),n.map(S=>[S.id,S.name])]);if(P!==d){d=P,b.innerHTML="";let S=document.createElement("option");S.value="__custom",S.textContent="Custom",S.disabled=!0,b.appendChild(S);let u=document.createElement("optgroup");u.label="Factory Presets",t.forEach((V,I)=>{let D=document.createElement("option");D.value=`f:${I}`,D.textContent=V.name,u.appendChild(D)}),b.appendChild(u);let y=document.createElement("optgroup");if(y.label="User Saved Presets",n.length===0){let V=document.createElement("option");V.value="__none",V.textContent="No saved presets yet",V.disabled=!0,y.appendChild(V)}else n.forEach(V=>{let I=document.createElement("option");I.value=`u:${V.id}`,I.textContent=V.name,y.appendChild(I)});b.appendChild(y)}b.value=o,b.value!==o&&(b.value="__custom")},K=()=>{if(c||p)return;let S=k().find(u=>T(u));o=S?S.key:"__custom",L()},v=(P,S,u)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:P,presetKind:S,values:{...u}}}))}catch{}},B=P=>{c=!0;try{let S=new Map;for(let u of _())S.set(u.paramId,R(P.values,u));for(let u of i){let y=S.get(u.paramId);if(y!==void 0)try{u.apply(y)}catch{}}}finally{c=!1}o=P.key,L(),v(P.name,P.kind,F())},$=P=>{let S=k();if(S.length===0)return;let u=S.findIndex(I=>I.key===o),y=u<0?P>0?0:S.length-1:(u+P+S.length)%S.length;B(S[y]);let V=b.value;b.value=V};g.addEventListener("click",()=>$(-1)),f.addEventListener("click",()=>$(1)),b.addEventListener("change",()=>{let P=k().find(S=>S.key===b.value);P?B(P):L()});let he="",h=()=>{let P=k().find(u=>u.key===o),S=`My Preset ${n.length+1}`;P&&P.name.toLowerCase()!=="init"&&(S=`${P.name} Custom`),n.some(u=>u.name.toLowerCase()===S.toLowerCase())&&(S=`My Preset ${n.length+1}`),he=S,E.value=S,x.hidden=!1,window.setTimeout(()=>{try{E.focus({preventScroll:!0}),E.select()}catch{}},0)},Z=()=>{x.hidden=!0},oe=(P,S)=>{w.textContent=P,w.dataset.state=S?"saved":"error",window.setTimeout(()=>{p||(w.textContent="+ Save",delete w.dataset.state)},1300)},Y=async()=>{let P=E.value.trim().slice(0,32)||he||`My Preset ${n.length+1}`,S=F(),u=n.find(I=>I.name.toLowerCase()===P.toLowerCase()),y="";if(u)u.values=S,u.createdAt=Date.now(),y=`u:${u.id}`;else{Et+=1;let I=`p${Date.now().toString(36)}${Et.toString(36)}`;n.push({id:I,name:P,values:S,createdAt:Date.now()}),y=`u:${I}`}let V=await la(s,n);p||(Z(),o=y,L(),oe(V?"Saved":"Save failed",V),v(P,"user",S))};w.addEventListener("click",()=>{if(!x.hidden){Z();return}h()}),A.addEventListener("click",()=>{Z();try{w.focus({preventScroll:!0})}catch{}}),E.addEventListener("keydown",P=>{P.key==="Escape"&&(P.preventDefault(),Z())}),x.addEventListener("submit",P=>{P.preventDefault(),Y()});let ne=()=>{window.setTimeout(K,0)};e.addEventListener("pointerup",ne),e.addEventListener("keyup",ne),e.addEventListener("wheel",()=>window.setTimeout(K,30),{passive:!0});let me={node:null,element:l,addControl:P=>{i.push(P)}};return We=me,L(),(async()=>{let P=await oa(s);if(p)return;n=P;let S=k();o.startsWith("u:")&&!S.some(u=>u.key===o)&&(o="__custom"),L(),K()})(),{element:l,destroy:()=>{p=!0,We===me&&(We=null),e.removeEventListener("pointerup",ne),e.removeEventListener("keyup",ne)}}}function Dt(e){Ee("pp-wgk-base",$e);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let d of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${d}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let d=document.createElement("span");d.className="pp-wgk-kicker",d.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(d)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let i=document.createElement("span");if(i.textContent=e.title,i.style.minWidth="0",i.style.overflow="hidden",i.style.textOverflow="ellipsis",t.append(n,i),s.appendChild(t),r.appendChild(s),e.subtitle){let d=Ze(e.subtitle);d.className="pp-wgk-subtitle",r.appendChild(d)}let o=da(a,r,e);a.appendChild(r);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:p,presetBar:o.element}}function tt(e=2,a={}){Ee("pp-wgk-base",$e);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function at(e){Ee("pp-wgk-base",$e);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var ct=0;function ua(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function ga(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function Wt(e,a,r,s={}){Ee("pp-wgk-base",$e),ct+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${ct}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||Ie,i=s.size||70,o=s.cap||"obsidian",p=s.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":Ft),c=t.label||t.id,d=document.createElement("div");if(d.className="pp-wgk-knob",d.style.setProperty("--wgk-knob-size",`${i}px`),d.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let v=Ze(c.toUpperCase());v.className="pp-wgk-knob-label",v.title=c,d.appendChild(v)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",c);let g=ge(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),f=na(o,n,p,ct,g);l.appendChild(f),d.appendChild(l);let m=null;s.showValue!==!1&&(m=Ze(""),m.className="pp-wgk-knob-value",d.appendChild(m));let b=f.querySelector(".pp-wgk-knob-arc"),w=f.querySelector(".pp-wgk-knob-arc-glow"),x=f.querySelector(".pp-wgk-knob-pointer"),E=document.createElement("span");E.className="pp-wgk-knob-aura",E.setAttribute("aria-hidden","true"),l.insertBefore(E,f),e&&ka(e,d,l,w,b,n);let M=Number(t.minValue),A=Number(t.maxValue),k=Number(t.defaultValue),_=Ke(t,ge(t,Number.isFinite(r)?r:k)),F=()=>{let v=ge(t,_),B=-135+v*270;if(b&&w)if(v>.004){let $=It(50,50,41.5,-135,B);b.setAttribute("d",$),w.setAttribute("d",$),b.style.opacity="1",w.style.opacity="0.7"}else b.setAttribute("d",""),w.setAttribute("d","");x&&x.setAttribute("transform",`rotate(${B.toFixed(2)} 50 50)`),m&&(m.textContent=vt(t,_)),l.setAttribute("aria-valuemin",String(M)),l.setAttribute("aria-valuemax",String(A)),l.setAttribute("aria-valuenow",String(_)),l.setAttribute("aria-valuetext",vt(t,_))},R=(v,B=!1)=>{if(!Number.isFinite(v))return;let $=Ke(t,ge(t,v));if(!B&&Math.abs($-_)<1e-12){F();return}_=$,F(),B&&(s.onInput?s.onInput(_):Ct(e,t.id,_),ga(d,t.id,_))},T=(v,B=!1)=>R(Ke(t,U(v)),B),L=null;l.addEventListener("pointerdown",v=>{if(!(v.button!==void 0&&v.button!==0)){L={pointerId:v.pointerId,startY:v.clientY,startNorm:ge(t,_)};try{l.setPointerCapture(v.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),v.preventDefault()}}),l.addEventListener("pointermove",v=>{if(!L||L.pointerId!==v.pointerId)return;let B=v.shiftKey?480:150;T(L.startNorm+(L.startY-v.clientY)/B,!0)});let K=v=>{!L||v&&L.pointerId!==v.pointerId||(L=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",K),l.addEventListener("pointercancel",K),l.addEventListener("lostpointercapture",K),l.addEventListener("wheel",v=>{v.preventDefault();let B=ge(t,_),$=(v.deltaY<0?1:-1)*(v.shiftKey?.008:.025);T(B+$,!0)},{passive:!1}),l.addEventListener("dblclick",()=>R(k,!0)),l.addEventListener("keydown",v=>{let B=ge(t,_);if(v.key==="ArrowUp"||v.key==="ArrowRight")B+=v.shiftKey?.1:.02;else if(v.key==="ArrowDown"||v.key==="ArrowLeft")B-=v.shiftKey?.1:.02;else if(v.key==="PageUp")B+=.1;else if(v.key==="PageDown")B-=.1;else if(v.key==="Home")B=0;else if(v.key==="End")B=1;else return;v.preventDefault(),T(B,!0)}),e&&Tt(e,{paramId:t.id,getValue:()=>_,apply:v=>R(v,!0),defaultValue:k}),ua(d,t.id,v=>R(v,!1)),F(),{el:d,info:t,getValue:()=>_,setValue:R,setFromCode:v=>{Number.isFinite(v)&&(_=Ke(t,ge(t,v)),F())}}}function zt(e,a,r={}){Ee("pp-wgk-base",$e);let s=r.accent||Ie,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",s);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let i=[],o=X(Math.round(a),0,Math.max(0,e.length-1)),p=X(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),c=()=>{i.forEach((l,g)=>{let f=g===o;l.setAttribute("aria-pressed",String(f)),l.style.borderColor=f?s:"",l.style.background=f?r.variant==="push"?"":`color-mix(in srgb, ${s} 24%, rgba(12,16,22,0.78))`:"",l.style.color=f?r.variant==="push"?"":"#ffffff":"",l.style.boxShadow=f&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${s} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,g)=>{let f=document.createElement("button");f.type="button",f.className="pp-wgk-btn",f.title=l,f.setAttribute("aria-label",l);let m=Ze(l);m.style.display="block",m.style.overflow="hidden",m.style.textOverflow="ellipsis",m.style.whiteSpace="nowrap",f.appendChild(m),f.addEventListener("click",()=>{o!==g&&(o=g,c(),r.onChange&&r.onChange(o))}),i.push(f),t.appendChild(f)});let d=(l,g=!1)=>{let f=X(Math.round(l),0,Math.max(0,e.length-1));if(f===o){c();return}o=f,c(),g&&r.onChange&&r.onChange(o)};if(r.node&&r.paramId){let l=r.paramId;Tt(r.node,{paramId:l,getValue:()=>o,apply:g=>{let f=X(Math.round(g),0,Math.max(0,e.length-1));d(f,!0),Ct(r.node,l,f)},defaultValue:p})}return c(),{el:t,getIndex:()=>o,setIndex:d}}var _e=32,ae=64,Mt=new WeakMap;function ha(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function St(e,a=0,r=1){let s=Number(e);return Number.isFinite(s)?X(s,a,r):a}function At(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(_e),wave:new Float32Array(ae),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function ma(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let s=a.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(r=s)}}catch{}if(!r)try{let s=a&&a.context;if(s&&typeof s.createAnalyser=="function"&&typeof a.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function fa(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,s=null;try{r&&typeof r.getMeterState=="function"&&(s=r.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,i=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of i){let c=Number(s[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of o){let c=Number(s[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=St(t),e.meterPeak=St(n)}function ba(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let s=e.lastSample>0?X((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,ma(e),fa(e,a);let t=0,n=0,i=0,o=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let x=e.timeFloat,E=0,M=0;for(let k=0;k<x.length;k++){let _=x[k];E+=_*_;let F=_<0?-_:_;F>M&&(M=F)}t=Math.sqrt(E/Math.max(1,x.length)),n=M;let A=Math.max(1,Math.floor(x.length/ae));for(let k=0;k<ae;k++)r.wave[k]=X(x[Math.min(x.length-1,k*A)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let x=e.timeBytes,E=0,M=0;for(let k=0;k<x.length;k++){let _=(x[k]-128)/128;E+=_*_;let F=_<0?-_:_;F>M&&(M=F)}t=Math.sqrt(E/Math.max(1,x.length)),n=M;let A=Math.max(1,Math.floor(x.length/ae));for(let k=0;k<ae;k++)r.wave[k]=X(((x[Math.min(x.length-1,k*A)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let x=e.freq.length,E=Math.max(2,Math.floor(x*.06)),M=Math.max(E+1,Math.floor(x*.28)),A=Math.max(M+1,Math.floor(x*.82)),k=(_,F)=>{let R=0,T=Math.min(x,F);for(let L=_;L<T;L++)R+=e.freq[L];return T>_?R/(T-_)/255:0};i=k(1,E),o=k(E,M),p=k(M,A);for(let _=0;_<_e;_++){let F=_/_e,R=(_+1)/_e,T=Math.max(1,Math.floor(1+Math.pow(F,1.8)*(x-2))),L=Math.max(T+1,Math.floor(1+Math.pow(R,1.8)*(x-2))),K=0;for(let v=T;v<Math.min(x,L);v++)K=Math.max(K,e.freq[v]);r.spectrum[_]=Math.pow(K/255,.82)}}}catch{}let d=U(Math.max(t*2.8,e.meterLevel));n=U(Math.max(n*1.35,e.meterPeak,d*.82));let l=d>.014||n>.03;if(!c)for(let x=0;x<_e;x++){let E=l?n*Math.pow(1-x/_e,.8)*(.55+.45*Math.sin(a*.004+x*.7)):0;r.spectrum[x]+=(Math.max(0,E)-r.spectrum[x])*.25}let g=X(s*28,.05,.7),f=X(s*6.5,.02,.25);r.level+=(d-r.level)*(d>r.level?g:f),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-s*5.2)),r.bass+=(U(i*1.25)-r.bass)*(i>r.bass?.45:.16),r.mid+=(U(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(U(p*1.35)-r.high)*(p>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(d-e.slowLevel)*(d>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let b=U(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));r.transient=b,b>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,b*1.15)),e.springVel+=b*6.5),e.kick*=Math.exp(-s*4.8);let w=l?r.level*.55+r.peak*.65:0;return e.springVel+=(w-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=U(Math.max(e.kick,e.spring*.55)),r}function wa(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=At(e);return r.triedAnalyser=!0,r}let a=Mt.get(e);return a||(a=At(e),Mt.set(e,a)),a}function Pt(e){let a=wa(e);return ba(a,ha())}var De=[],xa=new WeakMap,Vt=new WeakMap,ut=new WeakMap,ze=0,Xe=0;function ka(e,a,r,s,t,n){De.push({node:e,el:a,stage:r,glowEl:s,arcEl:t,accent:n,deadFrames:0}),Ma()}function va(e){let a=(e||Ie).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function dt(e,a){let[r,s,t]=va(e);return`rgba(${r},${s},${t},${U(a).toFixed(3)})`}function ya(e,a){if(!e||Vt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",r.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(ae),new Float32Array(ae),new Float32Array(ae)],deadFrames:0};a.overlayList.push(n),Vt.set(e,n)}function _a(e,a,r,s){let t=ut.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},ut.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>ya(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function Ea(e,a,r){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let i=t.width,o=t.height;n.clearRect(0,0,i,o);let p=r/1e3,c=a.level,d=a.peak,l=Math.min(1.4,a.spring),g=U(c*.62+l*.48+d*.18),f=Ie;e.trails.pop();let m=new Float32Array(ae);for(let k=0;k<ae;k++){let _=a.wave[k]||0,F=Math.sin(p*2.2+k*.36)*.14+Math.sin(p*3.7+k*.91)*.05;m[k]=_*(.35+d*.9+l*.35)+F*(a.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let b=o*.58,w=o*(.04+Math.min(.14,g*.1+d*.055));for(let k=e.trails.length-1;k>=0;k--){let _=e.trails[k],F=(.1+g*.32)*(1-k*.3);n.beginPath();for(let R=0;R<ae;R++){let T=R/(ae-1)*i,L=b+_[R]*w;R===0?n.moveTo(T,L):n.lineTo(T,L)}n.strokeStyle=dt(f,F),n.lineWidth=Math.max(.7,(.8+g*1.35)*(1-k*.2)*(i/480)),n.lineJoin="round",n.shadowColor=f,n.shadowBlur=4+d*8+l*5,n.stroke()}let x=_e,E=Math.max(1,i*.0035),M=Math.max(1.2,(i-E*(x-1))/x-E),A=o*(.06+Math.min(.2,g*.15+l*.06));for(let k=0;k<x;k++){let _=a.spectrum[k]||0;!a.active&&_<.01&&(_=.05+.05*Math.max(0,Math.sin(p*2.4+k*.55)));let F=Math.pow(U(_),.85)*(.35+g*.75),R=Math.max(1,F*A),T=k*(M+E),L=n.createLinearGradient(0,o,0,o-R);L.addColorStop(0,dt(Ie,.08+g*.18)),L.addColorStop(.65,dt(Je,.2+g*.3)),L.addColorStop(1,`rgba(74,222,128,${(.16+g*.42).toFixed(3)})`),n.fillStyle=L,n.shadowColor=f,n.shadowBlur=2+d*5,n.fillRect(T,o-R,M,R)}n.restore()}function gt(e){ze=0;let a=!1;for(let r=De.length-1;r>=0;r--){let s=De[r];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&De.splice(r,1);continue}s.deadFrames=0,a=!0;let t=s.el.closest(".pp-wgk");t&&_a(t,s.node,s.accent,e);let n=Pt(s.node),i=U(n.level*.52+n.peak*.42+n.kick*.55),o=X(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",i.toFixed(3)),s.stage.style.setProperty("--wgk-spring",o.toFixed(3)),s.stage.classList.toggle("is-hot",i>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=X(.28+n.level*.32+o*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${s.accent})`:"")}De.forEach(r=>{if(!r.el.isConnected)return;let s=r.el.closest(".pp-wgk");if(!s)return;let t=ut.get(s);if(!t)return;let n=Pt(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let i of t.overlayList)i.overlay.isConnected&&i.canvas.offsetParent!==null&&(a=!0,Ea(i,n,e));for(let i of t.meterList){if(!i.isConnected)continue;let o=xa.get(i);if(!o)continue;let p=Number(i.dataset.ppSet||"0");e-p>160&&o.set(n.level,Math.max(n.peak,n.kick)),i.style.setProperty("--wgk-pulse",U(n.level*.5+n.kick*.7).toFixed(3))}}),a?(Xe=0,ze=requestAnimationFrame(gt)):(Xe+=1,Xe<40&&(ze=requestAnimationFrame(gt)))}function Ma(){typeof requestAnimationFrame=="function"&&(ze||(Xe=0,ze=requestAnimationFrame(gt)))}var $t={identifier:"com.riffbox.wam.unison",name:"PocketProd Unison Synth",vendor:"PocketProd.",description:"Dual-oscillator 7-voice unison synth layer with sub, resonant filter, ADSR and LFO.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","instrument","synth","unison","oscillator"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Sa=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=r,n=6.283185307179586;class i extends s{constructor(p){super(p),this._voices=[],this._subPhase=0,this._lfoPhase=0,this._amp=0,this._stage="up",this._env=0,this._ic=[0,0,0,0]}_generateWamParameterInfo(){return{osc:new t("osc",{type:"choice",label:"Wave",defaultValue:0,minValue:0,maxValue:3,choices:["Saw","Square","Triangle","Sine"]}),detune:new t("detune",{type:"float",label:"Detune",defaultValue:.35,minValue:0,maxValue:1,units:""}),spread:new t("spread",{type:"float",label:"Spread",defaultValue:.6,minValue:0,maxValue:1,units:""}),sub:new t("sub",{type:"float",label:"Sub",defaultValue:.3,minValue:0,maxValue:1,units:""}),cutoff:new t("cutoff",{type:"float",label:"Cutoff",defaultValue:2200,minValue:80,maxValue:14e3,exponent:.5,units:"Hz"}),resonance:new t("resonance",{type:"float",label:"Resonance",defaultValue:3,minValue:.5,maxValue:16,units:""}),filterMode:new t("filterMode",{type:"choice",label:"Filter",defaultValue:0,minValue:0,maxValue:1,choices:["Low-pass","High-pass"]}),attack:new t("attack",{type:"float",label:"Attack",defaultValue:.008,minValue:.001,maxValue:2,exponent:.4,units:"s"}),decay:new t("decay",{type:"float",label:"Decay",defaultValue:.25,minValue:.005,maxValue:2,exponent:.4,units:"s"}),sustain:new t("sustain",{type:"float",label:"Sustain",defaultValue:.7,minValue:0,maxValue:1,units:""}),release:new t("release",{type:"float",label:"Release",defaultValue:.3,minValue:.01,maxValue:3,exponent:.4,units:"s"}),lfoRate:new t("lfoRate",{type:"float",label:"LFO Rate",defaultValue:1.1,minValue:.05,maxValue:12,exponent:.4,units:"Hz"}),lfoDepth:new t("lfoDepth",{type:"float",label:"LFO Depth",defaultValue:.25,minValue:0,maxValue:1,units:""}),lfoTarget:new t("lfoTarget",{type:"choice",label:"LFO Target",defaultValue:0,minValue:0,maxValue:2,choices:["Cutoff","Pitch","Amp"]}),note:new t("note",{type:"float",label:"Root Note",defaultValue:48,minValue:36,maxValue:84,discreteStep:1,units:""}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:.65,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize(),this._voices=[];for(let p=0;p<7;p++)this._voices.push({phA:p*.137%1,phB:(p*.211+.33)%1});this._subPhase=0,this._lfoPhase=0,this._amp=0,this._stage="up",this._env=0,this._ic=[0,0,0,0]}_wave(p,c){return p<.5?2*c-1:p<1.5?c<.5?.8:-.8:p<2.5?1-4*Math.abs(c-.5):Math.sin(n*c)}_process(p,c,d,l){let g=d[0],f=l[0];if(!f||f.length===0)return;let m=a.sampleRate,b=this._parameterInterpolators,w=O=>b[O].values[p],x=w("osc"),E=w("detune"),M=w("spread"),A=w("sub"),k=w("cutoff"),_=Math.max(.1,w("resonance")),F=w("filterMode")>=.5,R=w("attack"),T=w("decay"),L=w("sustain"),K=w("release"),v=w("lfoRate"),B=w("lfoDepth"),$=w("lfoTarget"),he=Math.round(w("note")),h=w("mix"),Z=!!(g&&g.length>0),oe=440*Math.pow(2,(he-69)/12),Y=Math.min(2,f.length),ne=1/(R*m+1),me=1-Math.exp(-1/(T*m+1)),le=1-Math.exp(-1/(K*m+1)),P=1/(.004*m+1),S=1/(.07*m+1),u=m*.45,y=this._ic[0],V=this._ic[1],I=this._ic[2],D=this._ic[3];for(let O=p;O<c;O++){let re=Z?g[0][O]:0,pe=Z&&g.length>1?g[1][O]:re,Be=Math.max(Math.abs(re),Math.abs(pe));this._env+=(Be>this._env?P:S)*(Be-this._env),this._env>.003?this._stage==="up"?(this._amp+=ne*(1-this._amp),this._amp>.999&&(this._amp=1,this._stage="decay")):this._amp+=(L-this._amp)*me:(this._stage="up",this._amp+=(0-this._amp)*le,this._amp<5e-5&&(this._amp=0)),this._lfoPhase+=v/m,this._lfoPhase>=1&&(this._lfoPhase-=1);let Ne=Math.sin(n*this._lfoPhase),fe=1;$>=1.5||$>=.5&&(fe=Math.pow(2,Ne*B/12));let Me=k;$<.5&&(Me*=Math.pow(2,Ne*B*3)),Me=Math.min(u,Math.max(20,Me));let ce=Math.tan(Math.PI*Me/m),Se=1/_,Le=1/(1+ce*(ce+Se)),se=ce*Le,Oe=ce*se,be=0,we=0;for(let de=0;de<7;de++){let J=this._voices[de],Ue=(de-3)/3,Pe=Ue*E*50,Te=oe*fe*Math.pow(2,Pe/1200),Ve=oe*fe*Math.pow(2,-Pe*.8/1200);J.phA+=Te/m,J.phA>=1&&(J.phA-=1),J.phB+=Ve/m,J.phB>=1&&(J.phB-=1);let Ce=(this._wave(x,J.phA)+this._wave(x,J.phB))*.5*.18,ve=Ue*M;be+=Ce*Math.cos((ve+1)*Math.PI/4),we+=Ce*Math.sin((ve+1)*Math.PI/4)}this._subPhase+=oe*.5*fe/m,this._subPhase>=1&&(this._subPhase-=1);let G=Math.sin(n*this._subPhase)*A*.5;be+=G,we+=G;let Ae=be*.62+re*.7,xe=we*.62+pe*.7,W=Ae-V,H=Le*y+se*W,q=V+se*y+Oe*W;y=2*H-y,V=2*q-V;let ke=F?Ae-Se*H-q:q;W=xe-D,H=Le*I+se*W,q=D+se*I+Oe*W,I=2*H-I,D=2*q-D;let Re=F?xe-Se*H-q:q,j=this._amp*($>=1.5?1-B*.5+Ne*B*.5:1)*h;Y>0&&(f[0][O]=re*(1-h)+ke*j),Y>1&&(f[1][O]=pe*(1-h)+Re*j)}this._ic=[y,V,I,D]}}if(!r.PocketProdUnisonProcessor){r.PocketProdUnisonProcessor=i;try{a.registerProcessor(e,i)}catch(o){console.warn(o)}}return i},rt=class extends kt{static async addModules(a,r){await super.addModules(a,r),await ie(a.audioWorklet,Sa,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}})}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}};var mt=class extends bt{constructor(a,r){super(a,r),Object.assign(this._descriptor,$t)}async createAudioNode(){await rt.addModules(this.audioContext,this.moduleId);let a=new rt(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r="#5ce1b9",s={},t={};try{let[u,y]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);s=u||{},t=y||{}}catch(u){console.warn("Unison GUI could not read parameters",u)}let n=new Map;for(let u of Object.values(s)){if(!u||typeof u!="object")continue;let y=typeof u.id=="string"&&u.id?u.id:"";y&&n.set(y,{...u,id:y})}let i=u=>{let y=t[u]?.value;return Number.isFinite(y)?y:n.get(u)?.defaultValue??0},o=(u,y)=>{n.get(u)&&Promise.resolve(a.setParameterValues({[u]:{id:u,value:y,normalized:!1}})).catch(()=>{})},p=u=>Math.max(0,Math.min(1,Number.isFinite(u)?u:0)),c=u=>u>=1e3?`${(u/1e3).toFixed(2)} kHz`:`${Math.round(u)} Hz`,d=u=>`${Math.round(u*100)}%`,l=u=>u<1?`${Math.round(u*1e3)} ms`:`${u.toFixed(2)} s`,g=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],f=u=>{let y=Math.round(Number.isFinite(u)?u:48);return g[(y%12+12)%12]+(Math.floor(y/12)-1)},m=Dt({title:"Unison Synth",subtitle:"7-VOICE UNISON",tagline:"Seven detuned oscillator voices and a sub oscillator with live super-wave spectrum and filter response.",accent:r,variant:"obsidian",screws:!0,presetId:$t.identifier,presets:[{name:"Init Saw",values:{osc:0,detune:.08,spread:.35,sub:.15,cutoff:9e3,resonance:1.2,filterMode:0,attack:.004,decay:.28,sustain:.85,release:.18,lfoRate:1,lfoDepth:0,lfoTarget:0,note:48,mix:.75}},{name:"Rage SuperLead",values:{osc:0,detune:.48,spread:.85,sub:.3,cutoff:5800,resonance:3.8,filterMode:0,attack:.003,decay:.2,sustain:.82,release:.16,lfoRate:5.5,lfoDepth:.12,lfoTarget:1,note:60,mix:.9}},{name:"Pluggnb Sine Bell",values:{osc:3,detune:.12,spread:.5,sub:.1,cutoff:9500,resonance:1.4,filterMode:0,attack:.002,decay:.2,sustain:.08,release:.35,lfoRate:4,lfoDepth:.08,lfoTarget:1,note:72,mix:.8}},{name:"Hyperpop Detune",values:{osc:0,detune:.95,spread:1,sub:.28,cutoff:12e3,resonance:2.4,filterMode:0,attack:.002,decay:.24,sustain:.82,release:.25,lfoRate:6.5,lfoDepth:.18,lfoTarget:1,note:60,mix:.92}},{name:"Sub Zero 808",values:{osc:3,detune:.05,spread:.12,sub:.95,cutoff:420,resonance:2.2,filterMode:0,attack:.002,decay:.3,sustain:.92,release:.07,lfoRate:.2,lfoDepth:0,lfoTarget:0,note:36,mix:.95}},{name:"Dark Pad Choir",values:{osc:0,detune:.58,spread:.9,sub:.3,cutoff:950,resonance:2.8,filterMode:0,attack:.55,decay:.7,sustain:.86,release:.85,lfoRate:.28,lfoDepth:.18,lfoTarget:0,note:48,mix:.82}},{name:"Acid Squelch",values:{osc:0,detune:.06,spread:.25,sub:.35,cutoff:340,resonance:13.5,filterMode:0,attack:.002,decay:.16,sustain:.55,release:.1,lfoRate:3.2,lfoDepth:.55,lfoTarget:0,note:48,mix:.88}},{name:"Super Saw Pad",values:{osc:0,detune:.55,spread:.8,sub:.25,cutoff:2600,resonance:2.2,filterMode:0,attack:.35,decay:.6,sustain:.8,release:1.1,lfoRate:.35,lfoDepth:.2,lfoTarget:0,note:48,mix:.8}},{name:"Warm Analog Bass",values:{osc:1,detune:.22,spread:.3,sub:.7,cutoff:700,resonance:4,filterMode:0,attack:.004,decay:.22,sustain:.55,release:.18,lfoRate:1.5,lfoDepth:.05,lfoTarget:0,note:36,mix:.85}},{name:"Glass Lead",values:{osc:3,detune:.4,spread:.7,sub:.15,cutoff:5200,resonance:1.6,filterMode:1,attack:.01,decay:.35,sustain:.65,release:.45,lfoRate:4.5,lfoDepth:.3,lfoTarget:1,note:60,mix:.75}}]}),b=m.root,w=m.body;b.classList.add("pp-un"),b.style.background="radial-gradient(120% 90% at 18% 0%, rgba(92,225,185,0.2), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(34,211,238,0.14), transparent 58%), linear-gradient(160deg, #0a1d1b 0%, #060b0d 52%, #091817 100%)",b.style.borderColor="rgba(92,225,185,0.24)",Ee("pp-un-style",`.pp-un-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(92,225,185,0.24);background:#06100f;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 18px rgba(0,0,0,0.42);}
.pp-un-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(92,225,185,0.22);background:rgba(0,0,0,0.3);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-un-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#d9fff4;}
.pp-un-strip span:last-child{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#5ce1b9;letter-spacing:0.04em;}
@media (max-width:350px){.pp-un .pp-wgk-title-wrap{flex-basis:100%;}.pp-un .pp-wgk-subtitle{text-align:left;}}`);let x=document.createElement("div");x.className="pp-un-strip";let E=document.createElement("span"),M=document.createElement("span");x.append(E,M),w.appendChild(x);let A=document.createElement("canvas");A.width=520,A.height=190,A.className="pp-un-canvas",A.setAttribute("aria-label","Unison Synth live super-wave and filter spectrum"),w.appendChild(A);let k=new Map,_=new Map,F=(u,y,V={})=>{let I=n.get(y);if(!I)return null;let D=Wt(a,I,i(y),{accent:V.accent||r,size:V.size||56,cap:V.cap||"obsidian",label:V.label,format:V.format});return k.set(y,D),u.appendChild(D.el),D},R=(u,y,V={})=>{let I=n.get(y),D=I&&Array.isArray(I.choices)&&I.choices.length?I.choices.slice():V.fallback||[];if(!D.length)return null;let O=zt(D,Math.round(i(y)),{accent:V.accent||r,variant:V.variant||"segment",columns:V.columns||Math.min(D.length,4),ariaLabel:I?.label||V.label||y,node:a,paramId:y,defaultIndex:Math.round(n.get(y)?.defaultValue??0),onChange:re=>o(y,re)});return _.set(y,O),u.appendChild(O.el),O},T=(u,y)=>{let V=k.get(u);return V&&Number.isFinite(V.getValue())?V.getValue():i(u)||y};w.appendChild(at("Waveform & Filter"));let L=R(w,"osc",{fallback:["Saw","Square","Triangle","Sine"],columns:4}),K=R(w,"filterMode",{fallback:["Low-pass","High-pass"],columns:2,accent:"#22d3ee"}),v=tt(4,{gap:"8px 5px",narrowCols:3});F(v,"cutoff",{label:"Cutoff",format:c,accent:"#22d3ee"}),F(v,"resonance",{label:"Resonance",format:u=>`Q ${u.toFixed(2)}`,accent:"#22d3ee"}),F(v,"detune",{label:"Detune",format:u=>`${Math.round(u*50)} ct`}),F(v,"spread",{label:"Spread",format:d}),F(v,"sub",{label:"Sub",format:d}),F(v,"mix",{label:"Mix",format:d}),F(v,"note",{label:"Root Note",format:f,accent:"#fbbf24"}),w.appendChild(v),w.appendChild(at("Amp / Filter Envelope"));let B=tt(4,{gap:"8px 5px",narrowCols:2});F(B,"attack",{label:"Attack",format:l}),F(B,"decay",{label:"Decay",format:l}),F(B,"sustain",{label:"Sustain",format:d}),F(B,"release",{label:"Release",format:l}),w.appendChild(B),w.appendChild(at("Modulation LFO")),R(w,"lfoTarget",{fallback:["Cutoff","Pitch","Amp"],columns:3,accent:"#fbbf24"});let $=tt(2,{gap:"8px 8px"});F($,"lfoRate",{label:"LFO Rate",format:u=>`${u.toFixed(2)} Hz`,accent:"#fbbf24",size:62}),F($,"lfoDepth",{label:"LFO Depth",format:d,accent:"#fbbf24",size:62}),w.appendChild($);let he=u=>{let y=u&&u.detail&&u.detail.data;if(!y||!y.id)return;let V=n.get(y.id);if(!V)return;let I=Number(y.value);if(!Number.isFinite(I))return;y.normalized&&(I=V.minValue+I*(V.maxValue-V.minValue));let D=k.get(y.id);D&&D.setFromCode(I);let O=_.get(y.id);O&&O.setIndex(Math.round(I))};a.addEventListener("wam-automation",he);let h=A.getContext("2d"),Z=0,oe=!0,Y=0,ne="",me="",le=Math.PI*2,P=(u,y)=>{let V=y-Math.floor(y);return u===0?2*V-1:u===1?V<.5?1:-1:u===2?1-4*Math.abs(V-.5):Math.sin(le*V)},S=()=>{if(!oe)return;Y+=.016;let u=_.get("osc")?.getIndex()??Math.round(i("osc")),y=_.get("filterMode")?.getIndex()??Math.round(i("filterMode")),V=_.get("lfoTarget")?.getIndex()??Math.round(i("lfoTarget")),I=Math.max(40,T("cutoff",2200)),D=Math.max(0,Math.min(1,(T("resonance",3)-.5)/15.5)),O=p(T("detune",.35)),re=p(T("spread",.6)),pe=p(T("sub",.3)),Be=p(T("mix",.65)),ft=Math.max(.05,T("lfoRate",1.1)),Ne=p(T("lfoDepth",.25)),fe=Math.round(T("note",48)),Me=Math.sin(le*Y*ft*.35),ce=n.get("osc")?.choices,Se=Array.isArray(ce)&&ce[u]?String(ce[u]).toUpperCase():["SAW","SQUARE","TRIANGLE","SINE"][u]||"SAW",Le=Array.isArray(n.get("filterMode")?.choices)&&n.get("filterMode").choices[y]?String(n.get("filterMode").choices[y]).toUpperCase():y?"HIGH-PASS":"LOW-PASS",se=n.get("lfoTarget")?.choices,Oe=Array.isArray(se)&&se[V]?String(se[V]).toUpperCase():["CUTOFF","PITCH","AMP"][V]||"CUTOFF",be=`${f(fe)} \xB7 ${Se} \xB7 7 VOICES \xB7 SUB ${Math.round(pe*100)}%`,we=`${Le} ${c(I)} \xB7 LFO ${Oe}`;if(be!==ne&&(ne=be,E.textContent=be),we!==me&&(me=we,M.textContent=we),!h){Z=requestAnimationFrame(S);return}let G=A.width,Ae=A.height;h.clearRect(0,0,G,Ae);let xe=h.createLinearGradient(0,0,G,Ae);xe.addColorStop(0,"#081a18"),xe.addColorStop(.55,"#050d0d"),xe.addColorStop(1,"#071514"),h.fillStyle=xe,h.fillRect(0,0,G,Ae);let W=16,H=16,q=28,ke=82,Re=q+ke/2,ee=124,j=50;h.strokeStyle="rgba(92,225,185,0.1)",h.lineWidth=1;for(let C=0;C<=4;C++){let N=q+ke*C/4;h.beginPath(),h.moveTo(W,N),h.lineTo(G-H,N),h.stroke()}for(let C=0;C<=8;C++){let N=W+(G-W-H)*C/8;h.beginPath(),h.moveTo(N,q),h.lineTo(N,q+ke),h.stroke(),h.strokeStyle="rgba(92,225,185,0.06)",h.beginPath(),h.moveTo(N,ee),h.lineTo(N,ee+j),h.stroke(),h.strokeStyle="rgba(92,225,185,0.1)"}let de=[new Float32Array(161),new Float32Array(161)],J=2.2,Ue=1+(V===2?Me*Ne*.35:0);for(let C=0;C<=160;C++){let N=C/160,z=0;for(let Q=-3;Q<=3;Q++){let ye=Q*O*50/1200,ot=1-Math.abs(Q)*.055*re;z+=P(u,N*J*(1+ye*6)+Y*(.9+.12*Math.abs(Q))+Q*.31)*ot}z=z/7*Be;let te=Math.sin(le*(N*J*.5)-Y*.8)*pe*.8,ue=Math.max(-1.2,Math.min(1.2,(z+te)*Ue));de[0][C]=ue,de[1][C]=z}let Pe=C=>W+C/160*(G-W-H),Te=C=>Re-C*ke*.46;for(let C=-3;C<=3;C++)if(C!==0){h.beginPath();for(let N=0;N<=160;N++){let z=N/160,te=C*O*50/1200,ue=P(u,z*J*(1+te*6)+Y*(.9+.12*Math.abs(C))+C*.31)*.55,Q=Pe(N),ye=Te(ue);N===0?h.moveTo(Q,ye):h.lineTo(Q,ye)}h.strokeStyle=C<0?`rgba(34,211,238,${.13+re*.09})`:`rgba(92,225,185,${.13+re*.09})`,h.lineWidth=1,h.stroke()}h.beginPath();for(let C=0;C<=160;C++){let N=Pe(C),z=Te(de[0][C]);C===0?h.moveTo(N,z):h.lineTo(N,z)}let Ve=h.createLinearGradient(W,0,G-H,0);Ve.addColorStop(0,"#22d3ee"),Ve.addColorStop(.5,"#5ce1b9"),Ve.addColorStop(1,"#d9fff4"),h.save(),h.shadowColor="rgba(92,225,185,0.85)",h.shadowBlur=9,h.strokeStyle=Ve,h.lineWidth=2.4,h.lineJoin="round",h.stroke(),h.restore(),h.lineTo(G-H,Re),h.lineTo(W,Re),h.closePath();let Ce=h.createLinearGradient(0,q,0,q+ke);Ce.addColorStop(0,"rgba(92,225,185,0.16)"),Ce.addColorStop(1,"rgba(92,225,185,0.01)"),h.fillStyle=Ce,h.fill(),h.beginPath();for(let C=0;C<=160;C++){let N=C/160,z=Te(Math.sin(le*(N*J*.5)-Y*.8)*pe*.42),te=Pe(C);C===0?h.moveTo(te,z):h.lineTo(te,z)}h.strokeStyle="rgba(251,191,36,0.5)",h.lineWidth=1.2,h.stroke();let ve=40,nt=Math.log(16e3/ve),Ge=W+Math.log(I/ve)/nt*(G-W-H),Pa=48,st=C=>{let N=C/I,z;y===0?z=1/Math.sqrt(1+Math.pow(N,4)):z=1/Math.sqrt(1+Math.pow(1/Math.max(1e-4,N),4));let te=Math.exp(-Math.pow(Math.log2(N)*2.2,2))*D*.85;return Math.min(1.3,z+te)},He=40,it=G-W-H;h.save();for(let C=0;C<He;C++){let N=(C+.5)/He,z=ve*Math.exp(N*nt),te=.34+.3*Math.abs(Math.sin(N*12.5+Y*1.2+u*.7)),ue=pe*.5*Math.exp(-Math.pow(N*7,2)),Q=p((te*(.45+.55*Be)+ue)*st(z)*(.86+.14*Math.sin(Y*2.2+C*.5))),ye=Math.max(2,Q*j),ot=W+N*it,Ot=Math.max(2,it/He-2),Ut=ee+j-ye,lt=h.createLinearGradient(0,ee,0,ee+j);lt.addColorStop(0,C>He*.72?"#fbbf24":"#5ce1b9"),lt.addColorStop(1,"rgba(34,211,238,0.18)"),h.fillStyle=lt,h.fillRect(ot,Ut,Ot,ye)}h.beginPath();for(let C=0;C<=90;C++){let N=C/90,z=ve*Math.exp(N*nt),te=Math.min(1.25,st(z)),ue=W+N*it,Q=ee+j-te*j*.82;C===0?h.moveTo(ue,Q):h.lineTo(ue,Q)}h.strokeStyle="rgba(251,191,36,0.92)",h.lineWidth=1.8,h.shadowColor="rgba(251,191,36,0.7)",h.shadowBlur=5,h.stroke(),h.restore(),h.setLineDash([3,4]),h.strokeStyle="rgba(217,255,244,0.55)",h.lineWidth=1,h.beginPath(),h.moveTo(Ge,q),h.lineTo(Ge,ee+j),h.stroke(),h.setLineDash([]),h.fillStyle="#d9fff4",h.beginPath(),h.arc(Ge,ee+j-Math.min(1.2,st(I))*j*.82,2.6,0,le),h.fill(),h.font='700 10px "JetBrains Mono", ui-monospace, monospace',h.textBaseline="top",h.textAlign="left",h.fillStyle="#5ce1b9",h.fillText(`7-VOICE SUPER-WAVE \xB7 ${Se} \xB7 ${f(fe)}`,W,8),h.textAlign="right",h.fillStyle="#9fe9d6",h.fillText(`SPREAD ${Math.round(re*100)}% \xB7 DETUNE ${Math.round(O*50)} ct`,G-H,8),h.font='600 9px "JetBrains Mono", ui-monospace, monospace',h.fillStyle="rgba(159,233,214,0.7)",h.textAlign="left",h.fillText("LOW",W,ee+j+4),h.textAlign="right",h.fillText("HIGH",G-H,ee+j+4),h.textAlign="center",h.fillStyle="rgba(251,191,36,0.85)",h.fillText(`CUTOFF ${c(I)}`,Math.max(W+46,Math.min(G-H-46,Ge)),ee+j+4),Z=requestAnimationFrame(S)};return Z=requestAnimationFrame(S),b.disconnectGui=()=>{oe=!1,cancelAnimationFrame(Z),a.removeEventListener("wam-automation",he)},b}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{mt as default};
