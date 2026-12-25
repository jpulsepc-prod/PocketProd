var St=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},tt=St,Pt=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),p=Math.min(this._storageCapacity()-s,o),c=o-p;return this._copy(t,0,this.storage,s,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),p=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let c=Math.min(this._storageCapacity()-n,p),u=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,u)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,p){for(let c=0;c<p;c++)s[o+c]=t[n+c]}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=a)}return a},rt=Pt,Vt=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=a.DefaultArrayCapacity:o=Math.max(o,a.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*o;return t.getStorageForCapacity(p,s)}constructor(t,n,s,o,p=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=a.DefaultArrayCapacity:p=Math.max(p,a.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=a)}return a},Ft=Vt;var Ct=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=a.DefaultExtraBytesPerEvent:s=Math.max(s,a.DefaultExtraBytesPerEvent);let o=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,u)=>{let l=0;switch(c){case"wam-automation":l=a.WamAutomationEventBytes;break;case"wam-transport":l=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=l,this._encodeEventType[c]=u,this._decodeEventType[u]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,u=this._encodeParameterId[c.id],{value:l,normalized:d}=c;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,d?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,{currentBar:u,currentBarStarted:l,tempo:d,timeSigNumerator:h,timeSigDenominator:b,playing:g}=c;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,d),n+=8,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,b),n+=1,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,{bytes:u}=c,l=0;for(;l<3;)this._eventBytesView.setUint8(n,u[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:h}=t;p=new TextEncoder().encode(h.instanceId)}else{let{data:h}=t;p=h.bytes}let c=p.length,u=this._eventSizeBytes[s];n=this._writeHeader(u+c,s,o),this._eventBytesView.setUint32(n,c),n+=4;let l=n+c;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let u=this._decodeParameterId[o];return{type:n,time:s,data:{id:u,value:p,normalized:c}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let d=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:p,tempo:c,timeSigNumerator:u,timeSigDenominator:l,playing:d}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],p=0;for(;p<3;)o[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(o);if(p.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let u={instanceId:new TextDecoder().decode(p)};return{type:n,time:s,data:u}}else return{type:n,time:s,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,p=0;for(;p<n;){let c=t[p],u=this._encode(c),l=u.byteLength,d=0;if(s>=l)l===0?o++:d=this._rb.push(u);else break;s-=d,p++}return p-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(p),n-=s;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=a)}return a},at=Ct,It=(e,r,...a)=>{let i=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},ue=It,Bt=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=a)}return a},Nt=Bt,Lt=e=>{let r=globalThis,a=(p,c)=>c===0?p:p**1.5**-c,i=(p,c)=>c===0?p:p**1.5**c,t=(p,c,u,l=0)=>a(c===0&&u===1?p:(p-c)/(u-c)||0,l),n=(p,c,u,l=0)=>c===0&&u===1?i(p,l):i(p,l)*(u-c)+c,s=(p,c,u)=>p>=c&&p<=u;class o{constructor(c,u={}){let{type:l,label:d,defaultValue:h,minValue:b,maxValue:g,discreteStep:M,exponent:f,choices:y,units:_}=u;l===void 0&&(l="float"),d===void 0&&(d=""),h===void 0&&(h=0),y===void 0&&(y=[]),l==="boolean"||l==="choice"?(M=1,b=0,y.length?g=y.length-1:g=1):(b===void 0&&(b=0),g===void 0&&(g=1),M===void 0&&(M=0),f===void 0&&(f=0),_===void 0&&(_=""));let A=`Param config error | ${c}: `;if(b>=g)throw Error(A.concat("minValue must be less than maxValue"));if(!s(h,b,g))throw Error(A.concat("defaultValue out of range"));if(M%1||M<0)throw Error(A.concat("discreteStep must be a non-negative integer"));if(M>0&&(b%1||g%1||h%1))throw Error(A.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!y.length)throw Error(A.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=d,this.type=l,this.defaultValue=h,this.minValue=b,this.maxValue=g,this.discreteStep=M,this.exponent=f,this.choices=y,this.units=_}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(r.AudioWorkletProcessor){let p=r.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=o)}return o},Rt=Lt,Tt=e=>{let r=globalThis,a=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(a),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=s;this._discrete=!!c,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,p=t._tableReferences[s];if(p){let c=p.indexOf(o);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),p=this._tableKey,{id:c}=this.info;if(o!==p){if(t._tables[o]){let u=t._tableReferences[o];u?u.push(c):t._tableReferences[o]=[c]}else{let u=Math.abs(s);u=Math.pow(3-u,u*(u+2));let l=u===1,d=this._N,h=new Float32Array(d+1);if(l)for(let b=0;b<=d;++b)h[b]=b/d;else for(let b=0;b<=d;++b)h[b]=(b/d)**u;t._tables[o]=h,t._tableReferences[o]=[c]}this._removeTableReference(p),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let p=o-s,c=0,u=this._N-this._n;if(this._discrete||!u)c=p;else{if(u<p&&(c=Math.min(p-u,a),o-=c),o>s)if(this._inverted)for(let l=s;l<o;++l){let d=1-this._table[this._N-++this._n];this.values[l]=this._startValue+d*this._deltaValue}else for(let l=s;l<o;++l){let d=this._table[++this._n];this.values[l]=this._startValue+d*this._deltaValue}c>0&&(s=o,o+=c)}c>0&&(this.values.fill(this._endValue,s,o),this._filled+=c),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Dt=Tt,zt=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:i}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:p}=t;class c extends a{constructor(l){super();let{groupId:d,moduleId:h,instanceId:b,useSab:g}=l.processorOptions;if(!h)throw Error("must provide moduleId argument in processorOptions!");if(!b)throw Error("must provide instanceId argument in processorOptions!");this.groupId=d,this.moduleId=h,this.instanceId=b,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!g&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let d=0;for(;d<l.length;)this._eventQueue.push({id:0,event:l[d]}),d++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,d,h){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let b=this._getProcessingSlices(),g=0;for(;g<b.length;){let{range:M,events:f}=b[g],[y,_]=M,A=0;for(;A<f.length;)this._processEvent(f[A]),A++;this._interpolateParameterValues(y,_),this._process(y,_,l,d,h),g++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let d=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(d,256)})}_configureSab(){let d=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(d),this._eventReader.setParameterIds(d)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:d}})}async _onMessage(l){if(l.data.request){let{id:d,request:h,content:b}=l.data,g={id:d,response:h},M=h.split("/"),f=M[0],y=M[1];if(g.content="error",f==="get")if(y==="parameterInfo"){let{parameterIds:_}=b;_.length||(_=Object.keys(this._parameterInfo));let A={},x=0;for(;x<_.length;){let k=_[x];A[k]=this._parameterInfo[k],x++}g.content=A}else if(y==="parameterValues"){let{normalized:_,parameterIds:A}=b;g.content=this._getParameterValues(_,A)}else y==="state"?g.content=this._getState():y==="compensationDelay"&&(g.content=this.getCompensationDelay());else if(f==="set"){if(y==="parameterValues"){let{parameterValues:_}=b;this._setParameterValues(_,!0),delete g.content}else if(y==="state"){let{state:_}=b;this._setState(_),delete g.content}}else if(f==="add"){if(y==="event"){let{event:_}=b;this._eventQueue.push({id:d,event:_}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(f==="remove"){if(y==="events"){let _=this._eventQueue.map(A=>A.id);this.clearEvents(),g.content=_}}else if(f==="connect"){if(y==="events"){let{wamInstanceId:_,output:A}=b;this._connectEvents(_,A),delete g.content}}else if(f==="disconnect"){if(y==="events"){let{wamInstanceId:_,output:A}=b;this._disconnectEvents(_,A),delete g.content}}else if(f==="initialize"){if(y==="processor")this._initialize(),this._initialized=!0,delete g.content;else if(y==="eventSab"){let{mainToAudioEventSab:_,audioToMainEventSab:A}=b;this._audioToMainEventSab=A,this._mainToAudioEventSab=_;let x=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,x),this._eventReader=new s(n,this._mainToAudioEventSab,x),this._eventSabReady=!0,delete g.content}}this.port.postMessage(g)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,d){let h={};(!d||!d.length)&&(d=Object.keys(this._parameterState));let b=0;for(;b<d.length;){let g=d[b],M=this._parameterState[g];h[g]={id:g,value:l?M.normalizedValue:M.value,normalized:l},b++}return h}_setParameterValues(l,d){let h=Object.keys(l),b=0;for(;b<h.length;)this._setParameterValue(l[h[b]],d),b++}_setParameterValue(l,d){let{id:h,value:b,normalized:g}=l,M=this._parameterState[h];if(!M)return;g?M.normalizedValue=b:M.value=b;let f=this._parameterInterpolators[h];d?f.setEndValue(M.value):f.setStartValue(M.value)}_interpolateParameterValues(l,d){let h=Object.keys(this._parameterInterpolators),b=0;for(;b<h.length;)this._parameterInterpolators[h[b]].process(l,d),b++}_connectEvents(l,d){i.connectEvents(this.groupId,this.instanceId,l,d)}_disconnectEvents(l,d){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,d)}_getProcessingSlices(){let l="add/event",{currentTime:d,sampleRate:h}=r,b={};this._eventQueueRequiresSort&&(this._eventQueue.sort((_,A)=>_.event.time-A.event.time),this._eventQueueRequiresSort=!1);let g=0;for(;g<this._eventQueue.length;){let{id:_,event:A}=this._eventQueue[g],x=A.time-d,k=x>0?Math.round(x*h):0;if(k<this._samplesPerQuantum)b[k]?b[k].push(A):b[k]=[A],_?this.port.postMessage({id:_,response:l}):this._eventSabReady?this._eventWriter.write(A):this.port.postMessage({event:A}),this._eventQueue.shift(),g=-1;else break;g++}let M=[],f=Object.keys(b);f[0]!=="0"&&(f.unshift("0"),b[0]=[]);let y=f.length-1;for(g=0;g<f.length;){let _=f[g],A=parseInt(_),x=g<y?parseInt(f[g+1]):this._samplesPerQuantum;M.push({range:[A,x],events:b[_]}),g++}return M}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,d,h,b,g){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Wt=zt,Ne=rt(),Le=at(),nt=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await ue(a,rt,r),await ue(a,at,r),await ue(a,Ft,r),await ue(a,Nt,r),await ue(a,Rt,r),await ue(a,Dt,r),await ue(a,Wt,r)}constructor(e,r){let{audioContext:a,groupId:i,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:i,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let i=e[r],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,p)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||p()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:i,eventSab:t}=r;if(a){let{id:n,content:s}=r,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=Le.getStorageForEventCapacity(Ne,n),this._audioToMainEventSab=Le.getStorageForEventCapacity(Ne,n),this._eventWriter=new Le(Ne,this._mainToAudioEventSab,s),this._eventReader=new Le(Ne,this._audioToMainEventSab,s);let o="initialize/eventSab",p=this._generateMessageId();new Promise((c,u)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var q=e=>Math.max(0,Math.min(1,e)),te=(e,r,a)=>e<r?r:e>a?a:e;function xe(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function be(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>a===0?o:Math.pow(o,Math.pow(1.5,-a));if(i===0&&t===1)return q(n(r));let s=(r-i)/(t-i||1);return q(n(Number.isFinite(s)?s:0))}function Re(e,r){let a=q(r),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=u=>i===0?u:Math.pow(u,Math.pow(1.5,i)),o=t===0&&n===1?s(a):s(a)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=o;return p>0&&(c=t+Math.round((o-t)/p)*p),te(c,t,n)}function it(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-p)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=r.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function mt(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function $e(e){let r=document.createElement("span");return r.textContent=e,r}var Ie=`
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
`,st={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Ae="#FF8800",ht="#FFB259",ze="#4ADE80";function Me(e,r,a,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function bt(e,r,a,i,t){let n=Me(e,r,a,i),s=Me(e,r,a,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function $t(e,r,a,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=st[e]||st.obsidian,o=-135+q(t)*270,p=Me(50,50,39.6,o),c=Me(50,50,45.2,o),u=[];for(let l=0;l<=12;l++){let d=-135+270*l/12,h=l%2===0,b=Me(50,50,h?45.5:46.2,d),g=Me(50,50,h?49:48.2,d);u.push(`<line x1="${b.x.toFixed(2)}" y1="${b.y.toFixed(2)}" x2="${g.x.toFixed(2)}" y2="${g.y.toFixed(2)}" stroke="rgba(210,218,224,${h?.7:.36})" stroke-width="${h?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${Ae}"/>
        <stop offset="62%" stop-color="${ht}"/>
        <stop offset="100%" stop-color="${ze}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${bt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${ze}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${ze}"/>
    </g>
  `,n}var Ot="riffbox-studio",Gt=3,Oe="kv",Te=null;function ft(){return Te||(Te=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=i=>{r||(r=!0,e(i))};try{let i=indexedDB.open(Ot,Gt);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>a(i.result),i.onerror=()=>a(null),i.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),Te)}function Je(e){return`pluginUserPresets:${e}`}function wt(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,i]of Object.entries(e)){let t=Number(i);a&&Number.isFinite(t)&&(r[a]=t)}return r}function xt(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,p=o,c=1;for(;a.has(p);)c+=1,p=`${o}-${c}`;a.add(p);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:p,name:s,createdAt:u,values:wt(n.values)})}return r}function kt(e){return`riffbox:${Je(e)}`}function qe(e){try{let r=window.localStorage.getItem(kt(e));return r?xt(JSON.parse(r)):[]}catch{return[]}}function De(e,r){try{return window.localStorage.setItem(kt(e),JSON.stringify(r)),!0}catch{return!1}}async function Ht(e){let r=await ft();return r?new Promise(a=>{try{let i=r.transaction(Oe,"readonly").objectStore(Oe).get(Je(e));i.onsuccess=()=>a(xt(i.result)),i.onerror=()=>a(qe(e))}catch{a(qe(e))}}):qe(e)}async function Ut(e,r){let a=await ft();return a?new Promise(i=>{try{let t=a.transaction(Oe,"readwrite");t.objectStore(Oe).put(JSON.parse(JSON.stringify(r)),Je(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(De(e,r)),t.onabort=()=>i(De(e,r))}catch{i(De(e,r))}}):De(e,r)}var ot=new WeakMap,Fe=null,lt=0;function qt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=Fe;return r&&!r.node?(r.node=e,ot.set(e,r),Fe=null,r):ot.get(e)??null}function vt(e,r){if(!e)return;let a=qt(e);a&&a.addControl(r)}function jt(e){let r=[],a=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:wt(i.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function Kt(e,r,a){let i=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=jt(a.presets),n=[],s=[],o="__custom",p=!1,c=!1,u="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let d=document.createElement("button");d.type="button",d.className="pp-wgk-preset-arrow pp-wgk-preset-prev",d.textContent="\u25C0",d.title="Previous preset",d.setAttribute("aria-label","Previous preset");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-next",h.textContent="\u25B6",h.title="Next preset",h.setAttribute("aria-label","Next preset");let b=document.createElement("span");b.className="pp-wgk-preset-pick";let g=document.createElement("select");g.className="pp-wgk-preset-select",g.setAttribute("aria-label","Preset"),g.title="Choose a factory or user preset",b.appendChild(g);let M=document.createElement("button");M.type="button",M.className="pp-wgk-preset-save",M.textContent="+ Save",M.title="Save the current knob positions as a custom preset",M.setAttribute("aria-label","Save current settings as a custom preset"),l.append(d,b,h,M);let f=document.createElement("form");f.className="pp-wgk-preset-form",f.hidden=!0;let y=document.createElement("input");y.type="text",y.className="pp-wgk-preset-input",y.maxLength=32,y.placeholder="Preset name",y.setAttribute("aria-label","New preset name"),y.autocomplete="off",y.spellcheck=!1;let _=document.createElement("button");_.type="submit",_.className="pp-wgk-preset-confirm",_.textContent="Save";let A=document.createElement("button");A.type="button",A.className="pp-wgk-preset-cancel",A.textContent="Cancel",f.append(y,_,A),r.append(l,f);let x=()=>[...t.map((v,w)=>({key:`f:${w}`,kind:"factory",name:v.name,values:v.values})),...n.map(v=>({key:`u:${v.id}`,kind:"user",name:v.name,values:v.values}))],k=()=>{let v=new Set,w=[];for(let P of s)v.has(P.paramId)||(v.add(P.paramId),w.push(P));return w},B=()=>{let v={};for(let w of k()){let P=w.getValue();Number.isFinite(P)&&(v[w.paramId]=P)}return v},I=(v,w)=>Object.prototype.hasOwnProperty.call(v,w.paramId)&&Number.isFinite(v[w.paramId])?v[w.paramId]:w.defaultValue,N=v=>{let w=k();if(w.length===0)return!1;for(let P of w){let D=P.getValue(),V=I(v.values,P);if(!Number.isFinite(D)||Math.abs(D-V)>Math.max(1e-4,Math.abs(V)*5e-4))return!1}return!0},F=()=>{let v=JSON.stringify([t.map(w=>w.name),n.map(w=>[w.id,w.name])]);if(v!==u){u=v,g.innerHTML="";let w=document.createElement("option");w.value="__custom",w.textContent="Custom",w.disabled=!0,g.appendChild(w);let P=document.createElement("optgroup");P.label="Factory Presets",t.forEach((V,W)=>{let le=document.createElement("option");le.value=`f:${W}`,le.textContent=V.name,P.appendChild(le)}),g.appendChild(P);let D=document.createElement("optgroup");if(D.label="User Saved Presets",n.length===0){let V=document.createElement("option");V.value="__none",V.textContent="No saved presets yet",V.disabled=!0,D.appendChild(V)}else n.forEach(V=>{let W=document.createElement("option");W.value=`u:${V.id}`,W.textContent=V.name,D.appendChild(W)});g.appendChild(D)}g.value=o,g.value!==o&&(g.value="__custom")},z=()=>{if(c||p)return;let w=x().find(P=>N(P));o=w?w.key:"__custom",F()},E=(v,w,P)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:v,presetKind:w,values:{...P}}}))}catch{}},R=v=>{c=!0;try{let w=new Map;for(let P of k())w.set(P.paramId,I(v.values,P));for(let P of s){let D=w.get(P.paramId);if(D!==void 0)try{P.apply(D)}catch{}}}finally{c=!1}o=v.key,F(),E(v.name,v.kind,B())},m=v=>{let w=x();if(w.length===0)return;let P=w.findIndex(W=>W.key===o),D=P<0?v>0?0:w.length-1:(P+v+w.length)%w.length;R(w[D]);let V=g.value;g.value=V};d.addEventListener("click",()=>m(-1)),h.addEventListener("click",()=>m(1)),g.addEventListener("change",()=>{let v=x().find(w=>w.key===g.value);v?R(v):F()});let ge="",$=()=>{let v=x().find(P=>P.key===o),w=`My Preset ${n.length+1}`;v&&v.name.toLowerCase()!=="init"&&(w=`${v.name} Custom`),n.some(P=>P.name.toLowerCase()===w.toLowerCase())&&(w=`My Preset ${n.length+1}`),ge=w,y.value=w,f.hidden=!1,window.setTimeout(()=>{try{y.focus({preventScroll:!0}),y.select()}catch{}},0)},J=()=>{f.hidden=!0},me=(v,w)=>{M.textContent=v,M.dataset.state=w?"saved":"error",window.setTimeout(()=>{p||(M.textContent="+ Save",delete M.dataset.state)},1300)},Se=async()=>{let v=y.value.trim().slice(0,32)||ge||`My Preset ${n.length+1}`,w=B(),P=n.find(W=>W.name.toLowerCase()===v.toLowerCase()),D="";if(P)P.values=w,P.createdAt=Date.now(),D=`u:${P.id}`;else{lt+=1;let W=`p${Date.now().toString(36)}${lt.toString(36)}`;n.push({id:W,name:v,values:w,createdAt:Date.now()}),D=`u:${W}`}let V=await Ut(i,n);p||(J(),o=D,F(),me(V?"Saved":"Save failed",V),E(v,"user",w))};M.addEventListener("click",()=>{if(!f.hidden){J();return}$()}),A.addEventListener("click",()=>{J();try{M.focus({preventScroll:!0})}catch{}}),y.addEventListener("keydown",v=>{v.key==="Escape"&&(v.preventDefault(),J())}),f.addEventListener("submit",v=>{v.preventDefault(),Se()});let re=()=>{window.setTimeout(z,0)};e.addEventListener("pointerup",re),e.addEventListener("keyup",re),e.addEventListener("wheel",()=>window.setTimeout(z,30),{passive:!0});let S={node:null,element:l,addControl:v=>{s.push(v)}};return Fe=S,F(),(async()=>{let v=await Ht(i);if(p)return;n=v;let w=x();o.startsWith("u:")&&!w.some(P=>P.key===o)&&(o="__custom"),F(),z()})(),{element:l,destroy:()=>{p=!0,Fe===S&&(Fe=null),e.removeEventListener("pointerup",re),e.removeEventListener("keyup",re)}}}function yt(e){xe("pp-wgk-base",Ie);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${u}`,r.appendChild(l)}let a=document.createElement("div");a.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),a.appendChild(i),e.subtitle){let u=$e(e.subtitle);u.className="pp-wgk-subtitle",a.appendChild(u)}let o=Kt(r,a,e);r.appendChild(a);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,r.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",r.appendChild(c),{root:r,body:c,header:a,titleEl:t,taglineEl:p,presetBar:o.element}}function _t(e=2,r={}){xe("pp-wgk-base",Ie);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function Xe(e){xe("pp-wgk-base",Ie);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}var je=0;function Yt(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function Qt(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function Et(e,r,a,i={}){xe("pp-wgk-base",Ie),je+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${je}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||Ae,s=i.size||70,o=i.cap||"obsidian",p=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":ht),c=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${s}px`),u.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let E=$e(c.toUpperCase());E.className="pp-wgk-knob-label",E.title=c,u.appendChild(E)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",c);let d=be(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),h=$t(o,n,p,je,d);l.appendChild(h),u.appendChild(l);let b=null;i.showValue!==!1&&(b=$e(""),b.className="pp-wgk-knob-value",u.appendChild(b));let g=h.querySelector(".pp-wgk-knob-arc"),M=h.querySelector(".pp-wgk-knob-arc-glow"),f=h.querySelector(".pp-wgk-knob-pointer"),y=document.createElement("span");y.className="pp-wgk-knob-aura",y.setAttribute("aria-hidden","true"),l.insertBefore(y,h),e&&ar(e,u,l,M,g,n);let _=Number(t.minValue),A=Number(t.maxValue),x=Number(t.defaultValue),k=Re(t,be(t,Number.isFinite(a)?a:x)),B=()=>{let E=be(t,k),R=-135+E*270;if(g&&M)if(E>.004){let m=bt(50,50,41.5,-135,R);g.setAttribute("d",m),M.setAttribute("d",m),g.style.opacity="1",M.style.opacity="0.7"}else g.setAttribute("d",""),M.setAttribute("d","");f&&f.setAttribute("transform",`rotate(${R.toFixed(2)} 50 50)`),b&&(b.textContent=it(t,k)),l.setAttribute("aria-valuemin",String(_)),l.setAttribute("aria-valuemax",String(A)),l.setAttribute("aria-valuenow",String(k)),l.setAttribute("aria-valuetext",it(t,k))},I=(E,R=!1)=>{if(!Number.isFinite(E))return;let m=Re(t,be(t,E));if(!R&&Math.abs(m-k)<1e-12){B();return}k=m,B(),R&&(i.onInput?i.onInput(k):mt(e,t.id,k),Qt(u,t.id,k))},N=(E,R=!1)=>I(Re(t,q(E)),R),F=null;l.addEventListener("pointerdown",E=>{if(!(E.button!==void 0&&E.button!==0)){F={pointerId:E.pointerId,startY:E.clientY,startNorm:be(t,k)};try{l.setPointerCapture(E.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),E.preventDefault()}}),l.addEventListener("pointermove",E=>{if(!F||F.pointerId!==E.pointerId)return;let R=E.shiftKey?480:150;N(F.startNorm+(F.startY-E.clientY)/R,!0)});let z=E=>{!F||E&&F.pointerId!==E.pointerId||(F=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",z),l.addEventListener("pointercancel",z),l.addEventListener("lostpointercapture",z),l.addEventListener("wheel",E=>{E.preventDefault();let R=be(t,k),m=(E.deltaY<0?1:-1)*(E.shiftKey?.008:.025);N(R+m,!0)},{passive:!1}),l.addEventListener("dblclick",()=>I(x,!0)),l.addEventListener("keydown",E=>{let R=be(t,k);if(E.key==="ArrowUp"||E.key==="ArrowRight")R+=E.shiftKey?.1:.02;else if(E.key==="ArrowDown"||E.key==="ArrowLeft")R-=E.shiftKey?.1:.02;else if(E.key==="PageUp")R+=.1;else if(E.key==="PageDown")R-=.1;else if(E.key==="Home")R=0;else if(E.key==="End")R=1;else return;E.preventDefault(),N(R,!0)}),e&&vt(e,{paramId:t.id,getValue:()=>k,apply:E=>I(E,!0),defaultValue:x}),Yt(u,t.id,E=>I(E,!1)),B(),{el:u,info:t,getValue:()=>k,setValue:I,setFromCode:E=>{Number.isFinite(E)&&(k=Re(t,be(t,E)),B())}}}function Mt(e,r,a={}){xe("pp-wgk-base",Ie);let i=a.accent||Ae,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${a.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,a.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),a.ariaLabel&&t.setAttribute("role","group"),a.ariaLabel&&t.setAttribute("aria-label",a.ariaLabel);let s=[],o=te(Math.round(r),0,Math.max(0,e.length-1)),p=te(Math.round(a.defaultIndex??r),0,Math.max(0,e.length-1)),c=()=>{s.forEach((l,d)=>{let h=d===o;l.setAttribute("aria-pressed",String(h)),l.style.borderColor=h?i:"",l.style.background=h?a.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",l.style.color=h?a.variant==="push"?"":"#ffffff":"",l.style.boxShadow=h&&a.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,d)=>{let h=document.createElement("button");h.type="button",h.className="pp-wgk-btn",h.title=l,h.setAttribute("aria-label",l);let b=$e(l);b.style.display="block",b.style.overflow="hidden",b.style.textOverflow="ellipsis",b.style.whiteSpace="nowrap",h.appendChild(b),h.addEventListener("click",()=>{o!==d&&(o=d,c(),a.onChange&&a.onChange(o))}),s.push(h),t.appendChild(h)});let u=(l,d=!1)=>{let h=te(Math.round(l),0,Math.max(0,e.length-1));if(h===o){c();return}o=h,c(),d&&a.onChange&&a.onChange(o)};if(a.node&&a.paramId){let l=a.paramId;vt(a.node,{paramId:l,getValue:()=>o,apply:d=>{let h=te(Math.round(d),0,Math.max(0,e.length-1));u(h,!0),mt(a.node,l,h)},defaultValue:p})}return c(),{el:t,getIndex:()=>o,setIndex:u}}var we=32,ae=64,pt=new WeakMap;function Jt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function ct(e,r=0,a=1){let i=Number(e);return Number.isFinite(i)?te(i,r,a):r}function dt(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(we),wave:new Float32Array(ae),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Xt(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let i=r.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(a=i)}}catch{}if(!a)try{let i=r&&r.context;if(i&&typeof i.createAnalyser=="function"&&typeof r.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function Zt(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,i=null;try{a&&typeof a.getMeterState=="function"&&(i=a.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of s){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of o){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=ct(t),e.meterPeak=ct(n)}function er(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let i=e.lastSample>0?te((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,Xt(e),Zt(e,r);let t=0,n=0,s=0,o=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let f=e.timeFloat,y=0,_=0;for(let x=0;x<f.length;x++){let k=f[x];y+=k*k;let B=k<0?-k:k;B>_&&(_=B)}t=Math.sqrt(y/Math.max(1,f.length)),n=_;let A=Math.max(1,Math.floor(f.length/ae));for(let x=0;x<ae;x++)a.wave[x]=te(f[Math.min(f.length-1,x*A)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let f=e.timeBytes,y=0,_=0;for(let x=0;x<f.length;x++){let k=(f[x]-128)/128;y+=k*k;let B=k<0?-k:k;B>_&&(_=B)}t=Math.sqrt(y/Math.max(1,f.length)),n=_;let A=Math.max(1,Math.floor(f.length/ae));for(let x=0;x<ae;x++)a.wave[x]=te(((f[Math.min(f.length-1,x*A)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let f=e.freq.length,y=Math.max(2,Math.floor(f*.06)),_=Math.max(y+1,Math.floor(f*.28)),A=Math.max(_+1,Math.floor(f*.82)),x=(k,B)=>{let I=0,N=Math.min(f,B);for(let F=k;F<N;F++)I+=e.freq[F];return N>k?I/(N-k)/255:0};s=x(1,y),o=x(y,_),p=x(_,A);for(let k=0;k<we;k++){let B=k/we,I=(k+1)/we,N=Math.max(1,Math.floor(1+Math.pow(B,1.8)*(f-2))),F=Math.max(N+1,Math.floor(1+Math.pow(I,1.8)*(f-2))),z=0;for(let E=N;E<Math.min(f,F);E++)z=Math.max(z,e.freq[E]);a.spectrum[k]=Math.pow(z/255,.82)}}}catch{}let u=q(Math.max(t*2.8,e.meterLevel));n=q(Math.max(n*1.35,e.meterPeak,u*.82));let l=u>.014||n>.03;if(!c)for(let f=0;f<we;f++){let y=l?n*Math.pow(1-f/we,.8)*(.55+.45*Math.sin(r*.004+f*.7)):0;a.spectrum[f]+=(Math.max(0,y)-a.spectrum[f])*.25}let d=te(i*28,.05,.7),h=te(i*6.5,.02,.25);a.level+=(u-a.level)*(u>a.level?d:h),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-i*5.2)),a.bass+=(q(s*1.25)-a.bass)*(s>a.bass?.45:.16),a.mid+=(q(o*1.2)-a.mid)*(o>a.mid?.45:.16),a.high+=(q(p*1.35)-a.high)*(p>a.high?.45:.16),a.active=l,a.time=r/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let b=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let g=q(Math.max(b*2.2,(n-e.slowLevel*.55)*1.15));a.transient=g,g>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,g*1.15)),e.springVel+=g*6.5),e.kick*=Math.exp(-i*4.8);let M=l?a.level*.55+a.peak*.65:0;return e.springVel+=(M-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=q(Math.max(e.kick,e.spring*.55)),a}function tr(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=dt(e);return a.triedAnalyser=!0,a}let r=pt.get(e);return r||(r=dt(e),pt.set(e,r)),r}function ut(e){let r=tr(e);return er(r,Jt())}var Ve=[],rr=new WeakMap,gt=new WeakMap,Ye=new WeakMap,Ce=0,We=0;function ar(e,r,a,i,t,n){Ve.push({node:e,el:r,stage:a,glowEl:i,arcEl:t,accent:n,deadFrames:0}),lr()}function nr(e){let r=(e||Ae).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Ke(e,r){let[a,i,t]=nr(e);return`rgba(${a},${i},${t},${q(r).toFixed(3)})`}function ir(e,r){if(!e||gt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",a.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(ae),new Float32Array(ae),new Float32Array(ae)],deadFrames:0};r.overlayList.push(n),gt.set(e,n)}function sr(e,r,a,i){let t=Ye.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Ye.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>ir(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function or(e,r,a){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let p=a/1e3,c=r.level,u=r.peak,l=Math.min(1.4,r.spring),d=q(c*.62+l*.48+u*.18),h=Ae;e.trails.pop();let b=new Float32Array(ae);for(let x=0;x<ae;x++){let k=r.wave[x]||0,B=Math.sin(p*2.2+x*.36)*.14+Math.sin(p*3.7+x*.91)*.05;b[x]=k*(.35+u*.9+l*.35)+B*(r.active?.25:.55)}e.trails.unshift(b),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let g=o*.58,M=o*(.04+Math.min(.14,d*.1+u*.055));for(let x=e.trails.length-1;x>=0;x--){let k=e.trails[x],B=(.1+d*.32)*(1-x*.3);n.beginPath();for(let I=0;I<ae;I++){let N=I/(ae-1)*s,F=g+k[I]*M;I===0?n.moveTo(N,F):n.lineTo(N,F)}n.strokeStyle=Ke(h,B),n.lineWidth=Math.max(.7,(.8+d*1.35)*(1-x*.2)*(s/480)),n.lineJoin="round",n.shadowColor=h,n.shadowBlur=4+u*8+l*5,n.stroke()}let f=we,y=Math.max(1,s*.0035),_=Math.max(1.2,(s-y*(f-1))/f-y),A=o*(.06+Math.min(.2,d*.15+l*.06));for(let x=0;x<f;x++){let k=r.spectrum[x]||0;!r.active&&k<.01&&(k=.05+.05*Math.max(0,Math.sin(p*2.4+x*.55)));let B=Math.pow(q(k),.85)*(.35+d*.75),I=Math.max(1,B*A),N=x*(_+y),F=n.createLinearGradient(0,o,0,o-I);F.addColorStop(0,Ke(Ae,.08+d*.18)),F.addColorStop(.65,Ke(ze,.2+d*.3)),F.addColorStop(1,`rgba(74,222,128,${(.16+d*.42).toFixed(3)})`),n.fillStyle=F,n.shadowColor=h,n.shadowBlur=2+u*5,n.fillRect(N,o-I,_,I)}n.restore()}function Qe(e){Ce=0;let r=!1;for(let a=Ve.length-1;a>=0;a--){let i=Ve[a];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Ve.splice(a,1);continue}i.deadFrames=0,r=!0;let t=i.el.closest(".pp-wgk");t&&sr(t,i.node,i.accent,e);let n=ut(i.node),s=q(n.level*.52+n.peak*.42+n.kick*.55),o=te(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=te(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}Ve.forEach(a=>{if(!a.el.isConnected)return;let i=a.el.closest(".pp-wgk");if(!i)return;let t=Ye.get(i);if(!t)return;let n=ut(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(r=!0,or(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=rr.get(s);if(!o)continue;let p=Number(s.dataset.ppSet||"0");e-p>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",q(n.level*.5+n.kick*.7).toFixed(3))}}),r?(We=0,Ce=requestAnimationFrame(Qe)):(We+=1,We<40&&(Ce=requestAnimationFrame(Qe)))}function lr(){typeof requestAnimationFrame=="function"&&(Ce||(We=0,Ce=requestAnimationFrame(Qe)))}var At={identifier:"com.riffbox.wam.altervox",name:"PocketProd AlterVox",vendor:"PocketProd.",description:"PSOLA/granular Pitch (-12 to +12 st) and Formant (-12 to +12 st) shifter with Quantize / Robot pitch-lock mode, tube Drive and Mix.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","vocal","pitch","formant","alterboy","robot","quantize","shifter"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},pr=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=a,n=Math.PI,s=Math.PI*2,o=(b,g,M)=>b<g?g:b>M?M:b,p=8192,c=1024,u=c*2+8,l=(b,g,M,f)=>{let y=Math.pow(10,M/40),_=2*n*b/f,A=Math.cos(_),x=Math.sin(_)/(2*Math.max(.2,g)),k=1+x/y;return[(1+x*y)/k,-2*A/k,(1-x*y)/k,-2*A/k,(1-x/y)/k]},d=(b,g)=>{let M=Math.floor(g),f=g-M,y=b[(M%p+p)%p],_=b[((M+1)%p+p)%p];return y+(_-y)*f};class h extends i{constructor(g){super(g),this._blocks=0}_generateWamParameterInfo(){return{pitch:new t("pitch",{type:"float",label:"Pitch",defaultValue:0,minValue:-12,maxValue:12,units:"st"}),formant:new t("formant",{type:"float",label:"Formant",defaultValue:0,minValue:-12,maxValue:12,units:"st"}),mode:new t("mode",{type:"choice",label:"Mode",defaultValue:0,minValue:0,maxValue:2,choices:["Free","Quantize","Robot"]}),drive:new t("drive",{type:"float",label:"Drive",defaultValue:.25,minValue:0,maxValue:1,units:""}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:1,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize(),this._ringL=new Float32Array(p),this._ringR=new Float32Array(p),this._writePos=0,this._primed=!1,this._gAA=0,this._gBA=c/2,this._gAR=0,this._gBR=0,this._fz1L=new Float32Array(3),this._fz2L=new Float32Array(3),this._fz1R=new Float32Array(3),this._fz2R=new Float32Array(3),this._coefs=new Float32Array(15),this._meterLevel=0,this._blocks=0,this._time=0}_process(g,M,f,y){let _=f[0],A=y[0];if(!A||A.length===0)return;let x=this._parameterInterpolators,k=T=>x[T].values[g],B=r.sampleRate||48e3,I=Math.max(0,Math.min(2,Math.round(k("mode")))),N=o(k("pitch"),-12,12),F=o(k("formant"),-12,12),z=o(k("drive"),0,1),E=o(k("mix"),0,1);(I===1||I===2)&&(N=Math.round(N));let m=Math.pow(2,N/12),ge=Math.pow(2,F/12),$=this._coefs,J=[650,1100,2600],me=[4.5,5.5,5],Se=[2.5,3,3.2];for(let T=0;T<3;T++){let ce=o(J[T]*ge,120,9e3),Z=l(ce,Se[T],me[T],B);$[T*5]=Z[0],$[T*5+1]=Z[1],$[T*5+2]=Z[2],$[T*5+3]=Z[3],$[T*5+4]=Z[4]}let re=this._ringL,S=this._ringR,C=!!(_&&_.length>0),v=C?_[0]:null,w=C&&_.length>1?_[1]:v,P=A[0],D=A.length>1?A[1]:null,V=this._writePos,W=this._gAA,le=this._gBA,ne=this._gAR,O=this._gBR;this._primed||(ne=((V-u)%p+p)%p,O=ne,this._primed=!0);let X=this._fz1L,G=this._fz2L,ke=this._fz1R,pe=this._fz2R,Pe=1+z*9,K=1/Math.pow(Pe,.55),ie=this._time,he=0;for(let T=g;T<M;T++){let ce=v?v[T]:0,Z=w?w[T]:ce,He=Number.isFinite(ce)?ce:0,Ue=Number.isFinite(Z)?Z:0;re[V]=He,S[V]=Ue,V=(V+1)%p,W>=c&&(W=0,ne=((V-u)%p+p)%p),le>=c&&(le=0,O=((V-u)%p+p)%p);let ve=.5-.5*Math.cos(s*W/c),ye=1-ve,Be=d(re,ne)*ve+d(re,O)*ye,L=d(S,ne)*ve+d(S,O)*ye;W+=1,le+=1,ne+=m,O+=m,ne>=p&&(ne-=p),O>=p&&(O-=p);let H=((V-u)%p+p)%p,ee=re[H],Y=S[H],se=Be;for(let U=0;U<3;U++){let j=U*5,fe=$[j]*se+X[U];X[U]=$[j+1]*se-$[j+3]*fe+G[U],G[U]=$[j+2]*se-$[j+4]*fe,se=fe}let Q=L;for(let U=0;U<3;U++){let j=U*5,fe=$[j]*Q+ke[U];ke[U]=$[j+1]*Q-$[j+3]*fe+pe[U],pe[U]=$[j+2]*Q-$[j+4]*fe,Q=fe}let _e=se,Ee=Q;if(z>.001){let U=Math.tanh(se*Pe)*K,j=Math.tanh(Q*Pe)*K;_e=se*(1-z)+U*z,Ee=Q*(1-z)+j*z}if(I===2){let j=.64+.36*(Math.sin(s*58*ie)>=0?1:-1);_e*=j,Ee*=j}let oe=ee*(1-E)+_e*E,de=Y*(1-E)+Ee*E;oe>1.4?oe=1.4+Math.tanh(oe-1.4)*.1:oe<-1.4&&(oe=-1.4-Math.tanh(-oe-1.4)*.1),de>1.4?de=1.4+Math.tanh(de-1.4)*.1:de<-1.4&&(de=-1.4-Math.tanh(-de-1.4)*.1),P[T]=Number.isFinite(oe)?oe:0,D&&(D[T]=Number.isFinite(de)?de:0);let et=Math.max(Math.abs(oe),Math.abs(de));et>he&&(he=et),ie+=1/B}if(this._writePos=V,this._gAA=W,this._gBA=le,this._gAR=ne,this._gBR=O,this._time=ie,this._meterLevel=this._meterLevel*.75+Math.min(1,he)*.25,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{level:this._meterLevel,pitch:N,formant:F,mode:I}})}catch{}}}}return a.PocketProdAltervoxProcessor||(a.PocketProdAltervoxProcessor=h,r.registerProcessor(e,h)),h},Ge=class extends nt{static async addModules(r,a){await super.addModules(r,a),await ue(r.audioWorklet,pr,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={level:0,pitch:0,formant:0,mode:0},this.port.addEventListener("message",a=>{let i=a.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},Ze=class extends tt{constructor(r,a){super(r,a),Object.assign(this._descriptor,At)}async createAudioNode(){await Ge.addModules(this.audioContext,this.moduleId);let r=new Ge(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},i={};try{let[S,C]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=S||{},i=C||{}}catch(S){console.warn("AlterVox GUI could not read parameters",S)}let t=new Map;for(let S of Object.values(a)){if(!S||typeof S!="object")continue;let C=typeof S.id=="string"&&S.id?S.id:"";C&&t.set(C,{...S,id:C})}let n=S=>{let C=i[S]?.value;return Number.isFinite(C)?C:t.get(S)?.defaultValue??0},s=(S,C)=>{t.get(S)&&Promise.resolve(r.setParameterValues({[S]:{id:S,value:C,normalized:!1}})).catch(()=>{})},o=S=>`${Math.round(S*100)}%`,p=(S,C=1)=>`${S>=0?"+":""}${Number(S).toFixed(C)} st`,c=["Free","Quantize","Robot"],u=yt({title:"AlterVox",subtitle:"GRANULAR PITCH + FORMANT",tagline:"Granular vocal shifter with Free, Quantize / Robot lock, tube drive and mix.",accent:"#f472b6",variant:"obsidian",screws:!0,presetId:At.identifier,presets:[{name:"Deep Demon Formant (-5 st)",values:{pitch:-5,formant:-5,mode:0,drive:.3,mix:1}},{name:"Chipmunk Harmony (+7 st)",values:{pitch:7,formant:7,mode:0,drive:.15,mix:1}},{name:"Hard Melodic Trap (0ms)",values:{pitch:0,formant:0,mode:1,drive:.3,mix:1}},{name:"Robot Voice",values:{pitch:0,formant:0,mode:2,drive:.5,mix:1}},{name:"Octave Down",values:{pitch:-12,formant:-6,mode:0,drive:.2,mix:1}},{name:"Octave Up",values:{pitch:12,formant:6,mode:0,drive:.25,mix:1}},{name:"Rage Ad-Lib",values:{pitch:2,formant:3,mode:1,drive:.7,mix:1}},{name:"Smooth Fifth",values:{pitch:7,formant:0,mode:0,drive:.15,mix:.9}},{name:"Soft Doubled Whisper",values:{pitch:-2,formant:2,mode:0,drive:.1,mix:.8}}]}),l=u.root,d=u.body;l.classList.add("pp-av"),l.style.background="radial-gradient(120% 90% at 20% 0%, rgba(244,114,182,0.26), transparent 56%), radial-gradient(90% 80% at 86% 0%, rgba(34,211,238,0.14), transparent 58%), linear-gradient(160deg, #2b1423 0%, #0d0610 52%, #20101c 100%)",l.style.borderColor="rgba(244,114,182,0.26)",l.style.setProperty("--wgk-ink","#fdf2f8"),l.style.setProperty("--wgk-ink-soft","#c3a3b7"),l.style.setProperty("--wgk-line","rgba(244,114,182,0.22)"),l.style.setProperty("--wgk-inset","rgba(12,5,10,0.42)"),xe("pp-av-style",`.pp-av::before{display:none !important;}
.pp-av .pp-wgk-tagline{color:#c3a3b7;}
.pp-av-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(244,114,182,0.22);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-av-strip-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#fce7f3;letter-spacing:0.02em;}
.pp-av-strip-tag{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#f472b6;letter-spacing:0.06em;}
.pp-av-canvas{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(244,114,182,0.22);background:#0b0510;box-shadow:inset 0 1px 0 rgba(255,255,255,0.06),0 8px 18px rgba(0,0,0,0.42);}
.pp-av-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:5px 9px;border-radius:9px;border:1px solid rgba(244,114,182,0.16);background:rgba(0,0,0,0.24);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#c3a3b7;letter-spacing:0.05em;}
.pp-av-readout span:last-child{color:#67e8f9;white-space:nowrap;}
@media (max-width:350px){.pp-av .pp-wgk-title-wrap{flex-basis:100%;}.pp-av .pp-wgk-subtitle{text-align:left;}}`);let h=Math.max(0,Math.min(2,Math.round(n("mode")))),b=document.createElement("div");b.className="pp-av-strip";let g=document.createElement("span");g.className="pp-av-strip-main";let M=document.createElement("span");M.className="pp-av-strip-tag",b.append(g,M),d.appendChild(b);let f=document.createElement("canvas");f.width=480,f.height=210,f.className="pp-av-canvas",f.setAttribute("aria-label","AlterVox granular pitch and formant visualizer"),d.appendChild(f),d.appendChild(Xe("Shift Mode"));let y=Mt(c,h,{accent:"#f472b6",variant:"segment",columns:3,ariaLabel:"Pitch mode",node:r,paramId:"mode",defaultIndex:Math.round(t.get("mode")?.defaultValue??0),onChange:S=>{h=S,s("mode",S),E()}});d.appendChild(y.el),d.appendChild(Xe("Vocal Shifter"));let _=_t(2,{gap:"10px 8px"}),A=new Map,x=(S,C,v,w="obsidian",P=62)=>{let D=t.get(S);if(!D)return null;let V=Et(r,D,n(S),{accent:C,size:P,cap:w,format:v});return A.set(S,V),_.appendChild(V.el),V};x("pitch","#f472b6",S=>p(S,1),"obsidian"),x("formant","#22d3ee",S=>p(S,1),"navy"),x("drive","#fb923c",o,"bakelite"),x("mix","#f2ede2",o,"aluminum"),d.appendChild(_);let k=document.createElement("div");k.className="pp-av-readout";let B=document.createElement("span");B.textContent="GRANULAR ENGINE \xB7 1024 SAMPLE GRAINS";let I=document.createElement("span");I.textContent="LOW LATENCY \xB7 TRUE BYPASS",k.append(B,I),d.appendChild(k);let N=(S,C)=>{let v=A.get(S),w=v?v.getValue():n(S);return Number.isFinite(w)?w:C},F="",z="",E=()=>{let S=N("pitch",0),C=N("formant",0),v=N("mix",1),w=`PITCH ${p(S,1)} \xB7 FORMANT ${p(C,1)}`;w!==F&&(F=w,g.textContent=w,g.title="Granular pitch and formant shift");let P=`${c[h].toUpperCase()} \xB7 MIX ${Math.round(v*100)}%`;P!==z&&(z=P,M.textContent=P)};E();let R=S=>{let C=S&&S.detail&&S.detail.data;if(!C||!C.id)return;let v=t.get(C.id);if(!v)return;let w=Number(C.value);if(!Number.isFinite(w))return;if(C.normalized&&(w=v.minValue+w*(v.maxValue-v.minValue)),C.id==="mode"){h=Math.max(0,Math.min(2,Math.round(w))),y.setIndex(h),E();return}let P=A.get(C.id);P&&P.setFromCode(w),E()};r.addEventListener("wam-automation",R);let m=f.getContext("2d"),ge=0,$=!0,J=0,me=0,Se=0,re=()=>{if(!$)return;J+=.016,Se++%8===0&&E();let S=typeof r.getMeterState=="function"?r.getMeterState():{},C=Number.isFinite(S.level)?S.level:0,v=C>.001?C:.22+.08*Math.sin(J*1.3);me+=(v-me)*.14;let w=N("pitch",0),P=N("formant",0),D=N("drive",.25),V=h,W=.42+.38*me,le=Math.pow(2,(V===0?w:Math.round(w))/12),ne=Math.pow(2,P/12);if(m){let O=f.width,X=f.height,G=20,ke=20,pe=30,Pe=46,K=O-G-ke,ie=X-pe-Pe,he=pe+ie*.46,T=pe+ie;m.save(),m.clearRect(0,0,O,X);let ce=m.createLinearGradient(0,0,O,X);ce.addColorStop(0,"#29111f"),ce.addColorStop(.52,"#0d0510"),ce.addColorStop(1,"#1a0b19"),m.fillStyle=ce,m.fillRect(0,0,O,X);let Z=m.createRadialGradient(O*.5,X*.16,6,O*.5,X*.16,O*.72);Z.addColorStop(0,`rgba(244,114,182,${.12+me*.1})`),Z.addColorStop(.56,"rgba(34,211,238,0.04)"),Z.addColorStop(1,"rgba(0,0,0,0)"),m.fillStyle=Z,m.fillRect(0,0,O,X),m.fillStyle="rgba(255,255,255,0.022)",m.fillRect(G,pe,K,ie),m.strokeStyle="rgba(244,114,182,0.10)",m.lineWidth=1;for(let L=1;L<4;L++){let H=G+K/4*L;m.beginPath(),m.moveTo(H,pe),m.lineTo(H,pe+ie),m.stroke()}m.strokeStyle="rgba(255,255,255,0.12)",m.beginPath(),m.moveTo(G,he),m.lineTo(G+K,he),m.stroke();for(let L=0;L<6;L++){let H=((L+.12+J*.1)%1+1)%1,ee=G+H*K,Y=K/8;m.beginPath(),m.moveTo(ee,T),m.quadraticCurveTo(ee+Y/2,T-22,ee+Y,T),m.strokeStyle="rgba(244,114,182,0.22)",m.lineWidth=1.2,m.stroke()}let He=[650,1100,2600],Ue=["rgba(244,114,182,0.34)","rgba(34,211,238,0.34)","rgba(165,243,252,0.28)"],ve=["#f9a8d4","#67e8f9","#a5f3fc"];for(let L=0;L<3;L++){let H=Math.max(150,Math.min(7500,He[L]*ne)),ee=Math.log(H/150)/Math.log(7500/150),Y=G+ee*K,se=ie*(.28+.05*L);m.beginPath(),m.moveTo(Y-26,T);for(let Q=0;Q<=20;Q++){let _e=Q/20,Ee=(_e-.5)*4.4,oe=T-se*Math.exp(-Ee*Ee);m.lineTo(Y-26+_e*52,oe)}m.lineTo(Y+26,T),m.closePath(),m.fillStyle=Ue[L],m.fill(),m.strokeStyle=ve[L],m.lineWidth=1.4,m.stroke(),m.font='700 10px "JetBrains Mono", ui-monospace, monospace',m.fillStyle=ve[L],m.textAlign="center",m.textBaseline="top",m.fillText(`F${L+1}`,Y,pe+2)}m.beginPath();for(let L=0;L<=140;L++){let H=L/140,ee=he-Math.sin(H*Math.PI*2*2.6+J*1.3)*ie*.2*W;L===0?m.moveTo(G+H*K,ee):m.lineTo(G+H*K,ee)}m.strokeStyle="rgba(255,255,255,0.16)",m.lineWidth=1.2,m.stroke(),m.beginPath();for(let L=0;L<=190;L++){let H=L/190,ee=H*Math.PI*2*2.6*le+J*2,Y=Math.sin(ee);V===2?Y=Math.tanh(Y*4.5)*.86:V===1&&(Y=Math.sin(Math.round(ee*2)/2));let se=.78+.22*Math.sin(H*Math.PI*6-J*2.8),Q=he-Y*ie*.36*W*se;L===0?m.moveTo(G+H*K,Q):m.lineTo(G+H*K,Q)}let ye=m.createLinearGradient(G,0,G+K,0);ye.addColorStop(0,"#f472b6"),ye.addColorStop(1,"#22d3ee"),m.strokeStyle=ye,m.lineWidth=2.4,m.lineJoin="round",m.shadowColor="rgba(244,114,182,0.55)",m.shadowBlur=9,m.stroke(),m.shadowBlur=0,m.textBaseline="alphabetic",m.font='700 11px "JetBrains Mono", ui-monospace, monospace',m.textAlign="left",m.fillStyle="#f9a8d4",m.fillText("GRANULAR SHIFT \xB7 GRAIN 1024",G,18),m.textAlign="right",m.fillStyle="#fce7f3",m.fillText(`${D>.01?`DRIVE ${Math.round(D*100)}%`:"CLEAN"} \xB7 ${p(P,1)}`,O-ke,18);let Be=116;m.fillStyle="rgba(244,114,182,0.14)",m.beginPath(),m.roundRect(G,X-27,Be,18,5),m.fill(),m.strokeStyle="rgba(244,114,182,0.38)",m.lineWidth=1,m.stroke(),m.fillStyle="#fce7f3",m.font='700 10px "JetBrains Mono", ui-monospace, monospace',m.textAlign="center",m.textBaseline="middle",m.fillText(`MODE ${c[V].toUpperCase()}`,G+Be/2,X-18),m.textAlign="right",m.fillStyle="#c3a3b7",m.fillText(`PITCH ${p(w,1)} \xB7 LOW-LATENCY GRAIN`,O-ke,X-18),m.restore()}ge=requestAnimationFrame(re)};return ge=requestAnimationFrame(re),l.disconnectGui=()=>{$=!1,cancelAnimationFrame(ge),r.removeEventListener("wam-automation",R)},l}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{Ze as default};
