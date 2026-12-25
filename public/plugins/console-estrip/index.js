var Pt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},nt=Pt,At=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let i=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(i)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if((i+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,i),t.length),p=Math.min(this._storageCapacity()-i,o),c=o-p;return this._copy(t,0,this.storage,i,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(i+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if(i===n)return 0;let o=!Number.isInteger(t),p=Math.min(this._availableRead(n,i),o?t.length:t);if(o){let c=Math.min(this._storageCapacity()-n,p),g=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,g)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let i=t-n-1;return n>=t&&(i+=this._storageCapacity()),i}_storageCapacity(){return this._capacity}_copy(t,n,i,o,p){for(let c=0;c<p;c++)i[o+c]=t[n+c]}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=r)}return r},st=At,Vt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,i,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!i.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*o;return t.getStorageForCapacity(p,i)}constructor(t,n,i,o,p=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=i,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let i=!0;return this._rb.push(t)!=this._arrayLength&&(i=!1),i}read(t,n){if(t.length!==this._arrayLength)return!1;let i=this._rb.availableRead;if(i<this._arrayLength)return!1;n&&i>this._arrayLength&&this._rb.pop(i-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=r)}return r},Ct=Vt;var Bt=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,i=void 0){i===void 0?i=r.DefaultExtraBytesPerEvent:i=Math.max(i,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+i)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,i,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,g)=>{let l=0;switch(c){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=l,this._encodeEventType[c]=g,this._decodeEventType[g]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(i),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,i){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(i)?i:-1),o+=8,o}_encode(t){let n=0,{type:i,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[i];n=this._writeHeader(p,i,o);let{data:c}=t,g=this._encodeParameterId[c.id],{value:l,normalized:b}=c;this._eventBytesView.setUint16(n,g),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[i];n=this._writeHeader(p,i,o);let{data:c}=t,{currentBar:g,currentBarStarted:l,tempo:b,timeSigNumerator:w,timeSigDenominator:h,playing:m}=c;this._eventBytesView.setUint32(n,g),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,b),n+=8,this._eventBytesView.setUint8(n,w),n+=1,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[i];n=this._writeHeader(p,i,o);let{data:c}=t,{bytes:g}=c,l=0;for(;l<3;)this._eventBytesView.setUint8(n,g[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:w}=t;p=new TextEncoder().encode(w.instanceId)}else{let{data:w}=t;p=w.bytes}let c=p.length,g=this._eventSizeBytes[i];n=this._writeHeader(g+c,i,o),this._eventBytesView.setUint32(n,c),n+=4;let l=n+c;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let i=this._eventBytesView.getFloat64(t);switch(i===-1&&(i=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let g=this._decodeParameterId[o];return{type:n,time:i,data:{id:g,value:p,normalized:c}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let b=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:i,data:{currentBar:o,currentBarStarted:p,tempo:c,timeSigNumerator:g,timeSigDenominator:l,playing:b}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],p=0;for(;p<3;)o[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:i,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(o);if(p.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let g={instanceId:new TextDecoder().decode(p)};return{type:n,time:i,data:g}}else return{type:n,time:i,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,i=this._rb.availableWrite,o=0,p=0;for(;p<n;){let c=t[p],g=this._encode(c),l=g.byteLength,b=0;if(i>=l)l===0?o++:b=this._rb.push(g);else break;i-=b,p++}return p-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,i=0;for(;n>0;){i=this._rb.pop(this._eventSizeArray),n-=i;let o=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,o-4);i=this._rb.pop(p),n-=i;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let i=-1;n in this._parameterCodes?i=this._parameterCodes[n]:(i=this._generateParameterCode(),this._parameterCodes[n]=i),this._encodeParameterId[n]=i,this._decodeParameterId[i]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=r)}return r},it=Bt,It=(e,a,...r)=>{let s=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},ne=It,Lt=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=r)}return r},Nt=Lt,Rt=e=>{let a=globalThis,r=(p,c)=>c===0?p:p**1.5**-c,s=(p,c)=>c===0?p:p**1.5**c,t=(p,c,g,l=0)=>r(c===0&&g===1?p:(p-c)/(g-c)||0,l),n=(p,c,g,l=0)=>c===0&&g===1?s(p,l):s(p,l)*(g-c)+c,i=(p,c,g)=>p>=c&&p<=g;class o{constructor(c,g={}){let{type:l,label:b,defaultValue:w,minValue:h,maxValue:m,discreteStep:_,exponent:d,choices:x,units:v}=g;l===void 0&&(l="float"),b===void 0&&(b=""),w===void 0&&(w=0),x===void 0&&(x=[]),l==="boolean"||l==="choice"?(_=1,h=0,x.length?m=x.length-1:m=1):(h===void 0&&(h=0),m===void 0&&(m=1),_===void 0&&(_=0),d===void 0&&(d=0),v===void 0&&(v=""));let F=`Param config error | ${c}: `;if(h>=m)throw Error(F.concat("minValue must be less than maxValue"));if(!i(w,h,m))throw Error(F.concat("defaultValue out of range"));if(_%1||_<0)throw Error(F.concat("discreteStep must be a non-negative integer"));if(_>0&&(h%1||m%1||w%1))throw Error(F.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!x.length)throw Error(F.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=b,this.type=l,this.defaultValue=w,this.minValue=h,this.maxValue=m,this.discreteStep=_,this.exponent=d,this.choices=x,this.units=v}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=o)}return o},Gt=Rt,Tt=e=>{let a=globalThis,r=128,s="0_0";class t{static _tables;static _tableReferences;constructor(i,o,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=i,this.values=new Float32Array(r),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=i;this._discrete=!!c,this._N=this._discrete?0:o,this._n=0,this._startValue=i.defaultValue,this._endValue=i.defaultValue,this._currentValue=i.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(i){if(i===s)return;let{id:o}=this.info,p=t._tableReferences[i];if(p){let c=p.indexOf(o);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[i],delete t._tableReferences[i])}}setSkew(i){if(this._skew===i||this._discrete)return;if(i<-1||i>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,i].join("_"),p=this._tableKey,{id:c}=this.info;if(o!==p){if(t._tables[o]){let g=t._tableReferences[o];g?g.push(c):t._tableReferences[o]=[c]}else{let g=Math.abs(i);g=Math.pow(3-g,g*(g+2));let l=g===1,b=this._N,w=new Float32Array(b+1);if(l)for(let h=0;h<=b;++h)w[h]=h/b;else for(let h=0;h<=b;++h)w[h]=(h/b)**g;t._tables[o]=w,t._tableReferences[o]=[c]}this._removeTableReference(p),this._skew=i,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(i,o=!0){this._n=this._N,this._startValue=i,this._endValue=i,this._currentValue=i,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(i),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(i){i!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=i,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(i,o){if(this.done)return;let p=o-i,c=0,g=this._N-this._n;if(this._discrete||!g)c=p;else{if(g<p&&(c=Math.min(p-g,r),o-=c),o>i)if(this._inverted)for(let l=i;l<o;++l){let b=1-this._table[this._N-++this._n];this.values[l]=this._startValue+b*this._deltaValue}else for(let l=i;l<o;++l){let b=this._table[++this._n];this.values[l]=this._startValue+b*this._deltaValue}c>0&&(i=o,o+=c)}c>0&&(this.values.fill(this._endValue,i,o),this._filled+=c),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(i){return this._endValue===i&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},zt=Tt,Dt=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:s}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:i,WamParameter:o,WamParameterInterpolator:p}=t;class c extends r{constructor(l){super();let{groupId:b,moduleId:w,instanceId:h,useSab:m}=l.processorOptions;if(!w)throw Error("must provide moduleId argument in processorOptions!");if(!h)throw Error("must provide instanceId argument in processorOptions!");this.groupId=b,this.moduleId=w,this.instanceId=h,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!m&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let b=0;for(;b<l.length;)this._eventQueue.push({id:0,event:l[b]}),b++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){s.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,b,w){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let h=this._getProcessingSlices(),m=0;for(;m<h.length;){let{range:_,events:d}=h[m],[x,v]=_,F=0;for(;F<d.length;)this._processEvent(d[F]),F++;this._interpolateParameterValues(x,v),this._process(x,v,l,b,w),m++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let b=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(b,256)})}_configureSab(){let b=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(b),this._eventReader.setParameterIds(b)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:b}})}async _onMessage(l){if(l.data.request){let{id:b,request:w,content:h}=l.data,m={id:b,response:w},_=w.split("/"),d=_[0],x=_[1];if(m.content="error",d==="get")if(x==="parameterInfo"){let{parameterIds:v}=h;v.length||(v=Object.keys(this._parameterInfo));let F={},u=0;for(;u<v.length;){let k=v[u];F[k]=this._parameterInfo[k],u++}m.content=F}else if(x==="parameterValues"){let{normalized:v,parameterIds:F}=h;m.content=this._getParameterValues(v,F)}else x==="state"?m.content=this._getState():x==="compensationDelay"&&(m.content=this.getCompensationDelay());else if(d==="set"){if(x==="parameterValues"){let{parameterValues:v}=h;this._setParameterValues(v,!0),delete m.content}else if(x==="state"){let{state:v}=h;this._setState(v),delete m.content}}else if(d==="add"){if(x==="event"){let{event:v}=h;this._eventQueue.push({id:b,event:v}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(d==="remove"){if(x==="events"){let v=this._eventQueue.map(F=>F.id);this.clearEvents(),m.content=v}}else if(d==="connect"){if(x==="events"){let{wamInstanceId:v,output:F}=h;this._connectEvents(v,F),delete m.content}}else if(d==="disconnect"){if(x==="events"){let{wamInstanceId:v,output:F}=h;this._disconnectEvents(v,F),delete m.content}}else if(d==="initialize"){if(x==="processor")this._initialize(),this._initialized=!0,delete m.content;else if(x==="eventSab"){let{mainToAudioEventSab:v,audioToMainEventSab:F}=h;this._audioToMainEventSab=F,this._mainToAudioEventSab=v;let u=Object.keys(this._parameterInfo);this._eventWriter=new i(n,this._audioToMainEventSab,u),this._eventReader=new i(n,this._mainToAudioEventSab,u),this._eventSabReady=!0,delete m.content}}this.port.postMessage(m)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,b){let w={};(!b||!b.length)&&(b=Object.keys(this._parameterState));let h=0;for(;h<b.length;){let m=b[h],_=this._parameterState[m];w[m]={id:m,value:l?_.normalizedValue:_.value,normalized:l},h++}return w}_setParameterValues(l,b){let w=Object.keys(l),h=0;for(;h<w.length;)this._setParameterValue(l[w[h]],b),h++}_setParameterValue(l,b){let{id:w,value:h,normalized:m}=l,_=this._parameterState[w];if(!_)return;m?_.normalizedValue=h:_.value=h;let d=this._parameterInterpolators[w];b?d.setEndValue(_.value):d.setStartValue(_.value)}_interpolateParameterValues(l,b){let w=Object.keys(this._parameterInterpolators),h=0;for(;h<w.length;)this._parameterInterpolators[w[h]].process(l,b),h++}_connectEvents(l,b){s.connectEvents(this.groupId,this.instanceId,l,b)}_disconnectEvents(l,b){if(typeof l>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,l,b)}_getProcessingSlices(){let l="add/event",{currentTime:b,sampleRate:w}=a,h={};this._eventQueueRequiresSort&&(this._eventQueue.sort((v,F)=>v.event.time-F.event.time),this._eventQueueRequiresSort=!1);let m=0;for(;m<this._eventQueue.length;){let{id:v,event:F}=this._eventQueue[m],u=F.time-b,k=u>0?Math.round(u*w):0;if(k<this._samplesPerQuantum)h[k]?h[k].push(F):h[k]=[F],v?this.port.postMessage({id:v,response:l}):this._eventSabReady?this._eventWriter.write(F):this.port.postMessage({event:F}),this._eventQueue.shift(),m=-1;else break;m++}let _=[],d=Object.keys(h);d[0]!=="0"&&(d.unshift("0"),h[0]=[]);let x=d.length-1;for(m=0;m<d.length;){let v=d[m],F=parseInt(v),u=m<x?parseInt(d[m+1]):this._samplesPerQuantum;_.push({range:[F,u],events:h[v]}),m++}return _}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,b,w,h,m){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Wt=Dt,Se=st(),Pe=it(),ot=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await ne(r,st,a),await ne(r,it,a),await ne(r,Ct,a),await ne(r,Nt,a),await ne(r,Gt,a),await ne(r,zt,a),await ne(r,Wt,a)}constructor(e,a){let{audioContext:r,groupId:s,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:s,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let s=e[a],t="add/event",n=this._generateMessageId(),i=!1;new Promise((o,p)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{i||p()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(o=>{i=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:s,eventSab:t}=a;if(r){let{id:n,content:i}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(i))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:i}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(i),this._eventReader.setParameterIds(i);return}this._mainToAudioEventSab=Pe.getStorageForEventCapacity(Se,n),this._audioToMainEventSab=Pe.getStorageForEventCapacity(Se,n),this._eventWriter=new Pe(Se,this._mainToAudioEventSab,i),this._eventReader=new Pe(Se,this._audioToMainEventSab,i);let o="initialize/eventSab",p=this._generateMessageId();new Promise((c,g)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var U=e=>Math.max(0,Math.min(1,e)),se=(e,a,r)=>e<a?a:e>r?r:e;function me(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function oe(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(s===0&&t===1)return U(n(a));let i=(a-s)/(t-s||1);return U(n(Number.isFinite(i)?i:0))}function Ae(e,a){let r=U(a),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,i=g=>s===0?g:Math.pow(g,Math.pow(1.5,s)),o=t===0&&n===1?i(r):i(r)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=o;return p>0&&(c=t+Math.round((o-t)/p)*p),se(c,t,n)}function lt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),i=2;t>=500?i=0:t>=20||n>=100?i=1:t>=1?i=2:i=3;let o=a.toFixed(i);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function $t(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Qe(e){let a=document.createElement("span");return a.textContent=e,a}var Ne=`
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
`,pt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},_e="#FF8800",ft="#FFB259",Be="#4ADE80";function ge(e,a,r,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function wt(e,a,r,s,t){let n=ge(e,a,r,s),i=ge(e,a,r,t),o=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${i.x.toFixed(2)} ${i.y.toFixed(2)}`}function Ht(e,a,r,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let i=pt[e]||pt.obsidian,o=-135+U(t)*270,p=ge(50,50,39.6,o),c=ge(50,50,45.2,o),g=[];for(let l=0;l<=12;l++){let b=-135+270*l/12,w=l%2===0,h=ge(50,50,w?45.5:46.2,b),m=ge(50,50,w?49:48.2,b);g.push(`<line x1="${h.x.toFixed(2)}" y1="${h.y.toFixed(2)}" x2="${m.x.toFixed(2)}" y2="${m.y.toFixed(2)}" stroke="rgba(210,218,224,${w?.7:.36})" stroke-width="${w?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${_e}"/>
        <stop offset="62%" stop-color="${ft}"/>
        <stop offset="100%" stop-color="${Be}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${g.join("")}</g>
    <path d="${wt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${Be}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Be}"/>
    </g>
  `,n}var Ot="riffbox-studio",Ut=3,Le="kv",Ve=null;function xt(){return Ve||(Ve=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=s=>{a||(a=!0,e(s))};try{let s=indexedDB.open(Ot,Ut);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>r(s.result),s.onerror=()=>r(null),s.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),Ve)}function Ke(e){return`pluginUserPresets:${e}`}function kt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,s]of Object.entries(e)){let t=Number(s);r&&Number.isFinite(t)&&(a[r]=t)}return a}function vt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,i=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!i)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${s}`,p=o,c=1;for(;r.has(p);)c+=1,p=`${o}-${c}`;r.add(p);let g=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:p,name:i,createdAt:g,values:kt(n.values)})}return a}function yt(e){return`riffbox:${Ke(e)}`}function He(e){try{let a=window.localStorage.getItem(yt(e));return a?vt(JSON.parse(a)):[]}catch{return[]}}function Ce(e,a){try{return window.localStorage.setItem(yt(e),JSON.stringify(a)),!0}catch{return!1}}async function Qt(e){let a=await xt();return a?new Promise(r=>{try{let s=a.transaction(Le,"readonly").objectStore(Le).get(Ke(e));s.onsuccess=()=>r(vt(s.result)),s.onerror=()=>r(He(e))}catch{r(He(e))}}):He(e)}async function qt(e,a){let r=await xt();return r?new Promise(s=>{try{let t=r.transaction(Le,"readwrite");t.objectStore(Le).put(JSON.parse(JSON.stringify(a)),Ke(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(Ce(e,a)),t.onabort=()=>s(Ce(e,a))}catch{s(Ce(e,a))}}):Ce(e,a)}var ct=new WeakMap,ve=null,dt=0;function jt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=ve;return a&&!a.node?(a.node=e,ct.set(e,a),ve=null,a):ct.get(e)??null}function Kt(e,a){if(!e)return;let r=jt(e);r&&r.addControl(a)}function Yt(e){let a=[],r=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:kt(s.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function Jt(e,a,r){let s=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=Yt(r.presets),n=[],i=[],o="__custom",p=!1,c=!1,g="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let b=document.createElement("button");b.type="button",b.className="pp-wgk-preset-arrow pp-wgk-preset-prev",b.textContent="\u25C0",b.title="Previous preset",b.setAttribute("aria-label","Previous preset");let w=document.createElement("button");w.type="button",w.className="pp-wgk-preset-arrow pp-wgk-preset-next",w.textContent="\u25B6",w.title="Next preset",w.setAttribute("aria-label","Next preset");let h=document.createElement("span");h.className="pp-wgk-preset-pick";let m=document.createElement("select");m.className="pp-wgk-preset-select",m.setAttribute("aria-label","Preset"),m.title="Choose a factory or user preset",h.appendChild(m);let _=document.createElement("button");_.type="button",_.className="pp-wgk-preset-save",_.textContent="+ Save",_.title="Save the current knob positions as a custom preset",_.setAttribute("aria-label","Save current settings as a custom preset"),l.append(b,h,w,_);let d=document.createElement("form");d.className="pp-wgk-preset-form",d.hidden=!0;let x=document.createElement("input");x.type="text",x.className="pp-wgk-preset-input",x.maxLength=32,x.placeholder="Preset name",x.setAttribute("aria-label","New preset name"),x.autocomplete="off",x.spellcheck=!1;let v=document.createElement("button");v.type="submit",v.className="pp-wgk-preset-confirm",v.textContent="Save";let F=document.createElement("button");F.type="button",F.className="pp-wgk-preset-cancel",F.textContent="Cancel",d.append(x,v,F),a.append(l,d);let u=()=>[...t.map((y,E)=>({key:`f:${E}`,kind:"factory",name:y.name,values:y.values})),...n.map(y=>({key:`u:${y.id}`,kind:"user",name:y.name,values:y.values}))],k=()=>{let y=new Set,E=[];for(let P of i)y.has(P.paramId)||(y.add(P.paramId),E.push(P));return E},A=()=>{let y={};for(let E of k()){let P=E.getValue();Number.isFinite(P)&&(y[E.paramId]=P)}return y},V=(y,E)=>Object.prototype.hasOwnProperty.call(y,E.paramId)&&Number.isFinite(y[E.paramId])?y[E.paramId]:E.defaultValue,B=y=>{let E=k();if(E.length===0)return!1;for(let P of E){let L=P.getValue(),R=V(y.values,P);if(!Number.isFinite(L)||Math.abs(L-R)>Math.max(1e-4,Math.abs(R)*5e-4))return!1}return!0},f=()=>{let y=JSON.stringify([t.map(E=>E.name),n.map(E=>[E.id,E.name])]);if(y!==g){g=y,m.innerHTML="";let E=document.createElement("option");E.value="__custom",E.textContent="Custom",E.disabled=!0,m.appendChild(E);let P=document.createElement("optgroup");P.label="Factory Presets",t.forEach((R,O)=>{let le=document.createElement("option");le.value=`f:${O}`,le.textContent=R.name,P.appendChild(le)}),m.appendChild(P);let L=document.createElement("optgroup");if(L.label="User Saved Presets",n.length===0){let R=document.createElement("option");R.value="__none",R.textContent="No saved presets yet",R.disabled=!0,L.appendChild(R)}else n.forEach(R=>{let O=document.createElement("option");O.value=`u:${R.id}`,O.textContent=R.name,L.appendChild(O)});m.appendChild(L)}m.value=o,m.value!==o&&(m.value="__custom")},G=()=>{if(c||p)return;let E=u().find(P=>B(P));o=E?E.key:"__custom",f()},M=(y,E,P)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:y,presetKind:E,values:{...P}}}))}catch{}},C=y=>{c=!0;try{let E=new Map;for(let P of k())E.set(P.paramId,V(y.values,P));for(let P of i){let L=E.get(P.paramId);if(L!==void 0)try{P.apply(L)}catch{}}}finally{c=!1}o=y.key,f(),M(y.name,y.kind,A())},S=y=>{let E=u();if(E.length===0)return;let P=E.findIndex(O=>O.key===o),L=P<0?y>0?0:E.length-1:(P+y+E.length)%E.length;C(E[L]);let R=m.value;m.value=R};b.addEventListener("click",()=>S(-1)),w.addEventListener("click",()=>S(1)),m.addEventListener("change",()=>{let y=u().find(E=>E.key===m.value);y?C(y):f()});let I="",W=()=>{let y=u().find(P=>P.key===o),E=`My Preset ${n.length+1}`;y&&y.name.toLowerCase()!=="init"&&(E=`${y.name} Custom`),n.some(P=>P.name.toLowerCase()===E.toLowerCase())&&(E=`My Preset ${n.length+1}`),I=E,x.value=E,d.hidden=!1,window.setTimeout(()=>{try{x.focus({preventScroll:!0}),x.select()}catch{}},0)},$=()=>{d.hidden=!0},Q=(y,E)=>{_.textContent=y,_.dataset.state=E?"saved":"error",window.setTimeout(()=>{p||(_.textContent="+ Save",delete _.dataset.state)},1300)},T=async()=>{let y=x.value.trim().slice(0,32)||I||`My Preset ${n.length+1}`,E=A(),P=n.find(O=>O.name.toLowerCase()===y.toLowerCase()),L="";if(P)P.values=E,P.createdAt=Date.now(),L=`u:${P.id}`;else{dt+=1;let O=`p${Date.now().toString(36)}${dt.toString(36)}`;n.push({id:O,name:y,values:E,createdAt:Date.now()}),L=`u:${O}`}let R=await qt(s,n);p||($(),o=L,f(),Q(R?"Saved":"Save failed",R),M(y,"user",E))};_.addEventListener("click",()=>{if(!d.hidden){$();return}W()}),F.addEventListener("click",()=>{$();try{_.focus({preventScroll:!0})}catch{}}),x.addEventListener("keydown",y=>{y.key==="Escape"&&(y.preventDefault(),$())}),d.addEventListener("submit",y=>{y.preventDefault(),T()});let q=()=>{window.setTimeout(G,0)};e.addEventListener("pointerup",q),e.addEventListener("keyup",q),e.addEventListener("wheel",()=>window.setTimeout(G,30),{passive:!0});let j={node:null,element:l,addControl:y=>{i.push(y)}};return ve=j,f(),(async()=>{let y=await Qt(s);if(p)return;n=y;let E=u();o.startsWith("u:")&&!E.some(P=>P.key===o)&&(o="__custom"),f(),G()})(),{element:l,destroy:()=>{p=!0,ve===j&&(ve=null),e.removeEventListener("pointerup",q),e.removeEventListener("keyup",q)}}}function _t(e){me("pp-wgk-base",Ne);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let g of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${g}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let g=document.createElement("span");g.className="pp-wgk-kicker",g.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(g)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let i=document.createElement("span");if(i.textContent=e.title,i.style.minWidth="0",i.style.overflow="hidden",i.style.textOverflow="ellipsis",t.append(n,i),s.appendChild(t),r.appendChild(s),e.subtitle){let g=Qe(e.subtitle);g.className="pp-wgk-subtitle",r.appendChild(g)}let o=Jt(a,r,e);a.appendChild(r);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:p,presetBar:o.element}}function Et(e=2,a={}){me("pp-wgk-base",Ne);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function Mt(e){me("pp-wgk-base",Ne);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var Oe=0;function Xt(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function Zt(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function Ft(e,a,r,s={}){me("pp-wgk-base",Ne),Oe+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Oe}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||_e,i=s.size||70,o=s.cap||"obsidian",p=s.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":ft),c=t.label||t.id,g=document.createElement("div");if(g.className="pp-wgk-knob",g.style.setProperty("--wgk-knob-size",`${i}px`),g.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let M=Qe(c.toUpperCase());M.className="pp-wgk-knob-label",M.title=c,g.appendChild(M)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",c);let b=oe(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),w=Ht(o,n,p,Oe,b);l.appendChild(w),g.appendChild(l);let h=null;s.showValue!==!1&&(h=Qe(""),h.className="pp-wgk-knob-value",g.appendChild(h));let m=w.querySelector(".pp-wgk-knob-arc"),_=w.querySelector(".pp-wgk-knob-arc-glow"),d=w.querySelector(".pp-wgk-knob-pointer"),x=document.createElement("span");x.className="pp-wgk-knob-aura",x.setAttribute("aria-hidden","true"),l.insertBefore(x,w),e&&ia(e,g,l,_,m,n);let v=Number(t.minValue),F=Number(t.maxValue),u=Number(t.defaultValue),k=Ae(t,oe(t,Number.isFinite(r)?r:u)),A=()=>{let M=oe(t,k),C=-135+M*270;if(m&&_)if(M>.004){let S=wt(50,50,41.5,-135,C);m.setAttribute("d",S),_.setAttribute("d",S),m.style.opacity="1",_.style.opacity="0.7"}else m.setAttribute("d",""),_.setAttribute("d","");d&&d.setAttribute("transform",`rotate(${C.toFixed(2)} 50 50)`),h&&(h.textContent=lt(t,k)),l.setAttribute("aria-valuemin",String(v)),l.setAttribute("aria-valuemax",String(F)),l.setAttribute("aria-valuenow",String(k)),l.setAttribute("aria-valuetext",lt(t,k))},V=(M,C=!1)=>{if(!Number.isFinite(M))return;let S=Ae(t,oe(t,M));if(!C&&Math.abs(S-k)<1e-12){A();return}k=S,A(),C&&(s.onInput?s.onInput(k):$t(e,t.id,k),Zt(g,t.id,k))},B=(M,C=!1)=>V(Ae(t,U(M)),C),f=null;l.addEventListener("pointerdown",M=>{if(!(M.button!==void 0&&M.button!==0)){f={pointerId:M.pointerId,startY:M.clientY,startNorm:oe(t,k)};try{l.setPointerCapture(M.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),M.preventDefault()}}),l.addEventListener("pointermove",M=>{if(!f||f.pointerId!==M.pointerId)return;let C=M.shiftKey?480:150;B(f.startNorm+(f.startY-M.clientY)/C,!0)});let G=M=>{!f||M&&f.pointerId!==M.pointerId||(f=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",G),l.addEventListener("pointercancel",G),l.addEventListener("lostpointercapture",G),l.addEventListener("wheel",M=>{M.preventDefault();let C=oe(t,k),S=(M.deltaY<0?1:-1)*(M.shiftKey?.008:.025);B(C+S,!0)},{passive:!1}),l.addEventListener("dblclick",()=>V(u,!0)),l.addEventListener("keydown",M=>{let C=oe(t,k);if(M.key==="ArrowUp"||M.key==="ArrowRight")C+=M.shiftKey?.1:.02;else if(M.key==="ArrowDown"||M.key==="ArrowLeft")C-=M.shiftKey?.1:.02;else if(M.key==="PageUp")C+=.1;else if(M.key==="PageDown")C-=.1;else if(M.key==="Home")C=0;else if(M.key==="End")C=1;else return;M.preventDefault(),B(C,!0)}),e&&Kt(e,{paramId:t.id,getValue:()=>k,apply:M=>V(M,!0),defaultValue:u}),Xt(g,t.id,M=>V(M,!1)),A(),{el:g,info:t,getValue:()=>k,setValue:V,setFromCode:M=>{Number.isFinite(M)&&(k=Ae(t,oe(t,M)),A())}}}var ce=32,Y=64,ut=new WeakMap;function ea(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function gt(e,a=0,r=1){let s=Number(e);return Number.isFinite(s)?se(s,a,r):a}function mt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ce),wave:new Float32Array(Y),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function ta(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let s=a.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(r=s)}}catch{}if(!r)try{let s=a&&a.context;if(s&&typeof s.createAnalyser=="function"&&typeof a.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function aa(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,s=null;try{r&&typeof r.getMeterState=="function"&&(s=r.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,i=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of i){let c=Number(s[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of o){let c=Number(s[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=gt(t),e.meterPeak=gt(n)}function ra(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let s=e.lastSample>0?se((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,ta(e),aa(e,a);let t=0,n=0,i=0,o=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let d=e.timeFloat,x=0,v=0;for(let u=0;u<d.length;u++){let k=d[u];x+=k*k;let A=k<0?-k:k;A>v&&(v=A)}t=Math.sqrt(x/Math.max(1,d.length)),n=v;let F=Math.max(1,Math.floor(d.length/Y));for(let u=0;u<Y;u++)r.wave[u]=se(d[Math.min(d.length-1,u*F)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let d=e.timeBytes,x=0,v=0;for(let u=0;u<d.length;u++){let k=(d[u]-128)/128;x+=k*k;let A=k<0?-k:k;A>v&&(v=A)}t=Math.sqrt(x/Math.max(1,d.length)),n=v;let F=Math.max(1,Math.floor(d.length/Y));for(let u=0;u<Y;u++)r.wave[u]=se(((d[Math.min(d.length-1,u*F)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let d=e.freq.length,x=Math.max(2,Math.floor(d*.06)),v=Math.max(x+1,Math.floor(d*.28)),F=Math.max(v+1,Math.floor(d*.82)),u=(k,A)=>{let V=0,B=Math.min(d,A);for(let f=k;f<B;f++)V+=e.freq[f];return B>k?V/(B-k)/255:0};i=u(1,x),o=u(x,v),p=u(v,F);for(let k=0;k<ce;k++){let A=k/ce,V=(k+1)/ce,B=Math.max(1,Math.floor(1+Math.pow(A,1.8)*(d-2))),f=Math.max(B+1,Math.floor(1+Math.pow(V,1.8)*(d-2))),G=0;for(let M=B;M<Math.min(d,f);M++)G=Math.max(G,e.freq[M]);r.spectrum[k]=Math.pow(G/255,.82)}}}catch{}let g=U(Math.max(t*2.8,e.meterLevel));n=U(Math.max(n*1.35,e.meterPeak,g*.82));let l=g>.014||n>.03;if(!c)for(let d=0;d<ce;d++){let x=l?n*Math.pow(1-d/ce,.8)*(.55+.45*Math.sin(a*.004+d*.7)):0;r.spectrum[d]+=(Math.max(0,x)-r.spectrum[d])*.25}let b=se(s*28,.05,.7),w=se(s*6.5,.02,.25);r.level+=(g-r.level)*(g>r.level?b:w),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-s*5.2)),r.bass+=(U(i*1.25)-r.bass)*(i>r.bass?.45:.16),r.mid+=(U(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(U(p*1.35)-r.high)*(p>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(g-e.slowLevel)*(g>e.slowLevel?.12:.045);let h=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let m=U(Math.max(h*2.2,(n-e.slowLevel*.55)*1.15));r.transient=m,m>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,m*1.15)),e.springVel+=m*6.5),e.kick*=Math.exp(-s*4.8);let _=l?r.level*.55+r.peak*.65:0;return e.springVel+=(_-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=U(Math.max(e.kick,e.spring*.55)),r}function na(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=mt(e);return r.triedAnalyser=!0,r}let a=ut.get(e);return a||(a=mt(e),ut.set(e,a)),a}function ht(e){let a=na(e);return ra(a,ea())}var ke=[],sa=new WeakMap,bt=new WeakMap,qe=new WeakMap,ye=0,Ie=0;function ia(e,a,r,s,t,n){ke.push({node:e,el:a,stage:r,glowEl:s,arcEl:t,accent:n,deadFrames:0}),da()}function oa(e){let a=(e||_e).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function Ue(e,a){let[r,s,t]=oa(e);return`rgba(${r},${s},${t},${U(a).toFixed(3)})`}function la(e,a){if(!e||bt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",r.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(Y),new Float32Array(Y),new Float32Array(Y)],deadFrames:0};a.overlayList.push(n),bt.set(e,n)}function pa(e,a,r,s){let t=qe.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},qe.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>la(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function ca(e,a,r){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let i=t.width,o=t.height;n.clearRect(0,0,i,o);let p=r/1e3,c=a.level,g=a.peak,l=Math.min(1.4,a.spring),b=U(c*.62+l*.48+g*.18),w=_e;e.trails.pop();let h=new Float32Array(Y);for(let u=0;u<Y;u++){let k=a.wave[u]||0,A=Math.sin(p*2.2+u*.36)*.14+Math.sin(p*3.7+u*.91)*.05;h[u]=k*(.35+g*.9+l*.35)+A*(a.active?.25:.55)}e.trails.unshift(h),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let m=o*.58,_=o*(.04+Math.min(.14,b*.1+g*.055));for(let u=e.trails.length-1;u>=0;u--){let k=e.trails[u],A=(.1+b*.32)*(1-u*.3);n.beginPath();for(let V=0;V<Y;V++){let B=V/(Y-1)*i,f=m+k[V]*_;V===0?n.moveTo(B,f):n.lineTo(B,f)}n.strokeStyle=Ue(w,A),n.lineWidth=Math.max(.7,(.8+b*1.35)*(1-u*.2)*(i/480)),n.lineJoin="round",n.shadowColor=w,n.shadowBlur=4+g*8+l*5,n.stroke()}let d=ce,x=Math.max(1,i*.0035),v=Math.max(1.2,(i-x*(d-1))/d-x),F=o*(.06+Math.min(.2,b*.15+l*.06));for(let u=0;u<d;u++){let k=a.spectrum[u]||0;!a.active&&k<.01&&(k=.05+.05*Math.max(0,Math.sin(p*2.4+u*.55)));let A=Math.pow(U(k),.85)*(.35+b*.75),V=Math.max(1,A*F),B=u*(v+x),f=n.createLinearGradient(0,o,0,o-V);f.addColorStop(0,Ue(_e,.08+b*.18)),f.addColorStop(.65,Ue(Be,.2+b*.3)),f.addColorStop(1,`rgba(74,222,128,${(.16+b*.42).toFixed(3)})`),n.fillStyle=f,n.shadowColor=w,n.shadowBlur=2+g*5,n.fillRect(B,o-V,v,V)}n.restore()}function je(e){ye=0;let a=!1;for(let r=ke.length-1;r>=0;r--){let s=ke[r];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&ke.splice(r,1);continue}s.deadFrames=0,a=!0;let t=s.el.closest(".pp-wgk");t&&pa(t,s.node,s.accent,e);let n=ht(s.node),i=U(n.level*.52+n.peak*.42+n.kick*.55),o=se(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",i.toFixed(3)),s.stage.style.setProperty("--wgk-spring",o.toFixed(3)),s.stage.classList.toggle("is-hot",i>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=se(.28+n.level*.32+o*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${s.accent})`:"")}ke.forEach(r=>{if(!r.el.isConnected)return;let s=r.el.closest(".pp-wgk");if(!s)return;let t=qe.get(s);if(!t)return;let n=ht(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let i of t.overlayList)i.overlay.isConnected&&i.canvas.offsetParent!==null&&(a=!0,ca(i,n,e));for(let i of t.meterList){if(!i.isConnected)continue;let o=sa.get(i);if(!o)continue;let p=Number(i.dataset.ppSet||"0");e-p>160&&o.set(n.level,Math.max(n.peak,n.kick)),i.style.setProperty("--wgk-pulse",U(n.level*.5+n.kick*.7).toFixed(3))}}),a?(Ie=0,ye=requestAnimationFrame(je)):(Ie+=1,Ie<40&&(ye=requestAnimationFrame(je)))}function da(){typeof requestAnimationFrame=="function"&&(ye||(Ie=0,ye=requestAnimationFrame(je)))}var ua="#f59e0b",St={identifier:"com.riffbox.wam.console-estrip",name:"PocketProd Console E-Strip",vendor:"PocketProd.",description:"Complete mixing strip with HPF/LPF filters, 4-band parametric console EQ (LF, LMF, HMF, HF) and a smooth VCA Compressor/Gate.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","channel strip","console","eq","compressor","gate","vca","ssl"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},ga=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=r,n=Math.PI,i=(w,h,m)=>w<h?h:w>m?m:w,o=w=>Math.pow(10,w/20),p=(w,h,m,_)=>{let d=Math.pow(10,m/40),x=2*n*w/_,v=Math.cos(x),F=Math.sin(x)/(2*Math.max(.1,h)),u=1+F/d;return[(1+F*d)/u,-2*v/u,(1-F*d)/u,-2*v/u,(1-F/d)/u]},c=(w,h,m,_)=>{let d=Math.pow(10,m/40),x=2*n*h/_,v=Math.cos(x),u=Math.sin(x)/2*Math.SQRT2,k=2*Math.sqrt(d)*u,A,V,B,f,G,M;return w?(A=d*(d+1+(d-1)*v+k),V=-2*d*(d-1+(d+1)*v),B=d*(d+1+(d-1)*v-k),f=d+1-(d-1)*v+k,G=2*(d-1-(d+1)*v),M=d+1-(d-1)*v-k):(A=d*(d+1-(d-1)*v+k),V=2*d*(d-1-(d+1)*v),B=d*(d+1-(d-1)*v-k),f=d+1+(d-1)*v+k,G=-2*(d-1+(d+1)*v),M=d+1+(d-1)*v-k),[A/f,V/f,B/f,G/f,M/f]},g=(w,h)=>{let m=2*n*w/h,_=Math.cos(m),d=Math.sin(m)/(2*Math.SQRT1_2),x=1+d;return[(1+_)/2/x,-(1+_)/x,(1+_)/2/x,-2*_/x,(1-d)/x]},l=(w,h)=>{let m=2*n*w/h,_=Math.cos(m),d=Math.sin(m)/(2*Math.SQRT1_2),x=1+d;return[(1-_)/2/x,(1-_)/x,(1-_)/2/x,-2*_/x,(1-d)/x]};class b extends s{constructor(h){super(h),this._blocks=0}_generateWamParameterInfo(){return{hpf:new t("hpf",{type:"float",label:"HPF",defaultValue:80,minValue:20,maxValue:400,units:"Hz"}),lpf:new t("lpf",{type:"float",label:"LPF",defaultValue:18e3,minValue:2e3,maxValue:2e4,units:"Hz"}),lfF:new t("lfF",{type:"float",label:"LF Freq",defaultValue:100,minValue:40,maxValue:300,units:"Hz"}),lfG:new t("lfG",{type:"float",label:"LF Gain",defaultValue:0,minValue:-15,maxValue:15,units:"dB"}),lmF:new t("lmF",{type:"float",label:"LMF Freq",defaultValue:600,minValue:150,maxValue:1500,units:"Hz"}),lmG:new t("lmG",{type:"float",label:"LMF Gain",defaultValue:0,minValue:-15,maxValue:15,units:"dB"}),lmQ:new t("lmQ",{type:"float",label:"LMF Q",defaultValue:1,minValue:.3,maxValue:4,units:""}),hmF:new t("hmF",{type:"float",label:"HMF Freq",defaultValue:3200,minValue:1500,maxValue:8e3,units:"Hz"}),hmG:new t("hmG",{type:"float",label:"HMF Gain",defaultValue:0,minValue:-15,maxValue:15,units:"dB"}),hmQ:new t("hmQ",{type:"float",label:"HMF Q",defaultValue:1,minValue:.3,maxValue:4,units:""}),hfF:new t("hfF",{type:"float",label:"HF Freq",defaultValue:8e3,minValue:3e3,maxValue:16e3,units:"Hz"}),hfG:new t("hfG",{type:"float",label:"HF Gain",defaultValue:0,minValue:-15,maxValue:15,units:"dB"}),gate:new t("gate",{type:"float",label:"Gate Thr",defaultValue:-55,minValue:-80,maxValue:-20,units:"dB"}),thr:new t("thr",{type:"float",label:"Comp Thr",defaultValue:-18,minValue:-40,maxValue:0,units:"dB"}),ratio:new t("ratio",{type:"float",label:"Ratio",defaultValue:4,minValue:1,maxValue:10,units:":1"}),makeup:new t("makeup",{type:"float",label:"Makeup",defaultValue:0,minValue:0,maxValue:18,units:"dB"})}}_initialize(){super._initialize(),this._env=0,this._gateEnv=0,this._gateGain=1,this._z1L=new Float32Array(6),this._z2L=new Float32Array(6),this._z1R=new Float32Array(6),this._z2R=new Float32Array(6),this._coefs=new Float32Array(30),this._meterGr=0,this._meterGate=0,this._meterLevel=0,this._blocks=0}_process(h,m,_,d){let x=_[0],v=d[0];if(!v||v.length===0)return;let F=this._parameterInterpolators,u=D=>F[D].values[h],k=a.sampleRate||48e3,A=i(u("hpf"),20,400),V=i(u("lpf"),2e3,2e4),B=i(u("lfF"),40,300),f=i(u("lfG"),-15,15),G=i(u("lmF"),150,1500),M=i(u("lmG"),-15,15),C=i(u("lmQ"),.3,4),S=i(u("hmF"),1500,8e3),I=i(u("hmG"),-15,15),W=i(u("hmQ"),.3,4),$=i(u("hfF"),3e3,16e3),Q=i(u("hfG"),-15,15),T=i(u("gate"),-80,-20),q=i(u("thr"),-40,0),j=i(u("ratio"),1,10),de=o(i(u("makeup"),0,18)),y=this._coefs,E=[g(A,k),c(!1,B,f,k),p(G,C,M,k),p(S,W,I,k),c(!0,$,Q,k),l(V,k)];for(let D=0;D<6;D++){let te=E[D];y[D*5]=te[0],y[D*5+1]=te[1],y[D*5+2]=te[2],y[D*5+3]=te[3],y[D*5+4]=te[4]}let P=this._z1L,L=this._z2L,R=this._z1R,O=this._z2R,le=Math.exp(-1/(.01*k)),Ge=Math.exp(-1/(.12*k)),Te=Math.exp(-1/(.002*k)),ze=Math.exp(-1/(.12*k)),De=1-Math.exp(-1/(.04*k)),We=1-Math.exp(-1/(.003*k)),he=!!(x&&x.length>0),be=he?x[0]:null,Ee=he&&x.length>1?x[1]:be,Me=v[0],ie=v.length>1?v[1]:null,Z=this._env,ee=this._gateEnv,K=this._gateGain,N=0,z=0,ue=0;for(let D=h;D<m;D++){let te=be?be[D]:0,Je=Ee?Ee[D]:te,Xe=Number.isFinite(te)?te:0,Ze=Number.isFinite(Je)?Je:0,X=Math.max(Math.abs(Xe),Math.abs(Ze));Z=X>Z?X+(Z-X)*le:X+(Z-X)*Ge,ee=X>ee?X+(ee-X)*Te:X+(ee-X)*ze;let et=20*Math.log10(ee+1e-9),$e=et<T?(T-et)*2.2:0;$e>z&&(z=$e);let tt=o(-$e);K+=(tt-K)*(tt<K?We:De);let Fe=20*Math.log10(Z*K+1e-9)-q,fe=0;if(Fe>3)fe=Fe*(1-1/j);else if(Fe>-3){let H=Fe+3;fe=(1-1/j)*(H*H/12)}fe>N&&(N=fe);let at=o(-fe)*K*de,we=Xe;for(let H=0;H<6;H++){let J=H*5,pe=y[J]*we+P[H];P[H]=y[J+1]*we-y[J+3]*pe+L[H],L[H]=y[J+2]*we-y[J+4]*pe,we=pe}let xe=Ze;for(let H=0;H<6;H++){let J=H*5,pe=y[J]*xe+R[H];R[H]=y[J+1]*xe-y[J+3]*pe+O[H],O[H]=y[J+2]*xe-y[J+4]*pe,xe=pe}let ae=we*at,re=xe*at;ae>1.6?ae=1.6+Math.tanh(ae-1.6)*.1:ae<-1.6&&(ae=-1.6-Math.tanh(-ae-1.6)*.1),re>1.6?re=1.6+Math.tanh(re-1.6)*.1:re<-1.6&&(re=-1.6-Math.tanh(-re-1.6)*.1),Me[D]=Number.isFinite(ae)?ae:0,ie&&(ie[D]=Number.isFinite(re)?re:0);let rt=Math.max(Math.abs(ae),Math.abs(re));rt>ue&&(ue=rt)}if(this._env=Z,this._gateEnv=ee,this._gateGain=K,this._meterGr=this._meterGr*.72+N*.28,this._meterGate=this._meterGate*.72+Math.min(30,z)*.28,this._meterLevel=this._meterLevel*.7+Math.min(1,ue)*.3,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{gr:this._meterGr,gate:this._meterGate,level:this._meterLevel}})}catch{}}}}return r.PocketProdConsoleEstripProcessor||(r.PocketProdConsoleEstripProcessor=b,a.registerProcessor(e,b)),b},Re=class extends ot{static async addModules(a,r){await super.addModules(a,r),await ne(a.audioWorklet,ga,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={gr:0,gate:0,level:0},this.port.addEventListener("message",r=>{let s=r.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},Ye=class extends nt{constructor(a,r){super(a,r),Object.assign(this._descriptor,St)}async createAudioNode(){await Re.addModules(this.audioContext,this.moduleId);let a=new Re(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},s={};try{let[S,I]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=S||{},s=I||{}}catch(S){console.warn("Console E-Strip GUI could not read parameters",S)}let t=new Map;for(let S of Object.values(r)){if(!S||typeof S!="object")continue;let I=typeof S.id=="string"&&S.id?S.id:"";I&&t.set(I,{...S,id:I})}let n=S=>{let I=s[S]?.value;return Number.isFinite(I)?I:t.get(S)?.defaultValue??0};me("pp-console-gui-css",`
      .pp-console-root .pp-wgk-kicker { color:#a9a296; }
      .pp-console-root .pp-wgk-title { font-size:21px; letter-spacing:0.06em; }
      .pp-console-readout { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:2px 8px; min-width:0; padding:6px 9px; border-radius:8px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, rgba(18,16,14,0.95), rgba(6,5,4,0.98)); box-shadow:inset 0 2px 6px rgba(0,0,0,0.65); font-family:"JetBrains Mono",ui-monospace,monospace; }
      .pp-console-readout-main { flex:1 1 150px; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:8px; font-weight:700; color:#fef3c7; }
      .pp-console-readout-right { flex:none; white-space:nowrap; font-size:8px; font-weight:700; color:#fbbf24; }
      .pp-console-scope { padding:6px; border-radius:12px; border:1px solid rgba(255,255,255,0.09); background:linear-gradient(180deg, #1d1b18, #0b0a08); box-shadow:inset 0 2px 6px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.07); }
      .pp-console-canvas { display:block; width:100%; height:auto; border-radius:8px; border:1px solid rgba(245,158,11,0.18); background:radial-gradient(120% 120% at 50% 0%, rgba(64,46,16,0.72), rgba(11,8,4,0.97)); }
      .pp-console-root .pp-wgk-knob-label { color:#c8c1b4; }
      .pp-console-root .pp-wgk-section { color:#b7ae9e; }
      .pp-console-root .pp-wgk-knob-value { color:#fde68a; }
      .pp-console-strip-group { display:flex; flex-direction:column; gap:5px; min-width:0; }
    `);let i=_t({title:"Console E-Strip",subtitle:"BRITISH CHANNEL STRIP",tagline:"Classic console layout with colour-coded red, blue, green and black caps across filters, 4-band EQ and VCA dynamics.",variant:"console",accent:ua,brand:"PocketProd \xB7 Mix Console",presetId:St.identifier,presets:[{name:"Vocal Clarity",values:{hpf:110,lpf:16e3,lfF:100,lfG:-3,lmF:350,lmG:-2,lmQ:1.2,hmF:3e3,hmG:3,hmQ:1,hfF:9500,hfG:4,gate:-50,thr:-22,ratio:3.5,makeup:4}},{name:"Punchy Drums",values:{hpf:60,lpf:19e3,lfF:80,lfG:3,lmF:400,lmG:-3,lmQ:1.4,hmF:3500,hmG:2,hmQ:1,hfF:8500,hfG:3,gate:-58,thr:-16,ratio:5,makeup:5}},{name:"Warm Bass",values:{hpf:35,lpf:6e3,lfF:70,lfG:2,lmF:250,lmG:1,lmQ:1,hmF:1200,hmG:-2,hmQ:1,hfF:4e3,hfG:-2,gate:-60,thr:-24,ratio:4,makeup:6}},{name:"Gentle Bus",values:{hpf:30,lpf:18e3,lfF:100,lfG:.5,lmF:600,lmG:.5,lmQ:.8,hmF:3200,hmG:.5,hmQ:.8,hfF:8e3,hfG:.5,gate:-70,thr:-12,ratio:2,makeup:2}},{name:"Broadcast",values:{hpf:90,lpf:15e3,lfF:120,lfG:-2,lmF:500,lmG:-1.5,lmQ:1.1,hmF:2800,hmG:2.5,hmQ:1.2,hfF:7500,hfG:2,gate:-45,thr:-28,ratio:6,makeup:7}},{name:"Rock Snare",values:{hpf:70,lpf:18e3,lfF:100,lfG:4,lmF:240,lmG:-4,lmQ:1.5,hmF:3800,hmG:4,hmQ:1.3,hfF:9500,hfG:3,gate:-52,thr:-18,ratio:5,makeup:6}},{name:"Lead Vocal Pop",values:{hpf:95,lpf:17e3,lfF:150,lfG:-2,lmF:380,lmG:-3,lmQ:1.4,hmF:2600,hmG:2,hmQ:1,hfF:10500,hfG:4.5,gate:-48,thr:-24,ratio:4,makeup:5}},{name:"Acoustic Glue",values:{hpf:55,lpf:16500,lfF:90,lfG:2,lmF:300,lmG:-2.5,lmQ:1.2,hmF:4200,hmG:2,hmQ:1.1,hfF:9e3,hfG:3,gate:-62,thr:-15,ratio:3,makeup:3}},{name:"Mix Bus Glue",values:{hpf:30,lpf:19e3,lfF:80,lfG:1,lmF:450,lmG:-.5,lmQ:.9,hmF:2500,hmG:.5,hmQ:.9,hfF:8e3,hfG:1,gate:-75,thr:-10,ratio:2,makeup:2}}]}),o=i.root;o.classList.add("pp-console-root"),o.style.minWidth="0";let p=document.createElement("div");p.className="pp-console-readout";let c=document.createElement("span");c.className="pp-console-readout-main";let g=document.createElement("span");g.className="pp-console-readout-right",p.append(c,g),i.body.appendChild(p);let l=document.createElement("div");l.className="pp-console-scope";let b=document.createElement("canvas");b.width=520,b.height=160,b.className="pp-console-canvas",b.setAttribute("aria-label","Console E-Strip EQ response curve"),l.appendChild(b),i.body.appendChild(l);let w=S=>S>=1e3?`${(S/1e3).toFixed(S>=1e4?1:2).replace(/\.?0+$/,"")} kHz`:`${Math.round(S)} Hz`,h=S=>`${S>=0?"+":""}${S.toFixed(1)} dB`,m=S=>`${S.toFixed(1)} dB`,_=S=>S.toFixed(2),d=S=>`${S.toFixed(1)}:1`,x={red:{cap:"red",accent:"#ff7a7a"},blue:{cap:"blue",accent:"#60a5fa"},green:{cap:"green",accent:"#4ade80"},black:{cap:"black",accent:"#cbd5e1"}},v=new Map,F=(S,I,W,$)=>{let Q=document.createElement("div");Q.className="pp-console-strip-group",Q.appendChild(Mt(S));let T=Et(W,{narrowCols:W===3?2:W,gap:"8px 6px"});for(let[q,j,de,y]of I){let E=t.get(q);if(!E)continue;let P=x[j]||x.black,L=Ft(a,E,n(q),{size:$,cap:P.cap,accent:P.accent,format:de,label:y});v.set(q,L),T.appendChild(L.el)}Q.appendChild(T),i.body.appendChild(Q)};F("Filters",[["hpf","blue",w,"HPF"],["lpf","blue",w,"LPF"]],2,76),F("LF \xB7 Red",[["lfF","red",w,"LF Freq"],["lfG","red",h,"LF Gain"]],2,76),F("LMF \xB7 Green",[["lmF","green",w,"LMF Freq"],["lmG","green",h,"LMF Gain"],["lmQ","green",_,"LMF Q"]],3,68),F("HMF \xB7 Blue",[["hmF","blue",w,"HMF Freq"],["hmG","blue",h,"HMF Gain"],["hmQ","blue",_,"HMF Q"]],3,68),F("HF \xB7 Black",[["hfF","black",w,"HF Freq"],["hfG","black",h,"HF Gain"]],2,76),F("VCA Dynamics",[["thr","red",m,"Comp Thr"],["ratio","blue",d,"Ratio"],["makeup","green",h,"Makeup"],["gate","black",m,"Gate Thr"]],2,76);let u=(S,I)=>{let W=v.get(S);return W&&Number.isFinite(W.getValue())?W.getValue():n(S)||I},k=0,A=0,V=()=>{c.textContent=`E-STRIP \xB7 HPF ${w(u("hpf",80))} \xB7 LPF ${w(u("lpf",18e3))}`,c.title="Console channel strip with filters, 4-band EQ and VCA Compressor/Gate",g.textContent=`GR -${k.toFixed(1)} dB \xB7 GATE -${A.toFixed(1)} dB`};V();let B=S=>{let I=S&&S.detail&&S.detail.data;if(!I||!I.id)return;let W=t.get(I.id);if(!W)return;let $=Number(I.value);if(!Number.isFinite($))return;I.normalized&&($=W.minValue+$*(W.maxValue-W.minValue));let Q=v.get(I.id);Q&&Q.setFromCode($),V()};a.addEventListener("wam-automation",B);let f=b.getContext("2d"),G=0,M=!0,C=()=>{if(!M)return;let S=typeof a.getMeterState=="function"?a.getMeterState():{gr:0,gate:0,level:0},I=Math.max(0,Math.min(24,Number.isFinite(S.gr)?S.gr:0)),W=Math.max(0,Math.min(30,Number.isFinite(S.gate)?S.gate:0));if(k+=(I-k)*.2,A+=(W-A)*.2,g.textContent=`GR -${k.toFixed(1)} dB \xB7 GATE -${A.toFixed(1)} dB`,f){let $=b.width,Q=b.height,T=30,q=20,j=24,de=25,y=$-T-q,E=Q-j-de,P=u("hpf",80),L=u("lpf",18e3),R=u("lfF",100),O=u("lfG",0),le=u("lmF",600),Ge=u("lmG",0),Te=u("lmQ",1),ze=u("hmF",3200),De=u("hmG",0),We=u("hmQ",1),he=u("hfF",8e3),be=u("hfG",0),Ee=N=>{let z=0;return z-=12*Math.log10(1+Math.pow(P/N,2)),z-=12*Math.log10(1+Math.pow(N/L,2)),z+=O/(1+Math.pow(N/R,2)),z+=be*(Math.pow(N/he,2)/(1+Math.pow(N/he,2))),z+=Ge*Math.exp(-Math.pow(Math.log2(N/le)*Te,2)),z+=De*Math.exp(-Math.pow(Math.log2(N/ze)*We,2)),Math.max(-18,Math.min(18,z))},Me=N=>T+Math.log(N/20)/Math.log(1e3)*y,ie=N=>j+E/2-N/18*(E/2);f.clearRect(0,0,$,Q),f.fillStyle="rgba(255,255,255,0.025)",f.fillRect(T,j,y,E),f.strokeStyle="rgba(245,158,11,0.1)",f.lineWidth=1;for(let N of[50,100,1e3,1e4]){let z=Me(N);f.beginPath(),f.moveTo(z,j),f.lineTo(z,j+E),f.stroke()}for(let N of[-12,-6,6,12]){let z=ie(N);f.beginPath(),f.moveTo(T,z),f.lineTo(T+y,z),f.stroke()}f.strokeStyle="rgba(255,255,255,0.24)",f.beginPath(),f.moveTo(T,ie(0)),f.lineTo(T+y,ie(0)),f.stroke();let Z=ie(0);f.beginPath();let ee=!1;for(let N=0;N<=160;N++){let z=20*Math.pow(1e3,N/160),ue=Me(z),D=ie(Ee(z));ee?f.lineTo(ue,D):(f.moveTo(ue,D),ee=!0)}let K=f.createLinearGradient(T,0,T+y,0);K.addColorStop(0,"#22d3ee"),K.addColorStop(.42,"#4ade80"),K.addColorStop(.62,"#fbbf24"),K.addColorStop(1,"#fb7185"),f.save(),f.strokeStyle=K,f.lineWidth=2.4,f.lineJoin="round",f.shadowColor="rgba(245,158,11,0.5)",f.shadowBlur=8,f.stroke(),f.restore(),f.lineTo(T+y,Z),f.lineTo(T,Z),f.closePath(),f.fillStyle="rgba(245,158,11,0.12)",f.fill(),f.font='700 9px "JetBrains Mono", ui-monospace, monospace',f.textBaseline="top",f.fillStyle="#fbbf24",f.textAlign="left",f.fillText("EQ RESPONSE \xB7 20 Hz \u2013 20 kHz",T,6),f.fillStyle="#fef3c7",f.textAlign="right",f.fillText(`HPF ${w(P)} \xB7 LPF ${w(L)}`,$-q,6),f.fillStyle="rgba(253,230,138,0.75)",f.font='700 8px "JetBrains Mono", ui-monospace, monospace',f.textBaseline="bottom",f.textAlign="left",f.fillText("LF \xB7 LMF \xB7 HMF \xB7 HF",T,Q-5),f.textAlign="right",f.fillText("VCA + GATE",$-q,Q-5)}G=requestAnimationFrame(C)};return G=requestAnimationFrame(C),o.disconnectGui=()=>{M=!1,cancelAnimationFrame(G),a.removeEventListener("wam-automation",B)},o}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{Ye as default};
