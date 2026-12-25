var Tt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},ut=Tt,Dt=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),c=Math.min(this._storageCapacity()-s,o),d=o-c;return this._copy(t,0,this.storage,s,c),this._copy(t,c,this.storage,0,d),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),c=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let d=Math.min(this._storageCapacity()-n,c),u=c-d;this._copy(this.storage,n,t,0,d),this._copy(this.storage,0,t,d,u)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,c){for(let d=0;d<c;d++)s[o+d]=t[n+d]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},gt=Dt,Wt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*o;return t.getStorageForCapacity(c,s)}constructor(t,n,s,o,c=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=r.DefaultArrayCapacity:c=Math.max(c,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},zt=Wt;var Ot=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,u)=>{let l=0;switch(d){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=l,this._encodeEventType[d]=u,this._decodeEventType[u]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,u=this._encodeParameterId[d.id],{value:l,normalized:g}=d;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,{currentBar:u,currentBarStarted:l,tempo:g,timeSigNumerator:h,timeSigDenominator:m,playing:b}=d;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,g),n+=8,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,{bytes:u}=d,l=0;for(;l<3;)this._eventBytesView.setUint8(n,u[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:h}=t;c=new TextEncoder().encode(h.instanceId)}else{let{data:h}=t;c=h.bytes}let d=c.length,u=this._eventSizeBytes[s];n=this._writeHeader(u+d,s,o),this._eventBytesView.setUint32(n,d),n+=4;let l=n+d;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,d).set(c),n+=d}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let u=this._decodeParameterId[o];return{type:n,time:s,data:{id:u,value:c,normalized:d}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let g=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:c,tempo:d,timeSigNumerator:u,timeSigDenominator:l,playing:g}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],c=0;for(;c<3;)o[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(o);if(c.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let u={instanceId:new TextDecoder().decode(c)};return{type:n,time:s,data:u}}else return{type:n,time:s,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,c=0;for(;c<n;){let d=t[c],u=this._encode(d),l=u.byteLength,g=0;if(s>=l)l===0?o++:g=this._rb.push(u);else break;s-=g,c++}return c-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(c),n-=s;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},ht=Ot,$t=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},se=$t,Ht=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},Gt=Ht,Ut=e=>{let a=globalThis,r=(c,d)=>d===0?c:c**1.5**-d,i=(c,d)=>d===0?c:c**1.5**d,t=(c,d,u,l=0)=>r(d===0&&u===1?c:(c-d)/(u-d)||0,l),n=(c,d,u,l=0)=>d===0&&u===1?i(c,l):i(c,l)*(u-d)+d,s=(c,d,u)=>c>=d&&c<=u;class o{constructor(d,u={}){let{type:l,label:g,defaultValue:h,minValue:m,maxValue:b,discreteStep:y,exponent:f,choices:k,units:v}=u;l===void 0&&(l="float"),g===void 0&&(g=""),h===void 0&&(h=0),k===void 0&&(k=[]),l==="boolean"||l==="choice"?(y=1,m=0,k.length?b=k.length-1:b=1):(m===void 0&&(m=0),b===void 0&&(b=1),y===void 0&&(y=0),f===void 0&&(f=0),v===void 0&&(v=""));let M=`Param config error | ${d}: `;if(m>=b)throw Error(M.concat("minValue must be less than maxValue"));if(!s(h,m,b))throw Error(M.concat("defaultValue out of range"));if(y%1||y<0)throw Error(M.concat("discreteStep must be a non-negative integer"));if(y>0&&(m%1||b%1||h%1))throw Error(M.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!k.length)throw Error(M.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=g,this.type=l,this.defaultValue=h,this.minValue=m,this.maxValue=b,this.discreteStep=y,this.exponent=f,this.choices=k,this.units=v}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return n(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(a.AudioWorkletProcessor){let c=a.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=o)}return o},qt=Ut,jt=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=s;this._discrete=!!d,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,c=t._tableReferences[s];if(c){let d=c.indexOf(o);d!==-1&&c.splice(d,1),c.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),c=this._tableKey,{id:d}=this.info;if(o!==c){if(t._tables[o]){let u=t._tableReferences[o];u?u.push(d):t._tableReferences[o]=[d]}else{let u=Math.abs(s);u=Math.pow(3-u,u*(u+2));let l=u===1,g=this._N,h=new Float32Array(g+1);if(l)for(let m=0;m<=g;++m)h[m]=m/g;else for(let m=0;m<=g;++m)h[m]=(m/g)**u;t._tables[o]=h,t._tableReferences[o]=[d]}this._removeTableReference(c),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let c=o-s,d=0,u=this._N-this._n;if(this._discrete||!u)d=c;else{if(u<c&&(d=Math.min(c-u,r),o-=d),o>s)if(this._inverted)for(let l=s;l<o;++l){let g=1-this._table[this._N-++this._n];this.values[l]=this._startValue+g*this._deltaValue}else for(let l=s;l<o;++l){let g=this._table[++this._n];this.values[l]=this._startValue+g*this._deltaValue}d>0&&(s=o,o+=d)}d>0&&(this.values.fill(this._endValue,s,o),this._filled+=d),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Kt=jt,Yt=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:c}=t;class d extends r{constructor(l){super();let{groupId:g,moduleId:h,instanceId:m,useSab:b}=l.processorOptions;if(!h)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=g,this.moduleId=h,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!b&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let g=0;for(;g<l.length;)this._eventQueue.push({id:0,event:l[g]}),g++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,g,h){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),b=0;for(;b<m.length;){let{range:y,events:f}=m[b],[k,v]=y,M=0;for(;M<f.length;)this._processEvent(f[M]),M++;this._interpolateParameterValues(k,v),this._process(k,v,l,g,h),b++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let g=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new c(g,256)})}_configureSab(){let g=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(g),this._eventReader.setParameterIds(g)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:g}})}async _onMessage(l){if(l.data.request){let{id:g,request:h,content:m}=l.data,b={id:g,response:h},y=h.split("/"),f=y[0],k=y[1];if(b.content="error",f==="get")if(k==="parameterInfo"){let{parameterIds:v}=m;v.length||(v=Object.keys(this._parameterInfo));let M={},_=0;for(;_<v.length;){let S=v[_];M[S]=this._parameterInfo[S],_++}b.content=M}else if(k==="parameterValues"){let{normalized:v,parameterIds:M}=m;b.content=this._getParameterValues(v,M)}else k==="state"?b.content=this._getState():k==="compensationDelay"&&(b.content=this.getCompensationDelay());else if(f==="set"){if(k==="parameterValues"){let{parameterValues:v}=m;this._setParameterValues(v,!0),delete b.content}else if(k==="state"){let{state:v}=m;this._setState(v),delete b.content}}else if(f==="add"){if(k==="event"){let{event:v}=m;this._eventQueue.push({id:g,event:v}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(f==="remove"){if(k==="events"){let v=this._eventQueue.map(M=>M.id);this.clearEvents(),b.content=v}}else if(f==="connect"){if(k==="events"){let{wamInstanceId:v,output:M}=m;this._connectEvents(v,M),delete b.content}}else if(f==="disconnect"){if(k==="events"){let{wamInstanceId:v,output:M}=m;this._disconnectEvents(v,M),delete b.content}}else if(f==="initialize"){if(k==="processor")this._initialize(),this._initialized=!0,delete b.content;else if(k==="eventSab"){let{mainToAudioEventSab:v,audioToMainEventSab:M}=m;this._audioToMainEventSab=M,this._mainToAudioEventSab=v;let _=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,_),this._eventReader=new s(n,this._mainToAudioEventSab,_),this._eventSabReady=!0,delete b.content}}this.port.postMessage(b)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,g){let h={};(!g||!g.length)&&(g=Object.keys(this._parameterState));let m=0;for(;m<g.length;){let b=g[m],y=this._parameterState[b];h[b]={id:b,value:l?y.normalizedValue:y.value,normalized:l},m++}return h}_setParameterValues(l,g){let h=Object.keys(l),m=0;for(;m<h.length;)this._setParameterValue(l[h[m]],g),m++}_setParameterValue(l,g){let{id:h,value:m,normalized:b}=l,y=this._parameterState[h];if(!y)return;b?y.normalizedValue=m:y.value=m;let f=this._parameterInterpolators[h];g?f.setEndValue(y.value):f.setStartValue(y.value)}_interpolateParameterValues(l,g){let h=Object.keys(this._parameterInterpolators),m=0;for(;m<h.length;)this._parameterInterpolators[h[m]].process(l,g),m++}_connectEvents(l,g){i.connectEvents(this.groupId,this.instanceId,l,g)}_disconnectEvents(l,g){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,g)}_getProcessingSlices(){let l="add/event",{currentTime:g,sampleRate:h}=a,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((v,M)=>v.event.time-M.event.time),this._eventQueueRequiresSort=!1);let b=0;for(;b<this._eventQueue.length;){let{id:v,event:M}=this._eventQueue[b],_=M.time-g,S=_>0?Math.round(_*h):0;if(S<this._samplesPerQuantum)m[S]?m[S].push(M):m[S]=[M],v?this.port.postMessage({id:v,response:l}):this._eventSabReady?this._eventWriter.write(M):this.port.postMessage({event:M}),this._eventQueue.shift(),b=-1;else break;b++}let y=[],f=Object.keys(m);f[0]!=="0"&&(f.unshift("0"),m[0]=[]);let k=f.length-1;for(b=0;b<f.length;){let v=f[b],M=parseInt(v),_=b<k?parseInt(f[b+1]):this._samplesPerQuantum;y.push({range:[M,_],events:m[v]}),b++}return y}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,g,h,m,b){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},Qt=Yt,Te=gt(),De=ht(),mt=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await se(r,gt,a),await se(r,ht,a),await se(r,zt,a),await se(r,Gt,a),await se(r,qt,a),await se(r,Kt,a),await se(r,Qt,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,c)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||c()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=De.getStorageForEventCapacity(Te,n),this._audioToMainEventSab=De.getStorageForEventCapacity(Te,n),this._eventWriter=new De(Te,this._mainToAudioEventSab,s),this._eventReader=new De(Te,this._audioToMainEventSab,s);let o="initialize/eventSab",c=this._generateMessageId();new Promise((d,u)=>{this._pendingResponses[c]=d,this.port.postMessage({id:c,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var z=e=>Math.max(0,Math.min(1,e)),O=(e,a,r)=>e<a?a:e>r?r:e;function ue(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function de(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(i===0&&t===1)return z(n(a));let s=(a-i)/(t-i||1);return z(n(Number.isFinite(s)?s:0))}function We(e,a){let r=z(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=u=>i===0?u:Math.pow(u,Math.pow(1.5,i)),o=t===0&&n===1?s(r):s(r)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=o;return c>0&&(d=t+Math.round((o-t)/c)*c),O(d,t,n)}function bt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-c)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=a.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function tt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Be(e){let a=document.createElement("span");return a.textContent=e,a}var Me=`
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
`,ft={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ke="#FF8800",Mt="#FFB259",$e="#4ADE80";function Ee(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function St(e,a,r,i,t){let n=Ee(e,a,r,i),s=Ee(e,a,r,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Jt(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=ft[e]||ft.obsidian,o=-135+z(t)*270,c=Ee(50,50,39.6,o),d=Ee(50,50,45.2,o),u=[];for(let l=0;l<=12;l++){let g=-135+270*l/12,h=l%2===0,m=Ee(50,50,h?45.5:46.2,g),b=Ee(50,50,h?49:48.2,g);u.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="rgba(210,218,224,${h?.7:.36})" stroke-width="${h?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${ke}"/>
        <stop offset="62%" stop-color="${Mt}"/>
        <stop offset="100%" stop-color="${$e}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${St(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${$e}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${$e}"/>
    </g>
  `,n}var Xt="riffbox-studio",Zt=3,Ge="kv",ze=null;function Pt(){return ze||(ze=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(Xt,Zt);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),ze)}function at(e){return`pluginUserPresets:${e}`}function At(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function Vt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,c=o,d=1;for(;r.has(c);)d+=1,c=`${o}-${d}`;r.add(c);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:c,name:s,createdAt:u,values:At(n.values)})}return a}function Ct(e){return`riffbox:${at(e)}`}function Qe(e){try{let a=window.localStorage.getItem(Ct(e));return a?Vt(JSON.parse(a)):[]}catch{return[]}}function Oe(e,a){try{return window.localStorage.setItem(Ct(e),JSON.stringify(a)),!0}catch{return!1}}async function ea(e){let a=await Pt();return a?new Promise(r=>{try{let i=a.transaction(Ge,"readonly").objectStore(Ge).get(at(e));i.onsuccess=()=>r(Vt(i.result)),i.onerror=()=>r(Qe(e))}catch{r(Qe(e))}}):Qe(e)}async function ta(e,a){let r=await Pt();return r?new Promise(i=>{try{let t=r.transaction(Ge,"readwrite");t.objectStore(Ge).put(JSON.parse(JSON.stringify(a)),at(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Oe(e,a)),t.onabort=()=>i(Oe(e,a))}catch{i(Oe(e,a))}}):Oe(e,a)}var wt=new WeakMap,Ie=null,xt=0;function aa(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Ie;return a&&!a.node?(a.node=e,wt.set(e,a),Ie=null,a):wt.get(e)??null}function rt(e,a){if(!e)return;let r=aa(e);r&&r.addControl(a)}function ra(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:At(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function na(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=ra(r.presets),n=[],s=[],o="__custom",c=!1,d=!1,u="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-prev",g.textContent="\u25C0",g.title="Previous preset",g.setAttribute("aria-label","Previous preset");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-next",h.textContent="\u25B6",h.title="Next preset",h.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let b=document.createElement("select");b.className="pp-wgk-preset-select",b.setAttribute("aria-label","Preset"),b.title="Choose a factory or user preset",m.appendChild(b);let y=document.createElement("button");y.type="button",y.className="pp-wgk-preset-save",y.textContent="+ Save",y.title="Save the current knob positions as a custom preset",y.setAttribute("aria-label","Save current settings as a custom preset"),l.append(g,m,h,y);let f=document.createElement("form");f.className="pp-wgk-preset-form",f.hidden=!0;let k=document.createElement("input");k.type="text",k.className="pp-wgk-preset-input",k.maxLength=32,k.placeholder="Preset name",k.setAttribute("aria-label","New preset name"),k.autocomplete="off",k.spellcheck=!1;let v=document.createElement("button");v.type="submit",v.className="pp-wgk-preset-confirm",v.textContent="Save";let M=document.createElement("button");M.type="button",M.className="pp-wgk-preset-cancel",M.textContent="Cancel",f.append(k,v,M),a.append(l,f);let _=()=>[...t.map((w,x)=>({key:`f:${x}`,kind:"factory",name:w.name,values:w.values})),...n.map(w=>({key:`u:${w.id}`,kind:"user",name:w.name,values:w.values}))],S=()=>{let w=new Set,x=[];for(let A of s)w.has(A.paramId)||(w.add(A.paramId),x.push(A));return x},F=()=>{let w={};for(let x of S()){let A=x.getValue();Number.isFinite(A)&&(w[x.paramId]=A)}return w},I=(w,x)=>Object.prototype.hasOwnProperty.call(w,x.paramId)&&Number.isFinite(w[x.paramId])?w[x.paramId]:x.defaultValue,R=w=>{let x=S();if(x.length===0)return!1;for(let A of x){let C=A.getValue(),L=I(w.values,A);if(!Number.isFinite(C)||Math.abs(C-L)>Math.max(1e-4,Math.abs(L)*5e-4))return!1}return!0},V=()=>{let w=JSON.stringify([t.map(x=>x.name),n.map(x=>[x.id,x.name])]);if(w!==u){u=w,b.innerHTML="";let x=document.createElement("option");x.value="__custom",x.textContent="Custom",x.disabled=!0,b.appendChild(x);let A=document.createElement("optgroup");A.label="Factory Presets",t.forEach((L,B)=>{let le=document.createElement("option");le.value=`f:${B}`,le.textContent=L.name,A.appendChild(le)}),b.appendChild(A);let C=document.createElement("optgroup");if(C.label="User Saved Presets",n.length===0){let L=document.createElement("option");L.value="__none",L.textContent="No saved presets yet",L.disabled=!0,C.appendChild(L)}else n.forEach(L=>{let B=document.createElement("option");B.value=`u:${L.id}`,B.textContent=L.name,C.appendChild(B)});b.appendChild(C)}b.value=o,b.value!==o&&(b.value="__custom")},N=()=>{if(d||c)return;let x=_().find(A=>R(A));o=x?x.key:"__custom",V()},P=(w,x,A)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:w,presetKind:x,values:{...A}}}))}catch{}},p=w=>{d=!0;try{let x=new Map;for(let A of S())x.set(A.paramId,I(w.values,A));for(let A of s){let C=x.get(A.paramId);if(C!==void 0)try{A.apply(C)}catch{}}}finally{d=!1}o=w.key,V(),P(w.name,w.kind,F())},D=w=>{let x=_();if(x.length===0)return;let A=x.findIndex(B=>B.key===o),C=A<0?w>0?0:x.length-1:(A+w+x.length)%x.length;p(x[C]);let L=b.value;b.value=L};g.addEventListener("click",()=>D(-1)),h.addEventListener("click",()=>D(1)),b.addEventListener("change",()=>{let w=_().find(x=>x.key===b.value);w?p(w):V()});let ge="",j=()=>{let w=_().find(A=>A.key===o),x=`My Preset ${n.length+1}`;w&&w.name.toLowerCase()!=="init"&&(x=`${w.name} Custom`),n.some(A=>A.name.toLowerCase()===x.toLowerCase())&&(x=`My Preset ${n.length+1}`),ge=x,k.value=x,f.hidden=!1,window.setTimeout(()=>{try{k.focus({preventScroll:!0}),k.select()}catch{}},0)},ee=()=>{f.hidden=!0},ve=(w,x)=>{y.textContent=w,y.dataset.state=x?"saved":"error",window.setTimeout(()=>{c||(y.textContent="+ Save",delete y.dataset.state)},1300)},he=async()=>{let w=k.value.trim().slice(0,32)||ge||`My Preset ${n.length+1}`,x=F(),A=n.find(B=>B.name.toLowerCase()===w.toLowerCase()),C="";if(A)A.values=x,A.createdAt=Date.now(),C=`u:${A.id}`;else{xt+=1;let B=`p${Date.now().toString(36)}${xt.toString(36)}`;n.push({id:B,name:w,values:x,createdAt:Date.now()}),C=`u:${B}`}let L=await ta(i,n);c||(ee(),o=C,V(),ve(L?"Saved":"Save failed",L),P(w,"user",x))};y.addEventListener("click",()=>{if(!f.hidden){ee();return}j()}),M.addEventListener("click",()=>{ee();try{y.focus({preventScroll:!0})}catch{}}),k.addEventListener("keydown",w=>{w.key==="Escape"&&(w.preventDefault(),ee())}),f.addEventListener("submit",w=>{w.preventDefault(),he()});let te=()=>{window.setTimeout(N,0)};e.addEventListener("pointerup",te),e.addEventListener("keyup",te),e.addEventListener("wheel",()=>window.setTimeout(N,30),{passive:!0});let oe={node:null,element:l,addControl:w=>{s.push(w)}};return Ie=oe,V(),(async()=>{let w=await ea(i);if(c)return;n=w;let x=_();o.startsWith("u:")&&!x.some(A=>A.key===o)&&(o="__custom"),V(),N()})(),{element:l,destroy:()=>{c=!0,Ie===oe&&(Ie=null),e.removeEventListener("pointerup",te),e.removeEventListener("keyup",te)}}}function Ft(e){ue("pp-wgk-base",Me);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${u}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let u=Be(e.subtitle);u.className="pp-wgk-subtitle",r.appendChild(u)}let o=na(a,r,e);a.appendChild(r);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,a.appendChild(c));let d=document.createElement("div");return d.className="pp-wgk-body",a.appendChild(d),{root:a,body:d,header:r,titleEl:t,taglineEl:c,presetBar:o.element}}function nt(e=2,a={}){ue("pp-wgk-base",Me);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function Ue(e){ue("pp-wgk-base",Me);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var Je=0;function ia(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function sa(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function It(e,a,r,i={}){ue("pp-wgk-base",Me),Je+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Je}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||ke,s=i.size||70,o=i.cap||"obsidian",c=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":Mt),d=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${s}px`),u.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let P=Be(d.toUpperCase());P.className="pp-wgk-knob-label",P.title=d,u.appendChild(P)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",d);let g=de(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),h=Jt(o,n,c,Je,g);l.appendChild(h),u.appendChild(l);let m=null;i.showValue!==!1&&(m=Be(""),m.className="pp-wgk-knob-value",u.appendChild(m));let b=h.querySelector(".pp-wgk-knob-arc"),y=h.querySelector(".pp-wgk-knob-arc-glow"),f=h.querySelector(".pp-wgk-knob-pointer"),k=document.createElement("span");k.className="pp-wgk-knob-aura",k.setAttribute("aria-hidden","true"),l.insertBefore(k,h),e&&ga(e,u,l,y,b,n);let v=Number(t.minValue),M=Number(t.maxValue),_=Number(t.defaultValue),S=We(t,de(t,Number.isFinite(r)?r:_)),F=()=>{let P=de(t,S),p=-135+P*270;if(b&&y)if(P>.004){let D=St(50,50,41.5,-135,p);b.setAttribute("d",D),y.setAttribute("d",D),b.style.opacity="1",y.style.opacity="0.7"}else b.setAttribute("d",""),y.setAttribute("d","");f&&f.setAttribute("transform",`rotate(${p.toFixed(2)} 50 50)`),m&&(m.textContent=bt(t,S)),l.setAttribute("aria-valuemin",String(v)),l.setAttribute("aria-valuemax",String(M)),l.setAttribute("aria-valuenow",String(S)),l.setAttribute("aria-valuetext",bt(t,S))},I=(P,p=!1)=>{if(!Number.isFinite(P))return;let D=We(t,de(t,P));if(!p&&Math.abs(D-S)<1e-12){F();return}S=D,F(),p&&(i.onInput?i.onInput(S):tt(e,t.id,S),sa(u,t.id,S))},R=(P,p=!1)=>I(We(t,z(P)),p),V=null;l.addEventListener("pointerdown",P=>{if(!(P.button!==void 0&&P.button!==0)){V={pointerId:P.pointerId,startY:P.clientY,startNorm:de(t,S)};try{l.setPointerCapture(P.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),P.preventDefault()}}),l.addEventListener("pointermove",P=>{if(!V||V.pointerId!==P.pointerId)return;let p=P.shiftKey?480:150;R(V.startNorm+(V.startY-P.clientY)/p,!0)});let N=P=>{!V||P&&V.pointerId!==P.pointerId||(V=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",N),l.addEventListener("pointercancel",N),l.addEventListener("lostpointercapture",N),l.addEventListener("wheel",P=>{P.preventDefault();let p=de(t,S),D=(P.deltaY<0?1:-1)*(P.shiftKey?.008:.025);R(p+D,!0)},{passive:!1}),l.addEventListener("dblclick",()=>I(_,!0)),l.addEventListener("keydown",P=>{let p=de(t,S);if(P.key==="ArrowUp"||P.key==="ArrowRight")p+=P.shiftKey?.1:.02;else if(P.key==="ArrowDown"||P.key==="ArrowLeft")p-=P.shiftKey?.1:.02;else if(P.key==="PageUp")p+=.1;else if(P.key==="PageDown")p-=.1;else if(P.key==="Home")p=0;else if(P.key==="End")p=1;else return;P.preventDefault(),R(p,!0)}),e&&rt(e,{paramId:t.id,getValue:()=>S,apply:P=>I(P,!0),defaultValue:_}),ia(u,t.id,P=>I(P,!1)),F(),{el:u,info:t,getValue:()=>S,setValue:I,setFromCode:P=>{Number.isFinite(P)&&(S=We(t,de(t,P)),F())}}}function it(e,a,r,i={}){ue("pp-wgk-base",Me);let t=i.accent||ke,n=a.length?a:["Off","On"],s=O(Math.round(r),0,n.length-1),o=O(Math.round(i.defaultIndex??r),0,n.length-1),c=document.createElement("div");c.className="pp-wgk-switch",c.style.setProperty("--wgk-accent",t);let d=Be(e.toUpperCase());d.className="pp-wgk-switch-label";let u=document.createElement("button");u.type="button",u.className="pp-wgk-switch-btn",u.setAttribute("role","switch"),u.setAttribute("aria-label",i.ariaLabel||e);let l=document.createElement("span");l.className="pp-wgk-switch-rail";let g=document.createElement("span");g.className="pp-wgk-switch-knob",l.appendChild(g);let h=document.createElement("span");h.className="pp-wgk-switch-text",u.append(l,h),c.append(d,u);let m=()=>{let y=n.length===2?s===1:s>0;u.setAttribute("aria-checked",String(y)),h.textContent=n[s]||"";let f=n.length===2?n[1-s]:n[(s+1)%n.length];u.title=f?`Switch to ${f}`:e};u.addEventListener("click",()=>{s=n.length===2?1-s:(s+1)%n.length,m(),i.onChange&&i.onChange(s)});let b=(y,f=!1)=>{let k=O(Math.round(y),0,n.length-1);if(k===s){m();return}s=k,m(),f&&i.onChange&&i.onChange(s)};if(i.node&&i.paramId){let y=i.paramId;rt(i.node,{paramId:y,getValue:()=>s,apply:f=>{let k=O(Math.round(f),0,n.length-1);b(k,!0),tt(i.node,y,k)},defaultValue:o})}return m(),{el:c,getIndex:()=>s,setIndex:b}}function Lt(e,a,r={}){ue("pp-wgk-base",Me);let i=r.accent||ke,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let s=[],o=O(Math.round(a),0,Math.max(0,e.length-1)),c=O(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),d=()=>{s.forEach((l,g)=>{let h=g===o;l.setAttribute("aria-pressed",String(h)),l.style.borderColor=h?i:"",l.style.background=h?r.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",l.style.color=h?r.variant==="push"?"":"#ffffff":"",l.style.boxShadow=h&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,g)=>{let h=document.createElement("button");h.type="button",h.className="pp-wgk-btn",h.title=l,h.setAttribute("aria-label",l);let m=Be(l);m.style.display="block",m.style.overflow="hidden",m.style.textOverflow="ellipsis",m.style.whiteSpace="nowrap",h.appendChild(m),h.addEventListener("click",()=>{o!==g&&(o=g,d(),r.onChange&&r.onChange(o))}),s.push(h),t.appendChild(h)});let u=(l,g=!1)=>{let h=O(Math.round(l),0,Math.max(0,e.length-1));if(h===o){d();return}o=h,d(),g&&r.onChange&&r.onChange(o)};if(r.node&&r.paramId){let l=r.paramId;rt(r.node,{paramId:l,getValue:()=>o,apply:g=>{let h=O(Math.round(g),0,Math.max(0,e.length-1));u(h,!0),tt(r.node,l,h)},defaultValue:c})}return d(),{el:t,getIndex:()=>o,setIndex:u}}var xe=32,Q=64,kt=new WeakMap;function oa(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function vt(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?O(i,a,r):a}function yt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(xe),wave:new Float32Array(Q),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function la(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function pa(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of s){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of o){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(n=Math.max(n,Math.min(1.5,d)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=vt(t),e.meterPeak=vt(n)}function ca(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?O((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,la(e),pa(e,a);let t=0,n=0,s=0,o=0,c=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let f=e.timeFloat,k=0,v=0;for(let _=0;_<f.length;_++){let S=f[_];k+=S*S;let F=S<0?-S:S;F>v&&(v=F)}t=Math.sqrt(k/Math.max(1,f.length)),n=v;let M=Math.max(1,Math.floor(f.length/Q));for(let _=0;_<Q;_++)r.wave[_]=O(f[Math.min(f.length-1,_*M)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let f=e.timeBytes,k=0,v=0;for(let _=0;_<f.length;_++){let S=(f[_]-128)/128;k+=S*S;let F=S<0?-S:S;F>v&&(v=F)}t=Math.sqrt(k/Math.max(1,f.length)),n=v;let M=Math.max(1,Math.floor(f.length/Q));for(let _=0;_<Q;_++)r.wave[_]=O(((f[Math.min(f.length-1,_*M)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let f=e.freq.length,k=Math.max(2,Math.floor(f*.06)),v=Math.max(k+1,Math.floor(f*.28)),M=Math.max(v+1,Math.floor(f*.82)),_=(S,F)=>{let I=0,R=Math.min(f,F);for(let V=S;V<R;V++)I+=e.freq[V];return R>S?I/(R-S)/255:0};s=_(1,k),o=_(k,v),c=_(v,M);for(let S=0;S<xe;S++){let F=S/xe,I=(S+1)/xe,R=Math.max(1,Math.floor(1+Math.pow(F,1.8)*(f-2))),V=Math.max(R+1,Math.floor(1+Math.pow(I,1.8)*(f-2))),N=0;for(let P=R;P<Math.min(f,V);P++)N=Math.max(N,e.freq[P]);r.spectrum[S]=Math.pow(N/255,.82)}}}catch{}let u=z(Math.max(t*2.8,e.meterLevel));n=z(Math.max(n*1.35,e.meterPeak,u*.82));let l=u>.014||n>.03;if(!d)for(let f=0;f<xe;f++){let k=l?n*Math.pow(1-f/xe,.8)*(.55+.45*Math.sin(a*.004+f*.7)):0;r.spectrum[f]+=(Math.max(0,k)-r.spectrum[f])*.25}let g=O(i*28,.05,.7),h=O(i*6.5,.02,.25);r.level+=(u-r.level)*(u>r.level?g:h),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(z(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(z(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(z(c*1.35)-r.high)*(c>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let b=z(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));r.transient=b,b>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,b*1.15)),e.springVel+=b*6.5),e.kick*=Math.exp(-i*4.8);let y=l?r.level*.55+r.peak*.65:0;return e.springVel+=(y-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=z(Math.max(e.kick,e.spring*.55)),r}function da(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=yt(e);return r.triedAnalyser=!0,r}let a=kt.get(e);return a||(a=yt(e),kt.set(e,a)),a}function _t(e){let a=da(e);return ca(a,oa())}var Fe=[],ua=new WeakMap,Et=new WeakMap,Ze=new WeakMap,Le=0,He=0;function ga(e,a,r,i,t,n){Fe.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),wa()}function ha(e){let a=(e||ke).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Xe(e,a){let[r,i,t]=ha(e);return`rgba(${r},${i},${t},${z(a).toFixed(3)})`}function ma(e,a){if(!e||Et.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(Q),new Float32Array(Q),new Float32Array(Q)],deadFrames:0};a.overlayList.push(n),Et.set(e,n)}function ba(e,a,r,i){let t=Ze.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Ze.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>ma(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function fa(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let c=r/1e3,d=a.level,u=a.peak,l=Math.min(1.4,a.spring),g=z(d*.62+l*.48+u*.18),h=ke;e.trails.pop();let m=new Float32Array(Q);for(let _=0;_<Q;_++){let S=a.wave[_]||0,F=Math.sin(c*2.2+_*.36)*.14+Math.sin(c*3.7+_*.91)*.05;m[_]=S*(.35+u*.9+l*.35)+F*(a.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let b=o*.58,y=o*(.04+Math.min(.14,g*.1+u*.055));for(let _=e.trails.length-1;_>=0;_--){let S=e.trails[_],F=(.1+g*.32)*(1-_*.3);n.beginPath();for(let I=0;I<Q;I++){let R=I/(Q-1)*s,V=b+S[I]*y;I===0?n.moveTo(R,V):n.lineTo(R,V)}n.strokeStyle=Xe(h,F),n.lineWidth=Math.max(.7,(.8+g*1.35)*(1-_*.2)*(s/480)),n.lineJoin="round",n.shadowColor=h,n.shadowBlur=4+u*8+l*5,n.stroke()}let f=xe,k=Math.max(1,s*.0035),v=Math.max(1.2,(s-k*(f-1))/f-k),M=o*(.06+Math.min(.2,g*.15+l*.06));for(let _=0;_<f;_++){let S=a.spectrum[_]||0;!a.active&&S<.01&&(S=.05+.05*Math.max(0,Math.sin(c*2.4+_*.55)));let F=Math.pow(z(S),.85)*(.35+g*.75),I=Math.max(1,F*M),R=_*(v+k),V=n.createLinearGradient(0,o,0,o-I);V.addColorStop(0,Xe(ke,.08+g*.18)),V.addColorStop(.65,Xe($e,.2+g*.3)),V.addColorStop(1,`rgba(74,222,128,${(.16+g*.42).toFixed(3)})`),n.fillStyle=V,n.shadowColor=h,n.shadowBlur=2+u*5,n.fillRect(R,o-I,v,I)}n.restore()}function et(e){Le=0;let a=!1;for(let r=Fe.length-1;r>=0;r--){let i=Fe[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Fe.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&ba(t,i.node,i.accent,e);let n=_t(i.node),s=z(n.level*.52+n.peak*.42+n.kick*.55),o=O(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=O(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}Fe.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=Ze.get(i);if(!t)return;let n=_t(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,fa(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=ua.get(s);if(!o)continue;let c=Number(s.dataset.ppSet||"0");e-c>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",z(n.level*.5+n.kick*.7).toFixed(3))}}),a?(He=0,Le=requestAnimationFrame(et)):(He+=1,He<40&&(Le=requestAnimationFrame(et)))}function wa(){typeof requestAnimationFrame=="function"&&(Le||(He=0,Le=requestAnimationFrame(et)))}var Bt={identifier:"com.riffbox.wam.echotape-boy",name:"PocketProd EchoTape Boy",vendor:"PocketProd.",description:"Stereo and ping-pong tempo-synced tape delay with note divisions, Tape Saturation, Wow/Flutter modulation, Lo-Fi filter switch, Feedback and Mix.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","delay","echo","tape","ping pong","echoboy","wow","flutter"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},xa=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=Math.PI,s=Math.PI*2,o=(l,g,h)=>l<g?g:l>h?h:l,c=[.25,.5,1/3,1,1.5,2,4],d=(l,g,h,m)=>{let b=g-h;for(;b<0;)b+=m;for(;b>=m;)b-=m;let y=Math.floor(b),f=b-y,k=y+1>=m?0:y+1;return l[y]+(l[k]-l[y])*f};class u extends i{constructor(g){super(g),this._blocks=0}_generateWamParameterInfo(){return{bpm:new t("bpm",{type:"float",label:"BPM",defaultValue:120,minValue:40,maxValue:240,units:"BPM"}),division:new t("division",{type:"choice",label:"Division",defaultValue:3,minValue:0,maxValue:6,choices:["1/16","1/8","1/8T","1/4","1/4 D","1/2","1/1"]}),feedback:new t("feedback",{type:"float",label:"Feedback",defaultValue:.42,minValue:0,maxValue:.92,units:""}),saturation:new t("saturation",{type:"float",label:"Tape Sat",defaultValue:.3,minValue:0,maxValue:1,units:""}),wow:new t("wow",{type:"float",label:"Wow",defaultValue:.2,minValue:0,maxValue:1,units:""}),flutter:new t("flutter",{type:"float",label:"Flutter",defaultValue:.15,minValue:0,maxValue:1,units:""}),lofi:new t("lofi",{type:"choice",label:"Lo-Fi Filter",defaultValue:0,minValue:0,maxValue:1,choices:["Hi-Fi","Lo-Fi"]}),pingpong:new t("pingpong",{type:"choice",label:"Routing",defaultValue:1,minValue:0,maxValue:1,choices:["Stereo","Ping-Pong"]}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:.35,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let g=a.sampleRate||48e3,h=Math.ceil(6.2*g)+16;this._size=h,this._bufL=new Float32Array(h),this._bufR=new Float32Array(h),this._writePos=0,this._delaySm=0,this._delayInit=!1,this._wowPhase=0,this._flutterPhase=0,this._tapeLpL=0,this._tapeLpR=0,this._lofiHpInL=0,this._lofiHpOutL=0,this._lofiHpInR=0,this._lofiHpOutR=0,this._lofiLpL=0,this._lofiLpR=0,this._holdL=0,this._holdR=0,this._holdCntL=0,this._holdCntR=0,this._meterLevel=0,this._blocks=0}_process(g,h,m,b){let y=m[0],f=b[0];if(!f||f.length===0)return;let k=this._parameterInterpolators,v=q=>k[q].values[g],M=a.sampleRate||48e3,_=o(v("bpm"),40,240),S=Math.max(0,Math.min(6,Math.round(v("division")))),F=o(v("feedback"),0,.92),I=o(v("saturation"),0,1),R=o(v("wow"),0,1),V=o(v("flutter"),0,1),N=Math.round(v("lofi"))>=1,P=Math.round(v("pingpong"))>=1,p=o(v("mix"),0,1),D=o(60/_*(c[S]||1),.008,6)*M;this._delayInit||(this._delaySm=D,this._delayInit=!0);let ge=1-Math.exp(-1/(.04*M)),j=R*.0045*M,ee=V*7e-4*M,ve=.55,he=7.2,te=1+I*6,oe=1/Math.tanh(te),E=1-Math.exp(-s*(I>.01?6500:17e3)/M),w=Math.exp(-s*280/M),x=1-Math.exp(-s*3200/M),A=!!(y&&y.length>0),C=A?y[0]:null,L=A&&y.length>1?y[1]:C,B=f[0],le=f.length>1?f[1]:null,Re=this._bufL,Ne=this._bufR,ye=this._size,K=this._writePos,J=this._delaySm,X=this._wowPhase,T=this._flutterPhase,W=this._tapeLpL,G=this._tapeLpR,Z=this._lofiHpInL,ae=this._lofiHpOutL,_e=this._lofiHpInR,Se=this._lofiHpOutR,me=this._lofiLpL,be=this._lofiLpR,$=this._holdL,H=this._holdR,U=this._holdCntL,re=this._holdCntR,Pe=0,Ae=q=>{let pe=Math.tanh(q*te)*oe;return q*(1-I)+pe*I*.85};for(let q=g;q<h;q++){let pe=C?C[q]:0,Ve=L?L[q]:pe,Y=Number.isFinite(pe)?pe:0,ce=Number.isFinite(Ve)?Ve:0;J+=(D-J)*ge,X+=ve/M,X>=1&&(X-=1),T+=he/M,T>=1&&(T-=1);let je=Math.sin(s*X)*j,Ce=Math.sin(s*T)*ee,Rt=je+Ce,Nt=Math.sin(s*X+.8)*j*.85+Math.sin(s*T+.9)*ee*.9,ot=d(Re,K,J-Rt,ye),lt=d(Ne,K,J-Nt,ye),fe=Ae(ot),we=Ae(lt);if(W+=E*(fe-W),G+=E*(we-G),fe=W,we=G,N){let ct=w*(ae+fe-Z);Z=fe,ae=ct,me+=x*(ct-me);let dt=w*(Se+we-_e);_e=we,Se=dt,be+=x*(dt-be),U++,U>=4&&(U=0,$=Math.round(me*48)/48),re++,re>=4&&(re=0,H=Math.round(be*48)/48),fe=$,we=H}let Ke,Ye;P?(Ke=(Y+ce)*.5+F*we,Ye=F*fe):(Ke=Y+F*fe,Ye=ce+F*we),Re[K]=Ke,Ne[K]=Ye,K=K+1>=ye?0:K+1;let ne=Y*(1-p)+ot*p,ie=ce*(1-p)+lt*p;ne>1.4?ne=1.4+Math.tanh(ne-1.4)*.1:ne<-1.4&&(ne=-1.4-Math.tanh(-ne-1.4)*.1),ie>1.4?ie=1.4+Math.tanh(ie-1.4)*.1:ie<-1.4&&(ie=-1.4-Math.tanh(-ie-1.4)*.1),B[q]=Number.isFinite(ne)?ne:0,le&&(le[q]=Number.isFinite(ie)?ie:0);let pt=Math.max(Math.abs(ne),Math.abs(ie));pt>Pe&&(Pe=pt)}if(this._writePos=K,this._delaySm=J,this._wowPhase=X,this._flutterPhase=T,this._tapeLpL=W,this._tapeLpR=G,this._lofiHpInL=Z,this._lofiHpOutL=ae,this._lofiHpInR=_e,this._lofiHpOutR=Se,this._lofiLpL=me,this._lofiLpR=be,this._holdL=$,this._holdR=H,this._holdCntL=U,this._holdCntR=re,this._meterLevel=this._meterLevel*.76+Math.min(1,Pe)*.24,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{level:this._meterLevel,delayMs:J/M*1e3}})}catch{}}}}return r.PocketProdEchoTapeBoyProcessor||(r.PocketProdEchoTapeBoyProcessor=u,a.registerProcessor(e,u)),u},qe=class extends mt{static async addModules(a,r){await super.addModules(a,r),await se(a.audioWorklet,xa,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={level:0,delayMs:0},this.port.addEventListener("message",r=>{let i=r.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},st=class extends ut{constructor(a,r){super(a,r),Object.assign(this._descriptor,Bt)}async createAudioNode(){await qe.addModules(this.audioContext,this.moduleId);let a=new qe(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},i={};try{let[E,w]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=E||{},i=w||{}}catch(E){console.warn("EchoTape Boy GUI could not read parameters",E)}let t=new Map;for(let E of Object.values(r)){if(!E||typeof E!="object")continue;let w=typeof E.id=="string"&&E.id?E.id:"";w&&t.set(w,{...E,id:w})}let n=E=>{let w=i[E]?.value;return Number.isFinite(w)?w:t.get(E)?.defaultValue??0},s=(E,w)=>{t.get(E)&&Promise.resolve(a.setParameterValues({[E]:{id:E,value:w,normalized:!1}})).catch(()=>{})},o=E=>Math.max(0,Math.min(1,Number.isFinite(E)?E:0)),c=["1/16","1/8","1/8T","1/4","1/4 D","1/2","1/1"],d=[.25,.5,1/3,1,1.5,2,4],u=Math.max(0,Math.min(6,Math.round(n("division")))),l=Math.max(0,Math.min(1,Math.round(n("lofi")))),g=Math.max(0,Math.min(1,Math.round(n("pingpong")))),h=Ft({title:"EchoTape Boy",subtitle:"BRASS TAPE ECHO",tagline:"Vintage British green and brass tape-echo box with glowing delay time readout.",accent:"#e0b45c",variant:"console",screws:!0,presetId:Bt.identifier,presets:[{name:"1/4 Slap Throw",values:{bpm:120,division:3,feedback:.16,saturation:.25,wow:.1,flutter:.06,lofi:0,pingpong:0,mix:.3}},{name:"Dark Tape Ping-Pong",values:{bpm:120,division:3,feedback:.55,saturation:.6,wow:.42,flutter:.3,lofi:1,pingpong:1,mix:.38}},{name:"Slapback",values:{bpm:120,division:0,feedback:.12,saturation:.2,wow:.08,flutter:.06,lofi:0,pingpong:0,mix:.28}},{name:"Ping-Pong 1/8",values:{bpm:120,division:1,feedback:.45,saturation:.3,wow:.15,flutter:.1,lofi:0,pingpong:1,mix:.38}},{name:"Warm Quarter",values:{bpm:120,division:3,feedback:.38,saturation:.45,wow:.38,flutter:.22,lofi:1,pingpong:1,mix:.35}},{name:"Dub Throw",values:{bpm:120,division:5,feedback:.82,saturation:.65,wow:.5,flutter:.35,lofi:1,pingpong:1,mix:.5}},{name:"Dotted Dream",values:{bpm:120,division:4,feedback:.6,saturation:.55,wow:.65,flutter:.4,lofi:1,pingpong:1,mix:.4}},{name:"Lo-Fi Echo",values:{bpm:110,division:2,feedback:.4,saturation:.7,wow:.55,flutter:.45,lofi:1,pingpong:0,mix:.34}}]}),m=h.root,b=h.body;m.classList.add("pp-etb"),m.style.background="repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, rgba(0,0,0,0.09) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 20% 0%, rgba(184,144,66,0.22), transparent 56%), linear-gradient(160deg, #1a4030 0%, #0b1f17 50%, #143326 100%)",m.style.borderColor="rgba(196,154,70,0.46)",m.style.setProperty("--wgk-ink","#f8efd9"),m.style.setProperty("--wgk-ink-soft","#c9b98d"),m.style.setProperty("--wgk-line","rgba(224,180,92,0.26)"),m.style.setProperty("--wgk-inset","rgba(4,13,9,0.42)"),ue("pp-etb-style",`.pp-etb-brass{height:5px;border-radius:4px;background:linear-gradient(90deg, #8f6b2d, #f0d189 24%, #b58d45 50%, #f5dc9a 76%, #8a662a);box-shadow:inset 0 1px 0 rgba(255,255,255,0.45), 0 1px 3px rgba(0,0,0,0.5);}
.pp-etb-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1.5px solid rgba(196,154,70,0.55);background:#07130d;box-shadow:inset 0 1px 0 rgba(255,255,255,0.1), 0 8px 22px rgba(0,0,0,0.48);}
.pp-etb-canvas{box-shadow:inset 0 0 0 1px rgba(255,222,150,0.12), 0 8px 22px rgba(0,0,0,0.5);}
.pp-etb-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:5px 9px;border-radius:9px;border:1px solid rgba(196,154,70,0.34);background:rgba(4,13,9,0.46);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#e0b45c;letter-spacing:0.08em;text-transform:uppercase;}
.pp-etb-strip span:last-child{color:#9fd3b4;}
@media (max-width:350px){.pp-etb .pp-wgk-title-wrap{flex-basis:100%;}.pp-etb .pp-wgk-subtitle{text-align:left;}}`);let y=document.createElement("div");y.className="pp-etb-brass",b.appendChild(y);let f=document.createElement("div");f.className="pp-etb-strip",f.innerHTML="<span>BRASS TAPE ECHO \xB7 TRUE BYPASS</span><span>STEREO / PING-PONG</span>",b.appendChild(f);let k=document.createElement("canvas");k.width=480,k.height=220,k.className="pp-etb-canvas",k.setAttribute("aria-label","EchoTape Boy vintage tape echo with glowing delay time readout"),b.appendChild(k),b.appendChild(Ue("Delay Division"));let v=Lt(c,u,{accent:"#e0b45c",variant:"key",columns:4,ariaLabel:"Delay note division",node:a,paramId:"division",defaultIndex:Math.round(t.get("division")?.defaultValue??3),onChange:E=>{u=E,s("division",E)}});b.appendChild(v.el),b.appendChild(Ue("Tape & Routing"));let M=nt(2,{gap:"6px 8px"}),_=it("Tape Character",["Hi-Fi","Lo-Fi"],l,{accent:"#e0b45c",ariaLabel:"Lo-Fi filter",node:a,paramId:"lofi",defaultIndex:Math.round(t.get("lofi")?.defaultValue??0),onChange:E=>{l=E,s("lofi",E)}}),S=it("Echo Routing",["Stereo","Ping-Pong"],g,{accent:"#9fd3b4",ariaLabel:"Echo routing",node:a,paramId:"pingpong",defaultIndex:Math.round(t.get("pingpong")?.defaultValue??1),onChange:E=>{g=E,s("pingpong",E)}});M.append(_.el,S.el),b.appendChild(M),t.get("bpm")&&(t.get("bpm").format=E=>`${Math.round(E)} BPM`),t.get("feedback")&&(t.get("feedback").format=E=>`${Math.round(E*100)}%`),t.get("saturation")&&(t.get("saturation").format=E=>`${Math.round(E*100)}%`),t.get("wow")&&(t.get("wow").format=E=>`${Math.round(E*100)}%`),t.get("flutter")&&(t.get("flutter").format=E=>`${Math.round(E*100)}%`),t.get("mix")&&(t.get("mix").format=E=>`${Math.round(E*100)}%`),b.appendChild(Ue("Tape Transport"));let F=nt(3,{gap:"6px 8px",narrowCols:3}),I=new Map,R=[],V=(E,w,x)=>{let A=t.get(E);if(!A)return;let C=It(a,A,n(E),{accent:x,size:54,cap:"cream",label:w,pointerColor:"#203326"});I.set(E,C),R.push({id:E,knob:C}),F.appendChild(C.el)};V("bpm","BPM","#e0b45c"),V("feedback","Feedback","#e0b45c"),V("saturation","Tape Sat","#f0c06a"),V("wow","Wow","#9fd3b4"),V("flutter","Flutter","#9fd3b4"),V("mix","Mix","#f8efd9"),b.appendChild(F);let N=(E,w)=>{let x=I.get(E);return x&&Number.isFinite(x.getValue())?x.getValue():n(E)||w},P=E=>{let w=E&&E.detail&&E.detail.data;if(!w||!w.id)return;let x=t.get(w.id);if(!x)return;let A=Number(w.value);if(Number.isFinite(A)){w.normalized&&(A=x.minValue+A*(x.maxValue-x.minValue));for(let C of R)C.id===w.id&&C.knob.setFromCode(A);w.id==="division"?(u=Math.max(0,Math.min(6,Math.round(A))),v.setIndex(u)):w.id==="lofi"?(l=Math.max(0,Math.min(1,Math.round(A))),_.setIndex(l)):w.id==="pingpong"&&(g=Math.max(0,Math.min(1,Math.round(A))),S.setIndex(g))}};a.addEventListener("wam-automation",P);let p=k.getContext("2d"),D=0,ge=!0,j=0,ee=0,ve=0,he=.12,te=(E,w,x,A)=>{p.save(),p.translate(E,w),p.rotate(A);let C=p.createRadialGradient(-x*.3,-x*.3,2,0,0,x);C.addColorStop(0,"#2b4a3a"),C.addColorStop(.6,"#13281e"),C.addColorStop(1,"#08130d"),p.fillStyle=C,p.beginPath(),p.arc(0,0,x,0,Math.PI*2),p.fill(),p.strokeStyle="#c9a35c",p.lineWidth=1.6,p.beginPath(),p.arc(0,0,x,0,Math.PI*2),p.stroke(),p.fillStyle="#c9a35c",p.beginPath(),p.arc(0,0,x*.42,0,Math.PI*2),p.fill(),p.fillStyle="#1b2f24",p.beginPath(),p.arc(0,0,x*.27,0,Math.PI*2),p.fill(),p.strokeStyle="#e6c47f",p.lineWidth=2.6;for(let L=0;L<3;L++){let B=L*Math.PI*2/3;p.beginPath(),p.moveTo(Math.cos(B)*x*.4,Math.sin(B)*x*.4),p.lineTo(Math.cos(B)*x*.78,Math.sin(B)*x*.78),p.stroke()}p.fillStyle="#f4dc9c",p.beginPath(),p.arc(0,0,x*.12,0,Math.PI*2),p.fill(),p.restore()},oe=()=>{if(!ge)return;j+=.016;let E=Math.max(40,Math.min(240,N("bpm",120))),w=o(N("feedback",.42)),x=o(N("saturation",.3)),A=o(N("wow",.2)),C=o(N("flutter",.15)),L=o(N("mix",.35)),B=typeof a.getMeterState=="function"?a.getMeterState():{level:0,delayMs:0},le=6e4/E*(d[u]||1),Re=Number.isFinite(B.delayMs)&&B.delayMs>1?B.delayMs:le,Ne=o(B.level);he+=(Math.max(Ne,.08+L*.18+Math.sin(j*1.7)*.03)-he)*.16;let ye=.8+A*2.6;ee+=.016*(2.4+Math.sin(j*ye)*A*.9+Math.sin(j*7.5)*C*.35),ve+=.016*(2.4+Math.sin(j*ye+.7)*A*.8-Math.sin(j*7.5)*C*.35);let K=k.width,J=k.height;if(!p){D=requestAnimationFrame(oe);return}p.clearRect(0,0,K,J);let X=p.createLinearGradient(0,0,0,J);X.addColorStop(0,"#132c20"),X.addColorStop(.48,"#07130d"),X.addColorStop(1,"#0d2118"),p.fillStyle=X,p.fillRect(0,0,K,J);let T=16,W=20,G=258,Z=144;p.fillStyle="rgba(3,10,7,0.9)",p.roundRect?(p.beginPath(),p.roundRect(T,W,G,Z,10),p.fill()):p.fillRect(T,W,G,Z);let ae=p.createLinearGradient(T,W,T+G,W+Z);ae.addColorStop(0,"#d9b96f"),ae.addColorStop(.35,"#7d5d29"),ae.addColorStop(.65,"#e7c982"),ae.addColorStop(1,"#6d5124"),p.strokeStyle=ae,p.lineWidth=2,p.roundRect?(p.beginPath(),p.roundRect(T,W,G,Z,10),p.stroke()):p.strokeRect(T,W,G,Z);let _e=`${Math.round(Re)} ms`;p.save(),p.font='800 38px "JetBrains Mono", ui-monospace, monospace',p.textAlign="center",p.textBaseline="middle";let Se=.9+Math.sin(j*23)*.025;p.shadowColor="rgba(255,178,56,0.95)",p.shadowBlur=18,p.fillStyle=`rgba(255,207,112,${Se})`;let me=T+G/2,be=W+66;p.fillText(_e,me,be),p.shadowBlur=0,p.fillStyle="#fff4d6",p.font='700 37px "JetBrains Mono", ui-monospace, monospace',p.fillText(_e,me,be-.6),p.restore(),p.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',p.textAlign="left",p.textBaseline="top",p.fillStyle="rgba(224,180,92,0.82)",p.fillText("DELAY TIME",T+12,W+10),p.textAlign="right",p.fillStyle="#e0b45c",p.fillText("ECHO TAPE",T+G-12,W+10),p.textAlign="left",p.textBaseline="bottom",p.fillStyle="rgba(159,211,180,0.88)",p.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',p.fillText(`${c[u]} \xB7 ${Math.round(E)} BPM`,T+12,W+Z-12),p.textAlign="right",p.fillStyle="rgba(224,180,92,0.85)",p.fillText(l===0?"HI-FI":"LO-FI",T+G-12,W+Z-12),p.strokeStyle="rgba(224,180,92,0.2)",p.lineWidth=1;for(let Y=1;Y<8;Y++){let ce=T+12+(G-24)*(Y/8);p.beginPath(),p.moveTo(ce,W+100),p.lineTo(ce,W+108),p.stroke()}let $=290,H=20,U=174,re=144;p.fillStyle="rgba(4,14,10,0.72)",p.roundRect?(p.beginPath(),p.roundRect($,H,U,re,10),p.fill()):p.fillRect($,H,U,re),p.strokeStyle="rgba(196,154,70,0.4)",p.lineWidth=1,p.roundRect?(p.beginPath(),p.roundRect($,H,U,re,10),p.stroke()):p.strokeRect($,H,U,re),p.strokeStyle="rgba(201,163,92,0.65)",p.lineWidth=1.3,p.beginPath(),p.moveTo($+42,H+66),p.lineTo($+U-42,H+66),p.stroke(),te($+42,H+56,21,ee),te($+U-42,H+56,21,ve);let Pe=j*(E/120)*.7%1,Ae=5;for(let Y=0;Y<Ae;Y++){let ce=$+18+(Y+Pe)/Ae*(U-36),je=Math.pow(w+.05,Y*.9)*(.42+L*.58),Ce=Math.max(.08,Math.min(1,je));p.save(),p.shadowColor="rgba(255,178,56,0.85)",p.shadowBlur=8*Ce,p.fillStyle=`rgba(255,191,84,${Ce})`,p.beginPath(),p.arc(ce,H+106,3.2+Ce*2.2,0,Math.PI*2),p.fill(),p.restore()}p.font='700 7.5px "JetBrains Mono", ui-monospace, monospace',p.textAlign="left",p.textBaseline="top",p.fillStyle="rgba(224,180,92,0.82)",p.fillText("TAPE PATH",$+10,H+8),p.textAlign="right",p.fillStyle="rgba(159,211,180,0.85)",p.fillText(g===0?"STEREO":"PING-PONG",$+U-10,H+8);let q=$+10,pe=U-20,Ve=H+126;p.fillStyle="rgba(224,180,92,0.16)",p.fillRect(q,Ve,pe,5),p.save(),p.shadowColor="rgba(255,178,56,0.8)",p.shadowBlur=7,p.fillStyle="#e0b45c",p.fillRect(q,Ve,pe*he,5),p.restore(),p.strokeStyle="rgba(196,154,70,0.42)",p.lineWidth=1,p.beginPath(),p.moveTo(16,176),p.lineTo(K-16,176),p.stroke(),p.font='700 8px "JetBrains Mono", ui-monospace, monospace',p.textAlign="left",p.textBaseline="top",p.fillStyle="rgba(201,185,141,0.88)",p.fillText(`WOW ${Math.round(A*100)}% \xB7 FLUTTER ${Math.round(C*100)}% \xB7 SAT ${Math.round(x*100)}%`,16,184),p.textAlign="right",p.fillStyle="rgba(224,180,92,0.9)",p.fillText(`FEEDBACK ${Math.round(w*100)}% \xB7 MIX ${Math.round(L*100)}%`,K-16,184),p.textBaseline="bottom",p.textAlign="left",p.fillStyle="rgba(159,211,180,0.72)",p.fillText("VINTAGE GREEN / BRASS TAPE ECHO",16,J-8),D=requestAnimationFrame(oe)};return D=requestAnimationFrame(oe),m.disconnectGui=()=>{ge=!1,cancelAnimationFrame(D),a.removeEventListener("wam-automation",P)},m}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{st as default};
