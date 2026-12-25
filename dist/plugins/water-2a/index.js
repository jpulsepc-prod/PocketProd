var Ft=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},nt=Ft,It=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let i=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(i)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if((i+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,i),t.length),c=Math.min(this._storageCapacity()-i,o),p=o-c;return this._copy(t,0,this.storage,i,c),this._copy(t,c,this.storage,0,p),Atomics.store(this.write_ptr,0,(i+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if(i===n)return 0;let o=!Number.isInteger(t),c=Math.min(this._availableRead(n,i),o?t.length:t);if(o){let p=Math.min(this._storageCapacity()-n,c),u=c-p;this._copy(this.storage,n,t,0,p),this._copy(this.storage,0,t,p,u)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let i=t-n-1;return n>=t&&(i+=this._storageCapacity()),i}_storageCapacity(){return this._capacity}_copy(t,n,i,o,c){for(let p=0;p<c;p++)i[o+p]=t[n+p]}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=a)}return a},st=It,Rt=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,i,o=void 0){if(o===void 0?o=a.DefaultArrayCapacity:o=Math.max(o,a.DefaultArrayCapacity),!i.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*o;return t.getStorageForCapacity(c,i)}constructor(t,n,i,o,c=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=i,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=a.DefaultArrayCapacity:c=Math.max(c,a.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let i=!0;return this._rb.push(t)!=this._arrayLength&&(i=!1),i}read(t,n){if(t.length!==this._arrayLength)return!1;let i=this._rb.availableRead;if(i<this._arrayLength)return!1;n&&i>this._arrayLength&&this._rb.pop(i-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=a)}return a},Lt=Rt;var Bt=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,i=void 0){i===void 0?i=a.DefaultExtraBytesPerEvent:i=Math.max(i,a.DefaultExtraBytesPerEvent);let o=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+i)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,i,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((p,u)=>{let l=0;switch(p){case"wam-automation":l=a.WamAutomationEventBytes;break;case"wam-transport":l=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[p]=l,this._encodeEventType[p]=u,this._decodeEventType[u]=p}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(i),this._sab=n,o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,i){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(i)?i:-1),o+=8,o}_encode(t){let n=0,{type:i,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[i];n=this._writeHeader(c,i,o);let{data:p}=t,u=this._encodeParameterId[p.id],{value:l,normalized:g}=p;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[i];n=this._writeHeader(c,i,o);let{data:p}=t,{currentBar:u,currentBarStarted:l,tempo:g,timeSigNumerator:b,timeSigDenominator:h,playing:m}=p;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,g),n+=8,this._eventBytesView.setUint8(n,b),n+=1,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[i];n=this._writeHeader(c,i,o);let{data:p}=t,{bytes:u}=p,l=0;for(;l<3;)this._eventBytesView.setUint8(n,u[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:b}=t;c=new TextEncoder().encode(b.instanceId)}else{let{data:b}=t;c=b.bytes}let p=c.length,u=this._eventSizeBytes[i];n=this._writeHeader(u+p,i,o),this._eventBytesView.setUint32(n,p),n+=4;let l=n+p;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,p).set(c),n+=p}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let i=this._eventBytesView.getFloat64(t);switch(i===-1&&(i=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let p=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let u=this._decodeParameterId[o];return{type:n,time:i,data:{id:u,value:c,normalized:p}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let p=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let g=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:i,data:{currentBar:o,currentBarStarted:c,tempo:p,timeSigNumerator:u,timeSigDenominator:l,playing:g}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],c=0;for(;c<3;)o[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:i,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(o);if(c.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let u={instanceId:new TextDecoder().decode(c)};return{type:n,time:i,data:u}}else return{type:n,time:i,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,i=this._rb.availableWrite,o=0,c=0;for(;c<n;){let p=t[c],u=this._encode(p),l=u.byteLength,g=0;if(i>=l)l===0?o++:g=this._rb.push(u);else break;i-=g,c++}return c-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,i=0;for(;n>0;){i=this._rb.pop(this._eventSizeArray),n-=i;let o=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,o-4);i=this._rb.pop(c),n-=i;let p=this._decode();p&&t.push(p)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let i=-1;n in this._parameterCodes?i=this._parameterCodes[n]:(i=this._generateParameterCode(),this._parameterCodes[n]=i),this._encodeParameterId[n]=i,this._decodeParameterId[i]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=a)}return a},it=Bt,Nt=(e,r,...a)=>{let s=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},se=Nt,Tt=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=a)}return a},Dt=Tt,Wt=e=>{let r=globalThis,a=(c,p)=>p===0?c:c**1.5**-p,s=(c,p)=>p===0?c:c**1.5**p,t=(c,p,u,l=0)=>a(p===0&&u===1?c:(c-p)/(u-p)||0,l),n=(c,p,u,l=0)=>p===0&&u===1?s(c,l):s(c,l)*(u-p)+p,i=(c,p,u)=>c>=p&&c<=u;class o{constructor(p,u={}){let{type:l,label:g,defaultValue:b,minValue:h,maxValue:m,discreteStep:S,exponent:f,choices:w,units:v}=u;l===void 0&&(l="float"),g===void 0&&(g=""),b===void 0&&(b=0),w===void 0&&(w=[]),l==="boolean"||l==="choice"?(S=1,h=0,w.length?m=w.length-1:m=1):(h===void 0&&(h=0),m===void 0&&(m=1),S===void 0&&(S=0),f===void 0&&(f=0),v===void 0&&(v=""));let P=`Param config error | ${p}: `;if(h>=m)throw Error(P.concat("minValue must be less than maxValue"));if(!i(b,h,m))throw Error(P.concat("defaultValue out of range"));if(S%1||S<0)throw Error(P.concat("discreteStep must be a non-negative integer"));if(S>0&&(h%1||m%1||b%1))throw Error(P.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!w.length)throw Error(P.concat("choice type parameter requires list of strings in choices"));this.id=p,this.label=g,this.type=l,this.defaultValue=b,this.minValue=h,this.maxValue=m,this.discreteStep=S,this.exponent=f,this.choices=w,this.units=v}normalize(p){return t(p,this.minValue,this.maxValue,this.exponent)}denormalize(p){return n(p,this.minValue,this.maxValue,this.exponent)}valueString(p){return this.choices?this.choices[p]:this.units!==""?`${p} ${this.units}`:`${p}`}}if(r.AudioWorkletProcessor){let c=r.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=o)}return o},zt=Wt,Ot=e=>{let r=globalThis,a=128,s="0_0";class t{static _tables;static _tableReferences;constructor(i,o,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=i,this.values=new Float32Array(a),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:p}=i;this._discrete=!!p,this._N=this._discrete?0:o,this._n=0,this._startValue=i.defaultValue,this._endValue=i.defaultValue,this._currentValue=i.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(i){if(i===s)return;let{id:o}=this.info,c=t._tableReferences[i];if(c){let p=c.indexOf(o);p!==-1&&c.splice(p,1),c.length===0&&(delete t._tables[i],delete t._tableReferences[i])}}setSkew(i){if(this._skew===i||this._discrete)return;if(i<-1||i>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,i].join("_"),c=this._tableKey,{id:p}=this.info;if(o!==c){if(t._tables[o]){let u=t._tableReferences[o];u?u.push(p):t._tableReferences[o]=[p]}else{let u=Math.abs(i);u=Math.pow(3-u,u*(u+2));let l=u===1,g=this._N,b=new Float32Array(g+1);if(l)for(let h=0;h<=g;++h)b[h]=h/g;else for(let h=0;h<=g;++h)b[h]=(h/g)**u;t._tables[o]=b,t._tableReferences[o]=[p]}this._removeTableReference(c),this._skew=i,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(i,o=!0){this._n=this._N,this._startValue=i,this._endValue=i,this._currentValue=i,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(i),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(i){i!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=i,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(i,o){if(this.done)return;let c=o-i,p=0,u=this._N-this._n;if(this._discrete||!u)p=c;else{if(u<c&&(p=Math.min(c-u,a),o-=p),o>i)if(this._inverted)for(let l=i;l<o;++l){let g=1-this._table[this._N-++this._n];this.values[l]=this._startValue+g*this._deltaValue}else for(let l=i;l<o;++l){let g=this._table[++this._n];this.values[l]=this._startValue+g*this._deltaValue}p>0&&(i=o,o+=p)}p>0&&(this.values.fill(this._endValue,i,o),this._filled+=p),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(i){return this._endValue===i&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Gt=Ot,$t=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:s}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:i,WamParameter:o,WamParameterInterpolator:c}=t;class p extends a{constructor(l){super();let{groupId:g,moduleId:b,instanceId:h,useSab:m}=l.processorOptions;if(!b)throw Error("must provide moduleId argument in processorOptions!");if(!h)throw Error("must provide instanceId argument in processorOptions!");this.groupId=g,this.moduleId=b,this.instanceId=h,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!m&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let g=0;for(;g<l.length;)this._eventQueue.push({id:0,event:l[g]}),g++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){s.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,g,b){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let h=this._getProcessingSlices(),m=0;for(;m<h.length;){let{range:S,events:f}=h[m],[w,v]=S,P=0;for(;P<f.length;)this._processEvent(f[P]),P++;this._interpolateParameterValues(w,v),this._process(w,v,l,g,b),m++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let g=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new c(g,256)})}_configureSab(){let g=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(g),this._eventReader.setParameterIds(g)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:g}})}async _onMessage(l){if(l.data.request){let{id:g,request:b,content:h}=l.data,m={id:g,response:b},S=b.split("/"),f=S[0],w=S[1];if(m.content="error",f==="get")if(w==="parameterInfo"){let{parameterIds:v}=h;v.length||(v=Object.keys(this._parameterInfo));let P={},x=0;for(;x<v.length;){let E=v[x];P[E]=this._parameterInfo[E],x++}m.content=P}else if(w==="parameterValues"){let{normalized:v,parameterIds:P}=h;m.content=this._getParameterValues(v,P)}else w==="state"?m.content=this._getState():w==="compensationDelay"&&(m.content=this.getCompensationDelay());else if(f==="set"){if(w==="parameterValues"){let{parameterValues:v}=h;this._setParameterValues(v,!0),delete m.content}else if(w==="state"){let{state:v}=h;this._setState(v),delete m.content}}else if(f==="add"){if(w==="event"){let{event:v}=h;this._eventQueue.push({id:g,event:v}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(f==="remove"){if(w==="events"){let v=this._eventQueue.map(P=>P.id);this.clearEvents(),m.content=v}}else if(f==="connect"){if(w==="events"){let{wamInstanceId:v,output:P}=h;this._connectEvents(v,P),delete m.content}}else if(f==="disconnect"){if(w==="events"){let{wamInstanceId:v,output:P}=h;this._disconnectEvents(v,P),delete m.content}}else if(f==="initialize"){if(w==="processor")this._initialize(),this._initialized=!0,delete m.content;else if(w==="eventSab"){let{mainToAudioEventSab:v,audioToMainEventSab:P}=h;this._audioToMainEventSab=P,this._mainToAudioEventSab=v;let x=Object.keys(this._parameterInfo);this._eventWriter=new i(n,this._audioToMainEventSab,x),this._eventReader=new i(n,this._mainToAudioEventSab,x),this._eventSabReady=!0,delete m.content}}this.port.postMessage(m)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,g){let b={};(!g||!g.length)&&(g=Object.keys(this._parameterState));let h=0;for(;h<g.length;){let m=g[h],S=this._parameterState[m];b[m]={id:m,value:l?S.normalizedValue:S.value,normalized:l},h++}return b}_setParameterValues(l,g){let b=Object.keys(l),h=0;for(;h<b.length;)this._setParameterValue(l[b[h]],g),h++}_setParameterValue(l,g){let{id:b,value:h,normalized:m}=l,S=this._parameterState[b];if(!S)return;m?S.normalizedValue=h:S.value=h;let f=this._parameterInterpolators[b];g?f.setEndValue(S.value):f.setStartValue(S.value)}_interpolateParameterValues(l,g){let b=Object.keys(this._parameterInterpolators),h=0;for(;h<b.length;)this._parameterInterpolators[b[h]].process(l,g),h++}_connectEvents(l,g){s.connectEvents(this.groupId,this.instanceId,l,g)}_disconnectEvents(l,g){if(typeof l>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,l,g)}_getProcessingSlices(){let l="add/event",{currentTime:g,sampleRate:b}=r,h={};this._eventQueueRequiresSort&&(this._eventQueue.sort((v,P)=>v.event.time-P.event.time),this._eventQueueRequiresSort=!1);let m=0;for(;m<this._eventQueue.length;){let{id:v,event:P}=this._eventQueue[m],x=P.time-g,E=x>0?Math.round(x*b):0;if(E<this._samplesPerQuantum)h[E]?h[E].push(P):h[E]=[P],v?this.port.postMessage({id:v,response:l}):this._eventSabReady?this._eventWriter.write(P):this.port.postMessage({event:P}),this._eventQueue.shift(),m=-1;else break;m++}let S=[],f=Object.keys(h);f[0]!=="0"&&(f.unshift("0"),h[0]=[]);let w=f.length-1;for(m=0;m<f.length;){let v=f[m],P=parseInt(v),x=m<w?parseInt(f[m+1]):this._samplesPerQuantum;S.push({range:[P,x],events:h[v]}),m++}return S}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,g,b,h,m){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=p)),p},Ut=$t,Ne=st(),Te=it(),ot=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await se(a,st,r),await se(a,it,r),await se(a,Lt,r),await se(a,Dt,r),await se(a,zt,r),await se(a,Gt,r),await se(a,Ut,r)}constructor(e,r){let{audioContext:a,groupId:s,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:s,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let s=e[r],t="add/event",n=this._generateMessageId(),i=!1;new Promise((o,c)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{i||c()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(o=>{i=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(o=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:s,eventSab:t}=r;if(a){let{id:n,content:i}=r,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(i))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:i}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(i),this._eventReader.setParameterIds(i);return}this._mainToAudioEventSab=Te.getStorageForEventCapacity(Ne,n),this._audioToMainEventSab=Te.getStorageForEventCapacity(Ne,n),this._eventWriter=new Te(Ne,this._mainToAudioEventSab,i),this._eventReader=new Te(Ne,this._audioToMainEventSab,i);let o="initialize/eventSab",c=this._generateMessageId();new Promise((p,u)=>{this._pendingResponses[c]=p,this.port.postMessage({id:c,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(p=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var z=e=>Math.max(0,Math.min(1,e)),q=(e,r,a)=>e<r?r:e>a?a:e;function fe(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function pe(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>a===0?o:Math.pow(o,Math.pow(1.5,-a));if(s===0&&t===1)return z(n(r));let i=(r-s)/(t-s||1);return z(n(Number.isFinite(i)?i:0))}function De(e,r){let a=z(r),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,i=u=>s===0?u:Math.pow(u,Math.pow(1.5,s)),o=t===0&&n===1?i(a):i(a)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,p=o;return c>0&&(p=t+Math.round((o-t)/c)*c),q(p,t,n)}function lt(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-c)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),i=2;t>=500?i=0:t>=20||n>=100?i=1:t>=1?i=2:i=3;let o=r.toFixed(i);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function ft(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function $e(e){let r=document.createElement("span");return r.textContent=e,r}var Ie=`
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
`,pt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Pe="#FF8800",wt="#FFB259",Oe="#4ADE80";function Se(e,r,a,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function xt(e,r,a,s,t){let n=Se(e,r,a,s),i=Se(e,r,a,t),o=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${o} 1 ${i.x.toFixed(2)} ${i.y.toFixed(2)}`}function Ht(e,r,a,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let i=pt[e]||pt.obsidian,o=-135+z(t)*270,c=Se(50,50,39.6,o),p=Se(50,50,45.2,o),u=[];for(let l=0;l<=12;l++){let g=-135+270*l/12,b=l%2===0,h=Se(50,50,b?45.5:46.2,g),m=Se(50,50,b?49:48.2,g);u.push(`<line x1="${h.x.toFixed(2)}" y1="${h.y.toFixed(2)}" x2="${m.x.toFixed(2)}" y2="${m.y.toFixed(2)}" stroke="rgba(210,218,224,${b?.7:.36})" stroke-width="${b?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="62%" stop-color="${wt}"/>
        <stop offset="100%" stop-color="${Oe}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${xt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}" stroke="${Oe}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Oe}"/>
    </g>
  `,n}var jt="riffbox-studio",qt=3,Ue="kv",We=null;function kt(){return We||(We=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=s=>{r||(r=!0,e(s))};try{let s=indexedDB.open(jt,qt);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>a(s.result),s.onerror=()=>a(null),s.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),We)}function Je(e){return`pluginUserPresets:${e}`}function vt(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,s]of Object.entries(e)){let t=Number(s);a&&Number.isFinite(t)&&(r[a]=t)}return r}function yt(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,i=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!i)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${s}`,c=o,p=1;for(;a.has(c);)p+=1,c=`${o}-${p}`;a.add(c);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:c,name:i,createdAt:u,values:vt(n.values)})}return r}function _t(e){return`riffbox:${Je(e)}`}function qe(e){try{let r=window.localStorage.getItem(_t(e));return r?yt(JSON.parse(r)):[]}catch{return[]}}function ze(e,r){try{return window.localStorage.setItem(_t(e),JSON.stringify(r)),!0}catch{return!1}}async function Kt(e){let r=await kt();return r?new Promise(a=>{try{let s=r.transaction(Ue,"readonly").objectStore(Ue).get(Je(e));s.onsuccess=()=>a(yt(s.result)),s.onerror=()=>a(qe(e))}catch{a(qe(e))}}):qe(e)}async function Yt(e,r){let a=await kt();return a?new Promise(s=>{try{let t=a.transaction(Ue,"readwrite");t.objectStore(Ue).put(JSON.parse(JSON.stringify(r)),Je(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(ze(e,r)),t.onabort=()=>s(ze(e,r))}catch{s(ze(e,r))}}):ze(e,r)}var ct=new WeakMap,Ve=null,dt=0;function Qt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=Ve;return r&&!r.node?(r.node=e,ct.set(e,r),Ve=null,r):ct.get(e)??null}function Et(e,r){if(!e)return;let a=Qt(e);a&&a.addControl(r)}function Xt(e){let r=[],a=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:vt(s.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function Jt(e,r,a){let s=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=Xt(a.presets),n=[],i=[],o="__custom",c=!1,p=!1,u="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-prev",g.textContent="\u25C0",g.title="Previous preset",g.setAttribute("aria-label","Previous preset");let b=document.createElement("button");b.type="button",b.className="pp-wgk-preset-arrow pp-wgk-preset-next",b.textContent="\u25B6",b.title="Next preset",b.setAttribute("aria-label","Next preset");let h=document.createElement("span");h.className="pp-wgk-preset-pick";let m=document.createElement("select");m.className="pp-wgk-preset-select",m.setAttribute("aria-label","Preset"),m.title="Choose a factory or user preset",h.appendChild(m);let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-save",S.textContent="+ Save",S.title="Save the current knob positions as a custom preset",S.setAttribute("aria-label","Save current settings as a custom preset"),l.append(g,h,b,S);let f=document.createElement("form");f.className="pp-wgk-preset-form",f.hidden=!0;let w=document.createElement("input");w.type="text",w.className="pp-wgk-preset-input",w.maxLength=32,w.placeholder="Preset name",w.setAttribute("aria-label","New preset name"),w.autocomplete="off",w.spellcheck=!1;let v=document.createElement("button");v.type="submit",v.className="pp-wgk-preset-confirm",v.textContent="Save";let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-cancel",P.textContent="Cancel",f.append(w,v,P),r.append(l,f);let x=()=>[...t.map((_,M)=>({key:`f:${M}`,kind:"factory",name:_.name,values:_.values})),...n.map(_=>({key:`u:${_.id}`,kind:"user",name:_.name,values:_.values}))],E=()=>{let _=new Set,M=[];for(let A of i)_.has(A.paramId)||(_.add(A.paramId),M.push(A));return M},V=()=>{let _={};for(let M of E()){let A=M.getValue();Number.isFinite(A)&&(_[M.paramId]=A)}return _},F=(_,M)=>Object.prototype.hasOwnProperty.call(_,M.paramId)&&Number.isFinite(_[M.paramId])?_[M.paramId]:M.defaultValue,L=_=>{let M=E();if(M.length===0)return!1;for(let A of M){let B=A.getValue(),k=F(_.values,A);if(!Number.isFinite(B)||Math.abs(B-k)>Math.max(1e-4,Math.abs(k)*5e-4))return!1}return!0},d=()=>{let _=JSON.stringify([t.map(M=>M.name),n.map(M=>[M.id,M.name])]);if(_!==u){u=_,m.innerHTML="";let M=document.createElement("option");M.value="__custom",M.textContent="Custom",M.disabled=!0,m.appendChild(M);let A=document.createElement("optgroup");A.label="Factory Presets",t.forEach((k,C)=>{let W=document.createElement("option");W.value=`f:${C}`,W.textContent=k.name,A.appendChild(W)}),m.appendChild(A);let B=document.createElement("optgroup");if(B.label="User Saved Presets",n.length===0){let k=document.createElement("option");k.value="__none",k.textContent="No saved presets yet",k.disabled=!0,B.appendChild(k)}else n.forEach(k=>{let C=document.createElement("option");C.value=`u:${k.id}`,C.textContent=k.name,B.appendChild(C)});m.appendChild(B)}m.value=o,m.value!==o&&(m.value="__custom")},T=()=>{if(p||c)return;let M=x().find(A=>L(A));o=M?M.key:"__custom",d()},y=(_,M,A)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:_,presetKind:M,values:{...A}}}))}catch{}},I=_=>{p=!0;try{let M=new Map;for(let A of E())M.set(A.paramId,F(_.values,A));for(let A of i){let B=M.get(A.paramId);if(B!==void 0)try{A.apply(B)}catch{}}}finally{p=!1}o=_.key,d(),y(_.name,_.kind,V())},N=_=>{let M=x();if(M.length===0)return;let A=M.findIndex(C=>C.key===o),B=A<0?_>0?0:M.length-1:(A+_+M.length)%M.length;I(M[B]);let k=m.value;m.value=k};g.addEventListener("click",()=>N(-1)),b.addEventListener("click",()=>N(1)),m.addEventListener("change",()=>{let _=x().find(M=>M.key===m.value);_?I(_):d()});let Z="",we=()=>{let _=x().find(A=>A.key===o),M=`My Preset ${n.length+1}`;_&&_.name.toLowerCase()!=="init"&&(M=`${_.name} Custom`),n.some(A=>A.name.toLowerCase()===M.toLowerCase())&&(M=`My Preset ${n.length+1}`),Z=M,w.value=M,f.hidden=!1,window.setTimeout(()=>{try{w.focus({preventScroll:!0}),w.select()}catch{}},0)},K=()=>{f.hidden=!0},O=(_,M)=>{S.textContent=_,S.dataset.state=M?"saved":"error",window.setTimeout(()=>{c||(S.textContent="+ Save",delete S.dataset.state)},1300)},D=async()=>{let _=w.value.trim().slice(0,32)||Z||`My Preset ${n.length+1}`,M=V(),A=n.find(C=>C.name.toLowerCase()===_.toLowerCase()),B="";if(A)A.values=M,A.createdAt=Date.now(),B=`u:${A.id}`;else{dt+=1;let C=`p${Date.now().toString(36)}${dt.toString(36)}`;n.push({id:C,name:_,values:M,createdAt:Date.now()}),B=`u:${C}`}let k=await Yt(s,n);c||(K(),o=B,d(),O(k?"Saved":"Save failed",k),y(_,"user",M))};S.addEventListener("click",()=>{if(!f.hidden){K();return}we()}),P.addEventListener("click",()=>{K();try{S.focus({preventScroll:!0})}catch{}}),w.addEventListener("keydown",_=>{_.key==="Escape"&&(_.preventDefault(),K())}),f.addEventListener("submit",_=>{_.preventDefault(),D()});let U=()=>{window.setTimeout(T,0)};e.addEventListener("pointerup",U),e.addEventListener("keyup",U),e.addEventListener("wheel",()=>window.setTimeout(T,30),{passive:!0});let ae={node:null,element:l,addControl:_=>{i.push(_)}};return Ve=ae,d(),(async()=>{let _=await Kt(s);if(c)return;n=_;let M=x();o.startsWith("u:")&&!M.some(A=>A.key===o)&&(o="__custom"),d(),T()})(),{element:l,destroy:()=>{c=!0,Ve===ae&&(Ve=null),e.removeEventListener("pointerup",U),e.removeEventListener("keyup",U)}}}function Mt(e){fe("pp-wgk-base",Ie);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${u}`,r.appendChild(l)}let a=document.createElement("div");a.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let i=document.createElement("span");if(i.textContent=e.title,i.style.minWidth="0",i.style.overflow="hidden",i.style.textOverflow="ellipsis",t.append(n,i),s.appendChild(t),a.appendChild(s),e.subtitle){let u=$e(e.subtitle);u.className="pp-wgk-subtitle",a.appendChild(u)}let o=Jt(r,a,e);r.appendChild(a);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,r.appendChild(c));let p=document.createElement("div");return p.className="pp-wgk-body",r.appendChild(p),{root:r,body:p,header:a,titleEl:t,taglineEl:c,presetBar:o.element}}function Ze(e=2,r={}){fe("pp-wgk-base",Ie);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function St(e){fe("pp-wgk-base",Ie);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}var Ke=0;function Zt(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function er(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function He(e,r,a,s={}){fe("pp-wgk-base",Ie),Ke+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Ke}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||Pe,i=s.size||70,o=s.cap||"obsidian",c=s.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":wt),p=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${i}px`),u.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let y=$e(p.toUpperCase());y.className="pp-wgk-knob-label",y.title=p,u.appendChild(y)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",p);let g=pe(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),b=Ht(o,n,c,Ke,g);l.appendChild(b),u.appendChild(l);let h=null;s.showValue!==!1&&(h=$e(""),h.className="pp-wgk-knob-value",u.appendChild(h));let m=b.querySelector(".pp-wgk-knob-arc"),S=b.querySelector(".pp-wgk-knob-arc-glow"),f=b.querySelector(".pp-wgk-knob-pointer"),w=document.createElement("span");w.className="pp-wgk-knob-aura",w.setAttribute("aria-hidden","true"),l.insertBefore(w,b),e&&or(e,u,l,S,m,n);let v=Number(t.minValue),P=Number(t.maxValue),x=Number(t.defaultValue),E=De(t,pe(t,Number.isFinite(a)?a:x)),V=()=>{let y=pe(t,E),I=-135+y*270;if(m&&S)if(y>.004){let N=xt(50,50,41.5,-135,I);m.setAttribute("d",N),S.setAttribute("d",N),m.style.opacity="1",S.style.opacity="0.7"}else m.setAttribute("d",""),S.setAttribute("d","");f&&f.setAttribute("transform",`rotate(${I.toFixed(2)} 50 50)`),h&&(h.textContent=lt(t,E)),l.setAttribute("aria-valuemin",String(v)),l.setAttribute("aria-valuemax",String(P)),l.setAttribute("aria-valuenow",String(E)),l.setAttribute("aria-valuetext",lt(t,E))},F=(y,I=!1)=>{if(!Number.isFinite(y))return;let N=De(t,pe(t,y));if(!I&&Math.abs(N-E)<1e-12){V();return}E=N,V(),I&&(s.onInput?s.onInput(E):ft(e,t.id,E),er(u,t.id,E))},L=(y,I=!1)=>F(De(t,z(y)),I),d=null;l.addEventListener("pointerdown",y=>{if(!(y.button!==void 0&&y.button!==0)){d={pointerId:y.pointerId,startY:y.clientY,startNorm:pe(t,E)};try{l.setPointerCapture(y.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),y.preventDefault()}}),l.addEventListener("pointermove",y=>{if(!d||d.pointerId!==y.pointerId)return;let I=y.shiftKey?480:150;L(d.startNorm+(d.startY-y.clientY)/I,!0)});let T=y=>{!d||y&&d.pointerId!==y.pointerId||(d=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",T),l.addEventListener("pointercancel",T),l.addEventListener("lostpointercapture",T),l.addEventListener("wheel",y=>{y.preventDefault();let I=pe(t,E),N=(y.deltaY<0?1:-1)*(y.shiftKey?.008:.025);L(I+N,!0)},{passive:!1}),l.addEventListener("dblclick",()=>F(x,!0)),l.addEventListener("keydown",y=>{let I=pe(t,E);if(y.key==="ArrowUp"||y.key==="ArrowRight")I+=y.shiftKey?.1:.02;else if(y.key==="ArrowDown"||y.key==="ArrowLeft")I-=y.shiftKey?.1:.02;else if(y.key==="PageUp")I+=.1;else if(y.key==="PageDown")I-=.1;else if(y.key==="Home")I=0;else if(y.key==="End")I=1;else return;y.preventDefault(),L(I,!0)}),e&&Et(e,{paramId:t.id,getValue:()=>E,apply:y=>F(y,!0),defaultValue:x}),Zt(u,t.id,y=>F(y,!1)),V(),{el:u,info:t,getValue:()=>E,setValue:F,setFromCode:y=>{Number.isFinite(y)&&(E=De(t,pe(t,y)),V())}}}function et(e,r,a,s={}){fe("pp-wgk-base",Ie);let t=s.accent||Pe,n=r.length?r:["Off","On"],i=q(Math.round(a),0,n.length-1),o=q(Math.round(s.defaultIndex??a),0,n.length-1),c=document.createElement("div");c.className="pp-wgk-switch",c.style.setProperty("--wgk-accent",t);let p=$e(e.toUpperCase());p.className="pp-wgk-switch-label";let u=document.createElement("button");u.type="button",u.className="pp-wgk-switch-btn",u.setAttribute("role","switch"),u.setAttribute("aria-label",s.ariaLabel||e);let l=document.createElement("span");l.className="pp-wgk-switch-rail";let g=document.createElement("span");g.className="pp-wgk-switch-knob",l.appendChild(g);let b=document.createElement("span");b.className="pp-wgk-switch-text",u.append(l,b),c.append(p,u);let h=()=>{let S=n.length===2?i===1:i>0;u.setAttribute("aria-checked",String(S)),b.textContent=n[i]||"";let f=n.length===2?n[1-i]:n[(i+1)%n.length];u.title=f?`Switch to ${f}`:e};u.addEventListener("click",()=>{i=n.length===2?1-i:(i+1)%n.length,h(),s.onChange&&s.onChange(i)});let m=(S,f=!1)=>{let w=q(Math.round(S),0,n.length-1);if(w===i){h();return}i=w,h(),f&&s.onChange&&s.onChange(i)};if(s.node&&s.paramId){let S=s.paramId;Et(s.node,{paramId:S,getValue:()=>i,apply:f=>{let w=q(Math.round(f),0,n.length-1);m(w,!0),ft(s.node,S,w)},defaultValue:o})}return h(),{el:c,getIndex:()=>i,setIndex:m}}var be=32,X=64,ut=new WeakMap;function tr(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function gt(e,r=0,a=1){let s=Number(e);return Number.isFinite(s)?q(s,r,a):r}function mt(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(be),wave:new Float32Array(X),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function rr(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let s=r.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(a=s)}}catch{}if(!a)try{let s=r&&r.context;if(s&&typeof s.createAnalyser=="function"&&typeof r.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function ar(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,s=null;try{a&&typeof a.getMeterState=="function"&&(s=a.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,i=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of i){let p=Number(s[c]);Number.isFinite(p)&&p>=0&&(t=Math.max(t,Math.min(1.5,p)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of o){let p=Number(s[c]);Number.isFinite(p)&&p>=0&&(n=Math.max(n,Math.min(1.5,p)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=gt(t),e.meterPeak=gt(n)}function nr(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let s=e.lastSample>0?q((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,rr(e),ar(e,r);let t=0,n=0,i=0,o=0,c=0,p=e.analyser;if(p)try{if(e.timeFloat){p.getFloatTimeDomainData(e.timeFloat);let f=e.timeFloat,w=0,v=0;for(let x=0;x<f.length;x++){let E=f[x];w+=E*E;let V=E<0?-E:E;V>v&&(v=V)}t=Math.sqrt(w/Math.max(1,f.length)),n=v;let P=Math.max(1,Math.floor(f.length/X));for(let x=0;x<X;x++)a.wave[x]=q(f[Math.min(f.length-1,x*P)]||0,-1,1)}else if(e.timeBytes){p.getByteTimeDomainData(e.timeBytes);let f=e.timeBytes,w=0,v=0;for(let x=0;x<f.length;x++){let E=(f[x]-128)/128;w+=E*E;let V=E<0?-E:E;V>v&&(v=V)}t=Math.sqrt(w/Math.max(1,f.length)),n=v;let P=Math.max(1,Math.floor(f.length/X));for(let x=0;x<X;x++)a.wave[x]=q(((f[Math.min(f.length-1,x*P)]||128)-128)/128,-1,1)}if(e.freq){p.getByteFrequencyData(e.freq);let f=e.freq.length,w=Math.max(2,Math.floor(f*.06)),v=Math.max(w+1,Math.floor(f*.28)),P=Math.max(v+1,Math.floor(f*.82)),x=(E,V)=>{let F=0,L=Math.min(f,V);for(let d=E;d<L;d++)F+=e.freq[d];return L>E?F/(L-E)/255:0};i=x(1,w),o=x(w,v),c=x(v,P);for(let E=0;E<be;E++){let V=E/be,F=(E+1)/be,L=Math.max(1,Math.floor(1+Math.pow(V,1.8)*(f-2))),d=Math.max(L+1,Math.floor(1+Math.pow(F,1.8)*(f-2))),T=0;for(let y=L;y<Math.min(f,d);y++)T=Math.max(T,e.freq[y]);a.spectrum[E]=Math.pow(T/255,.82)}}}catch{}let u=z(Math.max(t*2.8,e.meterLevel));n=z(Math.max(n*1.35,e.meterPeak,u*.82));let l=u>.014||n>.03;if(!p)for(let f=0;f<be;f++){let w=l?n*Math.pow(1-f/be,.8)*(.55+.45*Math.sin(r*.004+f*.7)):0;a.spectrum[f]+=(Math.max(0,w)-a.spectrum[f])*.25}let g=q(s*28,.05,.7),b=q(s*6.5,.02,.25);a.level+=(u-a.level)*(u>a.level?g:b),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-s*5.2)),a.bass+=(z(i*1.25)-a.bass)*(i>a.bass?.45:.16),a.mid+=(z(o*1.2)-a.mid)*(o>a.mid?.45:.16),a.high+=(z(c*1.35)-a.high)*(c>a.high?.45:.16),a.active=l,a.time=r/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let h=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let m=z(Math.max(h*2.2,(n-e.slowLevel*.55)*1.15));a.transient=m,m>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,m*1.15)),e.springVel+=m*6.5),e.kick*=Math.exp(-s*4.8);let S=l?a.level*.55+a.peak*.65:0;return e.springVel+=(S-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=z(Math.max(e.kick,e.spring*.55)),a}function sr(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=mt(e);return a.triedAnalyser=!0,a}let r=ut.get(e);return r||(r=mt(e),ut.set(e,r)),r}function ht(e){let r=sr(e);return nr(r,tr())}var Ce=[],ir=new WeakMap,bt=new WeakMap,Qe=new WeakMap,Fe=0,Ge=0;function or(e,r,a,s,t,n){Ce.push({node:e,el:r,stage:a,glowEl:s,arcEl:t,accent:n,deadFrames:0}),ur()}function lr(e){let r=(e||Pe).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function Ye(e,r){let[a,s,t]=lr(e);return`rgba(${a},${s},${t},${z(r).toFixed(3)})`}function pr(e,r){if(!e||bt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",a.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(X),new Float32Array(X),new Float32Array(X)],deadFrames:0};r.overlayList.push(n),bt.set(e,n)}function cr(e,r,a,s){let t=Qe.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Qe.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>pr(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function dr(e,r,a){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let i=t.width,o=t.height;n.clearRect(0,0,i,o);let c=a/1e3,p=r.level,u=r.peak,l=Math.min(1.4,r.spring),g=z(p*.62+l*.48+u*.18),b=Pe;e.trails.pop();let h=new Float32Array(X);for(let x=0;x<X;x++){let E=r.wave[x]||0,V=Math.sin(c*2.2+x*.36)*.14+Math.sin(c*3.7+x*.91)*.05;h[x]=E*(.35+u*.9+l*.35)+V*(r.active?.25:.55)}e.trails.unshift(h),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let m=o*.58,S=o*(.04+Math.min(.14,g*.1+u*.055));for(let x=e.trails.length-1;x>=0;x--){let E=e.trails[x],V=(.1+g*.32)*(1-x*.3);n.beginPath();for(let F=0;F<X;F++){let L=F/(X-1)*i,d=m+E[F]*S;F===0?n.moveTo(L,d):n.lineTo(L,d)}n.strokeStyle=Ye(b,V),n.lineWidth=Math.max(.7,(.8+g*1.35)*(1-x*.2)*(i/480)),n.lineJoin="round",n.shadowColor=b,n.shadowBlur=4+u*8+l*5,n.stroke()}let f=be,w=Math.max(1,i*.0035),v=Math.max(1.2,(i-w*(f-1))/f-w),P=o*(.06+Math.min(.2,g*.15+l*.06));for(let x=0;x<f;x++){let E=r.spectrum[x]||0;!r.active&&E<.01&&(E=.05+.05*Math.max(0,Math.sin(c*2.4+x*.55)));let V=Math.pow(z(E),.85)*(.35+g*.75),F=Math.max(1,V*P),L=x*(v+w),d=n.createLinearGradient(0,o,0,o-F);d.addColorStop(0,Ye(Pe,.08+g*.18)),d.addColorStop(.65,Ye(Oe,.2+g*.3)),d.addColorStop(1,`rgba(74,222,128,${(.16+g*.42).toFixed(3)})`),n.fillStyle=d,n.shadowColor=b,n.shadowBlur=2+u*5,n.fillRect(L,o-F,v,F)}n.restore()}function Xe(e){Fe=0;let r=!1;for(let a=Ce.length-1;a>=0;a--){let s=Ce[a];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&Ce.splice(a,1);continue}s.deadFrames=0,r=!0;let t=s.el.closest(".pp-wgk");t&&cr(t,s.node,s.accent,e);let n=ht(s.node),i=z(n.level*.52+n.peak*.42+n.kick*.55),o=q(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",i.toFixed(3)),s.stage.style.setProperty("--wgk-spring",o.toFixed(3)),s.stage.classList.toggle("is-hot",i>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=q(.28+n.level*.32+o*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${s.accent})`:"")}Ce.forEach(a=>{if(!a.el.isConnected)return;let s=a.el.closest(".pp-wgk");if(!s)return;let t=Qe.get(s);if(!t)return;let n=ht(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let i of t.overlayList)i.overlay.isConnected&&i.canvas.offsetParent!==null&&(r=!0,dr(i,n,e));for(let i of t.meterList){if(!i.isConnected)continue;let o=ir.get(i);if(!o)continue;let c=Number(i.dataset.ppSet||"0");e-c>160&&o.set(n.level,Math.max(n.peak,n.kick)),i.style.setProperty("--wgk-pulse",z(n.level*.5+n.kick*.7).toFixed(3))}}),r?(Ge=0,Fe=requestAnimationFrame(Xe)):(Ge+=1,Ge<40&&(Fe=requestAnimationFrame(Xe)))}function ur(){typeof requestAnimationFrame=="function"&&(Fe||(Ge=0,Fe=requestAnimationFrame(Xe)))}var tt="#e08a1e";var Pt={identifier:"com.riffbox.wam.water-2a",name:"PocketProd Water 2A",vendor:"PocketProd.",description:"Optical T4 photocell leveling amplifier with soft-knee compression, tube warmth, HF emphasis and an analog VU meter.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","compressor","optical","tube","leveling","vocal"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},gr=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=a,n=6.283185307179586,i=(c,p,u)=>c<p?p:c>u?u:c;class o extends s{constructor(p){super(p),this._blocks=0}_generateWamParameterInfo(){return{peakReduction:new t("peakReduction",{type:"float",label:"Peak Reduction",defaultValue:5,minValue:0,maxValue:10,units:""}),gain:new t("gain",{type:"float",label:"Gain",defaultValue:6,minValue:0,maxValue:24,units:"dB"}),mode:new t("mode",{type:"choice",label:"Compress / Limit",defaultValue:0,minValue:0,maxValue:1,choices:["Compress","Limit"]}),hfEmphasis:new t("hfEmphasis",{type:"float",label:"HF Emphasis",defaultValue:3,minValue:0,maxValue:10,units:""}),meterMode:new t("meterMode",{type:"choice",label:"VU Meter",defaultValue:0,minValue:0,maxValue:1,choices:["GR","Output"]})}}_initialize(){super._initialize();let p=r.sampleRate||48e3;this._sr=p,this._lpCoef=1-Math.exp(-n*1200/p),this._detCoef=1-Math.exp(-1/(.001*p)),this._dcCoef=Math.exp(-n*22/p),this._lpL=0,this._lpR=0,this._det=0,this._grDb=0,this._outPeak=0,this._outRms=0,this._meterMode=0,this._dcXL=0,this._dcYL=0,this._dcXR=0,this._dcYR=0,this._blocks=0}_process(p,u,l,g){let b=l[0],h=g[0];if(!h||h.length===0)return;let m=this._sr||r.sampleRate||48e3,S=this._parameterInterpolators,f=$=>S[$].values[p],w=i(f("peakReduction"),0,10),v=i(f("gain"),0,24),P=f("mode")>=.5,x=i(f("hfEmphasis"),0,10)/10,E=f("meterMode")>=.5?1:0,V=!!(b&&b.length>0),F=V?b.length:0,L=Math.min(2,h.length),d=Math.max(1,u-p),T=P?12:3,y=P?3:8,I=-10-w*2.4,N=1-1/T,Z=this._lpCoef,we=this._detCoef,K=this._lpL,O=this._lpR,D=this._det,U=0;for(let $=p;$<u;$++){let le=V?b[0][$]:0,ue=V&&F>1?b[1][$]:le,ee=Math.abs(le),ne=Math.abs(ue);K+=Z*(ee-K),O+=Z*(ne-O);let te=ee+x*(ee-K),Q=ne+x*(ne-O);te<0&&(te=0),Q<0&&(Q=0);let ge=te>Q?te:Q;D+=we*(ge-D),D>U&&(U=D)}this._lpL=K,this._lpR=O,this._det=D;let J=20*Math.log10(U+1e-9)-I,_=0;J>=y/2?_=-J*N:J>-y/2&&(_=-N*(J+y/2)*(J+y/2)/(2*y)),_=i(_,-30,0);let M=this._grDb,A=i(-M/12,0,1),B=Math.max(.0015,.01-.007*A),C=.08+.9*i(-M/16,0,1),W=1-Math.exp(-1/(B*m)),H=1-Math.exp(-1/(C*m)),Y=this._dcCoef,ie=1.12,xe=.055,G=Math.tanh(xe),ke=1.05,oe=M,ce=this._dcXL,ve=this._dcYL,ye=this._dcXR,_e=this._dcYR,de=0,Ae=0,at=_<oe;for(let $=p;$<u;$++){let le=V?b[0][$]:0,ue=V&&F>1?b[1][$]:le;oe+=(_-oe)*(at?W:H);let ee=Math.pow(10,(oe+v)/20),ne=le*ee,te=ue*ee,Q=(Math.tanh(ne*ie+xe)-G)/ie,ge=(Math.tanh(te*ie+xe)-G)/ie,me=Q-ce+Y*ve;ce=Q,ve=me;let Ee=ge-ye+Y*_e;ye=ge,_e=Ee;let j=Math.tanh(me*ke)/ke,R=Math.tanh(Ee*ke)/ke;Number.isFinite(j)||(j=0),Number.isFinite(R)||(R=0),L>0&&(h[0][$]=j),L>1&&(h[1][$]=R);let re=j<0?-j:j,he=R<0?-R:R,Me=re>he?re:he;Me>de&&(de=Me),Ae+=j*j+R*R}this._grDb=i(oe,-40,0),this._dcXL=ce,this._dcYL=ve,this._dcXR=ye,this._dcYR=_e;let Re=Math.sqrt(Ae/(2*d)),Le=de>this._outPeak?.4:.05;this._outPeak+=(de-this._outPeak)*Le;let Be=1-Math.exp(-d/(.25*m));if(this._outRms+=(Re-this._outRms)*Be,this._meterMode=E,this._blocks++,this._blocks>=6){this._blocks=0;try{this.port.postMessage({__ppMeter:{grDb:this._grDb,outPeak:Math.min(4,this._outPeak),outRms:Math.min(4,this._outRms),mode:this._meterMode}})}catch{}}}}if(!a.PocketProdWater2AProcessor){a.PocketProdWater2AProcessor=o;try{r.registerProcessor(e,o)}catch(c){console.warn(c)}}return o},je=class extends ot{static async addModules(r,a){await super.addModules(r,a),await se(r.audioWorklet,gr,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={grDb:0,outPeak:0,outRms:0,mode:0},this.port.addEventListener("message",a=>{let s=a.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},rt=class extends nt{constructor(r,a){super(r,a),Object.assign(this._descriptor,Pt)}async createAudioNode(){await je.addModules(this.audioContext,this.moduleId);let r=new je(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},s={};try{let[k,C]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=k||{},s=C||{}}catch(k){console.warn("Water 2A GUI could not read parameters",k)}let t=new Map;for(let k of Object.values(a)){if(!k||typeof k!="object")continue;let C=typeof k.id=="string"&&k.id?k.id:"";C&&t.set(C,{...k,id:C})}let n=k=>{let C=s[k]?.value;return Number.isFinite(C)?C:t.get(k)?.defaultValue??0},i=(k,C)=>{t.get(k)&&Promise.resolve(r.setParameterValues({[k]:{id:k,value:C,normalized:!1}})).catch(()=>{})},o=(k,C,W)=>k<C?C:k>W?W:k;fe("pp-water-gui-css",`
      .pp-water-root .pp-wgk-title { font-family:Georgia, "Times New Roman", serif; font-size:27px; letter-spacing:0.09em; text-shadow:0 1px 0 rgba(255,255,255,0.7), 0 -1px 0 rgba(0,0,0,0.22); }
      .pp-water-root .pp-wgk-head { align-items:flex-start; gap:2px 8px; }
      .pp-water-root .pp-wgk-title-wrap { flex:1 1 100%; }
      .pp-water-root .pp-wgk-kicker { color:#514a3d; }
      .pp-water-root .pp-wgk-subtitle { flex:1 1 100%; text-align:left; white-space:normal; letter-spacing:0.14em; color:#6a4a1f; }
      .pp-water-root .pp-wgk-section { color:#4b4234; }
      .pp-water-root .pp-wgk-knob-label { color:#3f392e; }
      .pp-water-bezel { padding:9px; border-radius:14px; background:linear-gradient(180deg, #3c3125, #211811 55%, #100c08); box-shadow:inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 2px rgba(0,0,0,0.7), 0 4px 10px rgba(0,0,0,0.42); }
      .pp-water-canvas { display:block; width:100%; height:auto; border-radius:8px; border:1px solid rgba(0,0,0,0.82); }
      .pp-water-switch-stack { display:flex; flex-direction:column; justify-content:center; gap:8px; min-width:0; padding-top:2px; }
      .pp-water-root .pp-wgk-switch-btn { background:linear-gradient(180deg, #4c473e, #27231d); border-color:rgba(40,36,30,0.65); box-shadow:inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 4px rgba(0,0,0,0.35); }
      .pp-water-root .pp-wgk-switch-label { color:#443c2f; }
      .pp-water-root .pp-wgk-switch-text { color:#f0eadc; }
      .pp-water-root .pp-wgk-switch-rail { background:linear-gradient(180deg, #16130f, #3b342a); }
    `);let c=Mt({title:"WATER 2A",subtitle:"OPTICAL TUBE LEVELING AMPLIFIER",tagline:"T4 photocell leveling with warm tube tone, oversized bakelite controls and glowing analog GR / +4 dB VU meter.",variant:"aluminum",accent:tt,brand:"PocketProd \xB7 Professional Audio",presetId:Pt.identifier,presets:[{name:"Smooth Lead Vocal",values:{peakReduction:4.5,gain:9,mode:0,hfEmphasis:4.5,meterMode:0}},{name:"808 Glue",values:{peakReduction:2.5,gain:4,mode:0,hfEmphasis:1.5,meterMode:0}},{name:"All-Buttons Room Crush",values:{peakReduction:9.5,gain:14,mode:1,hfEmphasis:3,meterMode:0}},{name:"Program Glue",values:{peakReduction:2.5,gain:4.5,mode:0,hfEmphasis:2,meterMode:0}},{name:"Drum Buss",values:{peakReduction:6,gain:7,mode:0,hfEmphasis:3.5,meterMode:0}},{name:"Airy Vocal",values:{peakReduction:3.5,gain:9,mode:0,hfEmphasis:6.5,meterMode:0}},{name:"Bass Leveling",values:{peakReduction:5,gain:6.5,mode:0,hfEmphasis:.5,meterMode:0}},{name:"Limit Peaks",values:{peakReduction:7.5,gain:10,mode:1,hfEmphasis:2,meterMode:0}}]}),p=c.root;p.classList.add("pp-water-root"),p.style.minWidth="0";let u=document.createElement("div");u.className="pp-water-bezel";let l=document.createElement("canvas"),g=520,b=210;l.width=g*2,l.height=b*2,l.className="pp-water-canvas",l.setAttribute("aria-label","Warm amber analog VU meter showing gain reduction or output level"),u.appendChild(l),c.body.appendChild(u),c.body.appendChild(St("Peak Reduction / Gain"));let h=Ze(2,{gap:"12px 10px"}),m=He(r,t.get("peakReduction"),n("peakReduction"),{size:96,cap:"bakelite",accent:"#ffb347",format:k=>k.toFixed(1),label:"Peak Reduction",pointerColor:"#ffe0ad"}),S=He(r,t.get("gain"),n("gain"),{size:96,cap:"bakelite",accent:"#ffb347",format:k=>`${k.toFixed(1)} dB`,label:"Gain",pointerColor:"#ffe0ad"});h.append(m.el,S.el),c.body.appendChild(h);let f=Ze(2,{narrowCols:1,gap:"10px 12px"}),w=He(r,t.get("hfEmphasis"),n("hfEmphasis"),{size:72,cap:"bakelite",accent:"#ffce7a",format:k=>k.toFixed(1),label:"HF Emphasis",pointerColor:"#ffe0ad"}),v=n("mode")>=.5?1:0,P=n("meterMode")>=.5?1:0,x=document.createElement("div");x.className="pp-water-switch-stack";let E=et("Mode",["Compress","Limit"],v,{node:r,paramId:"mode",defaultIndex:0,accent:tt,ariaLabel:"Compress or Limit mode",onChange:k=>{v=k,i("mode",k)}}),V=et("VU Meter",["GR","+4 dB"],P,{node:r,paramId:"meterMode",defaultIndex:0,accent:tt,ariaLabel:"Show GR or +4 dB output level on the VU meter",onChange:k=>{P=k,i("meterMode",k)}});x.append(E.el,V.el),f.append(w.el,x),c.body.appendChild(f);let F=new Map([["peakReduction",m],["gain",S],["hfEmphasis",w]]),L=k=>{let C=k&&k.detail&&k.detail.data;if(!C||!C.id)return;let W=t.get(C.id);if(!W)return;let H=Number(C.value);if(!Number.isFinite(H))return;C.normalized&&(H=W.minValue+H*(W.maxValue-W.minValue));let Y=F.get(C.id);if(Y){Y.setFromCode(H);return}C.id==="mode"?(v=H>=.5?1:0,E.setIndex(v)):C.id==="meterMode"&&(P=H>=.5?1:0,V.setIndex(P))};r.addEventListener("wam-automation",L);let d=l.getContext("2d"),T=0,y=!0,I=0,N=0,Z=-20,we=4,K=20,O=260,D=197,U=168,ae=46,J=-ae,_=[0,-2,-4,-6,-10,-14,-20],M=[-20,-10,-7,-5,-3,0,4],A=(k,C)=>{let H=(J+k*2*ae)*Math.PI/180;return[O+Math.sin(H)*C,D-Math.cos(H)*C]},B=()=>{if(!y)return;let k=typeof r.getMeterState=="function"?r.getMeterState():{grDb:0,outPeak:0,outRms:0,mode:0},C=Number.isFinite(k.grDb)?k.grDb:0,W=Number.isFinite(k.outRms)?k.outRms:0,H=Number.isFinite(k.outPeak)?k.outPeak:0,Y=P,ie=0;if(Y===0)ie=o(-C/K,0,1);else{let G=20*Math.log10(W+1e-9);ie=W<1e-5?0:o((G-Z)/(we-Z),0,1)}I+=(ie-I)*.22;let xe=o((H-.55)/.45,0,1);if(N+=(xe>N?.5:.06)*(xe-N),d){d.setTransform(2,0,0,2,0,0),d.clearRect(0,0,g,b);let G=d.createRadialGradient(260,185,20,260,135,340);G.addColorStop(0,"#ffe2a4"),G.addColorStop(.3,"#ffbc55"),G.addColorStop(.68,"#e2821d"),G.addColorStop(1,"#763a05"),d.fillStyle=G,d.fillRect(0,0,g,b),G=d.createLinearGradient(0,0,0,b),G.addColorStop(0,"rgba(58,24,0,0.34)"),G.addColorStop(.18,"rgba(58,24,0,0)"),G.addColorStop(.84,"rgba(58,24,0,0)"),G.addColorStop(1,"rgba(45,18,0,0.44)"),d.fillStyle=G,d.fillRect(0,0,g,b);let ke=(J-90)*Math.PI/180,oe=(ae-90)*Math.PI/180;d.beginPath(),d.arc(O,D,U,ke,oe),d.strokeStyle="#3a1c05",d.lineWidth=2,d.stroke();let ce=R=>o(Y===0?-R/K:(R-Z)/(we-Z),0,1);if(Y===1){let R=ce(0),re=(J+R*2*ae-90)*Math.PI/180;d.beginPath(),d.arc(O,D,U,re,oe),d.strokeStyle="#b3311a",d.lineWidth=5,d.stroke()}let ve=new Set,ye=Y===0?_:M;for(let R of ye)ve.add(Math.round(ce(R)*1e3));let _e=Y===0?20:24;for(let R=0;R<=_e;R++){let re=R/_e,he=ve.has(Math.round(re*1e3)),[Me,At]=A(re,U),[Ct,Vt]=A(re,U-(he?14:7));d.beginPath(),d.moveTo(Me,At),d.lineTo(Ct,Vt),d.strokeStyle="#3a1c05",d.lineWidth=he?2:1.1,d.lineCap="butt",d.stroke()}d.fillStyle="#331804",d.font='700 10px "JetBrains Mono", ui-monospace, monospace',d.textAlign="center",d.textBaseline="middle";for(let R of ye){let[re,he]=A(ce(R),U-31),Me=R>0?`+${R}`:String(R);d.fillText(Me,re,he)}d.fillStyle="rgba(58,28,5,0.9)",d.font='700 10px "Space Grotesk", system-ui, sans-serif',d.fillText(Y===0?"GAIN REDUCTION  \xB7  dB":"OUTPUT LEVEL  \xB7  VU",260,112),d.fillStyle="rgba(58,28,5,0.62)",d.font='700 7.5px "Space Grotesk", system-ui, sans-serif',d.fillText("WATER 2A  \xB7  T4 OPTICAL CELL  \xB7  GR / +4 dB",260,166);let de=486,Ae=20;d.beginPath(),d.arc(de,Ae,5,0,Math.PI*2),N>.2?(d.save(),d.shadowColor="#ff4b1f",d.shadowBlur=14,d.fillStyle="#ff3b1f",d.fill(),d.restore()):(d.fillStyle="#5c2410",d.fill()),d.strokeStyle="#3a1c05",d.lineWidth=1.2,d.stroke(),d.fillStyle="rgba(58,28,5,0.72)",d.font='700 7px "Space Grotesk", system-ui, sans-serif',d.textAlign="right",d.fillText("PEAK",de-10,Ae+.5);let Re=(J+I*2*ae)*Math.PI/180,Le=Math.sin(Re),Be=Math.cos(Re),$=U-8,le=26,ue=O+Le*$,ee=D-Be*$,ne=O-Le*le,te=D+Be*le;d.save(),d.strokeStyle="rgba(60,25,0,0.3)",d.lineWidth=3,d.lineCap="round",d.beginPath(),d.moveTo(ne+2,te+2),d.lineTo(ue+2,ee+2),d.stroke(),d.restore();let Q=d.createLinearGradient(ne,te,ue,ee);Q.addColorStop(0,"#2c2116"),Q.addColorStop(.6,"#1a120b"),Q.addColorStop(1,"#0c0805"),d.strokeStyle=Q,d.lineWidth=2.4,d.lineCap="round",d.beginPath(),d.moveTo(ne,te),d.lineTo(ue,ee),d.stroke();let ge=13,me=d.createRadialGradient(O-4,D-4,1,O,D,ge);me.addColorStop(0,"#7b756a"),me.addColorStop(.55,"#3b352d"),me.addColorStop(1,"#15110d"),d.beginPath(),d.arc(O,D,ge,0,Math.PI*2),d.fillStyle=me,d.fill(),d.strokeStyle="rgba(0,0,0,0.65)",d.lineWidth=1.4,d.stroke(),d.beginPath(),d.arc(O,D,3.2,0,Math.PI*2),d.fillStyle="#c9c2b4",d.fill();let Ee=d.createRadialGradient(260,205,10,260,180,300);Ee.addColorStop(0,"rgba(255,220,150,0.2)"),Ee.addColorStop(1,"rgba(255,220,150,0)"),d.fillStyle=Ee,d.fillRect(0,0,g,b);let j=d.createLinearGradient(0,0,g*.6,b);j.addColorStop(0,"rgba(255,255,255,0.22)"),j.addColorStop(.3,"rgba(255,255,255,0.04)"),j.addColorStop(.5,"rgba(255,255,255,0)"),d.fillStyle=j,d.fillRect(0,0,g,b)}T=requestAnimationFrame(B)};return T=requestAnimationFrame(B),p.disconnectGui=()=>{y=!1,cancelAnimationFrame(T),r.removeEventListener("wam-automation",L)},p}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{rt as default};
