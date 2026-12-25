var yt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Ye=yt,_t=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let l=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(l)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),l=Atomics.load(this.write_ptr,0);if((l+1)%this._storageCapacity()===n)return 0;let p=Math.min(this._availableWrite(n,l),t.length),u=Math.min(this._storageCapacity()-l,p),g=p-u;return this._copy(t,0,this.storage,l,u),this._copy(t,u,this.storage,0,g),Atomics.store(this.write_ptr,0,(l+p)%this._storageCapacity()),p}pop(t){let n=Atomics.load(this.read_ptr,0),l=Atomics.load(this.write_ptr,0);if(l===n)return 0;let p=!Number.isInteger(t),u=Math.min(this._availableRead(n,l),p?t.length:t);if(p){let g=Math.min(this._storageCapacity()-n,u),m=u-g;this._copy(this.storage,n,t,0,g),this._copy(this.storage,0,t,g,m)}return Atomics.store(this.read_ptr,0,(n+u)%this._storageCapacity()),u}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let l=t-n-1;return n>=t&&(l+=this._storageCapacity()),l}_storageCapacity(){return this._capacity}_copy(t,n,l,p,u){for(let g=0;g<u;g++)l[p+g]=t[n+g]}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=r)}return r},Qe=_t,Et=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,l,p=void 0){if(p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let u=n*p;return t.getStorageForCapacity(u,l)}constructor(t,n,l,p,u=void 0){if(!p.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=l,this._arrayType=p,this._arrayElementSizeBytes=p.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,u===void 0?u=r.DefaultArrayCapacity:u=Math.max(u,r.DefaultArrayCapacity),this._arrayArray=new p(this._arrayLength),this._rb=new t(this._sab,p)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let l=!0;return this._rb.push(t)!=this._arrayLength&&(l=!1),l}read(t,n){if(t.length!==this._arrayLength)return!1;let l=this._rb.availableRead;if(l<this._arrayLength)return!1;n&&l>this._arrayLength&&this._rb.pop(l-this._arrayLength);let p=!1;return this._rb.pop(t)===this._arrayLength&&(p=!0),p}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=r)}return r},Mt=Et;var St=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,l=void 0){l===void 0?l=r.DefaultExtraBytesPerEvent:l=Math.max(l,r.DefaultExtraBytesPerEvent);let p=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+l)*n;return t.getStorageForCapacity(p,Uint8Array)}constructor(t,n,l,p=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((g,m)=>{let o=0;switch(g){case"wam-automation":o=r.WamAutomationEventBytes;break;case"wam-transport":o=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":o=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":o=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[g]=o,this._encodeEventType[g]=m,this._decodeEventType[m]=g}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(l),this._sab=n,p===void 0?p=r.DefaultExtraBytesPerEvent:p=Math.max(p,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+p,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,l){let p=0;return this._eventBytesView.setUint32(p,t),p+=4,this._eventBytesView.setUint8(p,this._encodeEventType[n]),p+=1,this._eventBytesView.setFloat64(p,Number.isFinite(l)?l:-1),p+=8,p}_encode(t){let n=0,{type:l,time:p}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let u=this._eventSizeBytes[l];n=this._writeHeader(u,l,p);let{data:g}=t,m=this._encodeParameterId[g.id],{value:o,normalized:b}=g;this._eventBytesView.setUint16(n,m),n+=2,this._eventBytesView.setFloat64(n,o),n+=8,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-transport":{let u=this._eventSizeBytes[l];n=this._writeHeader(u,l,p);let{data:g}=t,{currentBar:m,currentBarStarted:o,tempo:b,timeSigNumerator:f,timeSigDenominator:x,playing:w}=g;this._eventBytesView.setUint32(n,m),n+=4,this._eventBytesView.setFloat64(n,o),n+=8,this._eventBytesView.setFloat64(n,b),n+=8,this._eventBytesView.setUint8(n,f),n+=1,this._eventBytesView.setUint8(n,x),n+=1,this._eventBytesView.setUint8(n,w?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let u=this._eventSizeBytes[l];n=this._writeHeader(u,l,p);let{data:g}=t,{bytes:m}=g,o=0;for(;o<3;)this._eventBytesView.setUint8(n,m[o]),n+=1,o++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let u=null;if(t.type==="wam-info"){let{data:f}=t;u=new TextEncoder().encode(f.instanceId)}else{let{data:f}=t;u=f.bytes}let g=u.length,m=this._eventSizeBytes[l];n=this._writeHeader(m+g,l,p),this._eventBytesView.setUint32(n,g),n+=4;let o=n+g;o>this._eventBytesAvailable&&console.error(`Event requires ${o} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,g).set(u),n+=g}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let l=this._eventBytesView.getFloat64(t);switch(l===-1&&(l=void 0),t+=8,n){case"wam-automation":{let p=this._eventBytesView.getUint16(t);t+=2;let u=this._eventBytesView.getFloat64(t);t+=8;let g=!!this._eventBytesView.getUint8(t);if(t+=1,!(p in this._decodeParameterId))break;let m=this._decodeParameterId[p];return{type:n,time:l,data:{id:m,value:u,normalized:g}}}case"wam-transport":{let p=this._eventBytesView.getUint32(t);t+=4;let u=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getFloat64(t);t+=8;let m=this._eventBytesView.getUint8(t);t+=1;let o=this._eventBytesView.getUint8(t);t+=1;let b=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:l,data:{currentBar:p,currentBarStarted:u,tempo:g,timeSigNumerator:m,timeSigDenominator:o,playing:b}}}case"wam-mpe":case"wam-midi":{let p=[0,0,0],u=0;for(;u<3;)p[u]=this._eventBytesView.getUint8(t),t+=1,u++;return{type:n,time:l,data:{bytes:p}}}case"wam-osc":case"wam-sysex":case"wam-info":{let p=this._eventBytesView.getUint32(t);t+=4;let u=new Uint8Array(p);if(u.set(new Uint8Array(this._eventBytes,t,p)),t+=p,n==="wam-info"){let m={instanceId:new TextDecoder().decode(u)};return{type:n,time:l,data:m}}else return{type:n,time:l,data:{bytes:u}}}default:break}return!1}write(...t){let n=t.length,l=this._rb.availableWrite,p=0,u=0;for(;u<n;){let g=t[u],m=this._encode(g),o=m.byteLength,b=0;if(l>=o)o===0?p++:b=this._rb.push(m);else break;l-=b,u++}return u-p}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,l=0;for(;n>0;){l=this._rb.pop(this._eventSizeArray),n-=l;let p=this._eventSizeView.getUint32(0),u=new Uint8Array(this._eventBytes,0,p-4);l=this._rb.pop(u),n-=l;let g=this._decode();g&&t.push(g)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let l=-1;n in this._parameterCodes?l=this._parameterCodes[n]:(l=this._generateParameterCode(),this._parameterCodes[n]=l),this._encodeParameterId[n]=l,this._decodeParameterId[l]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=r)}return r},Je=St,Pt=(e,a,...r)=>{let s=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},pe=Pt,At=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=r)}return r},Ct=At,Vt=e=>{let a=globalThis,r=(u,g)=>g===0?u:u**1.5**-g,s=(u,g)=>g===0?u:u**1.5**g,t=(u,g,m,o=0)=>r(g===0&&m===1?u:(u-g)/(m-g)||0,o),n=(u,g,m,o=0)=>g===0&&m===1?s(u,o):s(u,o)*(m-g)+g,l=(u,g,m)=>u>=g&&u<=m;class p{constructor(g,m={}){let{type:o,label:b,defaultValue:f,minValue:x,maxValue:w,discreteStep:E,exponent:i,choices:v,units:y}=m;o===void 0&&(o="float"),b===void 0&&(b=""),f===void 0&&(f=0),v===void 0&&(v=[]),o==="boolean"||o==="choice"?(E=1,x=0,v.length?w=v.length-1:w=1):(x===void 0&&(x=0),w===void 0&&(w=1),E===void 0&&(E=0),i===void 0&&(i=0),y===void 0&&(y=""));let P=`Param config error | ${g}: `;if(x>=w)throw Error(P.concat("minValue must be less than maxValue"));if(!l(f,x,w))throw Error(P.concat("defaultValue out of range"));if(E%1||E<0)throw Error(P.concat("discreteStep must be a non-negative integer"));if(E>0&&(x%1||w%1||f%1))throw Error(P.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(o==="choice"&&!v.length)throw Error(P.concat("choice type parameter requires list of strings in choices"));this.id=g,this.label=b,this.type=o,this.defaultValue=f,this.minValue=x,this.maxValue=w,this.discreteStep=E,this.exponent=i,this.choices=v,this.units=y}normalize(g){return t(g,this.minValue,this.maxValue,this.exponent)}denormalize(g){return n(g,this.minValue,this.maxValue,this.exponent)}valueString(g){return this.choices?this.choices[g]:this.units!==""?`${g} ${this.units}`:`${g}`}}if(a.AudioWorkletProcessor){let u=a.webAudioModules.getModuleScope(e);u.WamParameterInfo||(u.WamParameterInfo=p)}return p},It=Vt,Ft=e=>{let a=globalThis,r=128,s="0_0";class t{static _tables;static _tableReferences;constructor(l,p,u=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=l,this.values=new Float32Array(r),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:g}=l;this._discrete=!!g,this._N=this._discrete?0:p,this._n=0,this._startValue=l.defaultValue,this._endValue=l.defaultValue,this._currentValue=l.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(u),this.setStartValue(this._startValue)}_removeTableReference(l){if(l===s)return;let{id:p}=this.info,u=t._tableReferences[l];if(u){let g=u.indexOf(p);g!==-1&&u.splice(g,1),u.length===0&&(delete t._tables[l],delete t._tableReferences[l])}}setSkew(l){if(this._skew===l||this._discrete)return;if(l<-1||l>1)throw Error("skew must be in range [-1.0, 1.0]");let p=[this._N,l].join("_"),u=this._tableKey,{id:g}=this.info;if(p!==u){if(t._tables[p]){let m=t._tableReferences[p];m?m.push(g):t._tableReferences[p]=[g]}else{let m=Math.abs(l);m=Math.pow(3-m,m*(m+2));let o=m===1,b=this._N,f=new Float32Array(b+1);if(o)for(let x=0;x<=b;++x)f[x]=x/b;else for(let x=0;x<=b;++x)f[x]=(x/b)**m;t._tables[p]=f,t._tableReferences[p]=[g]}this._removeTableReference(u),this._skew=l,this._tableKey=p,this._table=t._tables[this._tableKey]}}setStartValue(l,p=!0){this._n=this._N,this._startValue=l,this._endValue=l,this._currentValue=l,this._deltaValue=0,this._inverted=!1,p?(this.values.fill(l),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(l){l!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=l,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(l,p){if(this.done)return;let u=p-l,g=0,m=this._N-this._n;if(this._discrete||!m)g=u;else{if(m<u&&(g=Math.min(u-m,r),p-=g),p>l)if(this._inverted)for(let o=l;o<p;++o){let b=1-this._table[this._N-++this._n];this.values[o]=this._startValue+b*this._deltaValue}else for(let o=l;o<p;++o){let b=this._table[++this._n];this.values[o]=this._startValue+b*this._deltaValue}g>0&&(l=p,p+=g)}g>0&&(this.values.fill(this._endValue,l,p),this._filled+=g),this._currentValue=this.values[p-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(l){return this._endValue===l&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Bt=Ft,Lt=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:s}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:l,WamParameter:p,WamParameterInterpolator:u}=t;class g extends r{constructor(o){super();let{groupId:b,moduleId:f,instanceId:x,useSab:w}=o.processorOptions;if(!f)throw Error("must provide moduleId argument in processorOptions!");if(!x)throw Error("must provide instanceId argument in processorOptions!");this.groupId=b,this.moduleId=f,this.instanceId=x,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!w&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...o){let b=0;for(;b<o.length;)this._eventQueue.push({id:0,event:o[b]}),b++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...o){s.emitEvents(this,...o)}clearEvents(){this._eventQueue=[]}process(o,b,f){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let x=this._getProcessingSlices(),w=0;for(;w<x.length;){let{range:E,events:i}=x[w],[v,y]=E,P=0;for(;P<i.length;)this._processEvent(i[P]),P++;this._interpolateParameterValues(v,y),this._process(v,y,o,b,f),w++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(o=>{let b=this._parameterInfo[o];this._parameterState[o]=new p(this._parameterInfo[o]),this._parameterInterpolators[o]=new u(b,256)})}_configureSab(){let b=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(b),this._eventReader.setParameterIds(b)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:b}})}async _onMessage(o){if(o.data.request){let{id:b,request:f,content:x}=o.data,w={id:b,response:f},E=f.split("/"),i=E[0],v=E[1];if(w.content="error",i==="get")if(v==="parameterInfo"){let{parameterIds:y}=x;y.length||(y=Object.keys(this._parameterInfo));let P={},_=0;for(;_<y.length;){let M=y[_];P[M]=this._parameterInfo[M],_++}w.content=P}else if(v==="parameterValues"){let{normalized:y,parameterIds:P}=x;w.content=this._getParameterValues(y,P)}else v==="state"?w.content=this._getState():v==="compensationDelay"&&(w.content=this.getCompensationDelay());else if(i==="set"){if(v==="parameterValues"){let{parameterValues:y}=x;this._setParameterValues(y,!0),delete w.content}else if(v==="state"){let{state:y}=x;this._setState(y),delete w.content}}else if(i==="add"){if(v==="event"){let{event:y}=x;this._eventQueue.push({id:b,event:y}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(i==="remove"){if(v==="events"){let y=this._eventQueue.map(P=>P.id);this.clearEvents(),w.content=y}}else if(i==="connect"){if(v==="events"){let{wamInstanceId:y,output:P}=x;this._connectEvents(y,P),delete w.content}}else if(i==="disconnect"){if(v==="events"){let{wamInstanceId:y,output:P}=x;this._disconnectEvents(y,P),delete w.content}}else if(i==="initialize"){if(v==="processor")this._initialize(),this._initialized=!0,delete w.content;else if(v==="eventSab"){let{mainToAudioEventSab:y,audioToMainEventSab:P}=x;this._audioToMainEventSab=P,this._mainToAudioEventSab=y;let _=Object.keys(this._parameterInfo);this._eventWriter=new l(n,this._audioToMainEventSab,_),this._eventReader=new l(n,this._mainToAudioEventSab,_),this._eventSabReady=!0,delete w.content}}this.port.postMessage(w)}else o.data.destroy&&this.destroy()}_onTransport(o){console.error("_onTransport not implemented!")}_onMidi(o){console.error("_onMidi not implemented!")}_onSysex(o){console.error("_onMidi not implemented!")}_onMpe(o){console.error("_onMpe not implemented!")}_onOsc(o){console.error("_onOsc not implemented!")}_setState(o){o.parameterValues&&this._setParameterValues(o.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(o,b){let f={};(!b||!b.length)&&(b=Object.keys(this._parameterState));let x=0;for(;x<b.length;){let w=b[x],E=this._parameterState[w];f[w]={id:w,value:o?E.normalizedValue:E.value,normalized:o},x++}return f}_setParameterValues(o,b){let f=Object.keys(o),x=0;for(;x<f.length;)this._setParameterValue(o[f[x]],b),x++}_setParameterValue(o,b){let{id:f,value:x,normalized:w}=o,E=this._parameterState[f];if(!E)return;w?E.normalizedValue=x:E.value=x;let i=this._parameterInterpolators[f];b?i.setEndValue(E.value):i.setStartValue(E.value)}_interpolateParameterValues(o,b){let f=Object.keys(this._parameterInterpolators),x=0;for(;x<f.length;)this._parameterInterpolators[f[x]].process(o,b),x++}_connectEvents(o,b){s.connectEvents(this.groupId,this.instanceId,o,b)}_disconnectEvents(o,b){if(typeof o>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,o,b)}_getProcessingSlices(){let o="add/event",{currentTime:b,sampleRate:f}=a,x={};this._eventQueueRequiresSort&&(this._eventQueue.sort((y,P)=>y.event.time-P.event.time),this._eventQueueRequiresSort=!1);let w=0;for(;w<this._eventQueue.length;){let{id:y,event:P}=this._eventQueue[w],_=P.time-b,M=_>0?Math.round(_*f):0;if(M<this._samplesPerQuantum)x[M]?x[M].push(P):x[M]=[P],y?this.port.postMessage({id:y,response:o}):this._eventSabReady?this._eventWriter.write(P):this.port.postMessage({event:P}),this._eventQueue.shift(),w=-1;else break;w++}let E=[],i=Object.keys(x);i[0]!=="0"&&(i.unshift("0"),x[0]=[]);let v=i.length-1;for(w=0;w<i.length;){let y=i[w],P=parseInt(y),_=w<v?parseInt(i[w+1]):this._samplesPerQuantum;E.push({range:[P,_],events:x[y]}),w++}return E}_processEvent(o){switch(o.type){case"wam-automation":this._setParameterValue(o.data,!0);break;case"wam-transport":this._onTransport(o.data);break;case"wam-midi":this._onMidi(o.data);break;case"wam-sysex":this._onSysex(o.data);break;case"wam-mpe":this._onMpe(o.data);break;case"wam-osc":this._onOsc(o.data);break;default:break}}_process(o,b,f,x,w){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=g)),g},Nt=Lt,Ce=Qe(),Ve=Je(),Xe=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await pe(r,Qe,a),await pe(r,Je,a),await pe(r,Mt,a),await pe(r,Ct,a),await pe(r,It,a),await pe(r,Bt,a),await pe(r,Nt,a)}constructor(e,a){let{audioContext:r,groupId:s,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:s,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let s=e[a],t="add/event",n=this._generateMessageId(),l=!1;new Promise((p,u)=>{this._pendingResponses[n]=p,this._pendingEvents[n]=()=>{l||u()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(p=>{l=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(p=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:s,eventSab:t}=a;if(r){let{id:n,content:l}=a,p=this._pendingResponses[n];p&&(delete this._pendingResponses[n],p(l))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:l}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(l),this._eventReader.setParameterIds(l);return}this._mainToAudioEventSab=Ve.getStorageForEventCapacity(Ce,n),this._audioToMainEventSab=Ve.getStorageForEventCapacity(Ce,n),this._eventWriter=new Ve(Ce,this._mainToAudioEventSab,l),this._eventReader=new Ve(Ce,this._audioToMainEventSab,l);let p="initialize/eventSab",u=this._generateMessageId();new Promise((g,m)=>{this._pendingResponses[u]=g,this.port.postMessage({id:u,request:p,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(g=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(o=>{this._onEvent(o)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var q=e=>Math.max(0,Math.min(1,e)),Z=(e,a,r)=>e<a?a:e>r?r:e;function me(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function de(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=p=>r===0?p:Math.pow(p,Math.pow(1.5,-r));if(s===0&&t===1)return q(n(a));let l=(a-s)/(t-s||1);return q(n(Number.isFinite(l)?l:0))}function Ie(e,a){let r=q(a),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,l=m=>s===0?m:Math.pow(m,Math.pow(1.5,s)),p=t===0&&n===1?l(r):l(r)*(n-t)+t,u=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,g=p;return u>0&&(g=t+Math.round((p-t)/u)*u),Z(g,t,n)}function Ze(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let u=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-u)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),l=2;t>=500?l=0:t>=20||n>=100?l=1:t>=1?l=2:l=3;let p=a.toFixed(l);return p.includes(".")&&(p=p.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${p} ${e.units}`:p}function ot(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Re(e){let a=document.createElement("span");return a.textContent=e,a}var Se=`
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
`,et={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},xe="#FF8800",lt="#FFB259",Le="#4ADE80";function we(e,a,r,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function pt(e,a,r,s,t){let n=we(e,a,r,s),l=we(e,a,r,t),p=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${p} 1 ${l.x.toFixed(2)} ${l.y.toFixed(2)}`}function Rt(e,a,r,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let l=et[e]||et.obsidian,p=-135+q(t)*270,u=we(50,50,39.6,p),g=we(50,50,45.2,p),m=[];for(let o=0;o<=12;o++){let b=-135+270*o/12,f=o%2===0,x=we(50,50,f?45.5:46.2,b),w=we(50,50,f?49:48.2,b);m.push(`<line x1="${x.x.toFixed(2)}" y1="${x.y.toFixed(2)}" x2="${w.x.toFixed(2)}" y2="${w.y.toFixed(2)}" stroke="rgba(210,218,224,${f?.7:.36})" stroke-width="${f?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${s}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${l[0]}"/>
        <stop offset="46%" stop-color="${l[1]}"/>
        <stop offset="100%" stop-color="${l[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${s}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${s}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${xe}"/>
        <stop offset="62%" stop-color="${lt}"/>
        <stop offset="100%" stop-color="${Le}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${m.join("")}</g>
    <path d="${pt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${u.x.toFixed(2)}" y1="${u.y.toFixed(2)}" x2="${g.x.toFixed(2)}" y2="${g.y.toFixed(2)}" stroke="${Le}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Le}"/>
    </g>
  `,n}var Tt="riffbox-studio",Dt=3,Te="kv",Fe=null;function ct(){return Fe||(Fe=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=s=>{a||(a=!0,e(s))};try{let s=indexedDB.open(Tt,Dt);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>r(s.result),s.onerror=()=>r(null),s.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),Fe)}function He(e){return`pluginUserPresets:${e}`}function dt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,s]of Object.entries(e)){let t=Number(s);r&&Number.isFinite(t)&&(a[r]=t)}return a}function ut(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,l=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!l)continue;let p=typeof n.id=="string"&&n.id?n.id:`p${s}`,u=p,g=1;for(;r.has(u);)g+=1,u=`${p}-${g}`;r.add(u);let m=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:u,name:l,createdAt:m,values:dt(n.values)})}return a}function gt(e){return`riffbox:${He(e)}`}function ze(e){try{let a=window.localStorage.getItem(gt(e));return a?ut(JSON.parse(a)):[]}catch{return[]}}function Be(e,a){try{return window.localStorage.setItem(gt(e),JSON.stringify(a)),!0}catch{return!1}}async function Wt(e){let a=await ct();return a?new Promise(r=>{try{let s=a.transaction(Te,"readonly").objectStore(Te).get(He(e));s.onsuccess=()=>r(ut(s.result)),s.onerror=()=>r(ze(e))}catch{r(ze(e))}}):ze(e)}async function zt(e,a){let r=await ct();return r?new Promise(s=>{try{let t=r.transaction(Te,"readwrite");t.objectStore(Te).put(JSON.parse(JSON.stringify(a)),He(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(Be(e,a)),t.onabort=()=>s(Be(e,a))}catch{s(Be(e,a))}}):Be(e,a)}var tt=new WeakMap,Ee=null,at=0;function $t(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Ee;return a&&!a.node?(a.node=e,tt.set(e,a),Ee=null,a):tt.get(e)??null}function ht(e,a){if(!e)return;let r=$t(e);r&&r.addControl(a)}function Ot(e){let a=[],r=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:dt(s.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function Gt(e,a,r){let s=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=Ot(r.presets),n=[],l=[],p="__custom",u=!1,g=!1,m="",o=document.createElement("div");o.className="pp-wgk-presetbar",o.setAttribute("role","group"),o.setAttribute("aria-label","Plugin presets");let b=document.createElement("button");b.type="button",b.className="pp-wgk-preset-arrow pp-wgk-preset-prev",b.textContent="\u25C0",b.title="Previous preset",b.setAttribute("aria-label","Previous preset");let f=document.createElement("button");f.type="button",f.className="pp-wgk-preset-arrow pp-wgk-preset-next",f.textContent="\u25B6",f.title="Next preset",f.setAttribute("aria-label","Next preset");let x=document.createElement("span");x.className="pp-wgk-preset-pick";let w=document.createElement("select");w.className="pp-wgk-preset-select",w.setAttribute("aria-label","Preset"),w.title="Choose a factory or user preset",x.appendChild(w);let E=document.createElement("button");E.type="button",E.className="pp-wgk-preset-save",E.textContent="+ Save",E.title="Save the current knob positions as a custom preset",E.setAttribute("aria-label","Save current settings as a custom preset"),o.append(b,x,f,E);let i=document.createElement("form");i.className="pp-wgk-preset-form",i.hidden=!0;let v=document.createElement("input");v.type="text",v.className="pp-wgk-preset-input",v.maxLength=32,v.placeholder="Preset name",v.setAttribute("aria-label","New preset name"),v.autocomplete="off",v.spellcheck=!1;let y=document.createElement("button");y.type="submit",y.className="pp-wgk-preset-confirm",y.textContent="Save";let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-cancel",P.textContent="Cancel",i.append(v,y,P),a.append(o,i);let _=()=>[...t.map((d,h)=>({key:`f:${h}`,kind:"factory",name:d.name,values:d.values})),...n.map(d=>({key:`u:${d.id}`,kind:"user",name:d.name,values:d.values}))],M=()=>{let d=new Set,h=[];for(let k of l)d.has(k.paramId)||(d.add(k.paramId),h.push(k));return h},N=()=>{let d={};for(let h of M()){let k=h.getValue();Number.isFinite(k)&&(d[h.paramId]=k)}return d},B=(d,h)=>Object.prototype.hasOwnProperty.call(d,h.paramId)&&Number.isFinite(d[h.paramId])?d[h.paramId]:h.defaultValue,T=d=>{let h=M();if(h.length===0)return!1;for(let k of h){let S=k.getValue(),C=B(d.values,k);if(!Number.isFinite(S)||Math.abs(S-C)>Math.max(1e-4,Math.abs(C)*5e-4))return!1}return!0},F=()=>{let d=JSON.stringify([t.map(h=>h.name),n.map(h=>[h.id,h.name])]);if(d!==m){m=d,w.innerHTML="";let h=document.createElement("option");h.value="__custom",h.textContent="Custom",h.disabled=!0,w.appendChild(h);let k=document.createElement("optgroup");k.label="Factory Presets",t.forEach((C,V)=>{let O=document.createElement("option");O.value=`f:${V}`,O.textContent=C.name,k.appendChild(O)}),w.appendChild(k);let S=document.createElement("optgroup");if(S.label="User Saved Presets",n.length===0){let C=document.createElement("option");C.value="__none",C.textContent="No saved presets yet",C.disabled=!0,S.appendChild(C)}else n.forEach(C=>{let V=document.createElement("option");V.value=`u:${C.id}`,V.textContent=C.name,S.appendChild(V)});w.appendChild(S)}w.value=p,w.value!==p&&(w.value="__custom")},H=()=>{if(g||u)return;let h=_().find(k=>T(k));p=h?h.key:"__custom",F()},c=(d,h,k)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:d,presetKind:h,values:{...k}}}))}catch{}},L=d=>{g=!0;try{let h=new Map;for(let k of M())h.set(k.paramId,B(d.values,k));for(let k of l){let S=h.get(k.paramId);if(S!==void 0)try{k.apply(S)}catch{}}}finally{g=!1}p=d.key,F(),c(d.name,d.kind,N())},Q=d=>{let h=_();if(h.length===0)return;let k=h.findIndex(V=>V.key===p),S=k<0?d>0?0:h.length-1:(k+d+h.length)%h.length;L(h[S]);let C=w.value;w.value=C};b.addEventListener("click",()=>Q(-1)),f.addEventListener("click",()=>Q(1)),w.addEventListener("change",()=>{let d=_().find(h=>h.key===w.value);d?L(d):F()});let K="",ee=()=>{let d=_().find(k=>k.key===p),h=`My Preset ${n.length+1}`;d&&d.name.toLowerCase()!=="init"&&(h=`${d.name} Custom`),n.some(k=>k.name.toLowerCase()===h.toLowerCase())&&(h=`My Preset ${n.length+1}`),K=h,v.value=h,i.hidden=!1,window.setTimeout(()=>{try{v.focus({preventScroll:!0}),v.select()}catch{}},0)},te=()=>{i.hidden=!0},se=(d,h)=>{E.textContent=d,E.dataset.state=h?"saved":"error",window.setTimeout(()=>{u||(E.textContent="+ Save",delete E.dataset.state)},1300)},be=async()=>{let d=v.value.trim().slice(0,32)||K||`My Preset ${n.length+1}`,h=N(),k=n.find(V=>V.name.toLowerCase()===d.toLowerCase()),S="";if(k)k.values=h,k.createdAt=Date.now(),S=`u:${k.id}`;else{at+=1;let V=`p${Date.now().toString(36)}${at.toString(36)}`;n.push({id:V,name:d,values:h,createdAt:Date.now()}),S=`u:${V}`}let C=await zt(s,n);u||(te(),p=S,F(),se(C?"Saved":"Save failed",C),c(d,"user",h))};E.addEventListener("click",()=>{if(!i.hidden){te();return}ee()}),P.addEventListener("click",()=>{te();try{E.focus({preventScroll:!0})}catch{}}),v.addEventListener("keydown",d=>{d.key==="Escape"&&(d.preventDefault(),te())}),i.addEventListener("submit",d=>{d.preventDefault(),be()});let oe=()=>{window.setTimeout(H,0)};e.addEventListener("pointerup",oe),e.addEventListener("keyup",oe),e.addEventListener("wheel",()=>window.setTimeout(H,30),{passive:!0});let ue={node:null,element:o,addControl:d=>{l.push(d)}};return Ee=ue,F(),(async()=>{let d=await Wt(s);if(u)return;n=d;let h=_();p.startsWith("u:")&&!h.some(k=>k.key===p)&&(p="__custom"),F(),H()})(),{element:o,destroy:()=>{u=!0,Ee===ue&&(Ee=null),e.removeEventListener("pointerup",oe),e.removeEventListener("keyup",oe)}}}function mt(e){me("pp-wgk-base",Se);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let m of["tl","tr","bl","br"]){let o=document.createElement("span");o.className=`pp-wgk-screw pp-wgk-screw--${m}`,a.appendChild(o)}let r=document.createElement("div");r.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let m=document.createElement("span");m.className="pp-wgk-kicker",m.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(m)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let l=document.createElement("span");if(l.textContent=e.title,l.style.minWidth="0",l.style.overflow="hidden",l.style.textOverflow="ellipsis",t.append(n,l),s.appendChild(t),r.appendChild(s),e.subtitle){let m=Re(e.subtitle);m.className="pp-wgk-subtitle",r.appendChild(m)}let p=Gt(a,r,e);a.appendChild(r);let u=null;e.tagline&&(u=document.createElement("div"),u.className="pp-wgk-tagline",u.textContent=e.tagline,a.appendChild(u));let g=document.createElement("div");return g.className="pp-wgk-body",a.appendChild(g),{root:a,body:g,header:r,titleEl:t,taglineEl:u,presetBar:p.element}}function bt(e=2,a={}){me("pp-wgk-base",Se);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function je(e){me("pp-wgk-base",Se);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var $e=0;function Ut(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function Ht(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function ft(e,a,r,s={}){me("pp-wgk-base",Se),$e+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${$e}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||xe,l=s.size||70,p=s.cap||"obsidian",u=s.pointerColor||(p==="aluminum"||p==="cream"?"#1b2028":lt),g=t.label||t.id,m=document.createElement("div");if(m.className="pp-wgk-knob",m.style.setProperty("--wgk-knob-size",`${l}px`),m.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let c=Re(g.toUpperCase());c.className="pp-wgk-knob-label",c.title=g,m.appendChild(c)}let o=document.createElement("div");o.className="pp-wgk-knob-stage",o.tabIndex=0,o.setAttribute("role","slider"),o.setAttribute("aria-label",g);let b=de(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),f=Rt(p,n,u,$e,b);o.appendChild(f),m.appendChild(o);let x=null;s.showValue!==!1&&(x=Re(""),x.className="pp-wgk-knob-value",m.appendChild(x));let w=f.querySelector(".pp-wgk-knob-arc"),E=f.querySelector(".pp-wgk-knob-arc-glow"),i=f.querySelector(".pp-wgk-knob-pointer"),v=document.createElement("span");v.className="pp-wgk-knob-aura",v.setAttribute("aria-hidden","true"),o.insertBefore(v,f),e&&Xt(e,m,o,E,w,n);let y=Number(t.minValue),P=Number(t.maxValue),_=Number(t.defaultValue),M=Ie(t,de(t,Number.isFinite(r)?r:_)),N=()=>{let c=de(t,M),L=-135+c*270;if(w&&E)if(c>.004){let Q=pt(50,50,41.5,-135,L);w.setAttribute("d",Q),E.setAttribute("d",Q),w.style.opacity="1",E.style.opacity="0.7"}else w.setAttribute("d",""),E.setAttribute("d","");i&&i.setAttribute("transform",`rotate(${L.toFixed(2)} 50 50)`),x&&(x.textContent=Ze(t,M)),o.setAttribute("aria-valuemin",String(y)),o.setAttribute("aria-valuemax",String(P)),o.setAttribute("aria-valuenow",String(M)),o.setAttribute("aria-valuetext",Ze(t,M))},B=(c,L=!1)=>{if(!Number.isFinite(c))return;let Q=Ie(t,de(t,c));if(!L&&Math.abs(Q-M)<1e-12){N();return}M=Q,N(),L&&(s.onInput?s.onInput(M):ot(e,t.id,M),Ht(m,t.id,M))},T=(c,L=!1)=>B(Ie(t,q(c)),L),F=null;o.addEventListener("pointerdown",c=>{if(!(c.button!==void 0&&c.button!==0)){F={pointerId:c.pointerId,startY:c.clientY,startNorm:de(t,M)};try{o.setPointerCapture(c.pointerId)}catch{}o.style.cursor="grabbing",o.focus({preventScroll:!0}),c.preventDefault()}}),o.addEventListener("pointermove",c=>{if(!F||F.pointerId!==c.pointerId)return;let L=c.shiftKey?480:150;T(F.startNorm+(F.startY-c.clientY)/L,!0)});let H=c=>{!F||c&&F.pointerId!==c.pointerId||(F=null,o.style.cursor="ns-resize")};return o.addEventListener("pointerup",H),o.addEventListener("pointercancel",H),o.addEventListener("lostpointercapture",H),o.addEventListener("wheel",c=>{c.preventDefault();let L=de(t,M),Q=(c.deltaY<0?1:-1)*(c.shiftKey?.008:.025);T(L+Q,!0)},{passive:!1}),o.addEventListener("dblclick",()=>B(_,!0)),o.addEventListener("keydown",c=>{let L=de(t,M);if(c.key==="ArrowUp"||c.key==="ArrowRight")L+=c.shiftKey?.1:.02;else if(c.key==="ArrowDown"||c.key==="ArrowLeft")L-=c.shiftKey?.1:.02;else if(c.key==="PageUp")L+=.1;else if(c.key==="PageDown")L-=.1;else if(c.key==="Home")L=0;else if(c.key==="End")L=1;else return;c.preventDefault(),T(L,!0)}),e&&ht(e,{paramId:t.id,getValue:()=>M,apply:c=>B(c,!0),defaultValue:_}),Ut(m,t.id,c=>B(c,!1)),N(),{el:m,info:t,getValue:()=>M,setValue:B,setFromCode:c=>{Number.isFinite(c)&&(M=Ie(t,de(t,c)),N())}}}function qe(e,a,r={}){me("pp-wgk-base",Se);let s=r.accent||xe,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",s);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let l=[],p=Z(Math.round(a),0,Math.max(0,e.length-1)),u=Z(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),g=()=>{l.forEach((o,b)=>{let f=b===p;o.setAttribute("aria-pressed",String(f)),o.style.borderColor=f?s:"",o.style.background=f?r.variant==="push"?"":`color-mix(in srgb, ${s} 24%, rgba(12,16,22,0.78))`:"",o.style.color=f?r.variant==="push"?"":"#ffffff":"",o.style.boxShadow=f&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${s} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((o,b)=>{let f=document.createElement("button");f.type="button",f.className="pp-wgk-btn",f.title=o,f.setAttribute("aria-label",o);let x=Re(o);x.style.display="block",x.style.overflow="hidden",x.style.textOverflow="ellipsis",x.style.whiteSpace="nowrap",f.appendChild(x),f.addEventListener("click",()=>{p!==b&&(p=b,g(),r.onChange&&r.onChange(p))}),l.push(f),t.appendChild(f)});let m=(o,b=!1)=>{let f=Z(Math.round(o),0,Math.max(0,e.length-1));if(f===p){g();return}p=f,g(),b&&r.onChange&&r.onChange(p)};if(r.node&&r.paramId){let o=r.paramId;ht(r.node,{paramId:o,getValue:()=>p,apply:b=>{let f=Z(Math.round(b),0,Math.max(0,e.length-1));m(f,!0),ot(r.node,o,f)},defaultValue:u})}return g(),{el:t,getIndex:()=>p,setIndex:m}}var he=32,ne=64,rt=new WeakMap;function jt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function nt(e,a=0,r=1){let s=Number(e);return Number.isFinite(s)?Z(s,a,r):a}function it(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(he),wave:new Float32Array(ne),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function qt(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let s=a.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(r=s)}}catch{}if(!r)try{let s=a&&a.context;if(s&&typeof s.createAnalyser=="function"&&typeof a.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function Kt(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,s=null;try{r&&typeof r.getMeterState=="function"&&(s=r.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,l=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let u of l){let g=Number(s[u]);Number.isFinite(g)&&g>=0&&(t=Math.max(t,Math.min(1.5,g)))}let p=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let u of p){let g=Number(s[u]);Number.isFinite(g)&&g>=0&&(n=Math.max(n,Math.min(1.5,g)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=nt(t),e.meterPeak=nt(n)}function Yt(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let s=e.lastSample>0?Z((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,qt(e),Kt(e,a);let t=0,n=0,l=0,p=0,u=0,g=e.analyser;if(g)try{if(e.timeFloat){g.getFloatTimeDomainData(e.timeFloat);let i=e.timeFloat,v=0,y=0;for(let _=0;_<i.length;_++){let M=i[_];v+=M*M;let N=M<0?-M:M;N>y&&(y=N)}t=Math.sqrt(v/Math.max(1,i.length)),n=y;let P=Math.max(1,Math.floor(i.length/ne));for(let _=0;_<ne;_++)r.wave[_]=Z(i[Math.min(i.length-1,_*P)]||0,-1,1)}else if(e.timeBytes){g.getByteTimeDomainData(e.timeBytes);let i=e.timeBytes,v=0,y=0;for(let _=0;_<i.length;_++){let M=(i[_]-128)/128;v+=M*M;let N=M<0?-M:M;N>y&&(y=N)}t=Math.sqrt(v/Math.max(1,i.length)),n=y;let P=Math.max(1,Math.floor(i.length/ne));for(let _=0;_<ne;_++)r.wave[_]=Z(((i[Math.min(i.length-1,_*P)]||128)-128)/128,-1,1)}if(e.freq){g.getByteFrequencyData(e.freq);let i=e.freq.length,v=Math.max(2,Math.floor(i*.06)),y=Math.max(v+1,Math.floor(i*.28)),P=Math.max(y+1,Math.floor(i*.82)),_=(M,N)=>{let B=0,T=Math.min(i,N);for(let F=M;F<T;F++)B+=e.freq[F];return T>M?B/(T-M)/255:0};l=_(1,v),p=_(v,y),u=_(y,P);for(let M=0;M<he;M++){let N=M/he,B=(M+1)/he,T=Math.max(1,Math.floor(1+Math.pow(N,1.8)*(i-2))),F=Math.max(T+1,Math.floor(1+Math.pow(B,1.8)*(i-2))),H=0;for(let c=T;c<Math.min(i,F);c++)H=Math.max(H,e.freq[c]);r.spectrum[M]=Math.pow(H/255,.82)}}}catch{}let m=q(Math.max(t*2.8,e.meterLevel));n=q(Math.max(n*1.35,e.meterPeak,m*.82));let o=m>.014||n>.03;if(!g)for(let i=0;i<he;i++){let v=o?n*Math.pow(1-i/he,.8)*(.55+.45*Math.sin(a*.004+i*.7)):0;r.spectrum[i]+=(Math.max(0,v)-r.spectrum[i])*.25}let b=Z(s*28,.05,.7),f=Z(s*6.5,.02,.25);r.level+=(m-r.level)*(m>r.level?b:f),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-s*5.2)),r.bass+=(q(l*1.25)-r.bass)*(l>r.bass?.45:.16),r.mid+=(q(p*1.2)-r.mid)*(p>r.mid?.45:.16),r.high+=(q(u*1.35)-r.high)*(u>r.high?.45:.16),r.active=o,r.time=a/1e3,e.slowLevel+=(m-e.slowLevel)*(m>e.slowLevel?.12:.045);let x=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let w=q(Math.max(x*2.2,(n-e.slowLevel*.55)*1.15));r.transient=w,w>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,w*1.15)),e.springVel+=w*6.5),e.kick*=Math.exp(-s*4.8);let E=o?r.level*.55+r.peak*.65:0;return e.springVel+=(E-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=q(Math.max(e.kick,e.spring*.55)),r}function Qt(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=it(e);return r.triedAnalyser=!0,r}let a=rt.get(e);return a||(a=it(e),rt.set(e,a)),a}function De(e){let a=Qt(e);return Yt(a,jt())}var _e=[],Jt=new WeakMap,st=new WeakMap,Ge=new WeakMap,Me=0,Ne=0;function Xt(e,a,r,s,t,n){_e.push({node:e,el:a,stage:r,glowEl:s,arcEl:t,accent:n,deadFrames:0}),ra()}function Zt(e){let a=(e||xe).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function Oe(e,a){let[r,s,t]=Zt(e);return`rgba(${r},${s},${t},${q(a).toFixed(3)})`}function ea(e,a){if(!e||st.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",r.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(ne),new Float32Array(ne),new Float32Array(ne)],deadFrames:0};a.overlayList.push(n),st.set(e,n)}function ta(e,a,r,s){let t=Ge.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Ge.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>ea(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function aa(e,a,r){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let l=t.width,p=t.height;n.clearRect(0,0,l,p);let u=r/1e3,g=a.level,m=a.peak,o=Math.min(1.4,a.spring),b=q(g*.62+o*.48+m*.18),f=xe;e.trails.pop();let x=new Float32Array(ne);for(let _=0;_<ne;_++){let M=a.wave[_]||0,N=Math.sin(u*2.2+_*.36)*.14+Math.sin(u*3.7+_*.91)*.05;x[_]=M*(.35+m*.9+o*.35)+N*(a.active?.25:.55)}e.trails.unshift(x),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let w=p*.58,E=p*(.04+Math.min(.14,b*.1+m*.055));for(let _=e.trails.length-1;_>=0;_--){let M=e.trails[_],N=(.1+b*.32)*(1-_*.3);n.beginPath();for(let B=0;B<ne;B++){let T=B/(ne-1)*l,F=w+M[B]*E;B===0?n.moveTo(T,F):n.lineTo(T,F)}n.strokeStyle=Oe(f,N),n.lineWidth=Math.max(.7,(.8+b*1.35)*(1-_*.2)*(l/480)),n.lineJoin="round",n.shadowColor=f,n.shadowBlur=4+m*8+o*5,n.stroke()}let i=he,v=Math.max(1,l*.0035),y=Math.max(1.2,(l-v*(i-1))/i-v),P=p*(.06+Math.min(.2,b*.15+o*.06));for(let _=0;_<i;_++){let M=a.spectrum[_]||0;!a.active&&M<.01&&(M=.05+.05*Math.max(0,Math.sin(u*2.4+_*.55)));let N=Math.pow(q(M),.85)*(.35+b*.75),B=Math.max(1,N*P),T=_*(y+v),F=n.createLinearGradient(0,p,0,p-B);F.addColorStop(0,Oe(xe,.08+b*.18)),F.addColorStop(.65,Oe(Le,.2+b*.3)),F.addColorStop(1,`rgba(74,222,128,${(.16+b*.42).toFixed(3)})`),n.fillStyle=F,n.shadowColor=f,n.shadowBlur=2+m*5,n.fillRect(T,p-B,y,B)}n.restore()}function Ue(e){Me=0;let a=!1;for(let r=_e.length-1;r>=0;r--){let s=_e[r];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&_e.splice(r,1);continue}s.deadFrames=0,a=!0;let t=s.el.closest(".pp-wgk");t&&ta(t,s.node,s.accent,e);let n=De(s.node),l=q(n.level*.52+n.peak*.42+n.kick*.55),p=Z(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",l.toFixed(3)),s.stage.style.setProperty("--wgk-spring",p.toFixed(3)),s.stage.classList.toggle("is-hot",l>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=Z(.28+n.level*.32+p*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,p*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=p>.15?`drop-shadow(0 0 ${(2+p*6).toFixed(1)}px ${s.accent})`:"")}_e.forEach(r=>{if(!r.el.isConnected)return;let s=r.el.closest(".pp-wgk");if(!s)return;let t=Ge.get(s);if(!t)return;let n=De(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let l of t.overlayList)l.overlay.isConnected&&l.canvas.offsetParent!==null&&(a=!0,aa(l,n,e));for(let l of t.meterList){if(!l.isConnected)continue;let p=Jt.get(l);if(!p)continue;let u=Number(l.dataset.ppSet||"0");e-u>160&&p.set(n.level,Math.max(n.peak,n.kick)),l.style.setProperty("--wgk-pulse",q(n.level*.5+n.kick*.7).toFixed(3))}}),a?(Ne=0,Me=requestAnimationFrame(Ue)):(Ne+=1,Ne<40&&(Me=requestAnimationFrame(Ue)))}function ra(){typeof requestAnimationFrame=="function"&&(Me||(Ne=0,Me=requestAnimationFrame(Ue)))}var wt="#eab308",xt=["A \xB7 American Console","E \xB7 British Console","N \xB7 Discrete Preamp","T \xB7 Triode Tube","P \xB7 Pentode Tube"],kt=["A","E","N","T","P"],vt={identifier:"com.riffbox.wam.decap-drive",name:"PocketProd Decap Drive",vendor:"PocketProd.",description:"Oversampled analog saturation with five A/E/N/T/P console and tube styles, Drive, Punish +20 dB, Thump, Tone tilt and Mix.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","saturation","analog","drive","distortion","tube","console","decapitator"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},na=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=r,n=Math.PI,l=(m,o,b)=>m<o?o:m>b?b:m,p=m=>m>1?1+Math.tanh(m-1)*.15:m<-1?-1-Math.tanh(-m-1)*.15:m,u=(m,o)=>m===0?Math.tanh(o*1.05):m===1?Math.tanh(o*1.3+.04)-Math.tanh(.04)+.03*Math.tanh(o*2.4):m===2?(Math.tanh(o*1.1)+.1*Math.tanh(o*2.7))*.92:m===3?(Math.tanh(o*1.08+.2)-Math.tanh(.2))*.98:Math.tanh((Math.tanh(o*1.55)+.1*Math.tanh(o*3.5))*1.08);class g extends s{constructor(o){super(o),this._blocks=0}_generateWamParameterInfo(){return{style:new t("style",{type:"choice",label:"Style",defaultValue:0,minValue:0,maxValue:4,choices:["A","E","N","T","P"]}),drive:new t("drive",{type:"float",label:"Drive",defaultValue:.45,minValue:0,maxValue:1,units:""}),punish:new t("punish",{type:"choice",label:"Punish",defaultValue:0,minValue:0,maxValue:1,choices:["Off","+20 dB"]}),thump:new t("thump",{type:"float",label:"Thump",defaultValue:.3,minValue:0,maxValue:1,units:""}),tone:new t("tone",{type:"float",label:"Tone",defaultValue:0,minValue:-1,maxValue:1,units:""}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:1,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let o=a.sampleRate||48e3;this._sr=o,this._prevL=0,this._prevR=0,this._th1L=0,this._th2L=0,this._th1R=0,this._th2R=0,this._toneLpL=0,this._toneLpR=0,this._meter={level:0},this._blocks=0}_process(o,b,f,x){let w=f[0],E=x[0];if(!E||E.length===0)return;let i=this._sr||a.sampleRate||48e3,v=this._parameterInterpolators,y=R=>v[R].values[o],P=l(Math.round(y("style")),0,4),_=l(y("drive"),0,1),M=Math.round(y("punish"))>=1,N=l(y("thump"),0,1),B=l(y("tone"),-1,1),T=l(y("mix"),0,1),F=1+_*22;M&&(F*=10);let H=Math.min(1,1/Math.pow(F,.38)),c=1-Math.exp(-2*n*1e3/i),L=Math.tan(n*110/i),K=1/(1+L*(L+.667)),ee=L*K,te=L*ee,se=!!(w&&w.length>0),be=se?w.length:0,oe=se?w[0]:null,ue=se&&be>1?w[1]:oe,fe=E[0],d=E.length>1?E[1]:null,h=this._prevL,k=this._prevR,S=this._th1L,C=this._th2L,V=this._th1R,O=this._th2R,z=this._toneLpL,D=this._toneLpR,U=0;for(let R=o;R<b;R++){let W=oe?oe[R]:0,Y=ue?ue[R]:W,ae=Number.isFinite(W)?W:0,G=Number.isFinite(Y)?Y:0,A=Math.max(Math.abs(ae),Math.abs(G));A>U&&(U=A);let I=ae*F,$=G*F,ce=u(P,.5*(h+I)),ge=u(P,I),J=u(P,.5*(k+$)),le=u(P,$);h=I,k=$;let ie=.5*(ce+ge)*H,X=.5*(J+le)*H,j=ie-C,Pe=K*S+ee*j,re=C+ee*S+te*j;S=2*Pe-S,C=2*re-C,ie+=N*1.15*re,j=X-O,Pe=K*V+ee*j,re=O+ee*V+te*j,V=2*Pe-V,O=2*re-O,X+=N*1.15*re,z+=c*(ie-z),D+=c*(X-D);let ke=ie-z,Ae=X-D;ie=z*(1-B*.35)+ke*(1+B*.75),X=D*(1-B*.35)+Ae*(1+B*.75);let ve=p(ae*(1-T)+ie*T),ye=p(G*(1-T)+X*T);fe[R]=Number.isFinite(ve)?ve:0,d&&(d[R]=Number.isFinite(ye)?ye:0)}if(this._prevL=h,this._prevR=k,this._th1L=S,this._th2L=C,this._th1R=V,this._th2R=O,this._toneLpL=z,this._toneLpR=D,this._meter.level=this._meter.level*.72+Math.min(1,U)*.28,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{level:this._meter.level}})}catch{}}}}if(!r.PocketProdDecapDriveProcessor){r.PocketProdDecapDriveProcessor=g;try{a.registerProcessor(e,g)}catch(m){console.warn(m)}}return g},We=class extends Xe{static async addModules(a,r){await super.addModules(a,r),await pe(a.audioWorklet,na,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={level:0},this.port.addEventListener("message",r=>{let s=r.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},Ke=class extends Ye{constructor(a,r){super(a,r),Object.assign(this._descriptor,vt)}async createAudioNode(){await We.addModules(this.audioContext,this.moduleId);let a=new We(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},s={};try{let[d,h]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=d||{},s=h||{}}catch(d){console.warn("Decap Drive GUI could not read parameters",d)}let t=new Map;for(let d of Object.values(r)){if(!d||typeof d!="object")continue;let h=typeof d.id=="string"&&d.id?d.id:"";h&&t.set(h,{...d,id:h})}let n=d=>{let h=s[d]?.value;return Number.isFinite(h)?h:t.get(d)?.defaultValue??0},l=(d,h)=>{t.get(d)&&Promise.resolve(a.setParameterValues({[d]:{id:d,value:h,normalized:!1}})).catch(()=>{})},p=d=>Math.max(0,Math.min(1,Number.isFinite(d)?d:0)),u=Math.max(0,Math.min(4,Math.round(n("style")))),g=Math.max(0,Math.min(1,Math.round(n("punish")))),m=mt({title:"Decap Drive",subtitle:"VINTAGE CONSOLE",tagline:"Heavy console VU meters with A/E/N/T/P selector buttons and five saturation voices.",accent:wt,variant:"console",screws:!0,presetId:vt.identifier,presets:[{name:"Console A",values:{style:0,drive:.35,punish:0,thump:.25,tone:0,mix:1}},{name:"Tube E",values:{style:1,drive:.5,punish:0,thump:.35,tone:.15,mix:1}},{name:"Neve N",values:{style:2,drive:.4,punish:0,thump:.2,tone:-.1,mix:.9}},{name:"Tape T",values:{style:3,drive:.55,punish:0,thump:.3,tone:-.25,mix:1}},{name:"Punish P",values:{style:4,drive:.8,punish:1,thump:.6,tone:.2,mix:1}},{name:"Tube Warmth",values:{style:1,drive:.42,punish:0,thump:.45,tone:-.2,mix:1}},{name:"Punish Distortion",values:{style:4,drive:.9,punish:1,thump:.5,tone:.35,mix:1}},{name:"Snare Smash",values:{style:0,drive:.62,punish:0,thump:.5,tone:.25,mix:.85}},{name:"Master Glue",values:{style:2,drive:.3,punish:0,thump:.15,tone:.05,mix:.7}}]}),o=m.root,b=m.body;o.style.background="repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 1px, rgba(0,0,0,0.09) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 20% 0%, rgba(234,179,8,0.16), transparent 56%), linear-gradient(160deg, #2d2a21 0%, #14130f 48%, #242119 100%)",o.style.borderColor="rgba(234,179,8,0.34)",o.style.setProperty("--wgk-ink","#fef9c3"),o.style.setProperty("--wgk-ink-soft","#b8aa7a"),o.style.setProperty("--wgk-line","rgba(234,179,8,0.22)"),o.style.setProperty("--wgk-inset","rgba(8,7,4,0.4)"),me("pp-dd-style",`.pp-dd-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(234,179,8,0.26);background:rgba(8,7,4,0.48);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-dd-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#fef9c3;}
.pp-dd-tag{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#eab308;letter-spacing:0.08em;}
.pp-dd-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(234,179,8,0.28);background:#0d0c08;box-shadow:inset 0 1px 0 rgba(255,255,255,0.09), 0 8px 22px rgba(0,0,0,0.46);}
.pp-dd-mascot{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(234,179,8,0.32);background:#100e09;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.46);}
.pp-dd-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;min-width:0;}`);let f=document.createElement("div");f.className="pp-dd-readout";let x=document.createElement("span");x.className="pp-dd-main";let w=document.createElement("span");w.className="pp-dd-tag",f.append(x,w),b.appendChild(f);let E=document.createElement("canvas");E.width=480,E.height=250,E.className="pp-dd-mascot",E.setAttribute("aria-label","Decap Drive amp-head robot with VU meter eyes and vibrating speaker mouth"),b.appendChild(E);let i=E.getContext("2d"),v=document.createElement("canvas");v.width=480,v.height=224,v.className="pp-dd-canvas",v.setAttribute("aria-label","Decap Drive vintage console VU meters"),b.appendChild(v),b.appendChild(je("A / E / N / T / P Style"));let y=qe(kt,u,{accent:wt,variant:"push",columns:5,ariaLabel:"Decap Drive console style",node:a,paramId:"style",defaultIndex:Math.round(t.get("style")?.defaultValue??0),onChange:d=>{u=d,l("style",d),F()}});y.el.style.gap="5px",b.appendChild(y.el);let P=qe(["Off","+20 dB"],g,{accent:"#f97316",variant:"key",columns:2,ariaLabel:"Punish mode",node:a,paramId:"punish",defaultIndex:Math.round(t.get("punish")?.defaultValue??0),onChange:d=>{g=d,l("punish",d),F()}});b.appendChild(P.el),b.appendChild(je("Console Drive")),t.get("drive")&&(t.get("drive").format=d=>`${Math.round(d*100)}%`),t.get("thump")&&(t.get("thump").format=d=>`${Math.round(d*100)}%`),t.get("tone")&&(t.get("tone").format=d=>d<-.01?`DARK ${Math.round(-d*100)}%`:d>.01?`BRIGHT ${Math.round(d*100)}%`:"0"),t.get("mix")&&(t.get("mix").format=d=>`${Math.round(d*100)}%`);let _=bt(2,{gap:"6px 10px"}),M=new Map,N=[],B=(d,h,k)=>{let S=t.get(d);if(!S)return;let C=ft(a,S,n(d),{accent:k,size:62,cap:"bakelite",label:h,pointerColor:"#fef3c7"});M.set(d,C),N.push({id:d,knob:C}),_.appendChild(C.el)};B("drive","Drive","#eab308"),B("thump","Thump","#f97316"),B("tone","Tone","#a3e635"),B("mix","Mix","#f2ede2"),b.appendChild(_);let T=(d,h)=>{let k=M.get(d);return k&&Number.isFinite(k.getValue())?k.getValue():n(d)||h},F=()=>{x.textContent=`${xt[u].toUpperCase()} \xB7 ${g===1?"PUNISH +20 dB":"PUNISH OFF"}`,w.textContent=`DRIVE ${Math.round(p(T("drive",.45))*100)}% \xB7 THUMP ${Math.round(p(T("thump",.3))*100)}%`};F();let H=d=>{let h=d&&d.detail&&d.detail.data;if(!h||!h.id)return;let k=t.get(h.id);if(!k)return;let S=Number(h.value);if(Number.isFinite(S)){h.normalized&&(S=k.minValue+S*(k.maxValue-k.minValue));for(let C of N)C.id===h.id&&C.knob.setFromCode(S);h.id==="style"?(u=Math.max(0,Math.min(4,Math.round(S))),y.setIndex(u)):h.id==="punish"&&(g=Math.max(0,Math.min(1,Math.round(S))),P.setIndex(g)),F()}};a.addEventListener("wam-automation",H);let c=v.getContext("2d"),L=0,Q=!0,K=0,ee=.1,te=.1,se=(d,h,k,S,C)=>{if(c.roundRect){c.beginPath(),c.roundRect(d,h,k,S,C);return}c.beginPath(),c.moveTo(d+C,h),c.arcTo(d+k,h,d+k,h+S,C),c.arcTo(d+k,h+S,d,h+S,C),c.arcTo(d,h+S,d,h,C),c.arcTo(d,h,d+k,h,C),c.closePath()},be=(d,h,k,S,C,V,O)=>{let z=c.createLinearGradient(d,h,d+k,h+S);z.addColorStop(0,"#5a5345"),z.addColorStop(.28,"#26231c"),z.addColorStop(.62,"#15130f"),z.addColorStop(.85,"#3c372c"),z.addColorStop(1,"#0c0b08"),c.fillStyle=z,se(d,h,k,S,12),c.fill(),c.strokeStyle="rgba(234,179,8,0.35)",c.lineWidth=1.2,c.stroke();let D=d+8,U=h+8,R=k-16,W=S-16,Y=c.createRadialGradient(D+R*.5,U+W*.34,4,D+R*.5,U+W*.55,R*.72);Y.addColorStop(0,O?"#fff4d6":"#fbf1d4"),Y.addColorStop(.55,O?"#f1deb4":"#e9d8b4"),Y.addColorStop(1,O?"#c9ad7c":"#bfa77c"),c.fillStyle=Y,se(D,U,R,W,8),c.fill(),c.strokeStyle="rgba(40,30,15,0.5)",c.lineWidth=1,c.stroke(),c.save(),se(D,U,R,W,8),c.clip();let ae=c.createRadialGradient(D+R*.5,U+W*.28,2,D+R*.5,U+W*.3,R*.6);ae.addColorStop(0,O?"rgba(255,214,120,0.5)":"rgba(255,238,180,0.36)"),ae.addColorStop(1,"rgba(255,255,255,0)"),c.fillStyle=ae,c.fillRect(D,U,R,W),c.restore();let G=d+k*.5,A=h+S-22,I=Math.min(k*.39,S*.67),$=52,ce=-20+22*Math.pow(p(C),.68),J=(-$+(Math.max(-20,Math.min(3,ce))+20)/23*($*2)-90)*Math.PI/180;c.lineWidth=1.3,c.strokeStyle="rgba(40,28,12,0.75)",c.beginPath(),c.arc(G,A,I,(-90-$)*Math.PI/180,(-90+$)*Math.PI/180),c.stroke();let le=-$+20/23*($*2);c.strokeStyle="#c81e1e",c.lineWidth=2.4,c.beginPath(),c.arc(G,A,I,(le-90)*Math.PI/180,($-90)*Math.PI/180),c.stroke();let ie=[-20,-10,-7,-5,-3,-1,0,1,2,3];c.font='700 6px "JetBrains Mono", ui-monospace, monospace',c.textAlign="center",c.textBaseline="middle";for(let j of ie){let re=(-$+(j+20)/23*($*2)-90)*Math.PI/180,ke=j===-20||j===-10||j===-5||j===0||j===3,Ae=I-(ke?9:5),ve=I+1;if(c.strokeStyle=j>=0?"rgba(160,20,20,0.9)":"rgba(40,28,12,0.72)",c.lineWidth=ke?1.5:1,c.beginPath(),c.moveTo(G+Math.cos(re)*Ae,A+Math.sin(re)*Ae),c.lineTo(G+Math.cos(re)*ve,A+Math.sin(re)*ve),c.stroke(),ke){let ye=I-17;c.fillStyle=j>=0?"#8f1414":"#3a2a16",c.fillText(String(j>0?`+${j}`:j),G+Math.cos(re)*ye,A+Math.sin(re)*ye)}}c.font='700 10px "JetBrains Mono", ui-monospace, monospace',c.fillStyle="rgba(40,28,12,0.85)",c.textAlign="center",c.fillText("VU",G,A-I*.52),c.font='700 7px "JetBrains Mono", ui-monospace, monospace',c.fillText(V,G,A-I*.34),c.save(),c.shadowColor="rgba(0,0,0,0.4)",c.shadowBlur=3,c.shadowOffsetX=1.5,c.shadowOffsetY=2,c.strokeStyle="#1f1710",c.lineWidth=2,c.lineCap="round",c.beginPath(),c.moveTo(G,A),c.lineTo(G+Math.cos(J)*(I-4),A+Math.sin(J)*(I-4)),c.stroke(),c.restore(),c.strokeStyle="#b91c1c",c.lineWidth=1.2,c.beginPath(),c.moveTo(G,A),c.lineTo(G+Math.cos(J)*(I*.55),A+Math.sin(J)*(I*.55)),c.stroke(),c.fillStyle="#211911",c.beginPath(),c.arc(G,A,7,0,Math.PI*2),c.fill(),c.fillStyle="#d6b25e",c.beginPath(),c.arc(G,A,3.4,0,Math.PI*2),c.fill();let X=ce>.4;c.fillStyle=X?"#ef4444":"rgba(120,40,30,0.38)",X&&(c.shadowColor="rgba(239,68,68,0.9)",c.shadowBlur=8),c.beginPath(),c.arc(D+R-12,U+11,3.4,0,Math.PI*2),c.fill(),c.shadowBlur=0},oe=(d,h,k,S,C)=>{if(i.beginPath(),i.roundRect){i.roundRect(d,h,k,S,C);return}i.moveTo(d+C,h),i.arcTo(d+k,h,d+k,h+S,C),i.arcTo(d+k,h+S,d,h+S,C),i.arcTo(d,h+S,d,h,C),i.arcTo(d,h,d+k,h,C),i.closePath()},ue=(d,h,k)=>{if(!i)return;let S=E.width,C=E.height,V=S*.5;i.clearRect(0,0,S,C);let O=i.createRadialGradient(V,C*.46,12,V,C*.46,S*.62);O.addColorStop(0,`rgba(120,92,20,${.4+h*.25+d.level*.1})`),O.addColorStop(.52,"#100e09"),O.addColorStop(1,"#070604"),i.fillStyle=O,i.fillRect(0,0,S,C),i.strokeStyle="rgba(234,179,8,0.08)",i.lineWidth=1;for(let A=40;A<S;A+=56)i.beginPath(),i.moveTo(A,20),i.lineTo(A,C-18),i.stroke();let z=p(h*.72+(k?.4:0)+d.level*.35+d.spring*.35),D=p(h*.55+(k?.5:0)+d.transient*.7+d.spring*.45),U=d.kick>.1?Math.sin(K*70)*d.kick*2.4:0;i.save(),i.translate(U,0);for(let[A,I]of[[V-56,-1],[V+56,1]]){i.strokeStyle="#6b5b2a",i.lineWidth=4,i.lineCap="round",i.beginPath(),i.moveTo(A,64),i.lineTo(A+I*12,34),i.stroke();let $=.45+d.peak*.5+z*.3;i.fillStyle=`rgba(251,191,36,${$})`,i.shadowColor="#fbbf24",i.shadowBlur=8+d.spring*14,i.beginPath(),i.arc(A+I*12,32,5+d.spring*2.4,0,Math.PI*2),i.fill(),i.shadowBlur=0}let R=i.createLinearGradient(0,58,0,198);R.addColorStop(0,"#4a4332"),R.addColorStop(.42,"#262217"),R.addColorStop(1,"#131009"),i.fillStyle=R,oe(V-132,58,264,138,22),i.fill(),i.strokeStyle=`rgba(234,179,8,${.45+z*.4})`,i.lineWidth=2.4,i.shadowColor="#eab308",i.shadowBlur=4+z*10,i.stroke(),i.shadowBlur=0,i.strokeStyle="#8b7a3a",i.lineWidth=6,i.lineCap="round",i.beginPath(),i.arc(V,58,46,Math.PI*1.14,Math.PI*1.86),i.stroke();for(let[A,I]of[[V-114,74],[V+114,74],[V-114,180],[V+114,180]])i.fillStyle="#c7b26a",i.beginPath(),i.arc(A,I,3.4,0,Math.PI*2),i.fill(),i.strokeStyle="rgba(20,16,8,0.7)",i.lineWidth=1,i.beginPath(),i.moveTo(A-2,I-1),i.lineTo(A+2,I+1),i.stroke();for(let[A,I,$]of[[V-58,ee,"L"],[V+58,te,"R"]]){i.fillStyle="#0b0a07",i.beginPath(),i.arc(A,112,33,0,Math.PI*2),i.fill(),i.strokeStyle="rgba(234,179,8,0.55)",i.lineWidth=2,i.stroke();let J=i.createRadialGradient(A,106,2,A,112,27);J.addColorStop(0,"#fff7d6"),J.addColorStop(1,"#d8bd84"),i.fillStyle=J,i.beginPath(),i.arc(A,112,27,0,Math.PI*2),i.fill(),i.strokeStyle="rgba(60,42,16,0.75)",i.lineWidth=1.4,i.beginPath(),i.arc(A,116,20,Math.PI*1.16,Math.PI*1.84),i.stroke(),i.strokeStyle="#c81e1e",i.lineWidth=2.2,i.beginPath(),i.arc(A,116,20,Math.PI*1.68,Math.PI*1.84),i.stroke();let le=Math.PI*1.78-p(I*1.08)*Math.PI*.62;i.strokeStyle="#1f1710",i.lineWidth=2.2,i.lineCap="round",i.beginPath(),i.moveTo(A,116),i.lineTo(A+Math.cos(le)*23,116+Math.sin(le)*23),i.stroke(),i.fillStyle="#211911",i.beginPath(),i.arc(A,116,3.4,0,Math.PI*2),i.fill(),i.strokeStyle="#eab308",i.lineWidth=3.2,i.beginPath(),i.moveTo(A-24,90+z*2),i.lineTo(A+24,87),i.stroke(),i.font='700 7px "JetBrains Mono", ui-monospace, monospace',i.fillStyle="#3a2a12",i.textAlign="center",i.textBaseline="middle",i.fillText($,A,127)}let W=170,Y=29+d.level*5+d.kick*5;i.fillStyle="#090807",i.beginPath(),i.arc(V,W,Y+6,0,Math.PI*2),i.fill(),i.strokeStyle=`rgba(234,179,8,${.5+z*.4})`,i.lineWidth=2.2,i.stroke();let ae=i.createRadialGradient(V-6,W-6,2,V,W,Y);ae.addColorStop(0,z>.6?"#7f1d1d":"#2a2518"),ae.addColorStop(.55,"#15130d"),ae.addColorStop(1,"#070604"),i.fillStyle=ae,i.beginPath(),i.arc(V,W,Y,0,Math.PI*2),i.fill();for(let A=1;A<=3;A++){let I=Math.sin(K*(24+A*6))*(.7+d.level*2.4+d.kick*2.6);i.strokeStyle=`rgba(253,230,138,${.34-A*.07})`,i.lineWidth=1.4,i.beginPath(),i.arc(V,W,Y*(.24+A*.2)+I,0,Math.PI*2),i.stroke()}let G=Y*(.2+d.kick*.12);i.fillStyle=z>.6?"#fbbf24":"#eab308",i.shadowColor="#f59e0b",i.shadowBlur=5+d.kick*12,i.beginPath(),i.arc(V,W,G,0,Math.PI*2),i.fill(),i.shadowBlur=0;for(let A=-2;A<=2;A++){let I=Math.sin(K*34+A)*(d.level*2+d.kick*3);i.strokeStyle="rgba(15,12,8,0.65)",i.lineWidth=1.8,i.beginPath(),i.moveTo(V+A*10,W-Y*.85+I),i.lineTo(V+A*10,W+Y*.85+I),i.stroke()}if(D>.12){i.save(),i.globalCompositeOperation="lighter";let A=2+Math.round(D*4);for(let I=0;I<A;I++){let $=Math.sin(I*13.7+Math.floor(K*18)*3.1)*43758.5,ce=I%2===0?-1:1,ge=V+ce*(136+Math.abs($)%1*10),J=74+Math.abs(Math.sin($*1.7))%1*108;i.strokeStyle=I%2===0?"#fde68a":"#7dd3fc",i.lineWidth=1.4+D*1.4,i.shadowColor=I%2===0?"#f59e0b":"#38bdf8",i.shadowBlur=9,i.beginPath(),i.moveTo(ge,J);let le=ge,ie=J;for(let X=0;X<3;X++)le+=ce*(10+Math.abs(Math.sin($*(X+2.3)))%1*14),ie+=(Math.abs(Math.sin($*(X+5.1)+K*9))%1-.5)*22,i.lineTo(le,ie);i.stroke(),i.fillStyle="#fff7cc",i.beginPath(),i.arc(ge,J,2+D*2,0,Math.PI*2),i.fill()}if(k){let I=i.createRadialGradient(V,42,2,V,42,70);I.addColorStop(0,`rgba(251,146,60,${.28+d.spring*.25})`),I.addColorStop(1,"rgba(251,146,60,0)"),i.fillStyle=I,i.fillRect(V-80,4,160,86)}i.restore()}i.restore(),i.font='700 9px "JetBrains Mono", ui-monospace, monospace',i.textBaseline="top",i.textAlign="left",i.fillStyle="#fde68a",i.fillText("DECAP DRIVE \xB7 AMP-BOT",12,9),i.textAlign="right",i.fillStyle=D>.45?"#7dd3fc":"rgba(253,230,138,0.8)",i.fillText(`${k?"PUNISH +20":"DRIVE"} \xB7 SPARK ${Math.round(D*100)}%`,S-12,9)},fe=()=>{if(!Q)return;K+=.016;let d=typeof a.getMeterState=="function"?a.getMeterState():{level:0},h=De(a),k=p(d.level),S=Math.sin(K*1.9)*.025,C=Math.cos(K*2.3)*.025,V=p(k*.94+.06+S),O=p(k*.98+.05+C);ee+=(V-ee)*.12,te+=(O-te)*.12;let z=p(T("drive",.45));ue(h,z,g===1);let D=v.width,U=v.height;if(!c){L=requestAnimationFrame(fe);return}c.clearRect(0,0,D,U);let R=c.createLinearGradient(0,0,0,U);R.addColorStop(0,"#1f1c15"),R.addColorStop(.52,"#0c0b08"),R.addColorStop(1,"#17140f"),c.fillStyle=R,c.fillRect(0,0,D,U),be(18,20,214,150,ee,"L",!1),be(248,20,214,150,te,"R",!0);let W=180;c.fillStyle="rgba(234,179,8,0.1)",se(18,W,D-36,30,6),c.fill(),c.strokeStyle="rgba(234,179,8,0.35)",c.lineWidth=1,c.stroke(),c.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',c.textAlign="left",c.textBaseline="middle",c.fillStyle="#fde68a",c.fillText(`STYLE ${kt[u]} \xB7 ${xt[u].split("\xB7")[1]?.trim().toUpperCase()||""}`,30,W+15.5),c.textAlign="right",c.fillStyle=g===1?"#fb923c":"rgba(253,230,138,0.78)",c.fillText(g===1?"PUNISH +20 dB":"PUNISH OFF",D-30,W+15.5),c.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',c.textAlign="left",c.textBaseline="top",c.fillStyle="#eab308",c.fillText("VINTAGE CONSOLE VU",20,7),c.textAlign="right",c.fillStyle="rgba(254,249,195,0.8)",c.fillText(`DRIVE ${Math.round(p(T("drive",.45))*100)}% \xB7 MIX ${Math.round(p(T("mix",1))*100)}%`,D-20,7),L=requestAnimationFrame(fe)};return L=requestAnimationFrame(fe),o.disconnectGui=()=>{Q=!1,cancelAnimationFrame(L),a.removeEventListener("wam-automation",H)},o}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{Ke as default};
