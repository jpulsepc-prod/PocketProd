var xt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},He=xt,kt=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let i=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(i)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if((i+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,i),t.length),c=Math.min(this._storageCapacity()-i,o),p=o-c;return this._copy(t,0,this.storage,i,c),this._copy(t,c,this.storage,0,p),Atomics.store(this.write_ptr,0,(i+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if(i===n)return 0;let o=!Number.isInteger(t),c=Math.min(this._availableRead(n,i),o?t.length:t);if(o){let p=Math.min(this._storageCapacity()-n,c),g=c-p;this._copy(this.storage,n,t,0,p),this._copy(this.storage,0,t,p,g)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let i=t-n-1;return n>=t&&(i+=this._storageCapacity()),i}_storageCapacity(){return this._capacity}_copy(t,n,i,o,c){for(let p=0;p<c;p++)i[o+p]=t[n+p]}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=a)}return a},qe=kt,vt=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,i,o=void 0){if(o===void 0?o=a.DefaultArrayCapacity:o=Math.max(o,a.DefaultArrayCapacity),!i.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*o;return t.getStorageForCapacity(c,i)}constructor(t,n,i,o,c=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=i,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=a.DefaultArrayCapacity:c=Math.max(c,a.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let i=!0;return this._rb.push(t)!=this._arrayLength&&(i=!1),i}read(t,n){if(t.length!==this._arrayLength)return!1;let i=this._rb.availableRead;if(i<this._arrayLength)return!1;n&&i>this._arrayLength&&this._rb.pop(i-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=a)}return a},yt=vt;var _t=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,i=void 0){i===void 0?i=a.DefaultExtraBytesPerEvent:i=Math.max(i,a.DefaultExtraBytesPerEvent);let o=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+i)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,i,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((p,g)=>{let l=0;switch(p){case"wam-automation":l=a.WamAutomationEventBytes;break;case"wam-transport":l=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[p]=l,this._encodeEventType[p]=g,this._decodeEventType[g]=p}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(i),this._sab=n,o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,i){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(i)?i:-1),o+=8,o}_encode(t){let n=0,{type:i,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[i];n=this._writeHeader(c,i,o);let{data:p}=t,g=this._encodeParameterId[p.id],{value:l,normalized:m}=p;this._eventBytesView.setUint16(n,g),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[i];n=this._writeHeader(c,i,o);let{data:p}=t,{currentBar:g,currentBarStarted:l,tempo:m,timeSigNumerator:f,timeSigDenominator:w,playing:b}=p;this._eventBytesView.setUint32(n,g),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,m),n+=8,this._eventBytesView.setUint8(n,f),n+=1,this._eventBytesView.setUint8(n,w),n+=1,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[i];n=this._writeHeader(c,i,o);let{data:p}=t,{bytes:g}=p,l=0;for(;l<3;)this._eventBytesView.setUint8(n,g[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:f}=t;c=new TextEncoder().encode(f.instanceId)}else{let{data:f}=t;c=f.bytes}let p=c.length,g=this._eventSizeBytes[i];n=this._writeHeader(g+p,i,o),this._eventBytesView.setUint32(n,p),n+=4;let l=n+p;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,p).set(c),n+=p}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let i=this._eventBytesView.getFloat64(t);switch(i===-1&&(i=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let p=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let g=this._decodeParameterId[o];return{type:n,time:i,data:{id:g,value:c,normalized:p}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let p=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let m=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:i,data:{currentBar:o,currentBarStarted:c,tempo:p,timeSigNumerator:g,timeSigDenominator:l,playing:m}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],c=0;for(;c<3;)o[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:i,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(o);if(c.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let g={instanceId:new TextDecoder().decode(c)};return{type:n,time:i,data:g}}else return{type:n,time:i,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,i=this._rb.availableWrite,o=0,c=0;for(;c<n;){let p=t[c],g=this._encode(p),l=g.byteLength,m=0;if(i>=l)l===0?o++:m=this._rb.push(g);else break;i-=m,c++}return c-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,i=0;for(;n>0;){i=this._rb.pop(this._eventSizeArray),n-=i;let o=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,o-4);i=this._rb.pop(c),n-=i;let p=this._decode();p&&t.push(p)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let i=-1;n in this._parameterCodes?i=this._parameterCodes[n]:(i=this._generateParameterCode(),this._parameterCodes[n]=i),this._encodeParameterId[n]=i,this._decodeParameterId[i]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=a)}return a},je=_t,Et=(e,r,...a)=>{let s=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},ae=Et,Mt=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=a)}return a},St=Mt,Pt=e=>{let r=globalThis,a=(c,p)=>p===0?c:c**1.5**-p,s=(c,p)=>p===0?c:c**1.5**p,t=(c,p,g,l=0)=>a(p===0&&g===1?c:(c-p)/(g-p)||0,l),n=(c,p,g,l=0)=>p===0&&g===1?s(c,l):s(c,l)*(g-p)+p,i=(c,p,g)=>c>=p&&c<=g;class o{constructor(p,g={}){let{type:l,label:m,defaultValue:f,minValue:w,maxValue:b,discreteStep:P,exponent:x,choices:k,units:_}=g;l===void 0&&(l="float"),m===void 0&&(m=""),f===void 0&&(f=0),k===void 0&&(k=[]),l==="boolean"||l==="choice"?(P=1,w=0,k.length?b=k.length-1:b=1):(w===void 0&&(w=0),b===void 0&&(b=1),P===void 0&&(P=0),x===void 0&&(x=0),_===void 0&&(_=""));let S=`Param config error | ${p}: `;if(w>=b)throw Error(S.concat("minValue must be less than maxValue"));if(!i(f,w,b))throw Error(S.concat("defaultValue out of range"));if(P%1||P<0)throw Error(S.concat("discreteStep must be a non-negative integer"));if(P>0&&(w%1||b%1||f%1))throw Error(S.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!k.length)throw Error(S.concat("choice type parameter requires list of strings in choices"));this.id=p,this.label=m,this.type=l,this.defaultValue=f,this.minValue=w,this.maxValue=b,this.discreteStep=P,this.exponent=x,this.choices=k,this.units=_}normalize(p){return t(p,this.minValue,this.maxValue,this.exponent)}denormalize(p){return n(p,this.minValue,this.maxValue,this.exponent)}valueString(p){return this.choices?this.choices[p]:this.units!==""?`${p} ${this.units}`:`${p}`}}if(r.AudioWorkletProcessor){let c=r.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=o)}return o},At=Pt,Ct=e=>{let r=globalThis,a=128,s="0_0";class t{static _tables;static _tableReferences;constructor(i,o,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=i,this.values=new Float32Array(a),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:p}=i;this._discrete=!!p,this._N=this._discrete?0:o,this._n=0,this._startValue=i.defaultValue,this._endValue=i.defaultValue,this._currentValue=i.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(i){if(i===s)return;let{id:o}=this.info,c=t._tableReferences[i];if(c){let p=c.indexOf(o);p!==-1&&c.splice(p,1),c.length===0&&(delete t._tables[i],delete t._tableReferences[i])}}setSkew(i){if(this._skew===i||this._discrete)return;if(i<-1||i>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,i].join("_"),c=this._tableKey,{id:p}=this.info;if(o!==c){if(t._tables[o]){let g=t._tableReferences[o];g?g.push(p):t._tableReferences[o]=[p]}else{let g=Math.abs(i);g=Math.pow(3-g,g*(g+2));let l=g===1,m=this._N,f=new Float32Array(m+1);if(l)for(let w=0;w<=m;++w)f[w]=w/m;else for(let w=0;w<=m;++w)f[w]=(w/m)**g;t._tables[o]=f,t._tableReferences[o]=[p]}this._removeTableReference(c),this._skew=i,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(i,o=!0){this._n=this._N,this._startValue=i,this._endValue=i,this._currentValue=i,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(i),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(i){i!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=i,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(i,o){if(this.done)return;let c=o-i,p=0,g=this._N-this._n;if(this._discrete||!g)p=c;else{if(g<c&&(p=Math.min(c-g,a),o-=p),o>i)if(this._inverted)for(let l=i;l<o;++l){let m=1-this._table[this._N-++this._n];this.values[l]=this._startValue+m*this._deltaValue}else for(let l=i;l<o;++l){let m=this._table[++this._n];this.values[l]=this._startValue+m*this._deltaValue}p>0&&(i=o,o+=p)}p>0&&(this.values.fill(this._endValue,i,o),this._filled+=p),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(i){return this._endValue===i&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Vt=Ct,It=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:s}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:i,WamParameter:o,WamParameterInterpolator:c}=t;class p extends a{constructor(l){super();let{groupId:m,moduleId:f,instanceId:w,useSab:b}=l.processorOptions;if(!f)throw Error("must provide moduleId argument in processorOptions!");if(!w)throw Error("must provide instanceId argument in processorOptions!");this.groupId=m,this.moduleId=f,this.instanceId=w,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!b&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let m=0;for(;m<l.length;)this._eventQueue.push({id:0,event:l[m]}),m++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){s.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,m,f){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let w=this._getProcessingSlices(),b=0;for(;b<w.length;){let{range:P,events:x}=w[b],[k,_]=P,S=0;for(;S<x.length;)this._processEvent(x[S]),S++;this._interpolateParameterValues(k,_),this._process(k,_,l,m,f),b++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let m=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new c(m,256)})}_configureSab(){let m=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(m),this._eventReader.setParameterIds(m)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:m}})}async _onMessage(l){if(l.data.request){let{id:m,request:f,content:w}=l.data,b={id:m,response:f},P=f.split("/"),x=P[0],k=P[1];if(b.content="error",x==="get")if(k==="parameterInfo"){let{parameterIds:_}=w;_.length||(_=Object.keys(this._parameterInfo));let S={},v=0;for(;v<_.length;){let y=_[v];S[y]=this._parameterInfo[y],v++}b.content=S}else if(k==="parameterValues"){let{normalized:_,parameterIds:S}=w;b.content=this._getParameterValues(_,S)}else k==="state"?b.content=this._getState():k==="compensationDelay"&&(b.content=this.getCompensationDelay());else if(x==="set"){if(k==="parameterValues"){let{parameterValues:_}=w;this._setParameterValues(_,!0),delete b.content}else if(k==="state"){let{state:_}=w;this._setState(_),delete b.content}}else if(x==="add"){if(k==="event"){let{event:_}=w;this._eventQueue.push({id:m,event:_}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(x==="remove"){if(k==="events"){let _=this._eventQueue.map(S=>S.id);this.clearEvents(),b.content=_}}else if(x==="connect"){if(k==="events"){let{wamInstanceId:_,output:S}=w;this._connectEvents(_,S),delete b.content}}else if(x==="disconnect"){if(k==="events"){let{wamInstanceId:_,output:S}=w;this._disconnectEvents(_,S),delete b.content}}else if(x==="initialize"){if(k==="processor")this._initialize(),this._initialized=!0,delete b.content;else if(k==="eventSab"){let{mainToAudioEventSab:_,audioToMainEventSab:S}=w;this._audioToMainEventSab=S,this._mainToAudioEventSab=_;let v=Object.keys(this._parameterInfo);this._eventWriter=new i(n,this._audioToMainEventSab,v),this._eventReader=new i(n,this._mainToAudioEventSab,v),this._eventSabReady=!0,delete b.content}}this.port.postMessage(b)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,m){let f={};(!m||!m.length)&&(m=Object.keys(this._parameterState));let w=0;for(;w<m.length;){let b=m[w],P=this._parameterState[b];f[b]={id:b,value:l?P.normalizedValue:P.value,normalized:l},w++}return f}_setParameterValues(l,m){let f=Object.keys(l),w=0;for(;w<f.length;)this._setParameterValue(l[f[w]],m),w++}_setParameterValue(l,m){let{id:f,value:w,normalized:b}=l,P=this._parameterState[f];if(!P)return;b?P.normalizedValue=w:P.value=w;let x=this._parameterInterpolators[f];m?x.setEndValue(P.value):x.setStartValue(P.value)}_interpolateParameterValues(l,m){let f=Object.keys(this._parameterInterpolators),w=0;for(;w<f.length;)this._parameterInterpolators[f[w]].process(l,m),w++}_connectEvents(l,m){s.connectEvents(this.groupId,this.instanceId,l,m)}_disconnectEvents(l,m){if(typeof l>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,l,m)}_getProcessingSlices(){let l="add/event",{currentTime:m,sampleRate:f}=r,w={};this._eventQueueRequiresSort&&(this._eventQueue.sort((_,S)=>_.event.time-S.event.time),this._eventQueueRequiresSort=!1);let b=0;for(;b<this._eventQueue.length;){let{id:_,event:S}=this._eventQueue[b],v=S.time-m,y=v>0?Math.round(v*f):0;if(y<this._samplesPerQuantum)w[y]?w[y].push(S):w[y]=[S],_?this.port.postMessage({id:_,response:l}):this._eventSabReady?this._eventWriter.write(S):this.port.postMessage({event:S}),this._eventQueue.shift(),b=-1;else break;b++}let P=[],x=Object.keys(w);x[0]!=="0"&&(x.unshift("0"),w[0]=[]);let k=x.length-1;for(b=0;b<x.length;){let _=x[b],S=parseInt(_),v=b<k?parseInt(x[b+1]):this._samplesPerQuantum;P.push({range:[S,v],events:w[_]}),b++}return P}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,m,f,w,b){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=p)),p},Ft=It,ke=qe(),ve=je(),Ke=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await ae(a,qe,r),await ae(a,je,r),await ae(a,yt,r),await ae(a,St,r),await ae(a,At,r),await ae(a,Vt,r),await ae(a,Ft,r)}constructor(e,r){let{audioContext:a,groupId:s,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:s,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let s=e[r],t="add/event",n=this._generateMessageId(),i=!1;new Promise((o,c)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{i||c()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(o=>{i=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(o=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:s,eventSab:t}=r;if(a){let{id:n,content:i}=r,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(i))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:i}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(i),this._eventReader.setParameterIds(i);return}this._mainToAudioEventSab=ve.getStorageForEventCapacity(ke,n),this._audioToMainEventSab=ve.getStorageForEventCapacity(ke,n),this._eventWriter=new ve(ke,this._mainToAudioEventSab,i),this._eventReader=new ve(ke,this._audioToMainEventSab,i);let o="initialize/eventSab",c=this._generateMessageId();new Promise((p,g)=>{this._pendingResponses[c]=p,this.port.postMessage({id:c,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(p=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var D=e=>Math.max(0,Math.min(1,e)),Y=(e,r,a)=>e<r?r:e>a?a:e;function de(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function oe(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>a===0?o:Math.pow(o,Math.pow(1.5,-a));if(s===0&&t===1)return D(n(r));let i=(r-s)/(t-s||1);return D(n(Number.isFinite(i)?i:0))}function ye(e,r){let a=D(r),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,i=g=>s===0?g:Math.pow(g,Math.pow(1.5,s)),o=t===0&&n===1?i(a):i(a)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,p=o;return c>0&&(p=t+Math.round((o-t)/c)*c),Y(p,t,n)}function Ye(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-c)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),i=2;t>=500?i=0:t>=20||n>=100?i=1:t>=1?i=2:i=3;let o=r.toFixed(i);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function nt(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function Pe(e){let r=document.createElement("span");return r.textContent=e,r}var xe=`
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
`,Qe={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},me="#FF8800",st="#FFB259",Me="#4ADE80";function ge(e,r,a,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function it(e,r,a,s,t){let n=ge(e,r,a,s),i=ge(e,r,a,t),o=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${o} 1 ${i.x.toFixed(2)} ${i.y.toFixed(2)}`}function Bt(e,r,a,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let i=Qe[e]||Qe.obsidian,o=-135+D(t)*270,c=ge(50,50,39.6,o),p=ge(50,50,45.2,o),g=[];for(let l=0;l<=12;l++){let m=-135+270*l/12,f=l%2===0,w=ge(50,50,f?45.5:46.2,m),b=ge(50,50,f?49:48.2,m);g.push(`<line x1="${w.x.toFixed(2)}" y1="${w.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="rgba(210,218,224,${f?.7:.36})" stroke-width="${f?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${me}"/>
        <stop offset="62%" stop-color="${st}"/>
        <stop offset="100%" stop-color="${Me}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${g.join("")}</g>
    <path d="${it(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}" stroke="${Me}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Me}"/>
    </g>
  `,n}var Nt="riffbox-studio",Lt=3,Ae="kv",_e=null;function ot(){return _e||(_e=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=s=>{r||(r=!0,e(s))};try{let s=indexedDB.open(Nt,Lt);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>a(s.result),s.onerror=()=>a(null),s.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),_e)}function De(e){return`pluginUserPresets:${e}`}function lt(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,s]of Object.entries(e)){let t=Number(s);a&&Number.isFinite(t)&&(r[a]=t)}return r}function pt(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,i=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!i)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${s}`,c=o,p=1;for(;a.has(c);)p+=1,c=`${o}-${p}`;a.add(c);let g=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:c,name:i,createdAt:g,values:lt(n.values)})}return r}function ct(e){return`riffbox:${De(e)}`}function Be(e){try{let r=window.localStorage.getItem(ct(e));return r?pt(JSON.parse(r)):[]}catch{return[]}}function Ee(e,r){try{return window.localStorage.setItem(ct(e),JSON.stringify(r)),!0}catch{return!1}}async function Rt(e){let r=await ot();return r?new Promise(a=>{try{let s=r.transaction(Ae,"readonly").objectStore(Ae).get(De(e));s.onsuccess=()=>a(pt(s.result)),s.onerror=()=>a(Be(e))}catch{a(Be(e))}}):Be(e)}async function Tt(e,r){let a=await ot();return a?new Promise(s=>{try{let t=a.transaction(Ae,"readwrite");t.objectStore(Ae).put(JSON.parse(JSON.stringify(r)),De(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(Ee(e,r)),t.onabort=()=>s(Ee(e,r))}catch{s(Ee(e,r))}}):Ee(e,r)}var Je=new WeakMap,fe=null,Xe=0;function Dt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=fe;return r&&!r.node?(r.node=e,Je.set(e,r),fe=null,r):Je.get(e)??null}function dt(e,r){if(!e)return;let a=Dt(e);a&&a.addControl(r)}function Wt(e){let r=[],a=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:lt(s.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function zt(e,r,a){let s=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=Wt(a.presets),n=[],i=[],o="__custom",c=!1,p=!1,g="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let m=document.createElement("button");m.type="button",m.className="pp-wgk-preset-arrow pp-wgk-preset-prev",m.textContent="\u25C0",m.title="Previous preset",m.setAttribute("aria-label","Previous preset");let f=document.createElement("button");f.type="button",f.className="pp-wgk-preset-arrow pp-wgk-preset-next",f.textContent="\u25B6",f.title="Next preset",f.setAttribute("aria-label","Next preset");let w=document.createElement("span");w.className="pp-wgk-preset-pick";let b=document.createElement("select");b.className="pp-wgk-preset-select",b.setAttribute("aria-label","Preset"),b.title="Choose a factory or user preset",w.appendChild(b);let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-save",P.textContent="+ Save",P.title="Save the current knob positions as a custom preset",P.setAttribute("aria-label","Save current settings as a custom preset"),l.append(m,w,f,P);let x=document.createElement("form");x.className="pp-wgk-preset-form",x.hidden=!0;let k=document.createElement("input");k.type="text",k.className="pp-wgk-preset-input",k.maxLength=32,k.placeholder="Preset name",k.setAttribute("aria-label","New preset name"),k.autocomplete="off",k.spellcheck=!1;let _=document.createElement("button");_.type="submit",_.className="pp-wgk-preset-confirm",_.textContent="Save";let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-cancel",S.textContent="Cancel",x.append(k,_,S),r.append(l,x);let v=()=>[...t.map((M,d)=>({key:`f:${d}`,kind:"factory",name:M.name,values:M.values})),...n.map(M=>({key:`u:${M.id}`,kind:"user",name:M.name,values:M.values}))],y=()=>{let M=new Set,d=[];for(let h of i)M.has(h.paramId)||(M.add(h.paramId),d.push(h));return d},B=()=>{let M={};for(let d of y()){let h=d.getValue();Number.isFinite(h)&&(M[d.paramId]=h)}return M},F=(M,d)=>Object.prototype.hasOwnProperty.call(M,d.paramId)&&Number.isFinite(M[d.paramId])?M[d.paramId]:d.defaultValue,L=M=>{let d=y();if(d.length===0)return!1;for(let h of d){let A=h.getValue(),C=F(M.values,h);if(!Number.isFinite(A)||Math.abs(A-C)>Math.max(1e-4,Math.abs(C)*5e-4))return!1}return!0},V=()=>{let M=JSON.stringify([t.map(d=>d.name),n.map(d=>[d.id,d.name])]);if(M!==g){g=M,b.innerHTML="";let d=document.createElement("option");d.value="__custom",d.textContent="Custom",d.disabled=!0,b.appendChild(d);let h=document.createElement("optgroup");h.label="Factory Presets",t.forEach((C,I)=>{let O=document.createElement("option");O.value=`f:${I}`,O.textContent=C.name,h.appendChild(O)}),b.appendChild(h);let A=document.createElement("optgroup");if(A.label="User Saved Presets",n.length===0){let C=document.createElement("option");C.value="__none",C.textContent="No saved presets yet",C.disabled=!0,A.appendChild(C)}else n.forEach(C=>{let I=document.createElement("option");I.value=`u:${C.id}`,I.textContent=C.name,A.appendChild(I)});b.appendChild(A)}b.value=o,b.value!==o&&(b.value="__custom")},W=()=>{if(p||c)return;let d=v().find(h=>L(h));o=d?d.key:"__custom",V()},E=(M,d,h)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:M,presetKind:d,values:{...h}}}))}catch{}},N=M=>{p=!0;try{let d=new Map;for(let h of y())d.set(h.paramId,F(M.values,h));for(let h of i){let A=d.get(h.paramId);if(A!==void 0)try{h.apply(A)}catch{}}}finally{p=!1}o=M.key,V(),E(M.name,M.kind,B())},R=M=>{let d=v();if(d.length===0)return;let h=d.findIndex(I=>I.key===o),A=h<0?M>0?0:d.length-1:(h+M+d.length)%d.length;N(d[A]);let C=b.value;b.value=C};m.addEventListener("click",()=>R(-1)),f.addEventListener("click",()=>R(1)),b.addEventListener("change",()=>{let M=v().find(d=>d.key===b.value);M?N(M):V()});let u="",ne=()=>{let M=v().find(h=>h.key===o),d=`My Preset ${n.length+1}`;M&&M.name.toLowerCase()!=="init"&&(d=`${M.name} Custom`),n.some(h=>h.name.toLowerCase()===d.toLowerCase())&&(d=`My Preset ${n.length+1}`),u=d,k.value=d,x.hidden=!1,window.setTimeout(()=>{try{k.focus({preventScroll:!0}),k.select()}catch{}},0)},ee=()=>{x.hidden=!0},te=(M,d)=>{P.textContent=M,P.dataset.state=d?"saved":"error",window.setTimeout(()=>{c||(P.textContent="+ Save",delete P.dataset.state)},1300)},re=async()=>{let M=k.value.trim().slice(0,32)||u||`My Preset ${n.length+1}`,d=B(),h=n.find(I=>I.name.toLowerCase()===M.toLowerCase()),A="";if(h)h.values=d,h.createdAt=Date.now(),A=`u:${h.id}`;else{Xe+=1;let I=`p${Date.now().toString(36)}${Xe.toString(36)}`;n.push({id:I,name:M,values:d,createdAt:Date.now()}),A=`u:${I}`}let C=await Tt(s,n);c||(ee(),o=A,V(),te(C?"Saved":"Save failed",C),E(M,"user",d))};P.addEventListener("click",()=>{if(!x.hidden){ee();return}ne()}),S.addEventListener("click",()=>{ee();try{P.focus({preventScroll:!0})}catch{}}),k.addEventListener("keydown",M=>{M.key==="Escape"&&(M.preventDefault(),ee())}),x.addEventListener("submit",M=>{M.preventDefault(),re()});let q=()=>{window.setTimeout(W,0)};e.addEventListener("pointerup",q),e.addEventListener("keyup",q),e.addEventListener("wheel",()=>window.setTimeout(W,30),{passive:!0});let Q={node:null,element:l,addControl:M=>{i.push(M)}};return fe=Q,V(),(async()=>{let M=await Rt(s);if(c)return;n=M;let d=v();o.startsWith("u:")&&!d.some(h=>h.key===o)&&(o="__custom"),V(),W()})(),{element:l,destroy:()=>{c=!0,fe===Q&&(fe=null),e.removeEventListener("pointerup",q),e.removeEventListener("keyup",q)}}}function ut(e){de("pp-wgk-base",xe);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let g of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${g}`,r.appendChild(l)}let a=document.createElement("div");a.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let g=document.createElement("span");g.className="pp-wgk-kicker",g.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(g)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let i=document.createElement("span");if(i.textContent=e.title,i.style.minWidth="0",i.style.overflow="hidden",i.style.textOverflow="ellipsis",t.append(n,i),s.appendChild(t),a.appendChild(s),e.subtitle){let g=Pe(e.subtitle);g.className="pp-wgk-subtitle",a.appendChild(g)}let o=zt(r,a,e);r.appendChild(a);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,r.appendChild(c));let p=document.createElement("div");return p.className="pp-wgk-body",r.appendChild(p),{root:r,body:p,header:a,titleEl:t,taglineEl:c,presetBar:o.element}}function gt(e=2,r={}){de("pp-wgk-base",xe);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function We(e){de("pp-wgk-base",xe);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}var Ne=0;function Ot(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function $t(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function mt(e,r,a,s={}){de("pp-wgk-base",xe),Ne+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Ne}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||me,i=s.size||70,o=s.cap||"obsidian",c=s.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":st),p=t.label||t.id,g=document.createElement("div");if(g.className="pp-wgk-knob",g.style.setProperty("--wgk-knob-size",`${i}px`),g.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let E=Pe(p.toUpperCase());E.className="pp-wgk-knob-label",E.title=p,g.appendChild(E)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",p);let m=oe(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),f=Bt(o,n,c,Ne,m);l.appendChild(f),g.appendChild(l);let w=null;s.showValue!==!1&&(w=Pe(""),w.className="pp-wgk-knob-value",g.appendChild(w));let b=f.querySelector(".pp-wgk-knob-arc"),P=f.querySelector(".pp-wgk-knob-arc-glow"),x=f.querySelector(".pp-wgk-knob-pointer"),k=document.createElement("span");k.className="pp-wgk-knob-aura",k.setAttribute("aria-hidden","true"),l.insertBefore(k,f),e&&Yt(e,g,l,P,b,n);let _=Number(t.minValue),S=Number(t.maxValue),v=Number(t.defaultValue),y=ye(t,oe(t,Number.isFinite(a)?a:v)),B=()=>{let E=oe(t,y),N=-135+E*270;if(b&&P)if(E>.004){let R=it(50,50,41.5,-135,N);b.setAttribute("d",R),P.setAttribute("d",R),b.style.opacity="1",P.style.opacity="0.7"}else b.setAttribute("d",""),P.setAttribute("d","");x&&x.setAttribute("transform",`rotate(${N.toFixed(2)} 50 50)`),w&&(w.textContent=Ye(t,y)),l.setAttribute("aria-valuemin",String(_)),l.setAttribute("aria-valuemax",String(S)),l.setAttribute("aria-valuenow",String(y)),l.setAttribute("aria-valuetext",Ye(t,y))},F=(E,N=!1)=>{if(!Number.isFinite(E))return;let R=ye(t,oe(t,E));if(!N&&Math.abs(R-y)<1e-12){B();return}y=R,B(),N&&(s.onInput?s.onInput(y):nt(e,t.id,y),$t(g,t.id,y))},L=(E,N=!1)=>F(ye(t,D(E)),N),V=null;l.addEventListener("pointerdown",E=>{if(!(E.button!==void 0&&E.button!==0)){V={pointerId:E.pointerId,startY:E.clientY,startNorm:oe(t,y)};try{l.setPointerCapture(E.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),E.preventDefault()}}),l.addEventListener("pointermove",E=>{if(!V||V.pointerId!==E.pointerId)return;let N=E.shiftKey?480:150;L(V.startNorm+(V.startY-E.clientY)/N,!0)});let W=E=>{!V||E&&V.pointerId!==E.pointerId||(V=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",W),l.addEventListener("pointercancel",W),l.addEventListener("lostpointercapture",W),l.addEventListener("wheel",E=>{E.preventDefault();let N=oe(t,y),R=(E.deltaY<0?1:-1)*(E.shiftKey?.008:.025);L(N+R,!0)},{passive:!1}),l.addEventListener("dblclick",()=>F(v,!0)),l.addEventListener("keydown",E=>{let N=oe(t,y);if(E.key==="ArrowUp"||E.key==="ArrowRight")N+=E.shiftKey?.1:.02;else if(E.key==="ArrowDown"||E.key==="ArrowLeft")N-=E.shiftKey?.1:.02;else if(E.key==="PageUp")N+=.1;else if(E.key==="PageDown")N-=.1;else if(E.key==="Home")N=0;else if(E.key==="End")N=1;else return;E.preventDefault(),L(N,!0)}),e&&dt(e,{paramId:t.id,getValue:()=>y,apply:E=>F(E,!0),defaultValue:v}),Ot(g,t.id,E=>F(E,!1)),B(),{el:g,info:t,getValue:()=>y,setValue:F,setFromCode:E=>{Number.isFinite(E)&&(y=ye(t,oe(t,E)),B())}}}function ht(e,r,a={}){de("pp-wgk-base",xe);let s=a.accent||me,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${a.variant||"segment"}`,t.style.setProperty("--wgk-accent",s);let n=Math.max(1,a.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),a.ariaLabel&&t.setAttribute("role","group"),a.ariaLabel&&t.setAttribute("aria-label",a.ariaLabel);let i=[],o=Y(Math.round(r),0,Math.max(0,e.length-1)),c=Y(Math.round(a.defaultIndex??r),0,Math.max(0,e.length-1)),p=()=>{i.forEach((l,m)=>{let f=m===o;l.setAttribute("aria-pressed",String(f)),l.style.borderColor=f?s:"",l.style.background=f?a.variant==="push"?"":`color-mix(in srgb, ${s} 24%, rgba(12,16,22,0.78))`:"",l.style.color=f?a.variant==="push"?"":"#ffffff":"",l.style.boxShadow=f&&a.variant!=="push"?`0 0 12px color-mix(in srgb, ${s} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,m)=>{let f=document.createElement("button");f.type="button",f.className="pp-wgk-btn",f.title=l,f.setAttribute("aria-label",l);let w=Pe(l);w.style.display="block",w.style.overflow="hidden",w.style.textOverflow="ellipsis",w.style.whiteSpace="nowrap",f.appendChild(w),f.addEventListener("click",()=>{o!==m&&(o=m,p(),a.onChange&&a.onChange(o))}),i.push(f),t.appendChild(f)});let g=(l,m=!1)=>{let f=Y(Math.round(l),0,Math.max(0,e.length-1));if(f===o){p();return}o=f,p(),m&&a.onChange&&a.onChange(o)};if(a.node&&a.paramId){let l=a.paramId;dt(a.node,{paramId:l,getValue:()=>o,apply:m=>{let f=Y(Math.round(m),0,Math.max(0,e.length-1));g(f,!0),nt(a.node,l,f)},defaultValue:c})}return p(),{el:t,getIndex:()=>o,setIndex:g}}var ce=32,J=64,Ze=new WeakMap;function Gt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function et(e,r=0,a=1){let s=Number(e);return Number.isFinite(s)?Y(s,r,a):r}function tt(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ce),wave:new Float32Array(J),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Ut(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let s=r.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(a=s)}}catch{}if(!a)try{let s=r&&r.context;if(s&&typeof s.createAnalyser=="function"&&typeof r.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function Ht(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,s=null;try{a&&typeof a.getMeterState=="function"&&(s=a.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,i=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of i){let p=Number(s[c]);Number.isFinite(p)&&p>=0&&(t=Math.max(t,Math.min(1.5,p)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of o){let p=Number(s[c]);Number.isFinite(p)&&p>=0&&(n=Math.max(n,Math.min(1.5,p)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=et(t),e.meterPeak=et(n)}function qt(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let s=e.lastSample>0?Y((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,Ut(e),Ht(e,r);let t=0,n=0,i=0,o=0,c=0,p=e.analyser;if(p)try{if(e.timeFloat){p.getFloatTimeDomainData(e.timeFloat);let x=e.timeFloat,k=0,_=0;for(let v=0;v<x.length;v++){let y=x[v];k+=y*y;let B=y<0?-y:y;B>_&&(_=B)}t=Math.sqrt(k/Math.max(1,x.length)),n=_;let S=Math.max(1,Math.floor(x.length/J));for(let v=0;v<J;v++)a.wave[v]=Y(x[Math.min(x.length-1,v*S)]||0,-1,1)}else if(e.timeBytes){p.getByteTimeDomainData(e.timeBytes);let x=e.timeBytes,k=0,_=0;for(let v=0;v<x.length;v++){let y=(x[v]-128)/128;k+=y*y;let B=y<0?-y:y;B>_&&(_=B)}t=Math.sqrt(k/Math.max(1,x.length)),n=_;let S=Math.max(1,Math.floor(x.length/J));for(let v=0;v<J;v++)a.wave[v]=Y(((x[Math.min(x.length-1,v*S)]||128)-128)/128,-1,1)}if(e.freq){p.getByteFrequencyData(e.freq);let x=e.freq.length,k=Math.max(2,Math.floor(x*.06)),_=Math.max(k+1,Math.floor(x*.28)),S=Math.max(_+1,Math.floor(x*.82)),v=(y,B)=>{let F=0,L=Math.min(x,B);for(let V=y;V<L;V++)F+=e.freq[V];return L>y?F/(L-y)/255:0};i=v(1,k),o=v(k,_),c=v(_,S);for(let y=0;y<ce;y++){let B=y/ce,F=(y+1)/ce,L=Math.max(1,Math.floor(1+Math.pow(B,1.8)*(x-2))),V=Math.max(L+1,Math.floor(1+Math.pow(F,1.8)*(x-2))),W=0;for(let E=L;E<Math.min(x,V);E++)W=Math.max(W,e.freq[E]);a.spectrum[y]=Math.pow(W/255,.82)}}}catch{}let g=D(Math.max(t*2.8,e.meterLevel));n=D(Math.max(n*1.35,e.meterPeak,g*.82));let l=g>.014||n>.03;if(!p)for(let x=0;x<ce;x++){let k=l?n*Math.pow(1-x/ce,.8)*(.55+.45*Math.sin(r*.004+x*.7)):0;a.spectrum[x]+=(Math.max(0,k)-a.spectrum[x])*.25}let m=Y(s*28,.05,.7),f=Y(s*6.5,.02,.25);a.level+=(g-a.level)*(g>a.level?m:f),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-s*5.2)),a.bass+=(D(i*1.25)-a.bass)*(i>a.bass?.45:.16),a.mid+=(D(o*1.2)-a.mid)*(o>a.mid?.45:.16),a.high+=(D(c*1.35)-a.high)*(c>a.high?.45:.16),a.active=l,a.time=r/1e3,e.slowLevel+=(g-e.slowLevel)*(g>e.slowLevel?.12:.045);let w=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let b=D(Math.max(w*2.2,(n-e.slowLevel*.55)*1.15));a.transient=b,b>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,b*1.15)),e.springVel+=b*6.5),e.kick*=Math.exp(-s*4.8);let P=l?a.level*.55+a.peak*.65:0;return e.springVel+=(P-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=D(Math.max(e.kick,e.spring*.55)),a}function jt(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=tt(e);return a.triedAnalyser=!0,a}let r=Ze.get(e);return r||(r=tt(e),Ze.set(e,r)),r}function rt(e){let r=jt(e);return qt(r,Gt())}var be=[],Kt=new WeakMap,at=new WeakMap,Re=new WeakMap,we=0,Se=0;function Yt(e,r,a,s,t,n){be.push({node:e,el:r,stage:a,glowEl:s,arcEl:t,accent:n,deadFrames:0}),er()}function Qt(e){let r=(e||me).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function Le(e,r){let[a,s,t]=Qt(e);return`rgba(${a},${s},${t},${D(r).toFixed(3)})`}function Jt(e,r){if(!e||at.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",a.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(J),new Float32Array(J),new Float32Array(J)],deadFrames:0};r.overlayList.push(n),at.set(e,n)}function Xt(e,r,a,s){let t=Re.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Re.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>Jt(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function Zt(e,r,a){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let i=t.width,o=t.height;n.clearRect(0,0,i,o);let c=a/1e3,p=r.level,g=r.peak,l=Math.min(1.4,r.spring),m=D(p*.62+l*.48+g*.18),f=me;e.trails.pop();let w=new Float32Array(J);for(let v=0;v<J;v++){let y=r.wave[v]||0,B=Math.sin(c*2.2+v*.36)*.14+Math.sin(c*3.7+v*.91)*.05;w[v]=y*(.35+g*.9+l*.35)+B*(r.active?.25:.55)}e.trails.unshift(w),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let b=o*.58,P=o*(.04+Math.min(.14,m*.1+g*.055));for(let v=e.trails.length-1;v>=0;v--){let y=e.trails[v],B=(.1+m*.32)*(1-v*.3);n.beginPath();for(let F=0;F<J;F++){let L=F/(J-1)*i,V=b+y[F]*P;F===0?n.moveTo(L,V):n.lineTo(L,V)}n.strokeStyle=Le(f,B),n.lineWidth=Math.max(.7,(.8+m*1.35)*(1-v*.2)*(i/480)),n.lineJoin="round",n.shadowColor=f,n.shadowBlur=4+g*8+l*5,n.stroke()}let x=ce,k=Math.max(1,i*.0035),_=Math.max(1.2,(i-k*(x-1))/x-k),S=o*(.06+Math.min(.2,m*.15+l*.06));for(let v=0;v<x;v++){let y=r.spectrum[v]||0;!r.active&&y<.01&&(y=.05+.05*Math.max(0,Math.sin(c*2.4+v*.55)));let B=Math.pow(D(y),.85)*(.35+m*.75),F=Math.max(1,B*S),L=v*(_+k),V=n.createLinearGradient(0,o,0,o-F);V.addColorStop(0,Le(me,.08+m*.18)),V.addColorStop(.65,Le(Me,.2+m*.3)),V.addColorStop(1,`rgba(74,222,128,${(.16+m*.42).toFixed(3)})`),n.fillStyle=V,n.shadowColor=f,n.shadowBlur=2+g*5,n.fillRect(L,o-F,_,F)}n.restore()}function Te(e){we=0;let r=!1;for(let a=be.length-1;a>=0;a--){let s=be[a];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&be.splice(a,1);continue}s.deadFrames=0,r=!0;let t=s.el.closest(".pp-wgk");t&&Xt(t,s.node,s.accent,e);let n=rt(s.node),i=D(n.level*.52+n.peak*.42+n.kick*.55),o=Y(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",i.toFixed(3)),s.stage.style.setProperty("--wgk-spring",o.toFixed(3)),s.stage.classList.toggle("is-hot",i>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=Y(.28+n.level*.32+o*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${s.accent})`:"")}be.forEach(a=>{if(!a.el.isConnected)return;let s=a.el.closest(".pp-wgk");if(!s)return;let t=Re.get(s);if(!t)return;let n=rt(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let i of t.overlayList)i.overlay.isConnected&&i.canvas.offsetParent!==null&&(r=!0,Zt(i,n,e));for(let i of t.meterList){if(!i.isConnected)continue;let o=Kt.get(i);if(!o)continue;let c=Number(i.dataset.ppSet||"0");e-c>160&&o.set(n.level,Math.max(n.peak,n.kick)),i.style.setProperty("--wgk-pulse",D(n.level*.5+n.kick*.7).toFixed(3))}}),r?(Se=0,we=requestAnimationFrame(Te)):(Se+=1,Se<40&&(we=requestAnimationFrame(Te)))}function er(){typeof requestAnimationFrame=="function"&&(we||(Se=0,we=requestAnimationFrame(Te)))}var bt="#fbbf24",ft={identifier:"com.riffbox.wam.warmth-iv",name:"PocketProd Warmth IV",vendor:"PocketProd.",description:"Dynamic asymmetric saturation with Drive, Asym Mix, frequency-dependent Response harmonic bias and Output Trim.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","saturation","warmth","asymmetric","dynamic","ivgi","harmonics","analog"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},tr=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=a,n=Math.PI,i=(p,g,l)=>p<g?g:p>l?l:p,o=p=>p>1?1+Math.tanh(p-1)*.15:p<-1?-1-Math.tanh(-p-1)*.15:p;class c extends s{constructor(g){super(g),this._blocks=0}_generateWamParameterInfo(){return{drive:new t("drive",{type:"float",label:"Drive",defaultValue:.4,minValue:0,maxValue:1,units:""}),asym:new t("asym",{type:"float",label:"Asym Mix",defaultValue:.45,minValue:0,maxValue:1,units:""}),response:new t("response",{type:"float",label:"Response",defaultValue:.5,minValue:0,maxValue:1,units:""}),trim:new t("trim",{type:"float",label:"Output Trim",defaultValue:0,minValue:-12,maxValue:12,units:"dB"})}}_initialize(){super._initialize();let g=r.sampleRate||48e3;this._sr=g,this._prevL=0,this._prevR=0,this._biasLp=0,this._dcL=0,this._dcR=0,this._meter={level:0},this._blocks=0}_process(g,l,m,f){let w=m[0],b=f[0];if(!b||b.length===0)return;let P=this._sr||r.sampleRate||48e3,x=this._parameterInterpolators,k=d=>x[d].values[g],_=i(k("drive"),0,1),S=i(k("asym"),0,1),v=i(k("response"),0,1),y=i(k("trim"),-12,12),B=1+_*14,F=.95/Math.pow(B,.35),L=Math.pow(10,y/20),V=1-Math.exp(-2*n*260/P),W=1-Math.exp(-2*n*20/P),E=!!(w&&w.length>0),N=E?w.length:0,R=E?w[0]:null,u=E&&N>1?w[1]:R,ne=b[0],ee=b.length>1?b[1]:null,te=this._prevL,re=this._prevR,q=this._biasLp,Q=this._dcL,se=this._dcR,M=0;for(let d=g;d<l;d++){let h=R?R[d]:0,A=u?u[d]:h,C=Number.isFinite(h)?h:0,I=Number.isFinite(A)?A:0,O=.5*(C+I),j=Math.max(Math.abs(C),Math.abs(I));j>M&&(M=j),q+=V*(O-q);let z=i(S*.55+v*.8*Math.tanh(q*3),-.95,.95),U=Math.tanh(z),T=Ie=>Math.tanh(Ie+z)-U,X=C*B,ie=I*B,he=T(.5*(te+X)),$=T(X),G=T(.5*(re+ie)),K=T(ie);te=X,re=ie;let H=.5*(he+$),le=.5*(G+K);Q+=W*(H-Q),se+=W*(le-se),H=(H-Q)*F*L,le=(le-se)*F*L;let Ve=o(H),pe=o(le);ne[d]=Number.isFinite(Ve)?Ve:0,ee&&(ee[d]=Number.isFinite(pe)?pe:0)}if(this._prevL=te,this._prevR=re,this._biasLp=q,this._dcL=Q,this._dcR=se,this._meter.level=this._meter.level*.72+Math.min(1,M)*.28,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{level:this._meter.level}})}catch{}}}}if(!a.PocketProdWarmthIvProcessor){a.PocketProdWarmthIvProcessor=c;try{r.registerProcessor(e,c)}catch(p){console.warn(p)}}return c},Ce=class extends Ke{static async addModules(r,a){await super.addModules(r,a),await ae(r.audioWorklet,tr,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={level:0},this.port.addEventListener("message",a=>{let s=a.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},ze=class extends He{constructor(r,a){super(r,a),Object.assign(this._descriptor,ft)}async createAudioNode(){await Ce.addModules(this.audioContext,this.moduleId);let r=new Ce(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},s={};try{let[d,h]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=d||{},s=h||{}}catch(d){console.warn("Warmth IV GUI could not read parameters",d)}let t=new Map;for(let d of Object.values(a)){if(!d||typeof d!="object")continue;let h=typeof d.id=="string"&&d.id?d.id:"";h&&t.set(h,{...d,id:h})}let n=d=>{let h=s[d]?.value;return Number.isFinite(h)?h:t.get(d)?.defaultValue??0},i=(d,h)=>{t.get(d)&&Promise.resolve(r.setParameterValues({[d]:{id:d,value:h,normalized:!1}})).catch(()=>{})},o=d=>{let h={};for(let[A,C]of Object.entries(d))!t.get(A)||!Number.isFinite(C)||(h[A]={id:A,value:C,normalized:!1});Object.keys(h).length!==0&&Promise.resolve(r.setParameterValues(h)).catch(()=>{})},c=d=>Math.max(0,Math.min(1,Number.isFinite(d)?d:0)),p=["A","E","N","T","P"],g=["American Console","British Console","Discrete Preamp","Triode Tube","Pentode Tube"],l=[{drive:.4,asym:.45,response:.5,trim:0},{drive:.52,asym:.34,response:.4,trim:0},{drive:.34,asym:.52,response:.58,trim:0},{drive:.58,asym:.68,response:.64,trim:0},{drive:.7,asym:.56,response:.74,trim:0}],m=0,f=!1,w=ut({title:"Warmth IV",subtitle:"TUBE SATURATION",tagline:"Heavy vintage console VU meters with A/E/N/T/P voicing selectors and warm asymmetric drive.",accent:bt,variant:"console",screws:!0,presetId:ft.identifier,presets:[{name:"American Console",values:{drive:.4,asym:.45,response:.5,trim:0}},{name:"British Console",values:{drive:.52,asym:.34,response:.4,trim:-1}},{name:"Discrete Preamp",values:{drive:.34,asym:.52,response:.58,trim:0}},{name:"Triode Tube",values:{drive:.58,asym:.68,response:.64,trim:-1.5}},{name:"Pentode Tube",values:{drive:.7,asym:.56,response:.74,trim:-2.5}},{name:"Tube Warmth",values:{drive:.48,asym:.72,response:.6,trim:-.8}},{name:"Master Glue",values:{drive:.3,asym:.4,response:.45,trim:.5}}]}),b=w.root,P=w.body;b.style.background="repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 1px, rgba(0,0,0,0.09) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 20% 0%, rgba(251,191,36,0.2), transparent 56%), linear-gradient(160deg, #30281a 0%, #15110b 48%, #261e13 100%)",b.style.borderColor="rgba(251,191,36,0.36)",b.style.setProperty("--wgk-ink","#fef3c7"),b.style.setProperty("--wgk-ink-soft","#c4ad7a"),b.style.setProperty("--wgk-line","rgba(251,191,36,0.22)"),b.style.setProperty("--wgk-inset","rgba(10,7,3,0.42)"),de("pp-w4-style",`.pp-w4-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,191,36,0.26);background:rgba(10,7,3,0.5);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-w4-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#fef3c7;}
.pp-w4-tag{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#fbbf24;letter-spacing:0.08em;}
.pp-w4-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,191,36,0.3);background:#0d0b07;box-shadow:inset 0 1px 0 rgba(255,255,255,0.09), 0 8px 22px rgba(0,0,0,0.48);}`);let x=document.createElement("div");x.className="pp-w4-readout";let k=document.createElement("span");k.className="pp-w4-main";let _=document.createElement("span");_.className="pp-w4-tag",x.append(k,_),P.appendChild(x);let S=document.createElement("canvas");S.width=480,S.height=224,S.className="pp-w4-canvas",S.setAttribute("aria-label","Warmth IV heavy vintage console VU meters"),P.appendChild(S),P.appendChild(We("A / E / N / T / P Voicing"));let v=d=>{m=d;let h=l[d];f=!0;for(let C of["drive","asym","response","trim"])F.has(C)&&F.get(C).setFromCode(h[C]);let A={drive:h.drive,asym:h.asym,response:h.response,trim:h.trim};o(A),N(),f=!1},y=ht(p,m,{accent:bt,variant:"push",columns:5,ariaLabel:"Warmth IV voicing selector",onChange:d=>v(d)});y.el.style.gap="5px",P.appendChild(y.el),Array.from(y.el.querySelectorAll("button")).forEach((d,h)=>{d.addEventListener("click",A=>{m>=0||(A.stopImmediatePropagation(),y.setIndex(h),v(h))},!0)}),t.get("drive")&&(t.get("drive").format=d=>`${Math.round(d*100)}%`),t.get("asym")&&(t.get("asym").format=d=>`${Math.round(d*100)}%`),t.get("response")&&(t.get("response").format=d=>`${Math.round(d*100)}%`),t.get("trim")&&(t.get("trim").format=d=>`${d>=0?"+":""}${d.toFixed(1)} dB`),P.appendChild(We("Tube Console"));let B=gt(2,{gap:"6px 10px"}),F=new Map,L=[],V=(d,h,A)=>{let C=t.get(d);if(!C)return;let I=mt(r,C,n(d),{accent:A,size:62,cap:"bakelite",label:h,pointerColor:"#fef3c7",onInput:O=>{i(d,O),f||(m=-1,y.setIndex(0),W(),N())}});F.set(d,I),L.push({id:d,knob:I}),B.appendChild(I.el)},W=()=>{y.el.querySelectorAll("button").forEach(h=>{m<0&&(h.setAttribute("aria-pressed","false"),h.style.borderColor="",h.style.background="",h.style.color="",h.style.boxShadow="")})};V("drive","Drive","#fbbf24"),V("asym","Asym Mix","#fb923c"),V("response","Response","#fde68a"),V("trim","Output Trim","#f2ede2"),P.appendChild(B);let E=(d,h)=>{let A=F.get(d);return A&&Number.isFinite(A.getValue())?A.getValue():n(d)||h},N=()=>{m>=0?(k.textContent=`VOICING ${p[m]} \xB7 ${g[m].toUpperCase()}`,_.textContent="ASYMMETRIC TUBE"):(k.textContent="CUSTOM VOICING \xB7 MANUAL TUBE SHAPE",_.textContent="ASYMMETRIC TUBE")};N();let R=d=>{let h=d&&d.detail&&d.detail.data;if(!h||!h.id)return;let A=t.get(h.id);if(!A)return;let C=Number(h.value);if(Number.isFinite(C)){h.normalized&&(C=A.minValue+C*(A.maxValue-A.minValue));for(let I of L)I.id===h.id&&I.knob.setFromCode(C);N()}};r.addEventListener("wam-automation",R);let u=S.getContext("2d"),ne=0,ee=!0,te=0,re=.12,q=.12,Q=(d,h,A,C,I)=>{if(u.roundRect){u.beginPath(),u.roundRect(d,h,A,C,I);return}u.beginPath(),u.moveTo(d+I,h),u.arcTo(d+A,h,d+A,h+C,I),u.arcTo(d+A,h+C,d,h+C,I),u.arcTo(d,h+C,d,h,I),u.arcTo(d,h,d+A,h,I),u.closePath()},se=(d,h,A,C,I,O)=>{let j=u.createLinearGradient(d,h,d+A,h+C);j.addColorStop(0,"#62553c"),j.addColorStop(.28,"#2b2418"),j.addColorStop(.62,"#151009"),j.addColorStop(.85,"#41351f"),j.addColorStop(1,"#0c0905"),u.fillStyle=j,Q(d,h,A,C,12),u.fill(),u.strokeStyle="rgba(251,191,36,0.42)",u.lineWidth=1.2,u.stroke();let z=d+8,U=h+8,T=A-16,X=C-16,ie=u.createRadialGradient(z+T*.5,U+X*.3,4,z+T*.5,U+X*.55,T*.74);ie.addColorStop(0,"#fff7dd"),ie.addColorStop(.52,"#f5e2b7"),ie.addColorStop(1,"#c9a870"),u.fillStyle=ie,Q(z,U,T,X,8),u.fill(),u.strokeStyle="rgba(50,32,12,0.5)",u.lineWidth=1,u.stroke(),u.save(),Q(z,U,T,X,8),u.clip();let he=u.createRadialGradient(z+T*.5,U+X*.24,2,z+T*.5,U+X*.28,T*.62);he.addColorStop(0,"rgba(255,190,80,0.52)"),he.addColorStop(1,"rgba(255,255,255,0)"),u.fillStyle=he,u.fillRect(z,U,T,X),u.restore();let $=d+A*.5,G=h+C-22,K=Math.min(A*.39,C*.67),H=52,le=-20+22*Math.pow(c(I),.68),pe=(-H+(Math.max(-20,Math.min(3,le))+20)/23*(H*2)-90)*Math.PI/180;u.lineWidth=1.3,u.strokeStyle="rgba(46,30,12,0.75)",u.beginPath(),u.arc($,G,K,(-90-H)*Math.PI/180,(-90+H)*Math.PI/180),u.stroke();let Ie=-H+20/23*(H*2);u.strokeStyle="#c81e1e",u.lineWidth=2.4,u.beginPath(),u.arc($,G,K,(Ie-90)*Math.PI/180,(H-90)*Math.PI/180),u.stroke();let wt=[-20,-10,-7,-5,-3,-1,0,1,2,3];u.font='700 6px "JetBrains Mono", ui-monospace, monospace',u.textAlign="center",u.textBaseline="middle";for(let Z of wt){let ue=(-H+(Z+20)/23*(H*2)-90)*Math.PI/180,Fe=Z===-20||Z===-10||Z===-5||Z===0||Z===3,$e=K-(Fe?9:5),Ge=K+1;if(u.strokeStyle=Z>=0?"rgba(160,20,20,0.9)":"rgba(46,30,12,0.72)",u.lineWidth=Fe?1.5:1,u.beginPath(),u.moveTo($+Math.cos(ue)*$e,G+Math.sin(ue)*$e),u.lineTo($+Math.cos(ue)*Ge,G+Math.sin(ue)*Ge),u.stroke(),Fe){let Ue=K-17;u.fillStyle=Z>=0?"#8f1414":"#3f2c14",u.fillText(String(Z>0?`+${Z}`:Z),$+Math.cos(ue)*Ue,G+Math.sin(ue)*Ue)}}u.font='700 10px "JetBrains Mono", ui-monospace, monospace',u.fillStyle="rgba(46,30,12,0.85)",u.textAlign="center",u.fillText("VU",$,G-K*.52),u.font='700 7px "JetBrains Mono", ui-monospace, monospace',u.fillText(O,$,G-K*.34),u.save(),u.shadowColor="rgba(0,0,0,0.4)",u.shadowBlur=3,u.shadowOffsetX=1.5,u.shadowOffsetY=2,u.strokeStyle="#1f1710",u.lineWidth=2,u.lineCap="round",u.beginPath(),u.moveTo($,G),u.lineTo($+Math.cos(pe)*(K-4),G+Math.sin(pe)*(K-4)),u.stroke(),u.restore(),u.strokeStyle="#b91c1c",u.lineWidth=1.2,u.beginPath(),u.moveTo($,G),u.lineTo($+Math.cos(pe)*(K*.55),G+Math.sin(pe)*(K*.55)),u.stroke(),u.fillStyle="#211911",u.beginPath(),u.arc($,G,7,0,Math.PI*2),u.fill(),u.fillStyle="#d6b25e",u.beginPath(),u.arc($,G,3.4,0,Math.PI*2),u.fill();let Oe=le>.4;u.fillStyle=Oe?"#f97316":"rgba(120,54,30,0.38)",Oe&&(u.shadowColor="rgba(249,115,22,0.9)",u.shadowBlur=9),u.beginPath(),u.arc(z+T-12,U+11,3.6,0,Math.PI*2),u.fill(),u.shadowBlur=0},M=()=>{if(!ee)return;te+=.016;let d=typeof r.getMeterState=="function"?r.getMeterState():{level:0},h=c(d.level),A=c(E("drive",.4)),C=c(h*.95+.05+Math.sin(te*1.8)*.025+A*.04),I=c(h*.99+.04+Math.cos(te*2.1)*.025+A*.04);re+=(C-re)*.12,q+=(I-q)*.12;let O=S.width,j=S.height;if(!u){ne=requestAnimationFrame(M);return}u.clearRect(0,0,O,j);let z=u.createLinearGradient(0,0,0,j);z.addColorStop(0,"#211b11"),z.addColorStop(.52,"#0d0b07"),z.addColorStop(1,"#19140d"),u.fillStyle=z,u.fillRect(0,0,O,j),se(18,20,214,150,re,"L"),se(248,20,214,150,q,"R");let U=180;u.fillStyle="rgba(251,191,36,0.1)",Q(18,U,O-36,30,6),u.fill(),u.strokeStyle="rgba(251,191,36,0.36)",u.lineWidth=1,u.stroke(),u.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',u.textAlign="left",u.textBaseline="middle",u.fillStyle="#fde68a";let T=m>=0?`VOICING ${p[m]} \xB7 ${g[m].toUpperCase()}`:"CUSTOM VOICING";u.fillText(T,30,U+15.5),u.textAlign="right",u.fillStyle="rgba(254,243,199,0.8)",u.fillText(`ASYMMETRIC TUBE \xB7 DRIVE ${Math.round(A*100)}%`,O-30,U+15.5),u.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',u.textAlign="left",u.textBaseline="top",u.fillStyle="#fbbf24",u.fillText("VINTAGE CONSOLE VU \xB7 WARMTH IV",20,7),u.textAlign="right",u.fillStyle="rgba(254,243,199,0.8)",u.fillText(`TRIM ${E("trim",0)>=0?"+":""}${E("trim",0).toFixed(1)} dB`,O-20,7),ne=requestAnimationFrame(M)};return ne=requestAnimationFrame(M),b.disconnectGui=()=>{ee=!1,cancelAnimationFrame(ne),r.removeEventListener("wam-automation",R)},b}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{ze as default};
