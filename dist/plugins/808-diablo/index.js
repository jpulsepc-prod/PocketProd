var It=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},nt=It,Nt=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let i=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(i)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if((i+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,i),t.length),d=Math.min(this._storageCapacity()-i,o),u=o-d;return this._copy(t,0,this.storage,i,d),this._copy(t,d,this.storage,0,u),Atomics.store(this.write_ptr,0,(i+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if(i===n)return 0;let o=!Number.isInteger(t),d=Math.min(this._availableRead(n,i),o?t.length:t);if(o){let u=Math.min(this._storageCapacity()-n,d),g=d-u;this._copy(this.storage,n,t,0,u),this._copy(this.storage,0,t,u,g)}return Atomics.store(this.read_ptr,0,(n+d)%this._storageCapacity()),d}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let i=t-n-1;return n>=t&&(i+=this._storageCapacity()),i}_storageCapacity(){return this._capacity}_copy(t,n,i,o,d){for(let u=0;u<d;u++)i[o+u]=t[n+u]}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=r)}return r},st=Nt,Lt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,i,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!i.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let d=n*o;return t.getStorageForCapacity(d,i)}constructor(t,n,i,o,d=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=i,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,d===void 0?d=r.DefaultArrayCapacity:d=Math.max(d,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let i=!0;return this._rb.push(t)!=this._arrayLength&&(i=!1),i}read(t,n){if(t.length!==this._arrayLength)return!1;let i=this._rb.availableRead;if(i<this._arrayLength)return!1;n&&i>this._arrayLength&&this._rb.pop(i-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=r)}return r},Rt=Lt;var Tt=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,i=void 0){i===void 0?i=r.DefaultExtraBytesPerEvent:i=Math.max(i,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+i)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,i,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((u,g)=>{let p=0;switch(u){case"wam-automation":p=r.WamAutomationEventBytes;break;case"wam-transport":p=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":p=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":p=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[u]=p,this._encodeEventType[u]=g,this._decodeEventType[g]=u}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(i),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,i){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(i)?i:-1),o+=8,o}_encode(t){let n=0,{type:i,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let d=this._eventSizeBytes[i];n=this._writeHeader(d,i,o);let{data:u}=t,g=this._encodeParameterId[u.id],{value:p,normalized:h}=u;this._eventBytesView.setUint16(n,g),n+=2,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-transport":{let d=this._eventSizeBytes[i];n=this._writeHeader(d,i,o);let{data:u}=t,{currentBar:g,currentBarStarted:p,tempo:h,timeSigNumerator:b,timeSigDenominator:f,playing:m}=u;this._eventBytesView.setUint32(n,g),n+=4,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setFloat64(n,h),n+=8,this._eventBytesView.setUint8(n,b),n+=1,this._eventBytesView.setUint8(n,f),n+=1,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let d=this._eventSizeBytes[i];n=this._writeHeader(d,i,o);let{data:u}=t,{bytes:g}=u,p=0;for(;p<3;)this._eventBytesView.setUint8(n,g[p]),n+=1,p++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let d=null;if(t.type==="wam-info"){let{data:b}=t;d=new TextEncoder().encode(b.instanceId)}else{let{data:b}=t;d=b.bytes}let u=d.length,g=this._eventSizeBytes[i];n=this._writeHeader(g+u,i,o),this._eventBytesView.setUint32(n,u),n+=4;let p=n+u;p>this._eventBytesAvailable&&console.error(`Event requires ${p} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,u).set(d),n+=u}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let i=this._eventBytesView.getFloat64(t);switch(i===-1&&(i=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let d=this._eventBytesView.getFloat64(t);t+=8;let u=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let g=this._decodeParameterId[o];return{type:n,time:i,data:{id:g,value:d,normalized:u}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let d=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getUint8(t);t+=1;let p=this._eventBytesView.getUint8(t);t+=1;let h=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:i,data:{currentBar:o,currentBarStarted:d,tempo:u,timeSigNumerator:g,timeSigDenominator:p,playing:h}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],d=0;for(;d<3;)o[d]=this._eventBytesView.getUint8(t),t+=1,d++;return{type:n,time:i,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let d=new Uint8Array(o);if(d.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let g={instanceId:new TextDecoder().decode(d)};return{type:n,time:i,data:g}}else return{type:n,time:i,data:{bytes:d}}}default:break}return!1}write(...t){let n=t.length,i=this._rb.availableWrite,o=0,d=0;for(;d<n;){let u=t[d],g=this._encode(u),p=g.byteLength,h=0;if(i>=p)p===0?o++:h=this._rb.push(g);else break;i-=h,d++}return d-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,i=0;for(;n>0;){i=this._rb.pop(this._eventSizeArray),n-=i;let o=this._eventSizeView.getUint32(0),d=new Uint8Array(this._eventBytes,0,o-4);i=this._rb.pop(d),n-=i;let u=this._decode();u&&t.push(u)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let i=-1;n in this._parameterCodes?i=this._parameterCodes[n]:(i=this._generateParameterCode(),this._parameterCodes[n]=i),this._encodeParameterId[n]=i,this._decodeParameterId[i]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=r)}return r},it=Tt,Dt=(e,a,...r)=>{let s=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},he=Dt,Wt=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=r)}return r},zt=Wt,$t=e=>{let a=globalThis,r=(d,u)=>u===0?d:d**1.5**-u,s=(d,u)=>u===0?d:d**1.5**u,t=(d,u,g,p=0)=>r(u===0&&g===1?d:(d-u)/(g-u)||0,p),n=(d,u,g,p=0)=>u===0&&g===1?s(d,p):s(d,p)*(g-u)+u,i=(d,u,g)=>d>=u&&d<=g;class o{constructor(u,g={}){let{type:p,label:h,defaultValue:b,minValue:f,maxValue:m,discreteStep:l,exponent:w,choices:_,units:S}=g;p===void 0&&(p="float"),h===void 0&&(h=""),b===void 0&&(b=0),_===void 0&&(_=[]),p==="boolean"||p==="choice"?(l=1,f=0,_.length?m=_.length-1:m=1):(f===void 0&&(f=0),m===void 0&&(m=1),l===void 0&&(l=0),w===void 0&&(w=0),S===void 0&&(S=""));let F=`Param config error | ${u}: `;if(f>=m)throw Error(F.concat("minValue must be less than maxValue"));if(!i(b,f,m))throw Error(F.concat("defaultValue out of range"));if(l%1||l<0)throw Error(F.concat("discreteStep must be a non-negative integer"));if(l>0&&(f%1||m%1||b%1))throw Error(F.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(p==="choice"&&!_.length)throw Error(F.concat("choice type parameter requires list of strings in choices"));this.id=u,this.label=h,this.type=p,this.defaultValue=b,this.minValue=f,this.maxValue=m,this.discreteStep=l,this.exponent=w,this.choices=_,this.units=S}normalize(u){return t(u,this.minValue,this.maxValue,this.exponent)}denormalize(u){return n(u,this.minValue,this.maxValue,this.exponent)}valueString(u){return this.choices?this.choices[u]:this.units!==""?`${u} ${this.units}`:`${u}`}}if(a.AudioWorkletProcessor){let d=a.webAudioModules.getModuleScope(e);d.WamParameterInfo||(d.WamParameterInfo=o)}return o},Ot=$t,Ht=e=>{let a=globalThis,r=128,s="0_0";class t{static _tables;static _tableReferences;constructor(i,o,d=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=i,this.values=new Float32Array(r),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:u}=i;this._discrete=!!u,this._N=this._discrete?0:o,this._n=0,this._startValue=i.defaultValue,this._endValue=i.defaultValue,this._currentValue=i.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(d),this.setStartValue(this._startValue)}_removeTableReference(i){if(i===s)return;let{id:o}=this.info,d=t._tableReferences[i];if(d){let u=d.indexOf(o);u!==-1&&d.splice(u,1),d.length===0&&(delete t._tables[i],delete t._tableReferences[i])}}setSkew(i){if(this._skew===i||this._discrete)return;if(i<-1||i>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,i].join("_"),d=this._tableKey,{id:u}=this.info;if(o!==d){if(t._tables[o]){let g=t._tableReferences[o];g?g.push(u):t._tableReferences[o]=[u]}else{let g=Math.abs(i);g=Math.pow(3-g,g*(g+2));let p=g===1,h=this._N,b=new Float32Array(h+1);if(p)for(let f=0;f<=h;++f)b[f]=f/h;else for(let f=0;f<=h;++f)b[f]=(f/h)**g;t._tables[o]=b,t._tableReferences[o]=[u]}this._removeTableReference(d),this._skew=i,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(i,o=!0){this._n=this._N,this._startValue=i,this._endValue=i,this._currentValue=i,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(i),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(i){i!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=i,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(i,o){if(this.done)return;let d=o-i,u=0,g=this._N-this._n;if(this._discrete||!g)u=d;else{if(g<d&&(u=Math.min(d-g,r),o-=u),o>i)if(this._inverted)for(let p=i;p<o;++p){let h=1-this._table[this._N-++this._n];this.values[p]=this._startValue+h*this._deltaValue}else for(let p=i;p<o;++p){let h=this._table[++this._n];this.values[p]=this._startValue+h*this._deltaValue}u>0&&(i=o,o+=u)}u>0&&(this.values.fill(this._endValue,i,o),this._filled+=u),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(i){return this._endValue===i&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Gt=Ht,Ut=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:s}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:i,WamParameter:o,WamParameterInterpolator:d}=t;class u extends r{constructor(p){super();let{groupId:h,moduleId:b,instanceId:f,useSab:m}=p.processorOptions;if(!b)throw Error("must provide moduleId argument in processorOptions!");if(!f)throw Error("must provide instanceId argument in processorOptions!");this.groupId=h,this.moduleId=b,this.instanceId=f,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!m&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...p){let h=0;for(;h<p.length;)this._eventQueue.push({id:0,event:p[h]}),h++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...p){s.emitEvents(this,...p)}clearEvents(){this._eventQueue=[]}process(p,h,b){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let f=this._getProcessingSlices(),m=0;for(;m<f.length;){let{range:l,events:w}=f[m],[_,S]=l,F=0;for(;F<w.length;)this._processEvent(w[F]),F++;this._interpolateParameterValues(_,S),this._process(_,S,p,h,b),m++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(p=>{let h=this._parameterInfo[p];this._parameterState[p]=new o(this._parameterInfo[p]),this._parameterInterpolators[p]=new d(h,256)})}_configureSab(){let h=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(h),this._eventReader.setParameterIds(h)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:h}})}async _onMessage(p){if(p.data.request){let{id:h,request:b,content:f}=p.data,m={id:h,response:b},l=b.split("/"),w=l[0],_=l[1];if(m.content="error",w==="get")if(_==="parameterInfo"){let{parameterIds:S}=f;S.length||(S=Object.keys(this._parameterInfo));let F={},y=0;for(;y<S.length;){let E=S[y];F[E]=this._parameterInfo[E],y++}m.content=F}else if(_==="parameterValues"){let{normalized:S,parameterIds:F}=f;m.content=this._getParameterValues(S,F)}else _==="state"?m.content=this._getState():_==="compensationDelay"&&(m.content=this.getCompensationDelay());else if(w==="set"){if(_==="parameterValues"){let{parameterValues:S}=f;this._setParameterValues(S,!0),delete m.content}else if(_==="state"){let{state:S}=f;this._setState(S),delete m.content}}else if(w==="add"){if(_==="event"){let{event:S}=f;this._eventQueue.push({id:h,event:S}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(_==="events"){let S=this._eventQueue.map(F=>F.id);this.clearEvents(),m.content=S}}else if(w==="connect"){if(_==="events"){let{wamInstanceId:S,output:F}=f;this._connectEvents(S,F),delete m.content}}else if(w==="disconnect"){if(_==="events"){let{wamInstanceId:S,output:F}=f;this._disconnectEvents(S,F),delete m.content}}else if(w==="initialize"){if(_==="processor")this._initialize(),this._initialized=!0,delete m.content;else if(_==="eventSab"){let{mainToAudioEventSab:S,audioToMainEventSab:F}=f;this._audioToMainEventSab=F,this._mainToAudioEventSab=S;let y=Object.keys(this._parameterInfo);this._eventWriter=new i(n,this._audioToMainEventSab,y),this._eventReader=new i(n,this._mainToAudioEventSab,y),this._eventSabReady=!0,delete m.content}}this.port.postMessage(m)}else p.data.destroy&&this.destroy()}_onTransport(p){console.error("_onTransport not implemented!")}_onMidi(p){console.error("_onMidi not implemented!")}_onSysex(p){console.error("_onMidi not implemented!")}_onMpe(p){console.error("_onMpe not implemented!")}_onOsc(p){console.error("_onOsc not implemented!")}_setState(p){p.parameterValues&&this._setParameterValues(p.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(p,h){let b={};(!h||!h.length)&&(h=Object.keys(this._parameterState));let f=0;for(;f<h.length;){let m=h[f],l=this._parameterState[m];b[m]={id:m,value:p?l.normalizedValue:l.value,normalized:p},f++}return b}_setParameterValues(p,h){let b=Object.keys(p),f=0;for(;f<b.length;)this._setParameterValue(p[b[f]],h),f++}_setParameterValue(p,h){let{id:b,value:f,normalized:m}=p,l=this._parameterState[b];if(!l)return;m?l.normalizedValue=f:l.value=f;let w=this._parameterInterpolators[b];h?w.setEndValue(l.value):w.setStartValue(l.value)}_interpolateParameterValues(p,h){let b=Object.keys(this._parameterInterpolators),f=0;for(;f<b.length;)this._parameterInterpolators[b[f]].process(p,h),f++}_connectEvents(p,h){s.connectEvents(this.groupId,this.instanceId,p,h)}_disconnectEvents(p,h){if(typeof p>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,p,h)}_getProcessingSlices(){let p="add/event",{currentTime:h,sampleRate:b}=a,f={};this._eventQueueRequiresSort&&(this._eventQueue.sort((S,F)=>S.event.time-F.event.time),this._eventQueueRequiresSort=!1);let m=0;for(;m<this._eventQueue.length;){let{id:S,event:F}=this._eventQueue[m],y=F.time-h,E=y>0?Math.round(y*b):0;if(E<this._samplesPerQuantum)f[E]?f[E].push(F):f[E]=[F],S?this.port.postMessage({id:S,response:p}):this._eventSabReady?this._eventWriter.write(F):this.port.postMessage({event:F}),this._eventQueue.shift(),m=-1;else break;m++}let l=[],w=Object.keys(f);w[0]!=="0"&&(w.unshift("0"),f[0]=[]);let _=w.length-1;for(m=0;m<w.length;){let S=w[m],F=parseInt(S),y=m<_?parseInt(w[m+1]):this._samplesPerQuantum;l.push({range:[F,y],events:f[S]}),m++}return l}_processEvent(p){switch(p.type){case"wam-automation":this._setParameterValue(p.data,!0);break;case"wam-transport":this._onTransport(p.data);break;case"wam-midi":this._onMidi(p.data);break;case"wam-sysex":this._onSysex(p.data);break;case"wam-mpe":this._onMpe(p.data);break;case"wam-osc":this._onOsc(p.data);break;default:break}}_process(p,h,b,f,m){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=u)),u},qt=Ut,Le=st(),Re=it(),ot=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await he(r,st,a),await he(r,it,a),await he(r,Rt,a),await he(r,zt,a),await he(r,Ot,a),await he(r,Gt,a),await he(r,qt,a)}constructor(e,a){let{audioContext:r,groupId:s,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:s,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let s=e[a],t="add/event",n=this._generateMessageId(),i=!1;new Promise((o,d)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{i||d()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(o=>{i=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:s,eventSab:t}=a;if(r){let{id:n,content:i}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(i))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:i}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(i),this._eventReader.setParameterIds(i);return}this._mainToAudioEventSab=Re.getStorageForEventCapacity(Le,n),this._audioToMainEventSab=Re.getStorageForEventCapacity(Le,n),this._eventWriter=new Re(Le,this._mainToAudioEventSab,i),this._eventReader=new Re(Le,this._audioToMainEventSab,i);let o="initialize/eventSab",d=this._generateMessageId();new Promise((u,g)=>{this._pendingResponses[d]=u,this.port.postMessage({id:d,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(u=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(p=>{this._onEvent(p)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var X=e=>Math.max(0,Math.min(1,e)),ne=(e,a,r)=>e<a?a:e>r?r:e;function ye(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function be(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(s===0&&t===1)return X(n(a));let i=(a-s)/(t-s||1);return X(n(Number.isFinite(i)?i:0))}function Te(e,a){let r=X(a),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,i=g=>s===0?g:Math.pow(g,Math.pow(1.5,s)),o=t===0&&n===1?i(r):i(r)*(n-t)+t,d=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,u=o;return d>0&&(u=t+Math.round((o-t)/d)*d),ne(u,t,n)}function lt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let d=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-d)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),i=2;t>=500?i=0:t>=20||n>=100?i=1:t>=1?i=2:i=3;let o=a.toFixed(i);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function bt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Oe(e){let a=document.createElement("span");return a.textContent=e,a}var Be=`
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
`,pt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Pe="#FF8800",ft="#FFB259",ze="#4ADE80";function Se(e,a,r,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function wt(e,a,r,s,t){let n=Se(e,a,r,s),i=Se(e,a,r,t),o=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${i.x.toFixed(2)} ${i.y.toFixed(2)}`}function jt(e,a,r,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let i=pt[e]||pt.obsidian,o=-135+X(t)*270,d=Se(50,50,39.6,o),u=Se(50,50,45.2,o),g=[];for(let p=0;p<=12;p++){let h=-135+270*p/12,b=p%2===0,f=Se(50,50,b?45.5:46.2,h),m=Se(50,50,b?49:48.2,h);g.push(`<line x1="${f.x.toFixed(2)}" y1="${f.y.toFixed(2)}" x2="${m.x.toFixed(2)}" y2="${m.y.toFixed(2)}" stroke="rgba(210,218,224,${b?.7:.36})" stroke-width="${b?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${Pe}"/>
        <stop offset="62%" stop-color="${ft}"/>
        <stop offset="100%" stop-color="${ze}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${g.join("")}</g>
    <path d="${wt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${d.x.toFixed(2)}" y1="${d.y.toFixed(2)}" x2="${u.x.toFixed(2)}" y2="${u.y.toFixed(2)}" stroke="${ze}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${ze}"/>
    </g>
  `,n}var Kt="riffbox-studio",Yt=3,He="kv",De=null;function xt(){return De||(De=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=s=>{a||(a=!0,e(s))};try{let s=indexedDB.open(Kt,Yt);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>r(s.result),s.onerror=()=>r(null),s.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),De)}function Ze(e){return`pluginUserPresets:${e}`}function kt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,s]of Object.entries(e)){let t=Number(s);r&&Number.isFinite(t)&&(a[r]=t)}return a}function vt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,i=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!i)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${s}`,d=o,u=1;for(;r.has(d);)u+=1,d=`${o}-${u}`;r.add(d);let g=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:d,name:i,createdAt:g,values:kt(n.values)})}return a}function yt(e){return`riffbox:${Ze(e)}`}function Ke(e){try{let a=window.localStorage.getItem(yt(e));return a?vt(JSON.parse(a)):[]}catch{return[]}}function We(e,a){try{return window.localStorage.setItem(yt(e),JSON.stringify(a)),!0}catch{return!1}}async function Qt(e){let a=await xt();return a?new Promise(r=>{try{let s=a.transaction(He,"readonly").objectStore(He).get(Ze(e));s.onsuccess=()=>r(vt(s.result)),s.onerror=()=>r(Ke(e))}catch{r(Ke(e))}}):Ke(e)}async function Jt(e,a){let r=await xt();return r?new Promise(s=>{try{let t=r.transaction(He,"readwrite");t.objectStore(He).put(JSON.parse(JSON.stringify(a)),Ze(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(We(e,a)),t.onabort=()=>s(We(e,a))}catch{s(We(e,a))}}):We(e,a)}var ct=new WeakMap,Fe=null,dt=0;function Xt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Fe;return a&&!a.node?(a.node=e,ct.set(e,a),Fe=null,a):ct.get(e)??null}function _t(e,a){if(!e)return;let r=Xt(e);r&&r.addControl(a)}function Zt(e){let a=[],r=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:kt(s.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function ea(e,a,r){let s=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=Zt(r.presets),n=[],i=[],o="__custom",d=!1,u=!1,g="",p=document.createElement("div");p.className="pp-wgk-presetbar",p.setAttribute("role","group"),p.setAttribute("aria-label","Plugin presets");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-prev",h.textContent="\u25C0",h.title="Previous preset",h.setAttribute("aria-label","Previous preset");let b=document.createElement("button");b.type="button",b.className="pp-wgk-preset-arrow pp-wgk-preset-next",b.textContent="\u25B6",b.title="Next preset",b.setAttribute("aria-label","Next preset");let f=document.createElement("span");f.className="pp-wgk-preset-pick";let m=document.createElement("select");m.className="pp-wgk-preset-select",m.setAttribute("aria-label","Preset"),m.title="Choose a factory or user preset",f.appendChild(m);let l=document.createElement("button");l.type="button",l.className="pp-wgk-preset-save",l.textContent="+ Save",l.title="Save the current knob positions as a custom preset",l.setAttribute("aria-label","Save current settings as a custom preset"),p.append(h,f,b,l);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let _=document.createElement("input");_.type="text",_.className="pp-wgk-preset-input",_.maxLength=32,_.placeholder="Preset name",_.setAttribute("aria-label","New preset name"),_.autocomplete="off",_.spellcheck=!1;let S=document.createElement("button");S.type="submit",S.className="pp-wgk-preset-confirm",S.textContent="Save";let F=document.createElement("button");F.type="button",F.className="pp-wgk-preset-cancel",F.textContent="Cancel",w.append(_,S,F),a.append(p,w);let y=()=>[...t.map((k,v)=>({key:`f:${v}`,kind:"factory",name:k.name,values:k.values})),...n.map(k=>({key:`u:${k.id}`,kind:"user",name:k.name,values:k.values}))],E=()=>{let k=new Set,v=[];for(let A of i)k.has(A.paramId)||(k.add(A.paramId),v.push(A));return v},T=()=>{let k={};for(let v of E()){let A=v.getValue();Number.isFinite(A)&&(k[v.paramId]=A)}return k},W=(k,v)=>Object.prototype.hasOwnProperty.call(k,v.paramId)&&Number.isFinite(k[v.paramId])?k[v.paramId]:v.defaultValue,H=k=>{let v=E();if(v.length===0)return!1;for(let A of v){let I=A.getValue(),R=W(k.values,A);if(!Number.isFinite(I)||Math.abs(I-R)>Math.max(1e-4,Math.abs(R)*5e-4))return!1}return!0},c=()=>{let k=JSON.stringify([t.map(v=>v.name),n.map(v=>[v.id,v.name])]);if(k!==g){g=k,m.innerHTML="";let v=document.createElement("option");v.value="__custom",v.textContent="Custom",v.disabled=!0,m.appendChild(v);let A=document.createElement("optgroup");A.label="Factory Presets",t.forEach((R,G)=>{let se=document.createElement("option");se.value=`f:${G}`,se.textContent=R.name,A.appendChild(se)}),m.appendChild(A);let I=document.createElement("optgroup");if(I.label="User Saved Presets",n.length===0){let R=document.createElement("option");R.value="__none",R.textContent="No saved presets yet",R.disabled=!0,I.appendChild(R)}else n.forEach(R=>{let G=document.createElement("option");G.value=`u:${R.id}`,G.textContent=R.name,I.appendChild(G)});m.appendChild(I)}m.value=o,m.value!==o&&(m.value="__custom")},q=()=>{if(u||d)return;let v=y().find(A=>H(A));o=v?v.key:"__custom",c()},P=(k,v,A)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:k,presetKind:v,values:{...A}}}))}catch{}},L=k=>{u=!0;try{let v=new Map;for(let A of E())v.set(A.paramId,W(k.values,A));for(let A of i){let I=v.get(A.paramId);if(I!==void 0)try{A.apply(I)}catch{}}}finally{u=!1}o=k.key,c(),P(k.name,k.kind,T())},Y=k=>{let v=y();if(v.length===0)return;let A=v.findIndex(G=>G.key===o),I=A<0?k>0?0:v.length-1:(A+k+v.length)%v.length;L(v[I]);let R=m.value;m.value=R};h.addEventListener("click",()=>Y(-1)),b.addEventListener("click",()=>Y(1)),m.addEventListener("change",()=>{let k=y().find(v=>v.key===m.value);k?L(k):c()});let de="",fe=()=>{let k=y().find(A=>A.key===o),v=`My Preset ${n.length+1}`;k&&k.name.toLowerCase()!=="init"&&(v=`${k.name} Custom`),n.some(A=>A.name.toLowerCase()===v.toLowerCase())&&(v=`My Preset ${n.length+1}`),de=v,_.value=v,w.hidden=!1,window.setTimeout(()=>{try{_.focus({preventScroll:!0}),_.select()}catch{}},0)},ue=()=>{w.hidden=!0},te=(k,v)=>{l.textContent=k,l.dataset.state=v?"saved":"error",window.setTimeout(()=>{d||(l.textContent="+ Save",delete l.dataset.state)},1300)},x=async()=>{let k=_.value.trim().slice(0,32)||de||`My Preset ${n.length+1}`,v=T(),A=n.find(G=>G.name.toLowerCase()===k.toLowerCase()),I="";if(A)A.values=v,A.createdAt=Date.now(),I=`u:${A.id}`;else{dt+=1;let G=`p${Date.now().toString(36)}${dt.toString(36)}`;n.push({id:G,name:k,values:v,createdAt:Date.now()}),I=`u:${G}`}let R=await Jt(s,n);d||(ue(),o=I,c(),te(R?"Saved":"Save failed",R),P(k,"user",v))};l.addEventListener("click",()=>{if(!w.hidden){ue();return}fe()}),F.addEventListener("click",()=>{ue();try{l.focus({preventScroll:!0})}catch{}}),_.addEventListener("keydown",k=>{k.key==="Escape"&&(k.preventDefault(),ue())}),w.addEventListener("submit",k=>{k.preventDefault(),x()});let N=()=>{window.setTimeout(q,0)};e.addEventListener("pointerup",N),e.addEventListener("keyup",N),e.addEventListener("wheel",()=>window.setTimeout(q,30),{passive:!0});let D={node:null,element:p,addControl:k=>{i.push(k)}};return Fe=D,c(),(async()=>{let k=await Qt(s);if(d)return;n=k;let v=y();o.startsWith("u:")&&!v.some(A=>A.key===o)&&(o="__custom"),c(),q()})(),{element:p,destroy:()=>{d=!0,Fe===D&&(Fe=null),e.removeEventListener("pointerup",N),e.removeEventListener("keyup",N)}}}function Et(e){ye("pp-wgk-base",Be);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let g of["tl","tr","bl","br"]){let p=document.createElement("span");p.className=`pp-wgk-screw pp-wgk-screw--${g}`,a.appendChild(p)}let r=document.createElement("div");r.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let g=document.createElement("span");g.className="pp-wgk-kicker",g.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(g)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let i=document.createElement("span");if(i.textContent=e.title,i.style.minWidth="0",i.style.overflow="hidden",i.style.textOverflow="ellipsis",t.append(n,i),s.appendChild(t),r.appendChild(s),e.subtitle){let g=Oe(e.subtitle);g.className="pp-wgk-subtitle",r.appendChild(g)}let o=ea(a,r,e);a.appendChild(r);let d=null;e.tagline&&(d=document.createElement("div"),d.className="pp-wgk-tagline",d.textContent=e.tagline,a.appendChild(d));let u=document.createElement("div");return u.className="pp-wgk-body",a.appendChild(u),{root:a,body:u,header:r,titleEl:t,taglineEl:d,presetBar:o.element}}function Mt(e=2,a={}){ye("pp-wgk-base",Be);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function St(e){ye("pp-wgk-base",Be);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var Ye=0;function ta(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function aa(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function Pt(e,a,r,s={}){ye("pp-wgk-base",Be),Ye+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Ye}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||Pe,i=s.size||70,o=s.cap||"obsidian",d=s.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":ft),u=t.label||t.id,g=document.createElement("div");if(g.className="pp-wgk-knob",g.style.setProperty("--wgk-knob-size",`${i}px`),g.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let P=Oe(u.toUpperCase());P.className="pp-wgk-knob-label",P.title=u,g.appendChild(P)}let p=document.createElement("div");p.className="pp-wgk-knob-stage",p.tabIndex=0,p.setAttribute("role","slider"),p.setAttribute("aria-label",u);let h=be(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),b=jt(o,n,d,Ye,h);p.appendChild(b),g.appendChild(p);let f=null;s.showValue!==!1&&(f=Oe(""),f.className="pp-wgk-knob-value",g.appendChild(f));let m=b.querySelector(".pp-wgk-knob-arc"),l=b.querySelector(".pp-wgk-knob-arc-glow"),w=b.querySelector(".pp-wgk-knob-pointer"),_=document.createElement("span");_.className="pp-wgk-knob-aura",_.setAttribute("aria-hidden","true"),p.insertBefore(_,b),e&&pa(e,g,p,l,m,n);let S=Number(t.minValue),F=Number(t.maxValue),y=Number(t.defaultValue),E=Te(t,be(t,Number.isFinite(r)?r:y)),T=()=>{let P=be(t,E),L=-135+P*270;if(m&&l)if(P>.004){let Y=wt(50,50,41.5,-135,L);m.setAttribute("d",Y),l.setAttribute("d",Y),m.style.opacity="1",l.style.opacity="0.7"}else m.setAttribute("d",""),l.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${L.toFixed(2)} 50 50)`),f&&(f.textContent=lt(t,E)),p.setAttribute("aria-valuemin",String(S)),p.setAttribute("aria-valuemax",String(F)),p.setAttribute("aria-valuenow",String(E)),p.setAttribute("aria-valuetext",lt(t,E))},W=(P,L=!1)=>{if(!Number.isFinite(P))return;let Y=Te(t,be(t,P));if(!L&&Math.abs(Y-E)<1e-12){T();return}E=Y,T(),L&&(s.onInput?s.onInput(E):bt(e,t.id,E),aa(g,t.id,E))},H=(P,L=!1)=>W(Te(t,X(P)),L),c=null;p.addEventListener("pointerdown",P=>{if(!(P.button!==void 0&&P.button!==0)){c={pointerId:P.pointerId,startY:P.clientY,startNorm:be(t,E)};try{p.setPointerCapture(P.pointerId)}catch{}p.style.cursor="grabbing",p.focus({preventScroll:!0}),P.preventDefault()}}),p.addEventListener("pointermove",P=>{if(!c||c.pointerId!==P.pointerId)return;let L=P.shiftKey?480:150;H(c.startNorm+(c.startY-P.clientY)/L,!0)});let q=P=>{!c||P&&c.pointerId!==P.pointerId||(c=null,p.style.cursor="ns-resize")};return p.addEventListener("pointerup",q),p.addEventListener("pointercancel",q),p.addEventListener("lostpointercapture",q),p.addEventListener("wheel",P=>{P.preventDefault();let L=be(t,E),Y=(P.deltaY<0?1:-1)*(P.shiftKey?.008:.025);H(L+Y,!0)},{passive:!1}),p.addEventListener("dblclick",()=>W(y,!0)),p.addEventListener("keydown",P=>{let L=be(t,E);if(P.key==="ArrowUp"||P.key==="ArrowRight")L+=P.shiftKey?.1:.02;else if(P.key==="ArrowDown"||P.key==="ArrowLeft")L-=P.shiftKey?.1:.02;else if(P.key==="PageUp")L+=.1;else if(P.key==="PageDown")L-=.1;else if(P.key==="Home")L=0;else if(P.key==="End")L=1;else return;P.preventDefault(),H(L,!0)}),e&&_t(e,{paramId:t.id,getValue:()=>E,apply:P=>W(P,!0),defaultValue:y}),ta(g,t.id,P=>W(P,!1)),T(),{el:g,info:t,getValue:()=>E,setValue:W,setFromCode:P=>{Number.isFinite(P)&&(E=Te(t,be(t,P)),T())}}}function At(e,a,r={}){ye("pp-wgk-base",Be);let s=r.accent||Pe,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",s);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let i=[],o=ne(Math.round(a),0,Math.max(0,e.length-1)),d=ne(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),u=()=>{i.forEach((p,h)=>{let b=h===o;p.setAttribute("aria-pressed",String(b)),p.style.borderColor=b?s:"",p.style.background=b?r.variant==="push"?"":`color-mix(in srgb, ${s} 24%, rgba(12,16,22,0.78))`:"",p.style.color=b?r.variant==="push"?"":"#ffffff":"",p.style.boxShadow=b&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${s} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((p,h)=>{let b=document.createElement("button");b.type="button",b.className="pp-wgk-btn",b.title=p,b.setAttribute("aria-label",p);let f=Oe(p);f.style.display="block",f.style.overflow="hidden",f.style.textOverflow="ellipsis",f.style.whiteSpace="nowrap",b.appendChild(f),b.addEventListener("click",()=>{o!==h&&(o=h,u(),r.onChange&&r.onChange(o))}),i.push(b),t.appendChild(b)});let g=(p,h=!1)=>{let b=ne(Math.round(p),0,Math.max(0,e.length-1));if(b===o){u();return}o=b,u(),h&&r.onChange&&r.onChange(o)};if(r.node&&r.paramId){let p=r.paramId;_t(r.node,{paramId:p,getValue:()=>o,apply:h=>{let b=ne(Math.round(h),0,Math.max(0,e.length-1));g(b,!0),bt(r.node,p,b)},defaultValue:d})}return u(),{el:t,getIndex:()=>o,setIndex:g}}var ve=32,ie=64,ut=new WeakMap;function ra(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function gt(e,a=0,r=1){let s=Number(e);return Number.isFinite(s)?ne(s,a,r):a}function ht(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ve),wave:new Float32Array(ie),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function na(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let s=a.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(r=s)}}catch{}if(!r)try{let s=a&&a.context;if(s&&typeof s.createAnalyser=="function"&&typeof a.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function sa(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,s=null;try{r&&typeof r.getMeterState=="function"&&(s=r.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,i=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let d of i){let u=Number(s[d]);Number.isFinite(u)&&u>=0&&(t=Math.max(t,Math.min(1.5,u)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let d of o){let u=Number(s[d]);Number.isFinite(u)&&u>=0&&(n=Math.max(n,Math.min(1.5,u)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=gt(t),e.meterPeak=gt(n)}function ia(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let s=e.lastSample>0?ne((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,na(e),sa(e,a);let t=0,n=0,i=0,o=0,d=0,u=e.analyser;if(u)try{if(e.timeFloat){u.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,_=0,S=0;for(let y=0;y<w.length;y++){let E=w[y];_+=E*E;let T=E<0?-E:E;T>S&&(S=T)}t=Math.sqrt(_/Math.max(1,w.length)),n=S;let F=Math.max(1,Math.floor(w.length/ie));for(let y=0;y<ie;y++)r.wave[y]=ne(w[Math.min(w.length-1,y*F)]||0,-1,1)}else if(e.timeBytes){u.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,_=0,S=0;for(let y=0;y<w.length;y++){let E=(w[y]-128)/128;_+=E*E;let T=E<0?-E:E;T>S&&(S=T)}t=Math.sqrt(_/Math.max(1,w.length)),n=S;let F=Math.max(1,Math.floor(w.length/ie));for(let y=0;y<ie;y++)r.wave[y]=ne(((w[Math.min(w.length-1,y*F)]||128)-128)/128,-1,1)}if(e.freq){u.getByteFrequencyData(e.freq);let w=e.freq.length,_=Math.max(2,Math.floor(w*.06)),S=Math.max(_+1,Math.floor(w*.28)),F=Math.max(S+1,Math.floor(w*.82)),y=(E,T)=>{let W=0,H=Math.min(w,T);for(let c=E;c<H;c++)W+=e.freq[c];return H>E?W/(H-E)/255:0};i=y(1,_),o=y(_,S),d=y(S,F);for(let E=0;E<ve;E++){let T=E/ve,W=(E+1)/ve,H=Math.max(1,Math.floor(1+Math.pow(T,1.8)*(w-2))),c=Math.max(H+1,Math.floor(1+Math.pow(W,1.8)*(w-2))),q=0;for(let P=H;P<Math.min(w,c);P++)q=Math.max(q,e.freq[P]);r.spectrum[E]=Math.pow(q/255,.82)}}}catch{}let g=X(Math.max(t*2.8,e.meterLevel));n=X(Math.max(n*1.35,e.meterPeak,g*.82));let p=g>.014||n>.03;if(!u)for(let w=0;w<ve;w++){let _=p?n*Math.pow(1-w/ve,.8)*(.55+.45*Math.sin(a*.004+w*.7)):0;r.spectrum[w]+=(Math.max(0,_)-r.spectrum[w])*.25}let h=ne(s*28,.05,.7),b=ne(s*6.5,.02,.25);r.level+=(g-r.level)*(g>r.level?h:b),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-s*5.2)),r.bass+=(X(i*1.25)-r.bass)*(i>r.bass?.45:.16),r.mid+=(X(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(X(d*1.35)-r.high)*(d>r.high?.45:.16),r.active=p,r.time=a/1e3,e.slowLevel+=(g-e.slowLevel)*(g>e.slowLevel?.12:.045);let f=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let m=X(Math.max(f*2.2,(n-e.slowLevel*.55)*1.15));r.transient=m,m>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,m*1.15)),e.springVel+=m*6.5),e.kick*=Math.exp(-s*4.8);let l=p?r.level*.55+r.peak*.65:0;return e.springVel+=(l-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=X(Math.max(e.kick,e.spring*.55)),r}function oa(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=ht(e);return r.triedAnalyser=!0,r}let a=ut.get(e);return a||(a=ht(e),ut.set(e,a)),a}function Ge(e){let a=oa(e);return ia(a,ra())}var Ce=[],la=new WeakMap,mt=new WeakMap,Je=new WeakMap,Ve=0,$e=0;function pa(e,a,r,s,t,n){Ce.push({node:e,el:a,stage:r,glowEl:s,arcEl:t,accent:n,deadFrames:0}),ha()}function ca(e){let a=(e||Pe).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function Qe(e,a){let[r,s,t]=ca(e);return`rgba(${r},${s},${t},${X(a).toFixed(3)})`}function da(e,a){if(!e||mt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",r.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(ie),new Float32Array(ie),new Float32Array(ie)],deadFrames:0};a.overlayList.push(n),mt.set(e,n)}function ua(e,a,r,s){let t=Je.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Je.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>da(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function ga(e,a,r){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let i=t.width,o=t.height;n.clearRect(0,0,i,o);let d=r/1e3,u=a.level,g=a.peak,p=Math.min(1.4,a.spring),h=X(u*.62+p*.48+g*.18),b=Pe;e.trails.pop();let f=new Float32Array(ie);for(let y=0;y<ie;y++){let E=a.wave[y]||0,T=Math.sin(d*2.2+y*.36)*.14+Math.sin(d*3.7+y*.91)*.05;f[y]=E*(.35+g*.9+p*.35)+T*(a.active?.25:.55)}e.trails.unshift(f),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let m=o*.58,l=o*(.04+Math.min(.14,h*.1+g*.055));for(let y=e.trails.length-1;y>=0;y--){let E=e.trails[y],T=(.1+h*.32)*(1-y*.3);n.beginPath();for(let W=0;W<ie;W++){let H=W/(ie-1)*i,c=m+E[W]*l;W===0?n.moveTo(H,c):n.lineTo(H,c)}n.strokeStyle=Qe(b,T),n.lineWidth=Math.max(.7,(.8+h*1.35)*(1-y*.2)*(i/480)),n.lineJoin="round",n.shadowColor=b,n.shadowBlur=4+g*8+p*5,n.stroke()}let w=ve,_=Math.max(1,i*.0035),S=Math.max(1.2,(i-_*(w-1))/w-_),F=o*(.06+Math.min(.2,h*.15+p*.06));for(let y=0;y<w;y++){let E=a.spectrum[y]||0;!a.active&&E<.01&&(E=.05+.05*Math.max(0,Math.sin(d*2.4+y*.55)));let T=Math.pow(X(E),.85)*(.35+h*.75),W=Math.max(1,T*F),H=y*(S+_),c=n.createLinearGradient(0,o,0,o-W);c.addColorStop(0,Qe(Pe,.08+h*.18)),c.addColorStop(.65,Qe(ze,.2+h*.3)),c.addColorStop(1,`rgba(74,222,128,${(.16+h*.42).toFixed(3)})`),n.fillStyle=c,n.shadowColor=b,n.shadowBlur=2+g*5,n.fillRect(H,o-W,S,W)}n.restore()}function Xe(e){Ve=0;let a=!1;for(let r=Ce.length-1;r>=0;r--){let s=Ce[r];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&Ce.splice(r,1);continue}s.deadFrames=0,a=!0;let t=s.el.closest(".pp-wgk");t&&ua(t,s.node,s.accent,e);let n=Ge(s.node),i=X(n.level*.52+n.peak*.42+n.kick*.55),o=ne(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",i.toFixed(3)),s.stage.style.setProperty("--wgk-spring",o.toFixed(3)),s.stage.classList.toggle("is-hot",i>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=ne(.28+n.level*.32+o*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${s.accent})`:"")}Ce.forEach(r=>{if(!r.el.isConnected)return;let s=r.el.closest(".pp-wgk");if(!s)return;let t=Je.get(s);if(!t)return;let n=Ge(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let i of t.overlayList)i.overlay.isConnected&&i.canvas.offsetParent!==null&&(a=!0,ga(i,n,e));for(let i of t.meterList){if(!i.isConnected)continue;let o=la.get(i);if(!o)continue;let d=Number(i.dataset.ppSet||"0");e-d>160&&o.set(n.level,Math.max(n.peak,n.kick)),i.style.setProperty("--wgk-pulse",X(n.level*.5+n.kick*.7).toFixed(3))}}),a?($e=0,Ve=requestAnimationFrame(Xe)):($e+=1,$e<40&&(Ve=requestAnimationFrame(Xe)))}function ha(){typeof requestAnimationFrame=="function"&&(Ve||($e=0,Ve=requestAnimationFrame(Xe)))}var Ct="#f43f5e",Ft={identifier:"com.riffbox.wam.808-diablo",name:"PocketProd 808 Diablo",vendor:"PocketProd.",description:"Dual-envelope transient designer with Punch attack boost, Sustain body, selectable Soft/Hard 808 clipper and Sub Boost.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","808","transient","punch","sustain","clipper","sub","diablo"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},ma=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=r,n=Math.PI,i=(u,g,p)=>u<g?g:u>p?p:u,o=u=>u>1?1+Math.tanh(u-1)*.15:u<-1?-1-Math.tanh(-u-1)*.15:u;class d extends s{constructor(g){super(g),this._blocks=0}_generateWamParameterInfo(){return{punch:new t("punch",{type:"float",label:"Punch (Attack)",defaultValue:5,minValue:-6,maxValue:15,units:"dB"}),sustain:new t("sustain",{type:"float",label:"Sustain (Body)",defaultValue:2,minValue:-12,maxValue:12,units:"dB"}),clipMode:new t("clipMode",{type:"choice",label:"808 Clipper",defaultValue:0,minValue:0,maxValue:1,choices:["Soft","Hard"]}),sub:new t("sub",{type:"float",label:"Sub Boost",defaultValue:.25,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let g=a.sampleRate||48e3;this._sr=g,this._envFast=0,this._envSlow=0,this._prevL=0,this._prevR=0,this._subLpL=0,this._subLpR=0,this._meter={fast:0,slow:0,transient:0},this._blocks=0}_process(g,p,h,b){let f=h[0],m=b[0];if(!m||m.length===0)return;let l=this._sr||a.sampleRate||48e3,w=this._parameterInterpolators,_=R=>w[R].values[g],S=i(_("punch"),-6,15),F=i(_("sustain"),-12,12),y=Math.round(_("clipMode"))>=1,E=i(_("sub"),0,1),T=1-Math.exp(-1/(5e-4*l)),W=1-Math.exp(-1/(.026*l)),H=1-Math.exp(-1/(.007*l)),c=1-Math.exp(-1/(.14*l)),q=1-Math.exp(-2*n*95/l),P=!!(f&&f.length>0),L=P?f.length:0,Y=P?f[0]:null,de=P&&L>1?f[1]:Y,fe=m[0],ue=m.length>1?m[1]:null,te=this._envFast,x=this._envSlow,N=this._prevL,D=this._prevR,O=this._subLpL,k=this._subLpR,v=0,A=0,I=1.9;for(let R=g;R<p;R++){let G=Y?Y[R]:0,se=de?de[R]:G,we=Number.isFinite(G)?G:0,le=Number.isFinite(se)?se:0,pe=Math.max(Math.abs(we),Math.abs(le));te+=(pe-te)*(pe>te?T:W),x+=(pe-x)*(pe>x?H:c);let ce=i((te-x)/(te+.05),0,1),me=i(x/(x+.1),0,1);v=ce;let oe=Math.pow(10,(S*ce+F*me)/20),Q=we*oe,J=le*oe,j=.5*(N+Q),U=.5*(D+J),ae,re,M,B;y?(A=j*I,ae=A>1?1:A<-1?-1:A,A=Q*I,re=A>1?1:A<-1?-1:A,A=U*I,M=A>1?1:A<-1?-1:A,A=J*I,B=A>1?1:A<-1?-1:A):(ae=Math.tanh(j*I),re=Math.tanh(Q*I),M=Math.tanh(U*I),B=Math.tanh(J*I)),N=Q,D=J;let V=.5*(ae+re),z=.5*(M+B);O+=q*(V-O),k+=q*(z-k);let Z=o(V+E*.95*O),K=o(z+E*.95*k);fe[R]=Number.isFinite(Z)?Z:0,ue&&(ue[R]=Number.isFinite(K)?K:0)}if(this._envFast=te,this._envSlow=x,this._prevL=N,this._prevR=D,this._subLpL=O,this._subLpR=k,this._meter.fast=te,this._meter.slow=x,this._meter.transient=v,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{fast:te,slow:x,transient:v}})}catch{}}}}if(!r.PocketProd808DiabloProcessor){r.PocketProd808DiabloProcessor=d;try{a.registerProcessor(e,d)}catch(u){console.warn(u)}}return d},Ue=class extends ot{static async addModules(a,r){await super.addModules(a,r),await he(a.audioWorklet,ma,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={fast:0,slow:0,transient:0},this.port.addEventListener("message",r=>{let s=r.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},et=class extends nt{constructor(a,r){super(a,r),Object.assign(this._descriptor,Ft)}async createAudioNode(){await Ue.addModules(this.audioContext,this.moduleId);let a=new Ue(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},s={};try{let[x,N]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=x||{},s=N||{}}catch(x){console.warn("808 Diablo GUI could not read parameters",x)}let t=new Map;for(let x of Object.values(r)){if(!x||typeof x!="object")continue;let N=typeof x.id=="string"&&x.id?x.id:"";N&&t.set(N,{...x,id:N})}let n=x=>{let N=s[x]?.value;return Number.isFinite(N)?N:t.get(x)?.defaultValue??0},i=(x,N)=>{t.get(x)&&Promise.resolve(a.setParameterValues({[x]:{id:x,value:N,normalized:!1}})).catch(()=>{})},o=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0)),d=Math.max(0,Math.min(1,Math.round(n("clipMode")))),u=Et({title:"808 Diablo",subtitle:"TRANSIENT SHAPER",tagline:"Red-hot transient waveform and clip transfer display with glowing clip ceilings.",accent:Ct,variant:"black",screws:!0,presetId:Ft.identifier,presets:[{name:"Trunk Rattle 808",values:{punch:8,sustain:8,clipMode:1,sub:.9}},{name:"Master Soft Clip",values:{punch:3,sustain:1.5,clipMode:0,sub:.1}},{name:"Club 808",values:{punch:4,sustain:6,clipMode:1,sub:.55}},{name:"Tight Punch",values:{punch:9,sustain:-2,clipMode:0,sub:.15}},{name:"Diablo Mode",values:{punch:13,sustain:5,clipMode:1,sub:.85}},{name:"Soft Boom",values:{punch:1,sustain:9,clipMode:0,sub:.7}},{name:"Subtle Glue",values:{punch:2,sustain:1,clipMode:0,sub:.1}},{name:"Hard Knock",values:{punch:11,sustain:-4,clipMode:1,sub:.2}}]}),g=u.root,p=u.body;g.style.background="radial-gradient(120% 90% at 22% 0%, rgba(244,63,94,0.26), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(239,68,68,0.16), transparent 58%), linear-gradient(160deg, #1d0b10 0%, #090507 52%, #16080c 100%)",g.style.borderColor="rgba(244,63,94,0.3)",ye("pp-808-style",`.pp-808-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:3px;border:1px solid #111315;background:#15181A;box-shadow:inset 0 1px 2px rgba(0,0,0,0.6);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-808-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#FFB259;}
.pp-808-tag{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#4ADE80;}
.pp-808-canvas{display:block;width:100%;height:auto;border-radius:3px;border:1px solid #111315;background:#0B0D0E;box-shadow:inset 0 2px 7px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.05);}
.pp-808-mascot{display:block;width:100%;height:auto;border-radius:3px;border:1px solid #111315;background:#0B0D0E;box-shadow:inset 0 2px 7px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.05);}`);let h=document.createElement("div");h.className="pp-808-readout";let b=document.createElement("span");b.className="pp-808-main";let f=document.createElement("span");f.className="pp-808-tag",h.append(b,f),p.appendChild(h);let m=document.createElement("canvas");m.width=480,m.height=250,m.className="pp-808-mascot",m.setAttribute("aria-label","808 Diablo fiery subwoofer demon mascot reacting to Punch and Clip"),p.appendChild(m);let l=m.getContext("2d"),w=document.createElement("canvas");w.width=480,w.height=224,w.className="pp-808-canvas",w.setAttribute("aria-label","808 Diablo transient waveform and clip transfer curve with red ceilings"),p.appendChild(w),p.appendChild(St("808 Clipper"));let _=At(["Soft","Hard"],d,{accent:Ct,variant:"push",columns:2,ariaLabel:"808 clipper mode",node:a,paramId:"clipMode",defaultIndex:Math.round(t.get("clipMode")?.defaultValue??0),onChange:x=>{d=x,i("clipMode",x),W()}});p.appendChild(_.el),t.get("punch")&&(t.get("punch").format=x=>`${x>=0?"+":""}${x.toFixed(1)} dB`),t.get("sustain")&&(t.get("sustain").format=x=>`${x>=0?"+":""}${x.toFixed(1)} dB`),t.get("sub")&&(t.get("sub").format=x=>`${Math.round(x*100)}%`);let S=Mt(3,{gap:"6px 8px",narrowCols:3}),F=new Map,y=[],E=(x,N,D)=>{let O=t.get(x);if(!O)return;let k=Pt(a,O,n(x),{accent:D,size:58,cap:"obsidian",label:N});F.set(x,k),y.push({id:x,knob:k}),S.appendChild(k.el)};E("punch","Punch","#fb7185"),E("sustain","Sustain","#f97316"),E("sub","Sub","#f43f5e"),p.appendChild(S);let T=(x,N)=>{let D=F.get(x);return D&&Number.isFinite(D.getValue())?D.getValue():n(x)||N},W=()=>{let x=T("punch",5),N=T("sustain",2);b.textContent=`808 TRANSIENT ${d===0?"SOFT CLIP":"HARD CLIP"} \xB7 PUNCH ${x>=0?"+":""}${x.toFixed(1)} dB`,f.textContent=`SUSTAIN ${N>=0?"+":""}${N.toFixed(1)} dB \xB7 SUB ${Math.round(o(T("sub",.25))*100)}%`};W();let H=x=>{let N=x&&x.detail&&x.detail.data;if(!N||!N.id)return;let D=t.get(N.id);if(!D)return;let O=Number(N.value);if(Number.isFinite(O)){N.normalized&&(O=D.minValue+O*(D.maxValue-D.minValue));for(let k of y)k.id===N.id&&k.knob.setFromCode(O);N.id==="clipMode"&&(d=Math.max(0,Math.min(1,Math.round(O))),_.setIndex(d)),W()}};a.addEventListener("wam-automation",H);let c=w.getContext("2d"),q=0,P=!0,L=0,Y=.2,de=.2,fe=.1,ue=(x,N,D,O,k)=>{if(!l)return;let v=m.width,A=m.height,I=v*.5;l.clearRect(0,0,v,A);let R=l.createRadialGradient(I,A*.52,12,I,A*.52,v*.6);R.addColorStop(0,`rgba(150,36,24,${.42+D*.25})`),R.addColorStop(.52,"#151012"),R.addColorStop(1,"#0B0D0E"),l.fillStyle=R,l.fillRect(0,0,v,A),l.save(),l.globalCompositeOperation="lighter";for(let M=0;M<26;M++){let B=Math.sin(M*47.3+1.9)*9173.1,V=I+(B-Math.floor(B)-.5)*v*.82,z=A-(L*(18+M*1.3)+M*37)%A,Z=.4+.6*Math.abs(Math.sin(L*3.4+M));l.globalAlpha=(.18+k*.5)*Z,l.fillStyle=M%3===0?"#fde68a":"#fb7185",l.beginPath(),l.arc(V,z,1+M%3,0,Math.PI*2),l.fill()}l.restore(),l.save();let G=x.kick>.08?Math.sin(L*78)*x.kick*2.6:0;l.translate(G,G*.35);let se=Math.sin(L*2.1)*1.6,we={x:I-60,y:78},le={x:I+60,y:78};l.save(),l.globalCompositeOperation="lighter";let pe=.55+k*1.45;for(let[M,B]of[[we,-1],[le,1]]){for(let V=0;V<3;V++){let z=(24+k*50)*(1-V*.2),Z=Math.sin(L*(8.5+V*2.3)+B*1.4+V)*(5+k*7),K=M.x+B*4,ee=M.y-26;l.beginPath(),l.moveTo(K-11*pe,ee+6),l.quadraticCurveTo(K-15+Z*.4,ee-z*.55,K+Z,ee-z),l.quadraticCurveTo(K+15+Z*.5,ee-z*.5,K+11*pe,ee+6),l.closePath(),l.fillStyle=V===0?"rgba(239,68,68,0.62)":V===1?"rgba(251,146,60,0.78)":"rgba(254,240,138,0.9)",l.shadowColor=V===0?"#dc2626":"#fb923c",l.shadowBlur=12+k*16,l.fill()}for(let V=0;V<5;V++){let z=L*(5+V*1.4)+V*2.2+(B>0?4:0),Z=(z*16+k*28)%56;l.globalAlpha=Math.max(0,1-Z/56)*(.35+k*.65),l.fillStyle=V%2?"#fde68a":"#fb923c",l.beginPath(),l.arc(M.x+B*(10+V*3)+Math.sin(z)*6,M.y-34-Z,1.4+V%2,0,Math.PI*2),l.fill()}}l.restore();let ce=17+O*26+x.spring*6;for(let M of[-1,1]){let B=I+M*(70+O*18),V=137+se*.4,z=l.createRadialGradient(B-M*5,V-6,2,B,V,ce*1.35);z.addColorStop(0,`rgba(255,170,170,${.5+O*.3})`),z.addColorStop(.55,"rgba(220,38,38,0.75)"),z.addColorStop(1,"rgba(80,10,18,0.92)"),l.fillStyle=z,l.beginPath(),l.ellipse(B,V,ce,ce*.86,M*.2,0,Math.PI*2),l.fill(),l.strokeStyle="rgba(255,170,170,0.35)",l.lineWidth=1.4,l.stroke(),l.fillStyle="rgba(255,235,235,0.35)",l.beginPath(),l.ellipse(B-M*6,V-8,ce*.25,ce*.16,-.4,0,Math.PI*2),l.fill()}let me=l.createRadialGradient(I-26,92,8,I,122,116);me.addColorStop(0,"#7f1420"),me.addColorStop(.55,"#360a12"),me.addColorStop(1,"#14060a"),l.fillStyle=me,l.beginPath(),l.ellipse(I,123+se*.3,92,80,0,0,Math.PI*2),l.fill(),l.strokeStyle=`rgba(255,90,90,${.3+D*.5})`,l.lineWidth=2,l.stroke();for(let[M,B]of[[we,-1],[le,1]]){let V=l.createLinearGradient(M.x,M.y,M.x+B*24,M.y-44);V.addColorStop(0,"#5c0d16"),V.addColorStop(.6,"#9f1b29"),V.addColorStop(1,"#f97316"),l.fillStyle=V,l.beginPath(),l.moveTo(M.x-B*20,M.y+12),l.quadraticCurveTo(M.x+B*8,M.y-14,M.x+B*26,M.y-38),l.quadraticCurveTo(M.x+B*18,M.y-2,M.x+B*18,M.y+16),l.closePath(),l.fill(),l.strokeStyle="rgba(253,186,116,0.5)",l.lineWidth=1.4,l.stroke()}let oe=o(N*.7+x.level*.45+D*.35+x.spring*.3),Q=10+oe*3;for(let[M,B]of[[I-34,-1],[I+34,1]]){let V=112+Math.sin(L*2.3+B)*1.2,z=l.createRadialGradient(M-2,V-2,1,M,V,Q*2.2);z.addColorStop(0,"#fffbe6"),z.addColorStop(.4,oe>.45?"#fde047":"#fb923c"),z.addColorStop(1,"rgba(220,38,38,0)"),l.save(),l.shadowColor=oe>.45?"#fde047":"#f97316",l.shadowBlur=6+oe*24+x.kick*12,l.fillStyle=z,l.beginPath(),l.ellipse(M,V,Q*2.1,Q*1.5,0,0,Math.PI*2),l.fill(),l.fillStyle="#fff7cc",l.beginPath(),l.ellipse(M,V,Q,Q*.74,B*.22,0,Math.PI*2),l.fill(),l.fillStyle="#2b0308",l.beginPath(),l.ellipse(M+B*1.5,V,Q*.28,Q*.56,0,0,Math.PI*2),l.fill(),l.restore(),l.strokeStyle="#1f0509",l.lineWidth=5,l.lineCap="round",l.beginPath(),l.moveTo(M-B*19,V-17),l.lineTo(M+B*13,V-11),l.stroke()}let J=176+se*.5,j=42+N*5+x.level*5+x.kick*5,U=l.createRadialGradient(I-8,J-10,4,I,J,j);U.addColorStop(0,"#2b2b32"),U.addColorStop(.45,"#121216"),U.addColorStop(.85,"#050507"),U.addColorStop(1,"#2a0a0f"),l.fillStyle=U,l.beginPath(),l.arc(I,J,j,0,Math.PI*2),l.fill(),l.strokeStyle=`rgba(244,63,94,${.55+x.spring*.4})`,l.lineWidth=3,l.shadowColor="#f43f5e",l.shadowBlur=8+x.spring*16,l.stroke(),l.shadowBlur=0;for(let M=1;M<=3;M++){let B=Math.sin(L*(18+M*5)+M)*(.8+x.level*2.4+x.kick*3);l.strokeStyle=`rgba(252,165,165,${.35-M*.07})`,l.lineWidth=1.4,l.beginPath(),l.arc(I,J,j*(.22+M*.2)+B,0,Math.PI*2),l.stroke()}let ae=j*.2+Math.sin(L*22)*(.6+x.kick*2.5),re=l.createRadialGradient(I-3,J-4,1,I,J,ae*1.6);if(re.addColorStop(0,"#fff1f2"),re.addColorStop(.5,"#fb7185"),re.addColorStop(1,"#7f1d1d"),l.fillStyle=re,l.beginPath(),l.arc(I,J,ae,0,Math.PI*2),l.fill(),D>.35){l.save(),l.globalCompositeOperation="lighter";for(let M=0;M<4;M++){let B=L*(1.2+M*.3)+M*1.5;l.strokeStyle=`rgba(255,90,90,${.15+D*.35})`,l.lineWidth=1.6,l.shadowColor="#ef4444",l.shadowBlur=10,l.beginPath(),l.arc(I,126,108+M*5+Math.sin(L*5+M)*2,B,B+.55),l.stroke()}l.restore()}l.restore(),l.font='700 9px "JetBrains Mono", ui-monospace, monospace',l.textBaseline="top",l.textAlign="left",l.fillStyle="#FFB259",l.fillText("808 DIABLO \xB7 SUB DEMON",12,9),l.textAlign="right",l.fillStyle=d===1?"#FF8800":"#4ADE80",l.fillText(`${d===1?"HARD CLIP":"SOFT CLIP"} \xB7 FIRE ${Math.round(k*100)}%`,v-12,9)},te=()=>{if(!P)return;L+=.016;let x=typeof a.getMeterState=="function"?a.getMeterState():{fast:0,slow:0,transient:0},N=Ge(a),D=Math.max(-6,Math.min(15,T("punch",5))),O=Math.max(-12,Math.min(12,T("sustain",2))),k=o(T("sub",.25)),v=L*.62%1,I=Math.exp(-6.5*v)*(.55+(D+6)/21*.35+k*.2),R=Math.exp(-2.2*v)*(.35+(O+12)/24*.3),G=o(Math.max(Number.isFinite(x.fast)?x.fast:0,I)),se=o(Math.max(Number.isFinite(x.slow)?x.slow:0,R)),we=o(Math.max(Number.isFinite(x.transient)?x.transient:0,Math.max(0,1-v*7)*(.5+(D+6)/21*.5)));Y+=(G-Y)*.25,de+=(se-de)*.14,fe+=(we-fe)*.35;let le=o((D+6)/21),pe=o(le*.72+(d===1?.42:.12)+N.spring*.45+N.transient*.35),ce=o((O+12)/24*.55+le*.3+N.level*.42+N.spring*.3),me=o(le*.78+pe*.42+N.peak*.5+N.spring*.42);ue(N,le,pe,ce,me);let oe=w.width,Q=w.height;if(!c){q=requestAnimationFrame(te);return}c.clearRect(0,0,oe,Q);let J=c.createLinearGradient(0,0,0,Q);J.addColorStop(0,"#171A1D"),J.addColorStop(.55,"#0B0D0E"),J.addColorStop(1,"#121517"),c.fillStyle=J,c.fillRect(0,0,oe,Q);let j=28,U=22,ae=278,re=146,M=j+re/2,B=322,V=oe-B-16,z=166,Z=j+z/2,K=.84,ee=1.15,xe=C=>M-C/ee*(re/2-5),Ie=C=>B+(C/ee+1)*.5*V,_e=C=>Z-C/ee*(z/2-6),Vt=Math.max(.35,Math.min(1.18,.4+(D+6)/21*.38+(O+12)/24*.2+k*.18)),tt=C=>{let $=C*Vt;return d===1?Math.max(-K,Math.min(K,$*1.12)):Math.tanh($*1.35)*K*.99};c.fillStyle="rgba(255,255,255,0.018)",c.fillRect(U,j,ae,re),c.strokeStyle="rgba(255,136,0,0.12)",c.lineWidth=1;for(let C=0;C<=4;C++){let $=U+ae*C/4;c.beginPath(),c.moveTo($,j),c.lineTo($,j+re),c.stroke()}c.strokeStyle="rgba(255,255,255,0.2)",c.beginPath(),c.moveTo(U,M),c.lineTo(U+ae,M),c.stroke(),c.fillStyle="rgba(255,255,255,0.018)",c.fillRect(B,j,V,z),c.strokeStyle="rgba(255,136,0,0.1)";for(let C=0;C<=2;C++){let $=B+V*C/2;c.beginPath(),c.moveTo($,j),c.lineTo($,j+z),c.stroke()}for(let C=0;C<=4;C++){let $=j+z*C/4;c.beginPath(),c.moveTo(B,$),c.lineTo(B+V,$),c.stroke()}c.strokeStyle="rgba(255,255,255,0.18)",c.beginPath(),c.moveTo(B,Z),c.lineTo(B+V,Z),c.moveTo(B+V/2,j),c.lineTo(B+V/2,j+z),c.stroke(),c.save(),c.strokeStyle="#FF4D3D",c.lineWidth=2,c.shadowColor="rgba(255,77,61,0.9)",c.shadowBlur=12;for(let C of[1,-1])c.beginPath(),c.moveTo(U,xe(C*K)),c.lineTo(U+ae,xe(C*K)),c.stroke(),c.beginPath(),c.moveTo(B,_e(C*K)),c.lineTo(B+V,_e(C*K)),c.stroke();c.restore(),c.font='700 7px "JetBrains Mono", ui-monospace, monospace',c.fillStyle="#FFB259",c.textAlign="right",c.textBaseline="bottom",c.fillText("CLIP CEILING",U+ae-4,xe(K)-2);let Ae=120,ke=[],Ee=[],at=[];for(let C=0;C<=Ae;C++){let $=C/Ae,ge=($*1.8+L*.55)%1,Me=Math.exp(-5.2*ge),Ne=(Math.sin(ge*Math.PI*2*2.4)*.72+Math.sin(ge*Math.PI*2*5.2+.5)*.2)*Me+Math.sin($*28+L*2)*.04;ke.push(U+$*ae),at.push(Me),Ee.push(tt(Ne))}c.beginPath();for(let C=0;C<=Ae;C++){let $=xe(at[C]*.62);C===0?c.moveTo(ke[C],$):c.lineTo(ke[C],$)}c.strokeStyle="rgba(255,136,0,0.26)",c.lineWidth=1.2,c.stroke(),c.beginPath();for(let C=0;C<=Ae;C++){let $=xe(Ee[C]);C===0?c.moveTo(ke[C],$):c.lineTo(ke[C],$)}c.save(),c.shadowColor="rgba(255,136,0,0.8)",c.shadowBlur=7,c.strokeStyle="#FFB259",c.lineWidth=2.1,c.lineJoin="round",c.stroke(),c.restore(),c.save(),c.strokeStyle="#FF4D3D",c.lineWidth=2.7,c.lineCap="round",c.shadowColor="rgba(255,77,61,0.9)",c.shadowBlur=9;for(let C=1;C<=Ae;C++)(Math.abs(Ee[C-1])>=K*.955||Math.abs(Ee[C])>=K*.955)&&(c.beginPath(),c.moveTo(ke[C-1],xe(Ee[C-1])),c.lineTo(ke[C],xe(Ee[C])),c.stroke());c.restore(),c.strokeStyle="rgba(255,255,255,0.14)",c.setLineDash([4,4]),c.beginPath(),c.moveTo(Ie(-ee),_e(-ee)),c.lineTo(Ie(ee),_e(ee)),c.stroke(),c.setLineDash([]),c.beginPath();for(let C=0;C<=100;C++){let $=C/100*2*ee-ee,ge=tt($);C===0?c.moveTo(Ie($),_e(ge)):c.lineTo(Ie($),_e(ge))}c.save(),c.shadowColor=d===0?"rgba(74,222,128,0.55)":"rgba(255,136,0,0.8)",c.shadowBlur=8,c.strokeStyle=d===0?"#4ADE80":"#FF8800",c.lineWidth=2.2,c.lineJoin="round",c.stroke(),c.restore();let qe=178,Bt=ae-10,ba=12,je=(C,$,ge,Me)=>{c.font='700 7px "JetBrains Mono", ui-monospace, monospace',c.textAlign="left",c.textBaseline="middle",c.fillStyle="#9AA5AE",c.fillText(C,U,Me+3);let Ne=U+52,rt=Bt-52;c.fillStyle="rgba(255,255,255,0.08)",c.fillRect(Ne,Me,rt,6),c.save(),c.shadowColor=ge,c.shadowBlur=6,c.fillStyle=ge,c.fillRect(Ne,Me,rt*o($),6),c.restore()};je("FAST",Y,"#FF8800",qe),je("SLOW",de,"#4ADE80",qe+12),je("TRANS",fe,"#FF4D3D",qe+24),c.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',c.textAlign="left",c.textBaseline="top",c.fillStyle="#FFB259",c.fillText("TRANSIENT WAVEFORM \xB7 808",U,8),c.textAlign="right",c.fillStyle="#9AA5AE",c.fillText(d===0?"SOFT CURVE":"HARD CURVE",B+V,8),c.textAlign="center",c.textBaseline="bottom",c.fillStyle="rgba(154,165,174,0.8)",c.fillText("OUT",B+V/2,Q-6),c.textAlign="left",c.fillStyle="#A7B0B8",c.fillText(`PUNCH ${D>=0?"+":""}${D.toFixed(1)} \xB7 SUSTAIN ${O>=0?"+":""}${O.toFixed(1)}`,U,Q-4),q=requestAnimationFrame(te)};return q=requestAnimationFrame(te),g.disconnectGui=()=>{P=!1,cancelAnimationFrame(q),a.removeEventListener("wam-automation",H)},g}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{et as default};
