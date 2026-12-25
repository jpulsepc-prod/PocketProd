var Gt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},nt=Gt,Ut=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let i=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(i)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if((i+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,i),t.length),c=Math.min(this._storageCapacity()-i,o),p=o-c;return this._copy(t,0,this.storage,i,c),this._copy(t,c,this.storage,0,p),Atomics.store(this.write_ptr,0,(i+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if(i===n)return 0;let o=!Number.isInteger(t),c=Math.min(this._availableRead(n,i),o?t.length:t);if(o){let p=Math.min(this._storageCapacity()-n,c),b=c-p;this._copy(this.storage,n,t,0,p),this._copy(this.storage,0,t,p,b)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let i=t-n-1;return n>=t&&(i+=this._storageCapacity()),i}_storageCapacity(){return this._capacity}_copy(t,n,i,o,c){for(let p=0;p<c;p++)i[o+p]=t[n+p]}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=a)}return a},st=Ut,qt=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,i,o=void 0){if(o===void 0?o=a.DefaultArrayCapacity:o=Math.max(o,a.DefaultArrayCapacity),!i.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*o;return t.getStorageForCapacity(c,i)}constructor(t,n,i,o,c=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=i,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=a.DefaultArrayCapacity:c=Math.max(c,a.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let i=!0;return this._rb.push(t)!=this._arrayLength&&(i=!1),i}read(t,n){if(t.length!==this._arrayLength)return!1;let i=this._rb.availableRead;if(i<this._arrayLength)return!1;n&&i>this._arrayLength&&this._rb.pop(i-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=a)}return a},jt=qt;var Kt=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,i=void 0){i===void 0?i=a.DefaultExtraBytesPerEvent:i=Math.max(i,a.DefaultExtraBytesPerEvent);let o=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+i)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,i,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((p,b)=>{let l=0;switch(p){case"wam-automation":l=a.WamAutomationEventBytes;break;case"wam-transport":l=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[p]=l,this._encodeEventType[p]=b,this._decodeEventType[b]=p}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(i),this._sab=n,o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,i){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(i)?i:-1),o+=8,o}_encode(t){let n=0,{type:i,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[i];n=this._writeHeader(c,i,o);let{data:p}=t,b=this._encodeParameterId[p.id],{value:l,normalized:u}=p;this._eventBytesView.setUint16(n,b),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,u?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[i];n=this._writeHeader(c,i,o);let{data:p}=t,{currentBar:b,currentBarStarted:l,tempo:u,timeSigNumerator:h,timeSigDenominator:g,playing:f}=p;this._eventBytesView.setUint32(n,b),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,u),n+=8,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,g),n+=1,this._eventBytesView.setUint8(n,f?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[i];n=this._writeHeader(c,i,o);let{data:p}=t,{bytes:b}=p,l=0;for(;l<3;)this._eventBytesView.setUint8(n,b[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:h}=t;c=new TextEncoder().encode(h.instanceId)}else{let{data:h}=t;c=h.bytes}let p=c.length,b=this._eventSizeBytes[i];n=this._writeHeader(b+p,i,o),this._eventBytesView.setUint32(n,p),n+=4;let l=n+p;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,p).set(c),n+=p}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let i=this._eventBytesView.getFloat64(t);switch(i===-1&&(i=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let p=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let b=this._decodeParameterId[o];return{type:n,time:i,data:{id:b,value:c,normalized:p}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let p=this._eventBytesView.getFloat64(t);t+=8;let b=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let u=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:i,data:{currentBar:o,currentBarStarted:c,tempo:p,timeSigNumerator:b,timeSigDenominator:l,playing:u}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],c=0;for(;c<3;)o[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:i,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(o);if(c.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let b={instanceId:new TextDecoder().decode(c)};return{type:n,time:i,data:b}}else return{type:n,time:i,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,i=this._rb.availableWrite,o=0,c=0;for(;c<n;){let p=t[c],b=this._encode(p),l=b.byteLength,u=0;if(i>=l)l===0?o++:u=this._rb.push(b);else break;i-=u,c++}return c-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,i=0;for(;n>0;){i=this._rb.pop(this._eventSizeArray),n-=i;let o=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,o-4);i=this._rb.pop(c),n-=i;let p=this._decode();p&&t.push(p)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let i=-1;n in this._parameterCodes?i=this._parameterCodes[n]:(i=this._generateParameterCode(),this._parameterCodes[n]=i),this._encodeParameterId[n]=i,this._decodeParameterId[i]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=a)}return a},it=Kt,Yt=(e,r,...a)=>{let s=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},oe=Yt,Qt=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=a)}return a},Jt=Qt,Xt=e=>{let r=globalThis,a=(c,p)=>p===0?c:c**1.5**-p,s=(c,p)=>p===0?c:c**1.5**p,t=(c,p,b,l=0)=>a(p===0&&b===1?c:(c-p)/(b-p)||0,l),n=(c,p,b,l=0)=>p===0&&b===1?s(c,l):s(c,l)*(b-p)+p,i=(c,p,b)=>c>=p&&c<=b;class o{constructor(p,b={}){let{type:l,label:u,defaultValue:h,minValue:g,maxValue:f,discreteStep:A,exponent:w,choices:v,units:_}=b;l===void 0&&(l="float"),u===void 0&&(u=""),h===void 0&&(h=0),v===void 0&&(v=[]),l==="boolean"||l==="choice"?(A=1,g=0,v.length?f=v.length-1:f=1):(g===void 0&&(g=0),f===void 0&&(f=1),A===void 0&&(A=0),w===void 0&&(w=0),_===void 0&&(_=""));let d=`Param config error | ${p}: `;if(g>=f)throw Error(d.concat("minValue must be less than maxValue"));if(!i(h,g,f))throw Error(d.concat("defaultValue out of range"));if(A%1||A<0)throw Error(d.concat("discreteStep must be a non-negative integer"));if(A>0&&(g%1||f%1||h%1))throw Error(d.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!v.length)throw Error(d.concat("choice type parameter requires list of strings in choices"));this.id=p,this.label=u,this.type=l,this.defaultValue=h,this.minValue=g,this.maxValue=f,this.discreteStep=A,this.exponent=w,this.choices=v,this.units=_}normalize(p){return t(p,this.minValue,this.maxValue,this.exponent)}denormalize(p){return n(p,this.minValue,this.maxValue,this.exponent)}valueString(p){return this.choices?this.choices[p]:this.units!==""?`${p} ${this.units}`:`${p}`}}if(r.AudioWorkletProcessor){let c=r.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=o)}return o},Zt=Xt,er=e=>{let r=globalThis,a=128,s="0_0";class t{static _tables;static _tableReferences;constructor(i,o,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=i,this.values=new Float32Array(a),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:p}=i;this._discrete=!!p,this._N=this._discrete?0:o,this._n=0,this._startValue=i.defaultValue,this._endValue=i.defaultValue,this._currentValue=i.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(i){if(i===s)return;let{id:o}=this.info,c=t._tableReferences[i];if(c){let p=c.indexOf(o);p!==-1&&c.splice(p,1),c.length===0&&(delete t._tables[i],delete t._tableReferences[i])}}setSkew(i){if(this._skew===i||this._discrete)return;if(i<-1||i>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,i].join("_"),c=this._tableKey,{id:p}=this.info;if(o!==c){if(t._tables[o]){let b=t._tableReferences[o];b?b.push(p):t._tableReferences[o]=[p]}else{let b=Math.abs(i);b=Math.pow(3-b,b*(b+2));let l=b===1,u=this._N,h=new Float32Array(u+1);if(l)for(let g=0;g<=u;++g)h[g]=g/u;else for(let g=0;g<=u;++g)h[g]=(g/u)**b;t._tables[o]=h,t._tableReferences[o]=[p]}this._removeTableReference(c),this._skew=i,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(i,o=!0){this._n=this._N,this._startValue=i,this._endValue=i,this._currentValue=i,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(i),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(i){i!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=i,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(i,o){if(this.done)return;let c=o-i,p=0,b=this._N-this._n;if(this._discrete||!b)p=c;else{if(b<c&&(p=Math.min(c-b,a),o-=p),o>i)if(this._inverted)for(let l=i;l<o;++l){let u=1-this._table[this._N-++this._n];this.values[l]=this._startValue+u*this._deltaValue}else for(let l=i;l<o;++l){let u=this._table[++this._n];this.values[l]=this._startValue+u*this._deltaValue}p>0&&(i=o,o+=p)}p>0&&(this.values.fill(this._endValue,i,o),this._filled+=p),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(i){return this._endValue===i&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},tr=er,rr=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:s}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:i,WamParameter:o,WamParameterInterpolator:c}=t;class p extends a{constructor(l){super();let{groupId:u,moduleId:h,instanceId:g,useSab:f}=l.processorOptions;if(!h)throw Error("must provide moduleId argument in processorOptions!");if(!g)throw Error("must provide instanceId argument in processorOptions!");this.groupId=u,this.moduleId=h,this.instanceId=g,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!f&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let u=0;for(;u<l.length;)this._eventQueue.push({id:0,event:l[u]}),u++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){s.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,u,h){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let g=this._getProcessingSlices(),f=0;for(;f<g.length;){let{range:A,events:w}=g[f],[v,_]=A,d=0;for(;d<w.length;)this._processEvent(w[d]),d++;this._interpolateParameterValues(v,_),this._process(v,_,l,u,h),f++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let u=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new c(u,256)})}_configureSab(){let u=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(u),this._eventReader.setParameterIds(u)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:u}})}async _onMessage(l){if(l.data.request){let{id:u,request:h,content:g}=l.data,f={id:u,response:h},A=h.split("/"),w=A[0],v=A[1];if(f.content="error",w==="get")if(v==="parameterInfo"){let{parameterIds:_}=g;_.length||(_=Object.keys(this._parameterInfo));let d={},k=0;for(;k<_.length;){let E=_[k];d[E]=this._parameterInfo[E],k++}f.content=d}else if(v==="parameterValues"){let{normalized:_,parameterIds:d}=g;f.content=this._getParameterValues(_,d)}else v==="state"?f.content=this._getState():v==="compensationDelay"&&(f.content=this.getCompensationDelay());else if(w==="set"){if(v==="parameterValues"){let{parameterValues:_}=g;this._setParameterValues(_,!0),delete f.content}else if(v==="state"){let{state:_}=g;this._setState(_),delete f.content}}else if(w==="add"){if(v==="event"){let{event:_}=g;this._eventQueue.push({id:u,event:_}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(v==="events"){let _=this._eventQueue.map(d=>d.id);this.clearEvents(),f.content=_}}else if(w==="connect"){if(v==="events"){let{wamInstanceId:_,output:d}=g;this._connectEvents(_,d),delete f.content}}else if(w==="disconnect"){if(v==="events"){let{wamInstanceId:_,output:d}=g;this._disconnectEvents(_,d),delete f.content}}else if(w==="initialize"){if(v==="processor")this._initialize(),this._initialized=!0,delete f.content;else if(v==="eventSab"){let{mainToAudioEventSab:_,audioToMainEventSab:d}=g;this._audioToMainEventSab=d,this._mainToAudioEventSab=_;let k=Object.keys(this._parameterInfo);this._eventWriter=new i(n,this._audioToMainEventSab,k),this._eventReader=new i(n,this._mainToAudioEventSab,k),this._eventSabReady=!0,delete f.content}}this.port.postMessage(f)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,u){let h={};(!u||!u.length)&&(u=Object.keys(this._parameterState));let g=0;for(;g<u.length;){let f=u[g],A=this._parameterState[f];h[f]={id:f,value:l?A.normalizedValue:A.value,normalized:l},g++}return h}_setParameterValues(l,u){let h=Object.keys(l),g=0;for(;g<h.length;)this._setParameterValue(l[h[g]],u),g++}_setParameterValue(l,u){let{id:h,value:g,normalized:f}=l,A=this._parameterState[h];if(!A)return;f?A.normalizedValue=g:A.value=g;let w=this._parameterInterpolators[h];u?w.setEndValue(A.value):w.setStartValue(A.value)}_interpolateParameterValues(l,u){let h=Object.keys(this._parameterInterpolators),g=0;for(;g<h.length;)this._parameterInterpolators[h[g]].process(l,u),g++}_connectEvents(l,u){s.connectEvents(this.groupId,this.instanceId,l,u)}_disconnectEvents(l,u){if(typeof l>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,l,u)}_getProcessingSlices(){let l="add/event",{currentTime:u,sampleRate:h}=r,g={};this._eventQueueRequiresSort&&(this._eventQueue.sort((_,d)=>_.event.time-d.event.time),this._eventQueueRequiresSort=!1);let f=0;for(;f<this._eventQueue.length;){let{id:_,event:d}=this._eventQueue[f],k=d.time-u,E=k>0?Math.round(k*h):0;if(E<this._samplesPerQuantum)g[E]?g[E].push(d):g[E]=[d],_?this.port.postMessage({id:_,response:l}):this._eventSabReady?this._eventWriter.write(d):this.port.postMessage({event:d}),this._eventQueue.shift(),f=-1;else break;f++}let A=[],w=Object.keys(g);w[0]!=="0"&&(w.unshift("0"),g[0]=[]);let v=w.length-1;for(f=0;f<w.length;){let _=w[f],d=parseInt(_),k=f<v?parseInt(w[f+1]):this._samplesPerQuantum;A.push({range:[d,k],events:g[_]}),f++}return A}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,u,h,g,f){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=p)),p},ar=rr,ve=st(),ye=it(),ot=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await oe(a,st,r),await oe(a,it,r),await oe(a,jt,r),await oe(a,Jt,r),await oe(a,Zt,r),await oe(a,tr,r),await oe(a,ar,r)}constructor(e,r){let{audioContext:a,groupId:s,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:s,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let s=e[r],t="add/event",n=this._generateMessageId(),i=!1;new Promise((o,c)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{i||c()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(o=>{i=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(o=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:s,eventSab:t}=r;if(a){let{id:n,content:i}=r,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(i))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:i}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(i),this._eventReader.setParameterIds(i);return}this._mainToAudioEventSab=ye.getStorageForEventCapacity(ve,n),this._audioToMainEventSab=ye.getStorageForEventCapacity(ve,n),this._eventWriter=new ye(ve,this._mainToAudioEventSab,i),this._eventReader=new ye(ve,this._audioToMainEventSab,i);let o="initialize/eventSab",c=this._generateMessageId();new Promise((p,b)=>{this._pendingResponses[c]=p,this.port.postMessage({id:c,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(p=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var X=e=>Math.max(0,Math.min(1,e)),re=(e,r,a)=>e<r?r:e>a?a:e;function pe(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function le(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>a===0?o:Math.pow(o,Math.pow(1.5,-a));if(s===0&&t===1)return X(n(r));let i=(r-s)/(t-s||1);return X(n(Number.isFinite(i)?i:0))}function _e(e,r){let a=X(r),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,i=b=>s===0?b:Math.pow(b,Math.pow(1.5,s)),o=t===0&&n===1?i(a):i(a)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,p=o;return c>0&&(p=t+Math.round((o-t)/c)*c),re(p,t,n)}function lt(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-c)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),i=2;t>=500?i=0:t>=20||n>=100?i=1:t>=1?i=2:i=3;let o=r.toFixed(i);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function ft(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function Pe(e){let r=document.createElement("span");return r.textContent=e,r}var ge=`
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
`,pt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ue="#FF8800",wt="#FFB259",Se="#4ADE80";function de(e,r,a,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function xt(e,r,a,s,t){let n=de(e,r,a,s),i=de(e,r,a,t),o=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${o} 1 ${i.x.toFixed(2)} ${i.y.toFixed(2)}`}function nr(e,r,a,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let i=pt[e]||pt.obsidian,o=-135+X(t)*270,c=de(50,50,39.6,o),p=de(50,50,45.2,o),b=[];for(let l=0;l<=12;l++){let u=-135+270*l/12,h=l%2===0,g=de(50,50,h?45.5:46.2,u),f=de(50,50,h?49:48.2,u);b.push(`<line x1="${g.x.toFixed(2)}" y1="${g.y.toFixed(2)}" x2="${f.x.toFixed(2)}" y2="${f.y.toFixed(2)}" stroke="rgba(210,218,224,${h?.7:.36})" stroke-width="${h?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${ue}"/>
        <stop offset="62%" stop-color="${wt}"/>
        <stop offset="100%" stop-color="${Se}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${b.join("")}</g>
    <path d="${xt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}" stroke="${Se}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Se}"/>
    </g>
  `,n}var sr="riffbox-studio",ir=3,Ce="kv",Ee=null;function kt(){return Ee||(Ee=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=s=>{r||(r=!0,e(s))};try{let s=indexedDB.open(sr,ir);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>a(s.result),s.onerror=()=>a(null),s.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),Ee)}function We(e){return`pluginUserPresets:${e}`}function vt(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,s]of Object.entries(e)){let t=Number(s);a&&Number.isFinite(t)&&(r[a]=t)}return r}function yt(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,i=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!i)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${s}`,c=o,p=1;for(;a.has(c);)p+=1,c=`${o}-${p}`;a.add(c);let b=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:c,name:i,createdAt:b,values:vt(n.values)})}return r}function _t(e){return`riffbox:${We(e)}`}function Re(e){try{let r=window.localStorage.getItem(_t(e));return r?yt(JSON.parse(r)):[]}catch{return[]}}function Me(e,r){try{return window.localStorage.setItem(_t(e),JSON.stringify(r)),!0}catch{return!1}}async function or(e){let r=await kt();return r?new Promise(a=>{try{let s=r.transaction(Ce,"readonly").objectStore(Ce).get(We(e));s.onsuccess=()=>a(yt(s.result)),s.onerror=()=>a(Re(e))}catch{a(Re(e))}}):Re(e)}async function lr(e,r){let a=await kt();return a?new Promise(s=>{try{let t=a.transaction(Ce,"readwrite");t.objectStore(Ce).put(JSON.parse(JSON.stringify(r)),We(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(Me(e,r)),t.onabort=()=>s(Me(e,r))}catch{s(Me(e,r))}}):Me(e,r)}var ct=new WeakMap,be=null,dt=0;function pr(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=be;return r&&!r.node?(r.node=e,ct.set(e,r),be=null,r):ct.get(e)??null}function Et(e,r){if(!e)return;let a=pr(e);a&&a.addControl(r)}function cr(e){let r=[],a=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:vt(s.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function dr(e,r,a){let s=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=cr(a.presets),n=[],i=[],o="__custom",c=!1,p=!1,b="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let u=document.createElement("button");u.type="button",u.className="pp-wgk-preset-arrow pp-wgk-preset-prev",u.textContent="\u25C0",u.title="Previous preset",u.setAttribute("aria-label","Previous preset");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-next",h.textContent="\u25B6",h.title="Next preset",h.setAttribute("aria-label","Next preset");let g=document.createElement("span");g.className="pp-wgk-preset-pick";let f=document.createElement("select");f.className="pp-wgk-preset-select",f.setAttribute("aria-label","Preset"),f.title="Choose a factory or user preset",g.appendChild(f);let A=document.createElement("button");A.type="button",A.className="pp-wgk-preset-save",A.textContent="+ Save",A.title="Save the current knob positions as a custom preset",A.setAttribute("aria-label","Save current settings as a custom preset"),l.append(u,g,h,A);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let v=document.createElement("input");v.type="text",v.className="pp-wgk-preset-input",v.maxLength=32,v.placeholder="Preset name",v.setAttribute("aria-label","New preset name"),v.autocomplete="off",v.spellcheck=!1;let _=document.createElement("button");_.type="submit",_.className="pp-wgk-preset-confirm",_.textContent="Save";let d=document.createElement("button");d.type="button",d.className="pp-wgk-preset-cancel",d.textContent="Cancel",w.append(v,_,d),r.append(l,w);let k=()=>[...t.map((y,x)=>({key:`f:${x}`,kind:"factory",name:y.name,values:y.values})),...n.map(y=>({key:`u:${y.id}`,kind:"user",name:y.name,values:y.values}))],E=()=>{let y=new Set,x=[];for(let S of i)y.has(S.paramId)||(y.add(S.paramId),x.push(S));return x},B=()=>{let y={};for(let x of E()){let S=x.getValue();Number.isFinite(S)&&(y[x.paramId]=S)}return y},F=(y,x)=>Object.prototype.hasOwnProperty.call(y,x.paramId)&&Number.isFinite(y[x.paramId])?y[x.paramId]:x.defaultValue,T=y=>{let x=E();if(x.length===0)return!1;for(let S of x){let R=S.getValue(),N=F(y.values,S);if(!Number.isFinite(R)||Math.abs(R-N)>Math.max(1e-4,Math.abs(N)*5e-4))return!1}return!0},C=()=>{let y=JSON.stringify([t.map(x=>x.name),n.map(x=>[x.id,x.name])]);if(y!==b){b=y,f.innerHTML="";let x=document.createElement("option");x.value="__custom",x.textContent="Custom",x.disabled=!0,f.appendChild(x);let S=document.createElement("optgroup");S.label="Factory Presets",t.forEach((N,H)=>{let Z=document.createElement("option");Z.value=`f:${H}`,Z.textContent=N.name,S.appendChild(Z)}),f.appendChild(S);let R=document.createElement("optgroup");if(R.label="User Saved Presets",n.length===0){let N=document.createElement("option");N.value="__none",N.textContent="No saved presets yet",N.disabled=!0,R.appendChild(N)}else n.forEach(N=>{let H=document.createElement("option");H.value=`u:${N.id}`,H.textContent=N.name,R.appendChild(H)});f.appendChild(R)}f.value=o,f.value!==o&&(f.value="__custom")},Y=()=>{if(p||c)return;let x=k().find(S=>T(S));o=x?x.key:"__custom",C()},m=(y,x,S)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:y,presetKind:x,values:{...S}}}))}catch{}},M=y=>{p=!0;try{let x=new Map;for(let S of E())x.set(S.paramId,F(y.values,S));for(let S of i){let R=x.get(S.paramId);if(R!==void 0)try{S.apply(R)}catch{}}}finally{p=!1}o=y.key,C(),m(y.name,y.kind,B())},V=y=>{let x=k();if(x.length===0)return;let S=x.findIndex(H=>H.key===o),R=S<0?y>0?0:x.length-1:(S+y+x.length)%x.length;M(x[R]);let N=f.value;f.value=N};u.addEventListener("click",()=>V(-1)),h.addEventListener("click",()=>V(1)),f.addEventListener("change",()=>{let y=k().find(x=>x.key===f.value);y?M(y):C()});let I="",K=()=>{let y=k().find(S=>S.key===o),x=`My Preset ${n.length+1}`;y&&y.name.toLowerCase()!=="init"&&(x=`${y.name} Custom`),n.some(S=>S.name.toLowerCase()===x.toLowerCase())&&(x=`My Preset ${n.length+1}`),I=x,v.value=x,w.hidden=!1,window.setTimeout(()=>{try{v.focus({preventScroll:!0}),v.select()}catch{}},0)},O=()=>{w.hidden=!0},W=(y,x)=>{A.textContent=y,A.dataset.state=x?"saved":"error",window.setTimeout(()=>{c||(A.textContent="+ Save",delete A.dataset.state)},1300)},Q=async()=>{let y=v.value.trim().slice(0,32)||I||`My Preset ${n.length+1}`,x=B(),S=n.find(H=>H.name.toLowerCase()===y.toLowerCase()),R="";if(S)S.values=x,S.createdAt=Date.now(),R=`u:${S.id}`;else{dt+=1;let H=`p${Date.now().toString(36)}${dt.toString(36)}`;n.push({id:H,name:y,values:x,createdAt:Date.now()}),R=`u:${H}`}let N=await lr(s,n);c||(O(),o=R,C(),W(N?"Saved":"Save failed",N),m(y,"user",x))};A.addEventListener("click",()=>{if(!w.hidden){O();return}K()}),d.addEventListener("click",()=>{O();try{A.focus({preventScroll:!0})}catch{}}),v.addEventListener("keydown",y=>{y.key==="Escape"&&(y.preventDefault(),O())}),w.addEventListener("submit",y=>{y.preventDefault(),Q()});let D=()=>{window.setTimeout(Y,0)};e.addEventListener("pointerup",D),e.addEventListener("keyup",D),e.addEventListener("wheel",()=>window.setTimeout(Y,30),{passive:!0});let J={node:null,element:l,addControl:y=>{i.push(y)}};return be=J,C(),(async()=>{let y=await or(s);if(c)return;n=y;let x=k();o.startsWith("u:")&&!x.some(S=>S.key===o)&&(o="__custom"),C(),Y()})(),{element:l,destroy:()=>{c=!0,be===J&&(be=null),e.removeEventListener("pointerup",D),e.removeEventListener("keyup",D)}}}function Mt(e){pe("pp-wgk-base",ge);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let b of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${b}`,r.appendChild(l)}let a=document.createElement("div");a.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let b=document.createElement("span");b.className="pp-wgk-kicker",b.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(b)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let i=document.createElement("span");if(i.textContent=e.title,i.style.minWidth="0",i.style.overflow="hidden",i.style.textOverflow="ellipsis",t.append(n,i),s.appendChild(t),a.appendChild(s),e.subtitle){let b=Pe(e.subtitle);b.className="pp-wgk-subtitle",a.appendChild(b)}let o=dr(r,a,e);r.appendChild(a);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,r.appendChild(c));let p=document.createElement("div");return p.className="pp-wgk-body",r.appendChild(p),{root:r,body:p,header:a,titleEl:t,taglineEl:c,presetBar:o.element}}function St(e=2,r={}){pe("pp-wgk-base",ge);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function At(e){pe("pp-wgk-base",ge);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}function Pt(e=""){pe("pp-wgk-base",ge);let r=document.createElement("div");return r.className=`pp-wgk-panel${e?` ${e}`:""}`,r}var Ne=0;function ur(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function gr(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function Ct(e,r,a,s={}){pe("pp-wgk-base",ge),Ne+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Ne}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||ue,i=s.size||70,o=s.cap||"obsidian",c=s.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":wt),p=t.label||t.id,b=document.createElement("div");if(b.className="pp-wgk-knob",b.style.setProperty("--wgk-knob-size",`${i}px`),b.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let m=Pe(p.toUpperCase());m.className="pp-wgk-knob-label",m.title=p,b.appendChild(m)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",p);let u=le(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),h=nr(o,n,c,Ne,u);l.appendChild(h),b.appendChild(l);let g=null;s.showValue!==!1&&(g=Pe(""),g.className="pp-wgk-knob-value",b.appendChild(g));let f=h.querySelector(".pp-wgk-knob-arc"),A=h.querySelector(".pp-wgk-knob-arc-glow"),w=h.querySelector(".pp-wgk-knob-pointer"),v=document.createElement("span");v.className="pp-wgk-knob-aura",v.setAttribute("aria-hidden","true"),l.insertBefore(v,h),e&&kr(e,b,l,A,f,n);let _=Number(t.minValue),d=Number(t.maxValue),k=Number(t.defaultValue),E=_e(t,le(t,Number.isFinite(a)?a:k)),B=()=>{let m=le(t,E),M=-135+m*270;if(f&&A)if(m>.004){let V=xt(50,50,41.5,-135,M);f.setAttribute("d",V),A.setAttribute("d",V),f.style.opacity="1",A.style.opacity="0.7"}else f.setAttribute("d",""),A.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${M.toFixed(2)} 50 50)`),g&&(g.textContent=lt(t,E)),l.setAttribute("aria-valuemin",String(_)),l.setAttribute("aria-valuemax",String(d)),l.setAttribute("aria-valuenow",String(E)),l.setAttribute("aria-valuetext",lt(t,E))},F=(m,M=!1)=>{if(!Number.isFinite(m))return;let V=_e(t,le(t,m));if(!M&&Math.abs(V-E)<1e-12){B();return}E=V,B(),M&&(s.onInput?s.onInput(E):ft(e,t.id,E),gr(b,t.id,E))},T=(m,M=!1)=>F(_e(t,X(m)),M),C=null;l.addEventListener("pointerdown",m=>{if(!(m.button!==void 0&&m.button!==0)){C={pointerId:m.pointerId,startY:m.clientY,startNorm:le(t,E)};try{l.setPointerCapture(m.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),m.preventDefault()}}),l.addEventListener("pointermove",m=>{if(!C||C.pointerId!==m.pointerId)return;let M=m.shiftKey?480:150;T(C.startNorm+(C.startY-m.clientY)/M,!0)});let Y=m=>{!C||m&&C.pointerId!==m.pointerId||(C=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",Y),l.addEventListener("pointercancel",Y),l.addEventListener("lostpointercapture",Y),l.addEventListener("wheel",m=>{m.preventDefault();let M=le(t,E),V=(m.deltaY<0?1:-1)*(m.shiftKey?.008:.025);T(M+V,!0)},{passive:!1}),l.addEventListener("dblclick",()=>F(k,!0)),l.addEventListener("keydown",m=>{let M=le(t,E);if(m.key==="ArrowUp"||m.key==="ArrowRight")M+=m.shiftKey?.1:.02;else if(m.key==="ArrowDown"||m.key==="ArrowLeft")M-=m.shiftKey?.1:.02;else if(m.key==="PageUp")M+=.1;else if(m.key==="PageDown")M-=.1;else if(m.key==="Home")M=0;else if(m.key==="End")M=1;else return;m.preventDefault(),T(M,!0)}),e&&Et(e,{paramId:t.id,getValue:()=>E,apply:m=>F(m,!0),defaultValue:k}),ur(b,t.id,m=>F(m,!1)),B(),{el:b,info:t,getValue:()=>E,setValue:F,setFromCode:m=>{Number.isFinite(m)&&(E=_e(t,le(t,m)),B())}}}function Ft(e,r,a={}){pe("pp-wgk-base",ge);let s=a.accent||ue,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${a.variant||"segment"}`,t.style.setProperty("--wgk-accent",s);let n=Math.max(1,a.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),a.ariaLabel&&t.setAttribute("role","group"),a.ariaLabel&&t.setAttribute("aria-label",a.ariaLabel);let i=[],o=re(Math.round(r),0,Math.max(0,e.length-1)),c=re(Math.round(a.defaultIndex??r),0,Math.max(0,e.length-1)),p=()=>{i.forEach((l,u)=>{let h=u===o;l.setAttribute("aria-pressed",String(h)),l.style.borderColor=h?s:"",l.style.background=h?a.variant==="push"?"":`color-mix(in srgb, ${s} 24%, rgba(12,16,22,0.78))`:"",l.style.color=h?a.variant==="push"?"":"#ffffff":"",l.style.boxShadow=h&&a.variant!=="push"?`0 0 12px color-mix(in srgb, ${s} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,u)=>{let h=document.createElement("button");h.type="button",h.className="pp-wgk-btn",h.title=l,h.setAttribute("aria-label",l);let g=Pe(l);g.style.display="block",g.style.overflow="hidden",g.style.textOverflow="ellipsis",g.style.whiteSpace="nowrap",h.appendChild(g),h.addEventListener("click",()=>{o!==u&&(o=u,p(),a.onChange&&a.onChange(o))}),i.push(h),t.appendChild(h)});let b=(l,u=!1)=>{let h=re(Math.round(l),0,Math.max(0,e.length-1));if(h===o){p();return}o=h,p(),u&&a.onChange&&a.onChange(o)};if(a.node&&a.paramId){let l=a.paramId;Et(a.node,{paramId:l,getValue:()=>o,apply:u=>{let h=re(Math.round(u),0,Math.max(0,e.length-1));b(h,!0),ft(a.node,l,h)},defaultValue:c})}return p(),{el:t,getIndex:()=>o,setIndex:b}}var ce=32,ne=64,ut=new WeakMap;function hr(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function gt(e,r=0,a=1){let s=Number(e);return Number.isFinite(s)?re(s,r,a):r}function ht(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ce),wave:new Float32Array(ne),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function mr(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let s=r.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(a=s)}}catch{}if(!a)try{let s=r&&r.context;if(s&&typeof s.createAnalyser=="function"&&typeof r.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function br(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,s=null;try{a&&typeof a.getMeterState=="function"&&(s=a.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,i=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of i){let p=Number(s[c]);Number.isFinite(p)&&p>=0&&(t=Math.max(t,Math.min(1.5,p)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of o){let p=Number(s[c]);Number.isFinite(p)&&p>=0&&(n=Math.max(n,Math.min(1.5,p)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=gt(t),e.meterPeak=gt(n)}function fr(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let s=e.lastSample>0?re((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,mr(e),br(e,r);let t=0,n=0,i=0,o=0,c=0,p=e.analyser;if(p)try{if(e.timeFloat){p.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,v=0,_=0;for(let k=0;k<w.length;k++){let E=w[k];v+=E*E;let B=E<0?-E:E;B>_&&(_=B)}t=Math.sqrt(v/Math.max(1,w.length)),n=_;let d=Math.max(1,Math.floor(w.length/ne));for(let k=0;k<ne;k++)a.wave[k]=re(w[Math.min(w.length-1,k*d)]||0,-1,1)}else if(e.timeBytes){p.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,v=0,_=0;for(let k=0;k<w.length;k++){let E=(w[k]-128)/128;v+=E*E;let B=E<0?-E:E;B>_&&(_=B)}t=Math.sqrt(v/Math.max(1,w.length)),n=_;let d=Math.max(1,Math.floor(w.length/ne));for(let k=0;k<ne;k++)a.wave[k]=re(((w[Math.min(w.length-1,k*d)]||128)-128)/128,-1,1)}if(e.freq){p.getByteFrequencyData(e.freq);let w=e.freq.length,v=Math.max(2,Math.floor(w*.06)),_=Math.max(v+1,Math.floor(w*.28)),d=Math.max(_+1,Math.floor(w*.82)),k=(E,B)=>{let F=0,T=Math.min(w,B);for(let C=E;C<T;C++)F+=e.freq[C];return T>E?F/(T-E)/255:0};i=k(1,v),o=k(v,_),c=k(_,d);for(let E=0;E<ce;E++){let B=E/ce,F=(E+1)/ce,T=Math.max(1,Math.floor(1+Math.pow(B,1.8)*(w-2))),C=Math.max(T+1,Math.floor(1+Math.pow(F,1.8)*(w-2))),Y=0;for(let m=T;m<Math.min(w,C);m++)Y=Math.max(Y,e.freq[m]);a.spectrum[E]=Math.pow(Y/255,.82)}}}catch{}let b=X(Math.max(t*2.8,e.meterLevel));n=X(Math.max(n*1.35,e.meterPeak,b*.82));let l=b>.014||n>.03;if(!p)for(let w=0;w<ce;w++){let v=l?n*Math.pow(1-w/ce,.8)*(.55+.45*Math.sin(r*.004+w*.7)):0;a.spectrum[w]+=(Math.max(0,v)-a.spectrum[w])*.25}let u=re(s*28,.05,.7),h=re(s*6.5,.02,.25);a.level+=(b-a.level)*(b>a.level?u:h),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-s*5.2)),a.bass+=(X(i*1.25)-a.bass)*(i>a.bass?.45:.16),a.mid+=(X(o*1.2)-a.mid)*(o>a.mid?.45:.16),a.high+=(X(c*1.35)-a.high)*(c>a.high?.45:.16),a.active=l,a.time=r/1e3,e.slowLevel+=(b-e.slowLevel)*(b>e.slowLevel?.12:.045);let g=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let f=X(Math.max(g*2.2,(n-e.slowLevel*.55)*1.15));a.transient=f,f>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,f*1.15)),e.springVel+=f*6.5),e.kick*=Math.exp(-s*4.8);let A=l?a.level*.55+a.peak*.65:0;return e.springVel+=(A-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=X(Math.max(e.kick,e.spring*.55)),a}function wr(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=ht(e);return a.triedAnalyser=!0,a}let r=ut.get(e);return r||(r=ht(e),ut.set(e,r)),r}function mt(e){let r=wr(e);return fr(r,hr())}var me=[],xr=new WeakMap,bt=new WeakMap,Te=new WeakMap,fe=0,Ae=0;function kr(e,r,a,s,t,n){me.push({node:e,el:r,stage:a,glowEl:s,arcEl:t,accent:n,deadFrames:0}),Mr()}function vr(e){let r=(e||ue).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function ze(e,r){let[a,s,t]=vr(e);return`rgba(${a},${s},${t},${X(r).toFixed(3)})`}function yr(e,r){if(!e||bt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",a.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(ne),new Float32Array(ne),new Float32Array(ne)],deadFrames:0};r.overlayList.push(n),bt.set(e,n)}function _r(e,r,a,s){let t=Te.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Te.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>yr(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function Er(e,r,a){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let i=t.width,o=t.height;n.clearRect(0,0,i,o);let c=a/1e3,p=r.level,b=r.peak,l=Math.min(1.4,r.spring),u=X(p*.62+l*.48+b*.18),h=ue;e.trails.pop();let g=new Float32Array(ne);for(let k=0;k<ne;k++){let E=r.wave[k]||0,B=Math.sin(c*2.2+k*.36)*.14+Math.sin(c*3.7+k*.91)*.05;g[k]=E*(.35+b*.9+l*.35)+B*(r.active?.25:.55)}e.trails.unshift(g),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let f=o*.58,A=o*(.04+Math.min(.14,u*.1+b*.055));for(let k=e.trails.length-1;k>=0;k--){let E=e.trails[k],B=(.1+u*.32)*(1-k*.3);n.beginPath();for(let F=0;F<ne;F++){let T=F/(ne-1)*i,C=f+E[F]*A;F===0?n.moveTo(T,C):n.lineTo(T,C)}n.strokeStyle=ze(h,B),n.lineWidth=Math.max(.7,(.8+u*1.35)*(1-k*.2)*(i/480)),n.lineJoin="round",n.shadowColor=h,n.shadowBlur=4+b*8+l*5,n.stroke()}let w=ce,v=Math.max(1,i*.0035),_=Math.max(1.2,(i-v*(w-1))/w-v),d=o*(.06+Math.min(.2,u*.15+l*.06));for(let k=0;k<w;k++){let E=r.spectrum[k]||0;!r.active&&E<.01&&(E=.05+.05*Math.max(0,Math.sin(c*2.4+k*.55)));let B=Math.pow(X(E),.85)*(.35+u*.75),F=Math.max(1,B*d),T=k*(_+v),C=n.createLinearGradient(0,o,0,o-F);C.addColorStop(0,ze(ue,.08+u*.18)),C.addColorStop(.65,ze(Se,.2+u*.3)),C.addColorStop(1,`rgba(74,222,128,${(.16+u*.42).toFixed(3)})`),n.fillStyle=C,n.shadowColor=h,n.shadowBlur=2+b*5,n.fillRect(T,o-F,_,F)}n.restore()}function De(e){fe=0;let r=!1;for(let a=me.length-1;a>=0;a--){let s=me[a];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&me.splice(a,1);continue}s.deadFrames=0,r=!0;let t=s.el.closest(".pp-wgk");t&&_r(t,s.node,s.accent,e);let n=mt(s.node),i=X(n.level*.52+n.peak*.42+n.kick*.55),o=re(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",i.toFixed(3)),s.stage.style.setProperty("--wgk-spring",o.toFixed(3)),s.stage.classList.toggle("is-hot",i>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=re(.28+n.level*.32+o*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${s.accent})`:"")}me.forEach(a=>{if(!a.el.isConnected)return;let s=a.el.closest(".pp-wgk");if(!s)return;let t=Te.get(s);if(!t)return;let n=mt(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let i of t.overlayList)i.overlay.isConnected&&i.canvas.offsetParent!==null&&(r=!0,Er(i,n,e));for(let i of t.meterList){if(!i.isConnected)continue;let o=xr.get(i);if(!o)continue;let c=Number(i.dataset.ppSet||"0");e-c>160&&o.set(n.level,Math.max(n.peak,n.kick)),i.style.setProperty("--wgk-pulse",X(n.level*.5+n.kick*.7).toFixed(3))}}),r?(Ae=0,fe=requestAnimationFrame(De)):(Ae+=1,Ae<40&&(fe=requestAnimationFrame(De)))}function Mr(){typeof requestAnimationFrame=="function"&&(fe||(Ae=0,fe=requestAnimationFrame(De)))}var Vt="#f59e0b";var Fe=["LOW \xB7 <160 Hz","MID \xB7 160\u2013900 Hz","HIGH \xB7 0.9\u20134.5 kHz","AIR \xB7 >4.5 kHz"],Ve=["#fb923c","#f59e0b","#a3e635","#38bdf8"],Lt={identifier:"com.riffbox.wam.multisat-4",name:"PocketProd MultiSat 4",vendor:"PocketProd.",description:"Four-band crossover distortion and saturation with per-band Drive, Dynamics, Level and Warm Tape, Clean Tube, Crunch or Destroy style.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","multiband","saturation","distortion","crossover","saturn","dynamics","creative"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Sr=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=a,n=Math.PI,i=(u,h,g)=>u<h?h:u>g?g:u,o=u=>u>1?1+Math.tanh(u-1)*.15:u<-1?-1-Math.tanh(-u-1)*.15:u,c=[.42,.36,.32,.3],p=[0,0,0,0],b=(u,h)=>{if(u===0)return(Math.tanh(h*.92+.08)-Math.tanh(.08))*.98;if(u===1){let g=h*1.15+.1;return g/(1+Math.abs(g))-.1/1.1}return Math.tanh(u===2?h*1.7+.04:Math.sin(h*2.2)*1.5)};class l extends s{constructor(h){super(h),this._blocks=0}_generateWamParameterInfo(){let h={};for(let g=0;g<4;g++)h["d"+g]=new t("d"+g,{type:"float",label:"Band "+(g+1)+" Drive",defaultValue:c[g],minValue:0,maxValue:1,units:""}),h["y"+g]=new t("y"+g,{type:"float",label:"Band "+(g+1)+" Dynamics",defaultValue:.3,minValue:0,maxValue:1,units:""}),h["l"+g]=new t("l"+g,{type:"float",label:"Band "+(g+1)+" Level",defaultValue:0,minValue:-12,maxValue:12,units:"dB"}),h["s"+g]=new t("s"+g,{type:"choice",label:"Band "+(g+1)+" Style",defaultValue:p[g],minValue:0,maxValue:3,choices:["Warm Tape","Clean Tube","Crunch","Destroy"]});return h}_initialize(){super._initialize();let h=r.sampleRate||48e3;this._sr=h,this._prevL=new Float64Array(4),this._prevR=new Float64Array(4),this._env=new Float64Array(4),this._drive=new Float64Array(4),this._dyn=new Float64Array(4),this._lvl=new Float64Array(4),this._style=new Int8Array(4);let g=f=>{let A=Math.tan(n*f/h),v=1/(1+A*(A+1.4142)),_=A*v;return{a1:v,a2:_,a3:A*_}};this._c1=g(160),this._c2=g(900),this._c3=g(4500),this._z1L1=0,this._z2L1=0,this._z1L2=0,this._z2L2=0,this._z1L3=0,this._z2L3=0,this._z1R1=0,this._z2R1=0,this._z1R2=0,this._z2R2=0,this._z1R3=0,this._z2R3=0,this._meter={e0:0,e1:0,e2:0,e3:0},this._blocks=0}_process(h,g,f,A){let w=f[0],v=A[0];if(!v||v.length===0)return;let _=this._sr||r.sampleRate||48e3,d=this._parameterInterpolators,k=z=>d[z].values[h],E=this._drive,B=this._dyn,F=this._lvl,T=this._style;for(let z=0;z<4;z++)E[z]=i(k("d"+z),0,1),B[z]=i(k("y"+z),0,1),F[z]=i(k("l"+z),-12,12),T[z]=i(Math.round(k("s"+z)),0,3);let C=!!(w&&w.length>0),Y=C?w.length:0,m=C?w[0]:null,M=C&&Y>1?w[1]:m,V=v[0],I=v.length>1?v[1]:null,K=this._prevL,O=this._prevR,W=this._env,Q=this._c1,D=this._c2,J=this._c3,ae=this._z1L1,y=this._z2L1,x=this._z1L2,S=this._z2L2,R=this._z1L3,N=this._z2L3,H=this._z1R1,Z=this._z2R1,se=this._z1R2,P=this._z2R2,L=this._z1R3,$=this._z2R3,ie=1-Math.exp(-1/(.055*_));for(let z=h;z<g;z++){let ee=m?m[z]:0,U=M?M[z]:ee,we=Number.isFinite(ee)?ee:0,he=Number.isFinite(U)?U:0,q=we-y,te=Q.a1*ae+Q.a2*q,j=y+Q.a2*ae+Q.a3*q;ae=2*te-ae,y=2*j-y;let Oe=j,xe=we-Oe;q=xe-S,te=D.a1*x+D.a2*q,j=S+D.a2*x+D.a3*q,x=2*te-x,S=2*j-S;let He=j;xe-=He,q=xe-N,te=J.a1*R+J.a2*q,j=N+J.a2*R+J.a3*q,R=2*te-R,N=2*j-N;let Ge=j,Bt=xe-Ge;q=he-Z,te=Q.a1*H+Q.a2*q,j=Z+Q.a2*H+Q.a3*q,H=2*te-H,Z=2*j-Z;let Ue=j,ke=he-Ue;q=ke-P,te=D.a1*se+D.a2*q,j=P+D.a2*se+D.a3*q,se=2*te-se,P=2*j-P;let qe=j;ke-=qe,q=ke-$,te=J.a1*L+J.a2*q,j=$+J.a2*L+J.a3*q,L=2*te-L,$=2*j-$;let je=j,It=ke-je,Ke=0,Ye=0;for(let G=0;G<4;G++){let Xe=G===0?Oe:G===1?He:G===2?Ge:Bt,Ze=G===0?Ue:G===1?qe:G===2?je:It,Rt=Math.max(Math.abs(Xe),Math.abs(Ze));W[G]+=(Rt-W[G])*ie;let Nt=E[G],et=B[G],tt=1+Nt*9,rt=tt+et*5*W[G],zt=1/Math.pow(tt,.45),Tt=1/(1+et*1.4*W[G]),Dt=Math.pow(10,F[G]/20),at=zt*Tt*Dt,Be=Xe*rt,Ie=Ze*rt,Wt=b(T[G],.5*(K[G]+Be)),$t=b(T[G],Be),Ot=b(T[G],.5*(O[G]+Ie)),Ht=b(T[G],Ie);K[G]=Be,O[G]=Ie,Ke+=.5*(Wt+$t)*at,Ye+=.5*(Ot+Ht)*at}let Qe=o(Ke),Je=o(Ye);V[z]=Number.isFinite(Qe)?Qe:0,I&&(I[z]=Number.isFinite(Je)?Je:0)}if(this._z1L1=ae,this._z2L1=y,this._z1L2=x,this._z2L2=S,this._z1L3=R,this._z2L3=N,this._z1R1=H,this._z2R1=Z,this._z1R2=se,this._z2R2=P,this._z1R3=L,this._z2R3=$,this._meter={e0:W[0],e1:W[1],e2:W[2],e3:W[3]},this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{e0:W[0],e1:W[1],e2:W[2],e3:W[3]}})}catch{}}}}if(!a.PocketProdMultiSat4Processor){a.PocketProdMultiSat4Processor=l;try{r.registerProcessor(e,l)}catch(u){console.warn(u)}}return l},Le=class extends ot{static async addModules(r,a){await super.addModules(r,a),await oe(r.audioWorklet,Sr,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={e0:0,e1:0,e2:0,e3:0},this.port.addEventListener("message",a=>{let s=a.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},$e=class extends nt{constructor(r,a){super(r,a),Object.assign(this._descriptor,Lt)}async createAudioNode(){await Le.addModules(this.audioContext,this.moduleId);let r=new Le(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},s={};try{let[m,M]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=m||{},s=M||{}}catch(m){console.warn("MultiSat 4 GUI could not read parameters",m)}let t=new Map;for(let m of Object.values(a)){if(!m||typeof m!="object")continue;let M=typeof m.id=="string"&&m.id?m.id:"";M&&t.set(M,{...m,id:M})}let n=m=>{let M=s[m]?.value;return Number.isFinite(M)?M:t.get(m)?.defaultValue??0},i=(m,M)=>{t.get(m)&&Promise.resolve(r.setParameterValues({[m]:{id:m,value:M,normalized:!1}})).catch(()=>{})},o=m=>Math.max(0,Math.min(1,Number.isFinite(m)?m:0)),c=Mt({title:"MultiSat 4",subtitle:"4-BAND CROSSOVER",tagline:"Four-band crossover visualizer with per-band Drive, Dynamics, Level and saturation style.",accent:Vt,variant:"obsidian",screws:!0,presetId:Lt.identifier,presets:[{name:"Gentle Glue",values:{d0:.12,d1:.12,d2:.1,d3:.08,y0:.45,y1:.45,y2:.4,y3:.4,l0:0,l1:0,l2:0,l3:0,s0:0,s1:0,s2:0,s3:0}},{name:"Warm Console",values:{d0:.25,d1:.22,d2:.18,d3:.12,y0:.35,y1:.35,y2:.35,y3:.35,l0:.5,l1:0,l2:0,l3:0,s0:0,s1:0,s2:0,s3:0}},{name:"Tape & Tube",values:{d0:.3,d1:.28,d2:.24,d3:.15,y0:.3,y1:.3,y2:.3,y3:.3,s0:0,s1:1,s2:1,s3:0,l0:1.5,l1:0,l2:0,l3:1}},{name:"Edgy Drums",values:{d0:.35,d1:.45,d2:.55,d3:.45,y0:.25,y1:.3,y2:.35,y3:.35,s0:0,s1:2,s2:2,s3:1,l0:1,l1:0,l2:.5,l3:.5}},{name:"Destroyed",values:{d0:.7,d1:.75,d2:.8,d3:.85,y0:.15,y1:.15,y2:.2,y3:.2,s0:3,s1:3,s2:3,s3:3,l0:2,l1:0,l2:0,l3:-1}},{name:"808 Distortion",values:{d0:.55,d1:.35,d2:.18,d3:.08,y0:.2,y1:.35,y2:.4,y3:.4,l0:3,l1:0,l2:-1,l3:0,s0:2,s1:2,s2:0,s3:0}},{name:"Parallel Crush",values:{d0:.45,d1:.75,d2:.8,d3:.65,y0:.1,y1:.12,y2:.18,y3:.25,l0:1,l1:0,l2:-2,l3:-3,s0:1,s1:2,s2:3,s3:3}}]}),p=c.root,b=c.body;p.style.background="repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.07) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 20% 0%, rgba(245,158,11,0.2), transparent 56%), linear-gradient(160deg, #20170c 0%, #0b0805 50%, #181108 100%)",p.style.borderColor="rgba(245,158,11,0.28)",pe("pp-ms4-style",`.pp-ms4-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(245,158,11,0.24);background:#0a0704;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.42);}
.pp-ms4-band{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px 8px 9px;border-radius:11px;border:1px solid rgba(255,255,255,0.09);background:linear-gradient(180deg, rgba(255,255,255,0.045), rgba(0,0,0,0.2));overflow:hidden;}
.pp-ms4-band::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--ms-color);box-shadow:0 0 8px var(--ms-color);}
.pp-ms4-bhead{display:flex;align-items:center;gap:5px;min-width:0;}
.pp-ms4-led{width:6px;height:6px;border-radius:50%;background:var(--ms-color);box-shadow:0 0 8px var(--ms-color);flex:none;}
.pp-ms4-btitle{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;letter-spacing:0.04em;color:#f5e6cf;}
.pp-ms4-knobs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;align-items:start;min-width:0;}
.pp-ms4-meter{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(245,158,11,0.22);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#fde68a;letter-spacing:0.04em;}`);let l=document.createElement("div");l.className="pp-ms4-meter",b.appendChild(l);let u=document.createElement("canvas");u.width=480,u.height=205,u.className="pp-ms4-canvas",u.setAttribute("aria-label","MultiSat 4 four-band crossover visualizer"),b.appendChild(u),b.appendChild(At("Saturation Bands"));let h=St(2,{gap:"6px",narrowCols:1}),g=[],f=[],A=new Map;for(let m=0;m<4;m++){let M=Ve[m],V=Pt("pp-ms4-band");V.style.setProperty("--ms-color",M),V.setAttribute("aria-label",`${Fe[m]} saturation band`);let I=document.createElement("div");I.className="pp-ms4-bhead";let K=document.createElement("span");K.className="pp-ms4-led";let O=document.createElement("span");O.className="pp-ms4-btitle",O.textContent=Fe[m],I.append(K,O),V.appendChild(I);let W=Math.max(0,Math.min(3,Math.round(n("s"+m)))),Q=Ft(["Tape","Tube","Crunch","Destroy"],W,{accent:M,variant:"key",columns:2,ariaLabel:`Band ${m+1} style`,node:r,paramId:"s"+m,defaultIndex:Math.round(t.get("s"+m)?.defaultValue??0),onChange:S=>i("s"+m,S)});V.appendChild(Q.el);let D=document.createElement("div");D.className="pp-ms4-knobs";let J=(S,R,N,H)=>{let Z=S+m,se=t.get(Z);if(!se)return null;let P=Ct(r,se,n(Z),{accent:N,size:44,cap:"obsidian",label:R,format:H});return A.set(Z,P),f.push({id:Z,knob:P}),D.appendChild(P.el),P},ae=J("d","Drive",M,S=>`${Math.round(S*100)}%`),y=J("y","Dyn",M,S=>`${Math.round(S*100)}%`),x=J("l","Level",M,S=>`${S>=0?"+":""}${S.toFixed(1)}dB`);V.appendChild(D),b.appendChild(V),h.appendChild(V),g.push({dKnob:ae,yKnob:y,lKnob:x,styleRow:Q,color:M,label:Fe[m]})}b.appendChild(h);let w=(m,M,V)=>{let I=A.get(m+M);return I&&Number.isFinite(I.getValue())?I.getValue():n(m+M)||V},v=m=>{l.innerHTML="";for(let M=0;M<4;M++){let V=document.createElement("span"),I=o(m[M]);V.textContent=`${Fe[M].split("\xB7")[0].trim()} ${Math.round(I*100)}%`,V.style.color=Ve[M],l.appendChild(V)}};v([0,0,0,0]);let _=m=>{let M=m&&m.detail&&m.detail.data;if(!M||!M.id)return;let V=t.get(M.id);if(!V)return;let I=Number(M.value);if(!Number.isFinite(I))return;M.normalized&&(I=V.minValue+I*(V.maxValue-V.minValue));for(let O of f)O.id===M.id&&O.knob.setFromCode(I);let K=/^([dyls])(\d)$/.exec(M.id);if(K&&K[1]==="s"){let O=parseInt(K[2],10);O>=0&&O<4&&g[O].styleRow.setIndex(Math.max(0,Math.min(3,Math.round(I))))}};r.addEventListener("wam-automation",_);let d=u.getContext("2d"),k=0,E=!0,B=0,F=[.1,.1,.1,.1],T=m=>(Math.log10(m)-Math.log10(40))/(Math.log10(16e3)-Math.log10(40)),C=[160,900,4500],Y=()=>{if(!E)return;B+=.016;let m=typeof r.getMeterState=="function"?r.getMeterState():{e0:0,e1:0,e2:0,e3:0},M=[m.e0,m.e1,m.e2,m.e3].map(o),V=[0,1,2,3].map(P=>.14+.08*Math.sin(B*1.7+P*1.2));for(let P=0;P<4;P++){let L=Math.max(M[P],V[P]);F[P]+=(L-F[P])*.16}Math.round(B*30)%15===0&&v(F);let I=u.width,K=u.height;if(!d){k=requestAnimationFrame(Y);return}d.clearRect(0,0,I,K);let O=d.createLinearGradient(0,0,0,K);O.addColorStop(0,"#1b1209"),O.addColorStop(.55,"#0a0704"),O.addColorStop(1,"#130d07"),d.fillStyle=O,d.fillRect(0,0,I,K);let W=22,Q=18,D=28,J=28,ae=I-W-Q,y=K-D-J,x=D+y,S=P=>W+T(P)*ae,R=[40,160,900,4500,16e3];for(let P=0;P<4;P++){let L=S(R[P]),$=S(R[P+1]);d.fillStyle=Ve[P]+"14",d.fillRect(L,D,$-L,y)}d.lineWidth=1,d.font='600 6.5px "JetBrains Mono", ui-monospace, monospace',d.textAlign="center",d.textBaseline="top";let N=[60,250,1500,8e3];for(let P of N){let L=S(P);d.strokeStyle="rgba(255,255,255,0.06)",d.beginPath(),d.moveTo(L,D),d.lineTo(L,x),d.stroke(),d.fillStyle="rgba(253,230,138,0.45)",d.fillText(P>=1e3?`${P/1e3}k`:String(P),L,x+6)}for(let P=0;P<=2;P++){let L=D+y*P/2;d.strokeStyle="rgba(255,255,255,0.06)",d.beginPath(),d.moveTo(W,L),d.lineTo(W+ae,L),d.stroke()}let H=[Math.sqrt(6400),Math.sqrt(160*900),Math.sqrt(900*4500),Math.sqrt(4500*16e3)],Z=[.2,.22,.22,.2],se=[];for(let P=0;P<4;P++){let L=T(H[P]),$=[];for(let ie=0;ie<=100;ie++){let z=ie/100,ee=Math.pow(10,Math.log10(40)+z*(Math.log10(16e3)-Math.log10(40))),U;if(P===0)U=1/(1+Math.pow(ee/160,2));else if(P===3)U=Math.pow(ee/4500,2)/(1+Math.pow(ee/4500,2));else{let he=P===1?160:900,q=P===1?900:4500,te=Math.pow(ee/he,2)/(1+Math.pow(ee/he,2)),j=1/(1+Math.pow(ee/q,2));U=te*j}let we=1+F[P]*.18*Math.exp(-Math.pow((z-L)/.16,2));U=Math.min(1,U*we),$.push({x:W+z*ae,y:x-U*(y-8)})}se.push($)}for(let P=0;P<4;P++){let L=Ve[P],$=se[P];d.beginPath(),d.moveTo($[0].x,x);for(let U of $)d.lineTo(U.x,U.y);d.lineTo($[$.length-1].x,x),d.closePath();let ie=d.createLinearGradient(0,D,0,x);ie.addColorStop(0,L+"42"),ie.addColorStop(1,L+"08"),d.fillStyle=ie,d.fill(),d.save(),d.shadowColor=L,d.shadowBlur=7+F[P]*8,d.beginPath();for(let U=0;U<$.length;U++)U===0?d.moveTo($[U].x,$[U].y):d.lineTo($[U].x,$[U].y);d.strokeStyle=L,d.lineWidth=2.1,d.lineJoin="round",d.stroke(),d.restore();let z=S(H[P]),ee=6+F[P]*(y*.34);d.fillStyle=L+"26",d.fillRect(z-6,x-ee,12,ee),d.fillStyle=L,d.fillRect(z-6,x-ee,12,2),d.fillStyle="#fff7ed",d.beginPath(),d.arc(z,x-ee,2.4,0,Math.PI*2),d.fill()}for(let P=0;P<C.length;P++){let L=C[P],$=S(L);d.setLineDash([4,4]),d.strokeStyle="rgba(255,255,255,0.42)",d.lineWidth=1.1,d.beginPath(),d.moveTo($,D),d.lineTo($,x),d.stroke(),d.setLineDash([]),d.fillStyle="rgba(255,255,255,0.82)",d.font='700 6.5px "JetBrains Mono", ui-monospace, monospace',d.textAlign="center",d.textBaseline="bottom",d.fillText(L>=1e3?`${(L/1e3).toFixed(1)}k`:`${L}`,$,x-3)}d.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',d.textAlign="left",d.textBaseline="top",d.fillStyle=Vt,d.fillText("4-BAND CROSSOVER \xB7 160 / 900 / 4.5k",W,8),d.textAlign="right",d.fillStyle="#fde68a",d.fillText("WARM TAPE \u2192 DESTROY",I-Q,8),d.textAlign="left",d.textBaseline="bottom",d.fillStyle="rgba(253,230,138,0.65)",d.fillText("LOW",W,K-5),d.textAlign="right",d.fillText("AIR",I-Q,K-5),k=requestAnimationFrame(Y)};return k=requestAnimationFrame(Y),p.disconnectGui=()=>{E=!1,cancelAnimationFrame(k),r.removeEventListener("wam-automation",_)},p}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{$e as default};
