var Ct=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},tt=Ct,Ft=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let i=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(i)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if((i+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,i),t.length),p=Math.min(this._storageCapacity()-i,o),c=o-p;return this._copy(t,0,this.storage,i,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(i+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),i=Atomics.load(this.write_ptr,0);if(i===n)return 0;let o=!Number.isInteger(t),p=Math.min(this._availableRead(n,i),o?t.length:t);if(o){let c=Math.min(this._storageCapacity()-n,p),g=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,g)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let i=t-n-1;return n>=t&&(i+=this._storageCapacity()),i}_storageCapacity(){return this._capacity}_copy(t,n,i,o,p){for(let c=0;c<p;c++)i[o+c]=t[n+c]}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=r)}return r},at=Ft,Vt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,i,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!i.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*o;return t.getStorageForCapacity(p,i)}constructor(t,n,i,o,p=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=i,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let i=!0;return this._rb.push(t)!=this._arrayLength&&(i=!1),i}read(t,n){if(t.length!==this._arrayLength)return!1;let i=this._rb.availableRead;if(i<this._arrayLength)return!1;n&&i>this._arrayLength&&this._rb.pop(i-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=r)}return r},It=Vt;var Bt=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,i=void 0){i===void 0?i=r.DefaultExtraBytesPerEvent:i=Math.max(i,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+i)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,i,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,g)=>{let l=0;switch(c){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=l,this._encodeEventType[c]=g,this._decodeEventType[g]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(i),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,i){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(i)?i:-1),o+=8,o}_encode(t){let n=0,{type:i,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[i];n=this._writeHeader(p,i,o);let{data:c}=t,g=this._encodeParameterId[c.id],{value:l,normalized:h}=c;this._eventBytesView.setUint16(n,g),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[i];n=this._writeHeader(p,i,o);let{data:c}=t,{currentBar:g,currentBarStarted:l,tempo:h,timeSigNumerator:f,timeSigDenominator:m,playing:d}=c;this._eventBytesView.setUint32(n,g),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,h),n+=8,this._eventBytesView.setUint8(n,f),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,d?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[i];n=this._writeHeader(p,i,o);let{data:c}=t,{bytes:g}=c,l=0;for(;l<3;)this._eventBytesView.setUint8(n,g[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:f}=t;p=new TextEncoder().encode(f.instanceId)}else{let{data:f}=t;p=f.bytes}let c=p.length,g=this._eventSizeBytes[i];n=this._writeHeader(g+c,i,o),this._eventBytesView.setUint32(n,c),n+=4;let l=n+c;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let i=this._eventBytesView.getFloat64(t);switch(i===-1&&(i=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let g=this._decodeParameterId[o];return{type:n,time:i,data:{id:g,value:p,normalized:c}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let h=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:i,data:{currentBar:o,currentBarStarted:p,tempo:c,timeSigNumerator:g,timeSigDenominator:l,playing:h}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],p=0;for(;p<3;)o[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:i,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(o);if(p.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let g={instanceId:new TextDecoder().decode(p)};return{type:n,time:i,data:g}}else return{type:n,time:i,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,i=this._rb.availableWrite,o=0,p=0;for(;p<n;){let c=t[p],g=this._encode(c),l=g.byteLength,h=0;if(i>=l)l===0?o++:h=this._rb.push(g);else break;i-=h,p++}return p-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,i=0;for(;n>0;){i=this._rb.pop(this._eventSizeArray),n-=i;let o=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,o-4);i=this._rb.pop(p),n-=i;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let i=-1;n in this._parameterCodes?i=this._parameterCodes[n]:(i=this._generateParameterCode(),this._parameterCodes[n]=i),this._encodeParameterId[n]=i,this._decodeParameterId[i]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=r)}return r},rt=Bt,Nt=(e,a,...r)=>{let s=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},ce=Nt,Lt=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=r)}return r},Rt=Lt,Tt=e=>{let a=globalThis,r=(p,c)=>c===0?p:p**1.5**-c,s=(p,c)=>c===0?p:p**1.5**c,t=(p,c,g,l=0)=>r(c===0&&g===1?p:(p-c)/(g-c)||0,l),n=(p,c,g,l=0)=>c===0&&g===1?s(p,l):s(p,l)*(g-c)+c,i=(p,c,g)=>p>=c&&p<=g;class o{constructor(c,g={}){let{type:l,label:h,defaultValue:f,minValue:m,maxValue:d,discreteStep:E,exponent:w,choices:x,units:v}=g;l===void 0&&(l="float"),h===void 0&&(h=""),f===void 0&&(f=0),x===void 0&&(x=[]),l==="boolean"||l==="choice"?(E=1,m=0,x.length?d=x.length-1:d=1):(m===void 0&&(m=0),d===void 0&&(d=1),E===void 0&&(E=0),w===void 0&&(w=0),v===void 0&&(v=""));let A=`Param config error | ${c}: `;if(m>=d)throw Error(A.concat("minValue must be less than maxValue"));if(!i(f,m,d))throw Error(A.concat("defaultValue out of range"));if(E%1||E<0)throw Error(A.concat("discreteStep must be a non-negative integer"));if(E>0&&(m%1||d%1||f%1))throw Error(A.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!x.length)throw Error(A.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=h,this.type=l,this.defaultValue=f,this.minValue=m,this.maxValue=d,this.discreteStep=E,this.exponent=w,this.choices=x,this.units=v}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=o)}return o},Dt=Tt,Wt=e=>{let a=globalThis,r=128,s="0_0";class t{static _tables;static _tableReferences;constructor(i,o,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=i,this.values=new Float32Array(r),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=i;this._discrete=!!c,this._N=this._discrete?0:o,this._n=0,this._startValue=i.defaultValue,this._endValue=i.defaultValue,this._currentValue=i.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(i){if(i===s)return;let{id:o}=this.info,p=t._tableReferences[i];if(p){let c=p.indexOf(o);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[i],delete t._tableReferences[i])}}setSkew(i){if(this._skew===i||this._discrete)return;if(i<-1||i>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,i].join("_"),p=this._tableKey,{id:c}=this.info;if(o!==p){if(t._tables[o]){let g=t._tableReferences[o];g?g.push(c):t._tableReferences[o]=[c]}else{let g=Math.abs(i);g=Math.pow(3-g,g*(g+2));let l=g===1,h=this._N,f=new Float32Array(h+1);if(l)for(let m=0;m<=h;++m)f[m]=m/h;else for(let m=0;m<=h;++m)f[m]=(m/h)**g;t._tables[o]=f,t._tableReferences[o]=[c]}this._removeTableReference(p),this._skew=i,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(i,o=!0){this._n=this._N,this._startValue=i,this._endValue=i,this._currentValue=i,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(i),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(i){i!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=i,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(i,o){if(this.done)return;let p=o-i,c=0,g=this._N-this._n;if(this._discrete||!g)c=p;else{if(g<p&&(c=Math.min(p-g,r),o-=c),o>i)if(this._inverted)for(let l=i;l<o;++l){let h=1-this._table[this._N-++this._n];this.values[l]=this._startValue+h*this._deltaValue}else for(let l=i;l<o;++l){let h=this._table[++this._n];this.values[l]=this._startValue+h*this._deltaValue}c>0&&(i=o,o+=c)}c>0&&(this.values.fill(this._endValue,i,o),this._filled+=c),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(i){return this._endValue===i&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},zt=Wt,$t=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:s}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:i,WamParameter:o,WamParameterInterpolator:p}=t;class c extends r{constructor(l){super();let{groupId:h,moduleId:f,instanceId:m,useSab:d}=l.processorOptions;if(!f)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=h,this.moduleId=f,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!d&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let h=0;for(;h<l.length;)this._eventQueue.push({id:0,event:l[h]}),h++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){s.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,h,f){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),d=0;for(;d<m.length;){let{range:E,events:w}=m[d],[x,v]=E,A=0;for(;A<w.length;)this._processEvent(w[A]),A++;this._interpolateParameterValues(x,v),this._process(x,v,l,h,f),d++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let h=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(h,256)})}_configureSab(){let h=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(h),this._eventReader.setParameterIds(h)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:h}})}async _onMessage(l){if(l.data.request){let{id:h,request:f,content:m}=l.data,d={id:h,response:f},E=f.split("/"),w=E[0],x=E[1];if(d.content="error",w==="get")if(x==="parameterInfo"){let{parameterIds:v}=m;v.length||(v=Object.keys(this._parameterInfo));let A={},y=0;for(;y<v.length;){let _=v[y];A[_]=this._parameterInfo[_],y++}d.content=A}else if(x==="parameterValues"){let{normalized:v,parameterIds:A}=m;d.content=this._getParameterValues(v,A)}else x==="state"?d.content=this._getState():x==="compensationDelay"&&(d.content=this.getCompensationDelay());else if(w==="set"){if(x==="parameterValues"){let{parameterValues:v}=m;this._setParameterValues(v,!0),delete d.content}else if(x==="state"){let{state:v}=m;this._setState(v),delete d.content}}else if(w==="add"){if(x==="event"){let{event:v}=m;this._eventQueue.push({id:h,event:v}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(x==="events"){let v=this._eventQueue.map(A=>A.id);this.clearEvents(),d.content=v}}else if(w==="connect"){if(x==="events"){let{wamInstanceId:v,output:A}=m;this._connectEvents(v,A),delete d.content}}else if(w==="disconnect"){if(x==="events"){let{wamInstanceId:v,output:A}=m;this._disconnectEvents(v,A),delete d.content}}else if(w==="initialize"){if(x==="processor")this._initialize(),this._initialized=!0,delete d.content;else if(x==="eventSab"){let{mainToAudioEventSab:v,audioToMainEventSab:A}=m;this._audioToMainEventSab=A,this._mainToAudioEventSab=v;let y=Object.keys(this._parameterInfo);this._eventWriter=new i(n,this._audioToMainEventSab,y),this._eventReader=new i(n,this._mainToAudioEventSab,y),this._eventSabReady=!0,delete d.content}}this.port.postMessage(d)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,h){let f={};(!h||!h.length)&&(h=Object.keys(this._parameterState));let m=0;for(;m<h.length;){let d=h[m],E=this._parameterState[d];f[d]={id:d,value:l?E.normalizedValue:E.value,normalized:l},m++}return f}_setParameterValues(l,h){let f=Object.keys(l),m=0;for(;m<f.length;)this._setParameterValue(l[f[m]],h),m++}_setParameterValue(l,h){let{id:f,value:m,normalized:d}=l,E=this._parameterState[f];if(!E)return;d?E.normalizedValue=m:E.value=m;let w=this._parameterInterpolators[f];h?w.setEndValue(E.value):w.setStartValue(E.value)}_interpolateParameterValues(l,h){let f=Object.keys(this._parameterInterpolators),m=0;for(;m<f.length;)this._parameterInterpolators[f[m]].process(l,h),m++}_connectEvents(l,h){s.connectEvents(this.groupId,this.instanceId,l,h)}_disconnectEvents(l,h){if(typeof l>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,l,h)}_getProcessingSlices(){let l="add/event",{currentTime:h,sampleRate:f}=a,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((v,A)=>v.event.time-A.event.time),this._eventQueueRequiresSort=!1);let d=0;for(;d<this._eventQueue.length;){let{id:v,event:A}=this._eventQueue[d],y=A.time-h,_=y>0?Math.round(y*f):0;if(_<this._samplesPerQuantum)m[_]?m[_].push(A):m[_]=[A],v?this.port.postMessage({id:v,response:l}):this._eventSabReady?this._eventWriter.write(A):this.port.postMessage({event:A}),this._eventQueue.shift(),d=-1;else break;d++}let E=[],w=Object.keys(m);w[0]!=="0"&&(w.unshift("0"),m[0]=[]);let x=w.length-1;for(d=0;d<w.length;){let v=w[d],A=parseInt(v),y=d<x?parseInt(w[d+1]):this._samplesPerQuantum;E.push({range:[A,y],events:m[v]}),d++}return E}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,h,f,m,d){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Ot=$t,Le=at(),Re=rt(),nt=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await ce(r,at,a),await ce(r,rt,a),await ce(r,It,a),await ce(r,Rt,a),await ce(r,Dt,a),await ce(r,zt,a),await ce(r,Ot,a)}constructor(e,a){let{audioContext:r,groupId:s,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:s,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let s=e[a],t="add/event",n=this._generateMessageId(),i=!1;new Promise((o,p)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{i||p()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(o=>{i=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:s,eventSab:t}=a;if(r){let{id:n,content:i}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(i))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:i}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(i),this._eventReader.setParameterIds(i);return}this._mainToAudioEventSab=Re.getStorageForEventCapacity(Le,n),this._audioToMainEventSab=Re.getStorageForEventCapacity(Le,n),this._eventWriter=new Re(Le,this._mainToAudioEventSab,i),this._eventReader=new Re(Le,this._audioToMainEventSab,i);let o="initialize/eventSab",p=this._generateMessageId();new Promise((c,g)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var O=e=>Math.max(0,Math.min(1,e)),Y=(e,a,r)=>e<a?a:e>r?r:e;function fe(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function be(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(s===0&&t===1)return O(n(a));let i=(a-s)/(t-s||1);return O(n(Number.isFinite(i)?i:0))}function Te(e,a){let r=O(a),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,i=g=>s===0?g:Math.pow(g,Math.pow(1.5,s)),o=t===0&&n===1?i(r):i(r)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=o;return p>0&&(c=t+Math.round((o-t)/p)*p),Y(c,t,n)}function st(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),i=2;t>=500?i=0:t>=20||n>=100?i=1:t>=1?i=2:i=3;let o=a.toFixed(i);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function mt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Oe(e){let a=document.createElement("span");return a.textContent=e,a}var Se=`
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
`,it={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Me="#FF8800",ht="#FFB259",ze="#4ADE80";function Ee(e,a,r,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function bt(e,a,r,s,t){let n=Ee(e,a,r,s),i=Ee(e,a,r,t),o=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${i.x.toFixed(2)} ${i.y.toFixed(2)}`}function Gt(e,a,r,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let i=it[e]||it.obsidian,o=-135+O(t)*270,p=Ee(50,50,39.6,o),c=Ee(50,50,45.2,o),g=[];for(let l=0;l<=12;l++){let h=-135+270*l/12,f=l%2===0,m=Ee(50,50,f?45.5:46.2,h),d=Ee(50,50,f?49:48.2,h);g.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="rgba(210,218,224,${f?.7:.36})" stroke-width="${f?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${Me}"/>
        <stop offset="62%" stop-color="${ht}"/>
        <stop offset="100%" stop-color="${ze}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${g.join("")}</g>
    <path d="${bt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${ze}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${ze}"/>
    </g>
  `,n}var Ht="riffbox-studio",Ut=3,Ge="kv",De=null;function ft(){return De||(De=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=s=>{a||(a=!0,e(s))};try{let s=indexedDB.open(Ht,Ut);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>r(s.result),s.onerror=()=>r(null),s.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),De)}function Xe(e){return`pluginUserPresets:${e}`}function wt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,s]of Object.entries(e)){let t=Number(s);r&&Number.isFinite(t)&&(a[r]=t)}return a}function xt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,i=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!i)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${s}`,p=o,c=1;for(;r.has(p);)c+=1,p=`${o}-${c}`;r.add(p);let g=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:p,name:i,createdAt:g,values:wt(n.values)})}return a}function kt(e){return`riffbox:${Xe(e)}`}function je(e){try{let a=window.localStorage.getItem(kt(e));return a?xt(JSON.parse(a)):[]}catch{return[]}}function We(e,a){try{return window.localStorage.setItem(kt(e),JSON.stringify(a)),!0}catch{return!1}}async function qt(e){let a=await ft();return a?new Promise(r=>{try{let s=a.transaction(Ge,"readonly").objectStore(Ge).get(Xe(e));s.onsuccess=()=>r(xt(s.result)),s.onerror=()=>r(je(e))}catch{r(je(e))}}):je(e)}async function jt(e,a){let r=await ft();return r?new Promise(s=>{try{let t=r.transaction(Ge,"readwrite");t.objectStore(Ge).put(JSON.parse(JSON.stringify(a)),Xe(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(We(e,a)),t.onabort=()=>s(We(e,a))}catch{s(We(e,a))}}):We(e,a)}var ot=new WeakMap,Ve=null,lt=0;function Kt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Ve;return a&&!a.node?(a.node=e,ot.set(e,a),Ve=null,a):ot.get(e)??null}function vt(e,a){if(!e)return;let r=Kt(e);r&&r.addControl(a)}function Yt(e){let a=[],r=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:wt(s.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function Qt(e,a,r){let s=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=Yt(r.presets),n=[],i=[],o="__custom",p=!1,c=!1,g="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-prev",h.textContent="\u25C0",h.title="Previous preset",h.setAttribute("aria-label","Previous preset");let f=document.createElement("button");f.type="button",f.className="pp-wgk-preset-arrow pp-wgk-preset-next",f.textContent="\u25B6",f.title="Next preset",f.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let d=document.createElement("select");d.className="pp-wgk-preset-select",d.setAttribute("aria-label","Preset"),d.title="Choose a factory or user preset",m.appendChild(d);let E=document.createElement("button");E.type="button",E.className="pp-wgk-preset-save",E.textContent="+ Save",E.title="Save the current knob positions as a custom preset",E.setAttribute("aria-label","Save current settings as a custom preset"),l.append(h,m,f,E);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let x=document.createElement("input");x.type="text",x.className="pp-wgk-preset-input",x.maxLength=32,x.placeholder="Preset name",x.setAttribute("aria-label","New preset name"),x.autocomplete="off",x.spellcheck=!1;let v=document.createElement("button");v.type="submit",v.className="pp-wgk-preset-confirm",v.textContent="Save";let A=document.createElement("button");A.type="button",A.className="pp-wgk-preset-cancel",A.textContent="Cancel",w.append(x,v,A),a.append(l,w);let y=()=>[...t.map((P,S)=>({key:`f:${S}`,kind:"factory",name:P.name,values:P.values})),...n.map(P=>({key:`u:${P.id}`,kind:"user",name:P.name,values:P.values}))],_=()=>{let P=new Set,S=[];for(let C of i)P.has(C.paramId)||(P.add(C.paramId),S.push(C));return S},I=()=>{let P={};for(let S of _()){let C=S.getValue();Number.isFinite(C)&&(P[S.paramId]=C)}return P},N=(P,S)=>Object.prototype.hasOwnProperty.call(P,S.paramId)&&Number.isFinite(P[S.paramId])?P[S.paramId]:S.defaultValue,R=P=>{let S=_();if(S.length===0)return!1;for(let C of S){let $=C.getValue(),W=N(P.values,C);if(!Number.isFinite($)||Math.abs($-W)>Math.max(1e-4,Math.abs(W)*5e-4))return!1}return!0},V=()=>{let P=JSON.stringify([t.map(S=>S.name),n.map(S=>[S.id,S.name])]);if(P!==g){g=P,d.innerHTML="";let S=document.createElement("option");S.value="__custom",S.textContent="Custom",S.disabled=!0,d.appendChild(S);let C=document.createElement("optgroup");C.label="Factory Presets",t.forEach((W,D)=>{let ie=document.createElement("option");ie.value=`f:${D}`,ie.textContent=W.name,C.appendChild(ie)}),d.appendChild(C);let $=document.createElement("optgroup");if($.label="User Saved Presets",n.length===0){let W=document.createElement("option");W.value="__none",W.textContent="No saved presets yet",W.disabled=!0,$.appendChild(W)}else n.forEach(W=>{let D=document.createElement("option");D.value=`u:${W.id}`,D.textContent=W.name,$.appendChild(D)});d.appendChild($)}d.value=o,d.value!==o&&(d.value="__custom")},z=()=>{if(c||p)return;let S=y().find(C=>R(C));o=S?S.key:"__custom",V()},M=(P,S,C)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:P,presetKind:S,values:{...C}}}))}catch{}},B=P=>{c=!0;try{let S=new Map;for(let C of _())S.set(C.paramId,N(P.values,C));for(let C of i){let $=S.get(C.paramId);if($!==void 0)try{C.apply($)}catch{}}}finally{c=!1}o=P.key,V(),M(P.name,P.kind,I())},G=P=>{let S=y();if(S.length===0)return;let C=S.findIndex(D=>D.key===o),$=C<0?P>0?0:S.length-1:(C+P+S.length)%S.length;B(S[$]);let W=d.value;d.value=W};h.addEventListener("click",()=>G(-1)),f.addEventListener("click",()=>G(1)),d.addEventListener("change",()=>{let P=y().find(S=>S.key===d.value);P?B(P):V()});let de="",ve=()=>{let P=y().find(C=>C.key===o),S=`My Preset ${n.length+1}`;P&&P.name.toLowerCase()!=="init"&&(S=`${P.name} Custom`),n.some(C=>C.name.toLowerCase()===S.toLowerCase())&&(S=`My Preset ${n.length+1}`),de=S,x.value=S,w.hidden=!1,window.setTimeout(()=>{try{x.focus({preventScroll:!0}),x.select()}catch{}},0)},Q=()=>{w.hidden=!0},we=(P,S)=>{E.textContent=P,E.dataset.state=S?"saved":"error",window.setTimeout(()=>{p||(E.textContent="+ Save",delete E.dataset.state)},1300)},xe=async()=>{let P=x.value.trim().slice(0,32)||de||`My Preset ${n.length+1}`,S=I(),C=n.find(D=>D.name.toLowerCase()===P.toLowerCase()),$="";if(C)C.values=S,C.createdAt=Date.now(),$=`u:${C.id}`;else{lt+=1;let D=`p${Date.now().toString(36)}${lt.toString(36)}`;n.push({id:D,name:P,values:S,createdAt:Date.now()}),$=`u:${D}`}let W=await jt(s,n);p||(Q(),o=$,V(),we(W?"Saved":"Save failed",W),M(P,"user",S))};E.addEventListener("click",()=>{if(!w.hidden){Q();return}ve()}),A.addEventListener("click",()=>{Q();try{E.focus({preventScroll:!0})}catch{}}),x.addEventListener("keydown",P=>{P.key==="Escape"&&(P.preventDefault(),Q())}),w.addEventListener("submit",P=>{P.preventDefault(),xe()});let te=()=>{window.setTimeout(z,0)};e.addEventListener("pointerup",te),e.addEventListener("keyup",te),e.addEventListener("wheel",()=>window.setTimeout(z,30),{passive:!0});let U={node:null,element:l,addControl:P=>{i.push(P)}};return Ve=U,V(),(async()=>{let P=await qt(s);if(p)return;n=P;let S=y();o.startsWith("u:")&&!S.some(C=>C.key===o)&&(o="__custom"),V(),z()})(),{element:l,destroy:()=>{p=!0,Ve===U&&(Ve=null),e.removeEventListener("pointerup",te),e.removeEventListener("keyup",te)}}}function yt(e){fe("pp-wgk-base",Se);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let g of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${g}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let g=document.createElement("span");g.className="pp-wgk-kicker",g.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(g)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let i=document.createElement("span");if(i.textContent=e.title,i.style.minWidth="0",i.style.overflow="hidden",i.style.textOverflow="ellipsis",t.append(n,i),s.appendChild(t),r.appendChild(s),e.subtitle){let g=Oe(e.subtitle);g.className="pp-wgk-subtitle",r.appendChild(g)}let o=Qt(a,r,e);a.appendChild(r);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:p,presetBar:o.element}}function _t(e=2,a={}){fe("pp-wgk-base",Se);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function Et(e){fe("pp-wgk-base",Se);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}function Mt(e=""){fe("pp-wgk-base",Se);let a=document.createElement("div");return a.className=`pp-wgk-panel${e?` ${e}`:""}`,a}var Ke=0;function Jt(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function Xt(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function St(e,a,r,s={}){fe("pp-wgk-base",Se),Ke+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Ke}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||Me,i=s.size||70,o=s.cap||"obsidian",p=s.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":ht),c=t.label||t.id,g=document.createElement("div");if(g.className="pp-wgk-knob",g.style.setProperty("--wgk-knob-size",`${i}px`),g.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let M=Oe(c.toUpperCase());M.className="pp-wgk-knob-label",M.title=c,g.appendChild(M)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",c);let h=be(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),f=Gt(o,n,p,Ke,h);l.appendChild(f),g.appendChild(l);let m=null;s.showValue!==!1&&(m=Oe(""),m.className="pp-wgk-knob-value",g.appendChild(m));let d=f.querySelector(".pp-wgk-knob-arc"),E=f.querySelector(".pp-wgk-knob-arc-glow"),w=f.querySelector(".pp-wgk-knob-pointer"),x=document.createElement("span");x.className="pp-wgk-knob-aura",x.setAttribute("aria-hidden","true"),l.insertBefore(x,f),e&&sa(e,g,l,E,d,n);let v=Number(t.minValue),A=Number(t.maxValue),y=Number(t.defaultValue),_=Te(t,be(t,Number.isFinite(r)?r:y)),I=()=>{let M=be(t,_),B=-135+M*270;if(d&&E)if(M>.004){let G=bt(50,50,41.5,-135,B);d.setAttribute("d",G),E.setAttribute("d",G),d.style.opacity="1",E.style.opacity="0.7"}else d.setAttribute("d",""),E.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${B.toFixed(2)} 50 50)`),m&&(m.textContent=st(t,_)),l.setAttribute("aria-valuemin",String(v)),l.setAttribute("aria-valuemax",String(A)),l.setAttribute("aria-valuenow",String(_)),l.setAttribute("aria-valuetext",st(t,_))},N=(M,B=!1)=>{if(!Number.isFinite(M))return;let G=Te(t,be(t,M));if(!B&&Math.abs(G-_)<1e-12){I();return}_=G,I(),B&&(s.onInput?s.onInput(_):mt(e,t.id,_),Xt(g,t.id,_))},R=(M,B=!1)=>N(Te(t,O(M)),B),V=null;l.addEventListener("pointerdown",M=>{if(!(M.button!==void 0&&M.button!==0)){V={pointerId:M.pointerId,startY:M.clientY,startNorm:be(t,_)};try{l.setPointerCapture(M.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),M.preventDefault()}}),l.addEventListener("pointermove",M=>{if(!V||V.pointerId!==M.pointerId)return;let B=M.shiftKey?480:150;R(V.startNorm+(V.startY-M.clientY)/B,!0)});let z=M=>{!V||M&&V.pointerId!==M.pointerId||(V=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",z),l.addEventListener("pointercancel",z),l.addEventListener("lostpointercapture",z),l.addEventListener("wheel",M=>{M.preventDefault();let B=be(t,_),G=(M.deltaY<0?1:-1)*(M.shiftKey?.008:.025);R(B+G,!0)},{passive:!1}),l.addEventListener("dblclick",()=>N(y,!0)),l.addEventListener("keydown",M=>{let B=be(t,_);if(M.key==="ArrowUp"||M.key==="ArrowRight")B+=M.shiftKey?.1:.02;else if(M.key==="ArrowDown"||M.key==="ArrowLeft")B-=M.shiftKey?.1:.02;else if(M.key==="PageUp")B+=.1;else if(M.key==="PageDown")B-=.1;else if(M.key==="Home")B=0;else if(M.key==="End")B=1;else return;M.preventDefault(),R(B,!0)}),e&&vt(e,{paramId:t.id,getValue:()=>_,apply:M=>N(M,!0),defaultValue:y}),Jt(g,t.id,M=>N(M,!1)),I(),{el:g,info:t,getValue:()=>_,setValue:N,setFromCode:M=>{Number.isFinite(M)&&(_=Te(t,be(t,M)),I())}}}function Pt(e,a,r,s={}){fe("pp-wgk-base",Se);let t=s.accent||Me,n=a.length?a:["Off","On"],i=Y(Math.round(r),0,n.length-1),o=Y(Math.round(s.defaultIndex??r),0,n.length-1),p=document.createElement("div");p.className="pp-wgk-switch",p.style.setProperty("--wgk-accent",t);let c=Oe(e.toUpperCase());c.className="pp-wgk-switch-label";let g=document.createElement("button");g.type="button",g.className="pp-wgk-switch-btn",g.setAttribute("role","switch"),g.setAttribute("aria-label",s.ariaLabel||e);let l=document.createElement("span");l.className="pp-wgk-switch-rail";let h=document.createElement("span");h.className="pp-wgk-switch-knob",l.appendChild(h);let f=document.createElement("span");f.className="pp-wgk-switch-text",g.append(l,f),p.append(c,g);let m=()=>{let E=n.length===2?i===1:i>0;g.setAttribute("aria-checked",String(E)),f.textContent=n[i]||"";let w=n.length===2?n[1-i]:n[(i+1)%n.length];g.title=w?`Switch to ${w}`:e};g.addEventListener("click",()=>{i=n.length===2?1-i:(i+1)%n.length,m(),s.onChange&&s.onChange(i)});let d=(E,w=!1)=>{let x=Y(Math.round(E),0,n.length-1);if(x===i){m();return}i=x,m(),w&&s.onChange&&s.onChange(i)};if(s.node&&s.paramId){let E=s.paramId;vt(s.node,{paramId:E,getValue:()=>i,apply:w=>{let x=Y(Math.round(w),0,n.length-1);d(x,!0),mt(s.node,E,x)},defaultValue:o})}return m(),{el:p,getIndex:()=>i,setIndex:d}}var ke=32,ee=64,pt=new WeakMap;function Zt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function ct(e,a=0,r=1){let s=Number(e);return Number.isFinite(s)?Y(s,a,r):a}function dt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ke),wave:new Float32Array(ee),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function ea(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let s=a.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(r=s)}}catch{}if(!r)try{let s=a&&a.context;if(s&&typeof s.createAnalyser=="function"&&typeof a.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function ta(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,s=null;try{r&&typeof r.getMeterState=="function"&&(s=r.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,i=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of i){let c=Number(s[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of o){let c=Number(s[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=ct(t),e.meterPeak=ct(n)}function aa(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let s=e.lastSample>0?Y((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,ea(e),ta(e,a);let t=0,n=0,i=0,o=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,x=0,v=0;for(let y=0;y<w.length;y++){let _=w[y];x+=_*_;let I=_<0?-_:_;I>v&&(v=I)}t=Math.sqrt(x/Math.max(1,w.length)),n=v;let A=Math.max(1,Math.floor(w.length/ee));for(let y=0;y<ee;y++)r.wave[y]=Y(w[Math.min(w.length-1,y*A)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,x=0,v=0;for(let y=0;y<w.length;y++){let _=(w[y]-128)/128;x+=_*_;let I=_<0?-_:_;I>v&&(v=I)}t=Math.sqrt(x/Math.max(1,w.length)),n=v;let A=Math.max(1,Math.floor(w.length/ee));for(let y=0;y<ee;y++)r.wave[y]=Y(((w[Math.min(w.length-1,y*A)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let w=e.freq.length,x=Math.max(2,Math.floor(w*.06)),v=Math.max(x+1,Math.floor(w*.28)),A=Math.max(v+1,Math.floor(w*.82)),y=(_,I)=>{let N=0,R=Math.min(w,I);for(let V=_;V<R;V++)N+=e.freq[V];return R>_?N/(R-_)/255:0};i=y(1,x),o=y(x,v),p=y(v,A);for(let _=0;_<ke;_++){let I=_/ke,N=(_+1)/ke,R=Math.max(1,Math.floor(1+Math.pow(I,1.8)*(w-2))),V=Math.max(R+1,Math.floor(1+Math.pow(N,1.8)*(w-2))),z=0;for(let M=R;M<Math.min(w,V);M++)z=Math.max(z,e.freq[M]);r.spectrum[_]=Math.pow(z/255,.82)}}}catch{}let g=O(Math.max(t*2.8,e.meterLevel));n=O(Math.max(n*1.35,e.meterPeak,g*.82));let l=g>.014||n>.03;if(!c)for(let w=0;w<ke;w++){let x=l?n*Math.pow(1-w/ke,.8)*(.55+.45*Math.sin(a*.004+w*.7)):0;r.spectrum[w]+=(Math.max(0,x)-r.spectrum[w])*.25}let h=Y(s*28,.05,.7),f=Y(s*6.5,.02,.25);r.level+=(g-r.level)*(g>r.level?h:f),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-s*5.2)),r.bass+=(O(i*1.25)-r.bass)*(i>r.bass?.45:.16),r.mid+=(O(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(O(p*1.35)-r.high)*(p>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(g-e.slowLevel)*(g>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let d=O(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));r.transient=d,d>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,d*1.15)),e.springVel+=d*6.5),e.kick*=Math.exp(-s*4.8);let E=l?r.level*.55+r.peak*.65:0;return e.springVel+=(E-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=O(Math.max(e.kick,e.spring*.55)),r}function ra(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=dt(e);return r.triedAnalyser=!0,r}let a=pt.get(e);return a||(a=dt(e),pt.set(e,a)),a}function ut(e){let a=ra(e);return aa(a,Zt())}var Fe=[],na=new WeakMap,gt=new WeakMap,Qe=new WeakMap,Ie=0,$e=0;function sa(e,a,r,s,t,n){Fe.push({node:e,el:a,stage:r,glowEl:s,arcEl:t,accent:n,deadFrames:0}),ca()}function ia(e){let a=(e||Me).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function Ye(e,a){let[r,s,t]=ia(e);return`rgba(${r},${s},${t},${O(a).toFixed(3)})`}function oa(e,a){if(!e||gt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",r.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(ee),new Float32Array(ee),new Float32Array(ee)],deadFrames:0};a.overlayList.push(n),gt.set(e,n)}function la(e,a,r,s){let t=Qe.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Qe.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>oa(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function pa(e,a,r){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let i=t.width,o=t.height;n.clearRect(0,0,i,o);let p=r/1e3,c=a.level,g=a.peak,l=Math.min(1.4,a.spring),h=O(c*.62+l*.48+g*.18),f=Me;e.trails.pop();let m=new Float32Array(ee);for(let y=0;y<ee;y++){let _=a.wave[y]||0,I=Math.sin(p*2.2+y*.36)*.14+Math.sin(p*3.7+y*.91)*.05;m[y]=_*(.35+g*.9+l*.35)+I*(a.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let d=o*.58,E=o*(.04+Math.min(.14,h*.1+g*.055));for(let y=e.trails.length-1;y>=0;y--){let _=e.trails[y],I=(.1+h*.32)*(1-y*.3);n.beginPath();for(let N=0;N<ee;N++){let R=N/(ee-1)*i,V=d+_[N]*E;N===0?n.moveTo(R,V):n.lineTo(R,V)}n.strokeStyle=Ye(f,I),n.lineWidth=Math.max(.7,(.8+h*1.35)*(1-y*.2)*(i/480)),n.lineJoin="round",n.shadowColor=f,n.shadowBlur=4+g*8+l*5,n.stroke()}let w=ke,x=Math.max(1,i*.0035),v=Math.max(1.2,(i-x*(w-1))/w-x),A=o*(.06+Math.min(.2,h*.15+l*.06));for(let y=0;y<w;y++){let _=a.spectrum[y]||0;!a.active&&_<.01&&(_=.05+.05*Math.max(0,Math.sin(p*2.4+y*.55)));let I=Math.pow(O(_),.85)*(.35+h*.75),N=Math.max(1,I*A),R=y*(v+x),V=n.createLinearGradient(0,o,0,o-N);V.addColorStop(0,Ye(Me,.08+h*.18)),V.addColorStop(.65,Ye(ze,.2+h*.3)),V.addColorStop(1,`rgba(74,222,128,${(.16+h*.42).toFixed(3)})`),n.fillStyle=V,n.shadowColor=f,n.shadowBlur=2+g*5,n.fillRect(R,o-N,v,N)}n.restore()}function Je(e){Ie=0;let a=!1;for(let r=Fe.length-1;r>=0;r--){let s=Fe[r];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&Fe.splice(r,1);continue}s.deadFrames=0,a=!0;let t=s.el.closest(".pp-wgk");t&&la(t,s.node,s.accent,e);let n=ut(s.node),i=O(n.level*.52+n.peak*.42+n.kick*.55),o=Y(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",i.toFixed(3)),s.stage.style.setProperty("--wgk-spring",o.toFixed(3)),s.stage.classList.toggle("is-hot",i>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=Y(.28+n.level*.32+o*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${s.accent})`:"")}Fe.forEach(r=>{if(!r.el.isConnected)return;let s=r.el.closest(".pp-wgk");if(!s)return;let t=Qe.get(s);if(!t)return;let n=ut(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let i of t.overlayList)i.overlay.isConnected&&i.canvas.offsetParent!==null&&(a=!0,pa(i,n,e));for(let i of t.meterList){if(!i.isConnected)continue;let o=na.get(i);if(!o)continue;let p=Number(i.dataset.ppSet||"0");e-p>160&&o.set(n.level,Math.max(n.peak,n.kick)),i.style.setProperty("--wgk-pulse",O(n.level*.5+n.kick*.7).toFixed(3))}}),a?($e=0,Ie=requestAnimationFrame(Je)):($e+=1,$e<40&&(Ie=requestAnimationFrame(Je)))}function ca(){typeof requestAnimationFrame=="function"&&(Ie||($e=0,Ie=requestAnimationFrame(Je)))}var At={identifier:"com.riffbox.wam.clearshift-vocal",name:"PocketProd ClearShift Vocal Pitch",vendor:"PocketProd.",description:"Clarity-preserving vocal pitch and formant shifter with smooth overlapping grains.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","pitch","formant","vocal","shifter"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},da=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=r,n=6.283185307179586;class i extends s{constructor(p){super(p),this._blocks=0}_generateWamParameterInfo(){return{semitones:new t("semitones",{type:"float",label:"Semitones",defaultValue:0,minValue:-12,maxValue:12,discreteStep:1,units:"st"}),cents:new t("cents",{type:"float",label:"Fine Cents",defaultValue:0,minValue:-100,maxValue:100,units:"ct"}),formant:new t("formant",{type:"float",label:"Formant Shift",defaultValue:0,minValue:-6,maxValue:6,units:"st"}),formantLock:new t("formantLock",{type:"boolean",label:"Formant Lock",defaultValue:1,minValue:0,maxValue:1,discreteStep:1}),smoothness:new t("smoothness",{type:"float",label:"Grain Smoothness",defaultValue:.5,minValue:0,maxValue:1}),mix:new t("mix",{type:"float",label:"Dry / Wet",defaultValue:1,minValue:0,maxValue:1})}}_initialize(){super._initialize();let p=a.sampleRate||48e3,c=64;for(;c<p*.125+64;)c<<=1;this._cap=c,this._mask=c-1,this._ring=[new Float32Array(c),new Float32Array(c)],this._write=[0,0],this._phi=[0,.5],this._lpState=[0,0],this._svf=[new Float32Array(12),new Float32Array(12)],this._meter={ratio:1,semis:0,active:0,lat:20},this._env=0,this._blocks=0}_process(p,c,g,l){let h=g[0],f=l[0];if(!f||f.length===0)return;let m=a.sampleRate||48e3,d=this._cap,E=this._mask,w=this._parameterInterpolators,x=u=>w[u].values[p],v=Math.round(x("semitones")),A=Math.max(-100,Math.min(100,x("cents"))),y=Math.max(-6,Math.min(6,x("formant"))),_=x("formantLock")>=.5,I=Math.max(0,Math.min(1,x("smoothness"))),N=Math.max(0,Math.min(1,x("mix"))),R=v+A/100,V=Math.pow(2,R/12),z=!!(h&&h.length>0),M=Math.min(2,f.length),B=Math.max(64,Math.min(d-8,m*(.02+I*.07))),G=(1-V)/B,de=Math.pow(2,(y+(_?0:R))/12),ve=[620,1350,2650],Q=[.62,.34,.2],we=[3.2,4,4.6],xe=[0,0,0],te=[0,0,0],U=[0,0,0],se=[0,0,0];for(let u=0;u<3;u++){let J=Math.max(60,Math.min(m*.42,ve[u]*de)),ae=Math.tan(Math.PI*J/m),re=1/we[u],X=1/(1+ae*(ae+re));se[u]=re,xe[u]=X,te[u]=ae*X,U[u]=ae*ae*X}let P=_||Math.abs(y)>.01?.42:.22,S=1.7,C=V>1.0001?Math.min(.55,(V-1)*.7):0,$=V>1.0001?Math.max(1200,Math.min(m*.43,9e3/Math.pow(V,.85))):m*.43,W=1-Math.exp(-n*$/m),D=0;for(let u=0;u<M;u++){let J=f[u],ae=z?h[Math.min(u,h.length-1)]:null,re=this._ring[u],X=this._svf[u],ue=this._write[u],Z=this._phi[u],b=this._lpState[u],k=0;for(let F=p;F<c;F++){let T=ae?ae[F]:0;if(!Number.isFinite(T)){J[F]=0;continue}re[ue]=T,Z+=G,Z-=Math.floor(Z);let q=Z>=.5?Z-.5:Z+.5,ge=.5-.5*Math.cos(n*Z),ye=1-ge,oe=ue-Z*B,le=ue-q*B,me=Math.floor(oe),he=oe-me,_e=re[me&E]*(1-he)+re[me+1&E]*he,pe=Math.floor(le);he=le-pe;let Ue=re[pe&E]*(1-he)+re[pe+1&E]*he,Pe=_e*ge+Ue*ye;b+=(Pe-b)*W;let Be=Pe*(1-C)+b*C,Ne=0;for(let H=0;H<3;H++){let L=H*4,K=X[L],ne=X[L+1],Ae=Pe-ne,Ce=xe[H]*K+te[H]*Ae,qe=ne+te[H]*K+U[H]*Ae;X[L]=2*Ce-K,X[L+1]=2*qe-ne,Ne+=Ce*se[H]*Q[H]}Be=Be*(1-P)+Ne*S*P;let j=T*(1-N)+Be*N;Number.isFinite(j)||(j=0),j>1.6?j=1.6:j<-1.6&&(j=-1.6),J[F]=j,Math.abs(j)>D&&(D=Math.abs(j)),k+=j*j,ue=ue+1&E}this._write[u]=ue,this._phi[u]=Z,this._lpState[u]=b,u===0&&(this._lastRms=Math.sqrt(k/Math.max(1,c-p)))}if(M<f.length){let u=f[M];for(let J=p;J<c;J++)u[J]=0}let ie=this._lastRms||0;if(this._env+=(ie>this._env?.4:.08)*(ie-this._env),this._meter.ratio=V,this._meter.semis=R,this._meter.active=D>8e-4||this._env>8e-4?1:0,this._meter.lat=B/m*1e3,this._blocks++,this._blocks>=8){this._blocks=0;try{this.port.postMessage({__ppMeter:{ratio:this._meter.ratio,semis:this._meter.semis,active:this._meter.active,lat:this._meter.lat}})}catch{}}}}if(!r.PocketProdClearShiftProcessor){r.PocketProdClearShiftProcessor=i;try{a.registerProcessor(e,i)}catch(o){console.warn(o)}}return i},He=class extends nt{static async addModules(a,r){await super.addModules(a,r),await ce(a.audioWorklet,da,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={ratio:1,semis:0,active:0,lat:20},this.port.addEventListener("message",r=>{let s=r.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}};var Ze=class extends tt{constructor(a,r){super(a,r),Object.assign(this._descriptor,At)}async createAudioNode(){await He.addModules(this.audioContext,this.moduleId);let a=new He(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},s={};try{let[b,k]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=b||{},s=k||{}}catch(b){console.warn("ClearShift GUI could not read parameters",b)}let t=new Map;for(let b of Object.values(r)){if(!b||typeof b!="object")continue;let k=typeof b.id=="string"&&b.id?b.id:"";k&&t.set(k,{...b,id:k})}let n=b=>{let k=s[b]?.value;return Number.isFinite(k)?k:t.get(b)?.defaultValue??0},i=(b,k)=>{t.get(b)&&Promise.resolve(a.setParameterValues({[b]:{id:b,value:k,normalized:!1}})).catch(()=>{})},o=b=>Promise.resolve(a.setParameterValues(b)).catch(()=>{}),p=(b,k=0)=>`${b>=0?"+":""}${Number(b).toFixed(k)}`,c=b=>`${Math.round(b*100)}%`,g=b=>`${p(Math.round(b),0)} ct`,l=b=>`${p(b,1)} st`,h=yt({title:"ClearShift Vocal",subtitle:"GRAIN PITCH SHIFTER",tagline:"Overlap-add grain shifter. Keep the voice crisp while pitch and formant move.",accent:"#5ce1b9",variant:"obsidian",screws:!0,presetId:At.identifier,presets:[{name:"Deep Demon Formant (-5 st)",values:{semitones:-5,cents:0,formant:-5,formantLock:1,smoothness:.62,mix:1}},{name:"Chipmunk Harmony (+7 st)",values:{semitones:7,cents:0,formant:6,formantLock:1,smoothness:.52,mix:1}},{name:"Clean Pop Polish",values:{semitones:0,cents:6,formant:.5,formantLock:1,smoothness:.78,mix:.35}},{name:"Natural Emo Rap",values:{semitones:3,cents:0,formant:0,formantLock:1,smoothness:.66,mix:.45}},{name:"Octave Down",values:{semitones:-12,cents:0,formant:0,formantLock:1,smoothness:.58,mix:1}},{name:"Octave Up",values:{semitones:12,cents:0,formant:0,formantLock:1,smoothness:.5,mix:1}},{name:"Radio Voice",values:{semitones:1,cents:0,formant:2,formantLock:1,smoothness:.82,mix:1}},{name:"Thick Double",values:{semitones:0,cents:12,formant:0,formantLock:1,smoothness:.7,mix:.5}}]}),f=h.root,m=h.body;f.classList.add("pp-cs"),f.style.background="radial-gradient(120% 90% at 20% 0%, rgba(13,148,136,0.30), transparent 58%), linear-gradient(160deg, #071b1c 0%, #040d0e 52%, #08201f 100%)",f.style.borderColor="rgba(92,225,185,0.24)",f.style.setProperty("--wgk-ink","#eafff9"),f.style.setProperty("--wgk-ink-soft","#8cb8ae"),f.style.setProperty("--wgk-line","rgba(92,225,185,0.2)"),f.style.setProperty("--wgk-inset","rgba(2,12,13,0.42)"),fe("pp-cs-style",`.pp-cs::before{display:none !important;}
.pp-cs .pp-wgk-title-wrap{flex-basis:100%;}
.pp-cs .pp-wgk-subtitle{text-align:left;color:#5ce1b9;}
.pp-cs .pp-wgk-tagline{color:#8cb8ae;}
.pp-cs-canvas{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(92,225,185,0.22);background:#031012;box-shadow:inset 0 1px 0 rgba(255,255,255,0.06),0 8px 18px rgba(0,0,0,0.4);}
.pp-cs-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(92,225,185,0.2);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-cs-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#eafff9;letter-spacing:0.02em;}
.pp-cs-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#5ce1b9;letter-spacing:0.06em;}
.pp-cs-stepper{display:grid;grid-template-columns:44px minmax(0,1fr) 44px auto;gap:6px;align-items:stretch;min-width:0;}
.pp-cs-stepbtn{min-height:46px;padding:0;border-radius:10px;border:1px solid rgba(92,225,185,0.32);background:rgba(92,225,185,0.10);color:#b7f5e4;font-family:inherit;font-size:20px;font-weight:700;line-height:1;cursor:pointer;touch-action:manipulation;}
.pp-cs-stepbtn:disabled{opacity:0.35;}
.pp-cs-reset{min-height:46px;min-width:46px;padding:0 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#9fb5b0;font-family:inherit;font-size:10px;font-weight:700;cursor:pointer;touch-action:manipulation;}
.pp-cs-stepdisplay{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:4px 6px;border-radius:10px;border:1px solid rgba(255,255,255,0.08);background:rgba(0,0,0,0.28);}
.pp-cs-stepvalue{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:19px;font-weight:700;color:#eafff9;letter-spacing:0.02em;line-height:1.2;white-space:nowrap;}
.pp-cs-stepsub{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;letter-spacing:0.06em;text-transform:uppercase;color:#7fa99e;line-height:1.25;white-space:nowrap;}
.pp-cs-lock{display:flex;align-items:center;justify-content:space-between;gap:9px;padding:8px 9px;}
.pp-cs-lockcopy{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto;}
.pp-cs-locktitle{font-size:10px;font-weight:700;color:#eafff9;letter-spacing:0.02em;}
.pp-cs-lockhint{font-size:8.5px;line-height:1.3;color:#7fa99e;}
.pp-cs-lock .pp-wgk-switch{flex:0 0 auto;min-width:96px;max-width:122px;}
@media (max-width:350px){.pp-cs .pp-wgk-title{font-size:20px;letter-spacing:0.03em;}}`);let d={semitones:Math.max(-12,Math.min(12,Math.round(n("semitones")))),cents:n("cents"),formant:n("formant"),formantLock:n("formantLock")>=.5,smoothness:n("smoothness"),mix:n("mix")},E=document.createElement("div");E.className="pp-cs-strip";let w=document.createElement("span"),x=document.createElement("span");E.append(w,x),m.appendChild(E);let v=document.createElement("canvas");v.width=480,v.height=214,v.className="pp-cs-canvas",v.setAttribute("aria-label","ClearShift grain window visualizer"),m.appendChild(v);let A=document.createElement("div");A.className="pp-cs-stepper";let y=(b,k)=>{let F=document.createElement("button");return F.type="button",F.className="pp-cs-stepbtn",F.textContent=b,F.setAttribute("aria-label",k),F},_=y("\u2212","Semitone down"),I=y("+","Semitone up"),N=document.createElement("div");N.className="pp-cs-stepdisplay";let R=document.createElement("span");R.className="pp-cs-stepvalue";let V=document.createElement("span");V.className="pp-cs-stepsub",N.append(R,V);let z=document.createElement("button");z.type="button",z.className="pp-cs-reset",z.textContent="Reset",z.setAttribute("aria-label","Reset pitch to zero"),A.append(_,N,I,z),m.appendChild(A);let M=Mt("pp-cs-lock"),B=document.createElement("div");B.className="pp-cs-lockcopy";let G=document.createElement("span");G.className="pp-cs-locktitle",G.textContent="Formant Anchor";let de=document.createElement("span");de.className="pp-cs-lockhint",de.textContent="Anchor formants so high shifts stay natural.",B.append(G,de);let ve=Pt("Formant Lock",["Free","Locked"],d.formantLock?1:0,{accent:"#5ce1b9",ariaLabel:"Formant lock",node:a,paramId:"formantLock",defaultIndex:Math.round(t.get("formantLock")?.defaultValue??1),onChange:b=>{d.formantLock=b===1,i("formantLock",d.formantLock?1:0),U()}});M.append(B,ve.el),m.appendChild(M);let Q=null,we=null,xe="",te="",U=()=>{let b=d.semitones+d.cents/100,k=`SHIFT ${p(b,2)} st \xB7 FORMANT ${p(d.formant,1)} st`;k!==xe&&(xe=k,w.textContent=k,w.title=k);let F=`${d.formantLock?"LOCKED":"FREE"} \xB7 MIX ${Math.round(d.mix*100)}%`;F!==te&&(te=F,x.textContent=F)},se=()=>{let b=Math.round(d.semitones),k=Math.round(d.cents);R.textContent=`${p(b,0)} st`,V.textContent=`SHIFT ${p(b+k/100,2)} st`,_.disabled=b<=-12,I.disabled=b>=12,_.style.opacity=_.disabled?"0.35":"1",I.style.opacity=I.disabled?"0.35":"1"},P=b=>{let k=Math.max(-12,Math.min(12,Math.round(b)));k!==Math.round(d.semitones)&&(d.semitones=k,Q&&Q.setFromCode(k),se(),U(),i("semitones",k))};_.addEventListener("click",()=>P(d.semitones-1)),I.addEventListener("click",()=>P(d.semitones+1)),z.addEventListener("click",()=>{d.semitones=0,d.cents=0,Q&&Q.setFromCode(0),we&&we.setFromCode(0),se(),U(),o({semitones:{id:"semitones",value:0,normalized:!1},cents:{id:"cents",value:0,normalized:!1}})}),m.appendChild(Et("Vocal Shifter"));let S=_t(3,{gap:"10px 8px",narrowCols:2}),C=new Map,$=[],W=(b,k)=>{let F=k;b==="semitones"&&(F=Math.max(-12,Math.min(12,Math.round(F)))),b==="cents"&&(F=Math.max(-100,Math.min(100,F))),b in d&&(d[b]=F),i(b,F),(b==="semitones"||b==="cents")&&se(),U()},D=(b,k,F,T="obsidian",q=58,ge)=>{let ye=t.get(b);if(!ye)return null;let oe=St(a,ye,n(b),{accent:k,size:q,cap:T,format:F,label:ge,onInput:le=>W(b,le)});return C.set(b,oe),$.push(oe),S.appendChild(oe.el),oe};Q=D("semitones","#5ce1b9",b=>`${p(Math.round(b),0)} st`,"obsidian"),we=D("cents","#5ce1b9",g,"obsidian"),D("formant","#8ab4ff",l,"navy"),D("smoothness","#fbbf24",c,"aluminum",58,"Smoothness"),D("mix","#f2ede2",c,"bakelite"),m.appendChild(S),se(),U();let ie=b=>{let k=b&&b.detail&&b.detail.data;if(!k||!k.id)return;let F=t.get(k.id);if(!F)return;let T=Number(k.value);if(!Number.isFinite(T))return;if(k.normalized&&(T=F.minValue+T*(F.maxValue-F.minValue)),k.id==="formantLock"){d.formantLock=T>=.5,ve.setIndex(d.formantLock?1:0),U();return}let q=C.get(k.id);q&&(k.id==="semitones"&&(T=Math.max(-12,Math.min(12,Math.round(T)))),q.setFromCode(T),k.id in d&&(d[k.id]=T),(k.id==="semitones"||k.id==="cents")&&se(),U())};a.addEventListener("wam-automation",ie);let u=v.getContext("2d"),J=0,ae=!0,re=0,X=0,ue=(b,k,F,T,q)=>{u.beginPath(),u.moveTo(b+q,k),u.arcTo(b+F,k,b+F,k+T,q),u.arcTo(b+F,k+T,b,k+T,q),u.arcTo(b,k+T,b,k,q),u.arcTo(b,k,b+F,k,q),u.closePath()},Z=()=>{if(ae){if(re+=.016,U(),u){let b=v.width,k=v.height,F=typeof a.getMeterState=="function"?a.getMeterState():{},T=!!F.active,q=Number.isFinite(F.lat)?F.lat:20,ge=d.semitones+d.cents/100,ye=Number.isFinite(F.ratio)?F.ratio:Math.pow(2,ge/12),oe=Number.isFinite(F.semis)?F.semis:ge;u.save(),u.clearRect(0,0,b,k);let le=u.createLinearGradient(0,0,b,k);le.addColorStop(0,"#061a1c"),le.addColorStop(.55,"#031011"),le.addColorStop(1,"#082322"),u.fillStyle=le,u.fillRect(0,0,b,k);let me=u.createRadialGradient(b*.5,k*.36,8,b*.5,k*.36,b*.64);me.addColorStop(0,`rgba(92,225,185,${.12+.05*Math.sin(re*1.4)})`),me.addColorStop(.55,"rgba(92,225,185,0.03)"),me.addColorStop(1,"rgba(0,0,0,0)"),u.fillStyle=me,u.fillRect(0,0,b,k),u.lineWidth=1,u.strokeStyle="rgba(92,225,185,0.08)";for(let L=1;L<5;L++){let K=k/5*L;u.beginPath(),u.moveTo(0,K),u.lineTo(b,K),u.stroke()}for(let L=48;L<b;L+=96)u.beginPath(),u.moveTo(L,0),u.lineTo(L,k),u.stroke();X=(X+.28+d.smoothness*.55)%1;let he=74,_e=128,pe=158,Ue=X*he*2;u.save(),u.beginPath(),u.rect(0,0,b,k),u.clip();for(let L=-1;L<9;L++){let K=L*he-Ue+44;u.beginPath();for(let ne=0;ne<=26;ne++){let Ae=ne/26,Ce=K-_e/2+Ae*_e,qe=.5-.5*Math.cos(Math.PI*2*Ae),et=pe-qe*40;ne===0?u.moveTo(Ce,et):u.lineTo(Ce,et)}u.strokeStyle="rgba(92,225,185,0.30)",u.lineWidth=1.5,u.stroke(),u.lineTo(K+_e/2,pe),u.lineTo(K-_e/2,pe),u.closePath(),u.fillStyle="rgba(92,225,185,0.045)",u.fill()}u.restore(),u.strokeStyle="rgba(92,225,185,0.18)",u.beginPath(),u.moveTo(0,pe),u.lineTo(b,pe),u.stroke(),ue(100,37,b-200,88,14),u.fillStyle="rgba(3,16,17,0.74)",u.fill(),u.strokeStyle="rgba(92,225,185,0.24)",u.lineWidth=1.2,u.stroke(),u.textAlign="center",u.textBaseline="middle",u.font='700 38px "JetBrains Mono", ui-monospace, monospace',u.fillStyle=T?"#eafff9":"#cfe9e2",u.shadowColor=T?"rgba(92,225,185,0.55)":"rgba(92,225,185,0.2)",u.shadowBlur=12,u.fillText(`${p(ge,2)} st`,b/2,73),u.shadowBlur=0,u.font='600 12px "JetBrains Mono", ui-monospace, monospace',u.fillStyle="#7fc9b8",u.fillText(`${p(Math.round(d.cents),0)} ct  \xB7  ${ye.toFixed(3)}\xD7  \xB7  ${Math.round(q)} ms`,b/2,104),u.textBaseline="alphabetic",u.textAlign="left",u.font='700 11px "JetBrains Mono", ui-monospace, monospace',u.fillStyle=T?"#5ce1b9":"#4e7a70",u.fillText(T?"\u25CF SHIFTING":"\u25CB READY",12,19),u.textAlign="right",u.fillStyle="#567d74",u.fillText("GRAIN OLA \xB7 HANN",b-12,19);let Pe=25,Ne=b/2-170/2,j=k-31,H=Math.max(-12,Math.min(12,oe));for(let L=0;L<Pe;L++){let K=H>=0?L>=12&&L<=12+Math.round(H/12*12):L<=12&&L>=12-Math.round(-H/12*12),ne=L===12;u.fillStyle=ne?"rgba(255,255,255,0.42)":K?H>0?"#5ce1b9":"#8ab4ff":"rgba(255,255,255,0.09)",K&&(u.shadowColor=H>0?"#5ce1b9":"#8ab4ff",u.shadowBlur=5),u.fillRect(Ne+L*6.8,j,4.4,6),u.shadowBlur=0}u.font='600 10px "JetBrains Mono", ui-monospace, monospace',u.textAlign="left",u.fillStyle="#567d74",u.fillText(`L / R \xB7 ${d.formantLock?"LOCKED":"FREE"}`,12,k-8),u.textAlign="right",u.fillStyle="rgba(183,245,228,0.72)",u.fillText(`GLIDE ${Math.round(d.smoothness*100)}% \xB7 MIX ${Math.round(d.mix*100)}%`,b-12,k-8),u.restore()}J=requestAnimationFrame(Z)}};return J=requestAnimationFrame(Z),f.disconnectGui=()=>{ae=!1,cancelAnimationFrame(J),a.removeEventListener("wam-automation",ie)},f}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{Ze as default};
