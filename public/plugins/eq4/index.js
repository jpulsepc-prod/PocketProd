var yt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Ke=yt,_t=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),p=Math.min(this._storageCapacity()-s,o),d=o-p;return this._copy(t,0,this.storage,s,p),this._copy(t,p,this.storage,0,d),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),p=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let d=Math.min(this._storageCapacity()-n,p),g=p-d;this._copy(this.storage,n,t,0,d),this._copy(this.storage,0,t,d,g)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,p){for(let d=0;d<p;d++)s[o+d]=t[n+d]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},Ye=_t,Et=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*o;return t.getStorageForCapacity(p,s)}constructor(t,n,s,o,p=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},Mt=Et;var St=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,g)=>{let l=0;switch(d){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=l,this._encodeEventType[d]=g,this._decodeEventType[g]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:d}=t,g=this._encodeParameterId[d.id],{value:l,normalized:h}=d;this._eventBytesView.setUint16(n,g),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:d}=t,{currentBar:g,currentBarStarted:l,tempo:h,timeSigNumerator:x,timeSigDenominator:b,playing:u}=d;this._eventBytesView.setUint32(n,g),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,h),n+=8,this._eventBytesView.setUint8(n,x),n+=1,this._eventBytesView.setUint8(n,b),n+=1,this._eventBytesView.setUint8(n,u?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:d}=t,{bytes:g}=d,l=0;for(;l<3;)this._eventBytesView.setUint8(n,g[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:x}=t;p=new TextEncoder().encode(x.instanceId)}else{let{data:x}=t;p=x.bytes}let d=p.length,g=this._eventSizeBytes[s];n=this._writeHeader(g+d,s,o),this._eventBytesView.setUint32(n,d),n+=4;let l=n+d;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,d).set(p),n+=d}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let g=this._decodeParameterId[o];return{type:n,time:s,data:{id:g,value:p,normalized:d}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let h=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:p,tempo:d,timeSigNumerator:g,timeSigDenominator:l,playing:h}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],p=0;for(;p<3;)o[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(o);if(p.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let g={instanceId:new TextDecoder().decode(p)};return{type:n,time:s,data:g}}else return{type:n,time:s,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,p=0;for(;p<n;){let d=t[p],g=this._encode(d),l=g.byteLength,h=0;if(s>=l)l===0?o++:h=this._rb.push(g);else break;s-=h,p++}return p-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(p),n-=s;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},Je=St,Pt=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},j=Pt,At=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},Ft=At,Vt=e=>{let a=globalThis,r=(p,d)=>d===0?p:p**1.5**-d,i=(p,d)=>d===0?p:p**1.5**d,t=(p,d,g,l=0)=>r(d===0&&g===1?p:(p-d)/(g-d)||0,l),n=(p,d,g,l=0)=>d===0&&g===1?i(p,l):i(p,l)*(g-d)+d,s=(p,d,g)=>p>=d&&p<=g;class o{constructor(d,g={}){let{type:l,label:h,defaultValue:x,minValue:b,maxValue:u,discreteStep:v,exponent:f,choices:y,units:M}=g;l===void 0&&(l="float"),h===void 0&&(h=""),x===void 0&&(x=0),y===void 0&&(y=[]),l==="boolean"||l==="choice"?(v=1,b=0,y.length?u=y.length-1:u=1):(b===void 0&&(b=0),u===void 0&&(u=1),v===void 0&&(v=0),f===void 0&&(f=0),M===void 0&&(M=""));let S=`Param config error | ${d}: `;if(b>=u)throw Error(S.concat("minValue must be less than maxValue"));if(!s(x,b,u))throw Error(S.concat("defaultValue out of range"));if(v%1||v<0)throw Error(S.concat("discreteStep must be a non-negative integer"));if(v>0&&(b%1||u%1||x%1))throw Error(S.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!y.length)throw Error(S.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=h,this.type=l,this.defaultValue=x,this.minValue=b,this.maxValue=u,this.discreteStep=v,this.exponent=f,this.choices=y,this.units=M}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return n(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=o)}return o},Ct=Vt,Bt=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=s;this._discrete=!!d,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,p=t._tableReferences[s];if(p){let d=p.indexOf(o);d!==-1&&p.splice(d,1),p.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),p=this._tableKey,{id:d}=this.info;if(o!==p){if(t._tables[o]){let g=t._tableReferences[o];g?g.push(d):t._tableReferences[o]=[d]}else{let g=Math.abs(s);g=Math.pow(3-g,g*(g+2));let l=g===1,h=this._N,x=new Float32Array(h+1);if(l)for(let b=0;b<=h;++b)x[b]=b/h;else for(let b=0;b<=h;++b)x[b]=(b/h)**g;t._tables[o]=x,t._tableReferences[o]=[d]}this._removeTableReference(p),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let p=o-s,d=0,g=this._N-this._n;if(this._discrete||!g)d=p;else{if(g<p&&(d=Math.min(p-g,r),o-=d),o>s)if(this._inverted)for(let l=s;l<o;++l){let h=1-this._table[this._N-++this._n];this.values[l]=this._startValue+h*this._deltaValue}else for(let l=s;l<o;++l){let h=this._table[++this._n];this.values[l]=this._startValue+h*this._deltaValue}d>0&&(s=o,o+=d)}d>0&&(this.values.fill(this._endValue,s,o),this._filled+=d),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},It=Bt,Nt=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:p}=t;class d extends r{constructor(l){super();let{groupId:h,moduleId:x,instanceId:b,useSab:u}=l.processorOptions;if(!x)throw Error("must provide moduleId argument in processorOptions!");if(!b)throw Error("must provide instanceId argument in processorOptions!");this.groupId=h,this.moduleId=x,this.instanceId=b,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!u&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let h=0;for(;h<l.length;)this._eventQueue.push({id:0,event:l[h]}),h++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,h,x){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let b=this._getProcessingSlices(),u=0;for(;u<b.length;){let{range:v,events:f}=b[u],[y,M]=v,S=0;for(;S<f.length;)this._processEvent(f[S]),S++;this._interpolateParameterValues(y,M),this._process(y,M,l,h,x),u++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let h=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(h,256)})}_configureSab(){let h=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(h),this._eventReader.setParameterIds(h)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:h}})}async _onMessage(l){if(l.data.request){let{id:h,request:x,content:b}=l.data,u={id:h,response:x},v=x.split("/"),f=v[0],y=v[1];if(u.content="error",f==="get")if(y==="parameterInfo"){let{parameterIds:M}=b;M.length||(M=Object.keys(this._parameterInfo));let S={},_=0;for(;_<M.length;){let E=M[_];S[E]=this._parameterInfo[E],_++}u.content=S}else if(y==="parameterValues"){let{normalized:M,parameterIds:S}=b;u.content=this._getParameterValues(M,S)}else y==="state"?u.content=this._getState():y==="compensationDelay"&&(u.content=this.getCompensationDelay());else if(f==="set"){if(y==="parameterValues"){let{parameterValues:M}=b;this._setParameterValues(M,!0),delete u.content}else if(y==="state"){let{state:M}=b;this._setState(M),delete u.content}}else if(f==="add"){if(y==="event"){let{event:M}=b;this._eventQueue.push({id:h,event:M}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(f==="remove"){if(y==="events"){let M=this._eventQueue.map(S=>S.id);this.clearEvents(),u.content=M}}else if(f==="connect"){if(y==="events"){let{wamInstanceId:M,output:S}=b;this._connectEvents(M,S),delete u.content}}else if(f==="disconnect"){if(y==="events"){let{wamInstanceId:M,output:S}=b;this._disconnectEvents(M,S),delete u.content}}else if(f==="initialize"){if(y==="processor")this._initialize(),this._initialized=!0,delete u.content;else if(y==="eventSab"){let{mainToAudioEventSab:M,audioToMainEventSab:S}=b;this._audioToMainEventSab=S,this._mainToAudioEventSab=M;let _=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,_),this._eventReader=new s(n,this._mainToAudioEventSab,_),this._eventSabReady=!0,delete u.content}}this.port.postMessage(u)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,h){let x={};(!h||!h.length)&&(h=Object.keys(this._parameterState));let b=0;for(;b<h.length;){let u=h[b],v=this._parameterState[u];x[u]={id:u,value:l?v.normalizedValue:v.value,normalized:l},b++}return x}_setParameterValues(l,h){let x=Object.keys(l),b=0;for(;b<x.length;)this._setParameterValue(l[x[b]],h),b++}_setParameterValue(l,h){let{id:x,value:b,normalized:u}=l,v=this._parameterState[x];if(!v)return;u?v.normalizedValue=b:v.value=b;let f=this._parameterInterpolators[x];h?f.setEndValue(v.value):f.setStartValue(v.value)}_interpolateParameterValues(l,h){let x=Object.keys(this._parameterInterpolators),b=0;for(;b<x.length;)this._parameterInterpolators[x[b]].process(l,h),b++}_connectEvents(l,h){i.connectEvents(this.groupId,this.instanceId,l,h)}_disconnectEvents(l,h){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,h)}_getProcessingSlices(){let l="add/event",{currentTime:h,sampleRate:x}=a,b={};this._eventQueueRequiresSort&&(this._eventQueue.sort((M,S)=>M.event.time-S.event.time),this._eventQueueRequiresSort=!1);let u=0;for(;u<this._eventQueue.length;){let{id:M,event:S}=this._eventQueue[u],_=S.time-h,E=_>0?Math.round(_*x):0;if(E<this._samplesPerQuantum)b[E]?b[E].push(S):b[E]=[S],M?this.port.postMessage({id:M,response:l}):this._eventSabReady?this._eventWriter.write(S):this.port.postMessage({event:S}),this._eventQueue.shift(),u=-1;else break;u++}let v=[],f=Object.keys(b);f[0]!=="0"&&(f.unshift("0"),b[0]=[]);let y=f.length-1;for(u=0;u<f.length;){let M=f[u],S=parseInt(M),_=u<y?parseInt(f[u+1]):this._samplesPerQuantum;v.push({range:[S,_],events:b[M]}),u++}return v}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,h,x,b,u){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},Lt=Nt,ve=Ye(),ye=Je(),Xe=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await j(r,Ye,a),await j(r,Je,a),await j(r,Mt,a),await j(r,Ft,a),await j(r,Ct,a),await j(r,It,a),await j(r,Lt,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,p)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||p()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=ye.getStorageForEventCapacity(ve,n),this._audioToMainEventSab=ye.getStorageForEventCapacity(ve,n),this._eventWriter=new ye(ve,this._mainToAudioEventSab,s),this._eventReader=new ye(ve,this._audioToMainEventSab,s);let o="initialize/eventSab",p=this._generateMessageId();new Promise((d,g)=>{this._pendingResponses[p]=d,this.port.postMessage({id:p,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var D=e=>Math.max(0,Math.min(1,e)),K=(e,a,r)=>e<a?a:e>r?r:e;function ie(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function X(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(i===0&&t===1)return D(n(a));let s=(a-i)/(t-i||1);return D(n(Number.isFinite(s)?s:0))}function _e(e,a){let r=D(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=g=>i===0?g:Math.pow(g,Math.pow(1.5,i)),o=t===0&&n===1?s(r):s(r)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=o;return p>0&&(d=t+Math.round((o-t)/p)*p),K(d,t,n)}function Ze(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=a.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function qt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Re(e){let a=document.createElement("span");return a.textContent=e,a}var me=`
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
`,et={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},he="#FF8800",lt="#FFB259",Se="#4ADE80";function ce(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function pt(e,a,r,i,t){let n=ce(e,a,r,i),s=ce(e,a,r,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Rt(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=et[e]||et.obsidian,o=-135+D(t)*270,p=ce(50,50,39.6,o),d=ce(50,50,45.2,o),g=[];for(let l=0;l<=12;l++){let h=-135+270*l/12,x=l%2===0,b=ce(50,50,x?45.5:46.2,h),u=ce(50,50,x?49:48.2,h);g.push(`<line x1="${b.x.toFixed(2)}" y1="${b.y.toFixed(2)}" x2="${u.x.toFixed(2)}" y2="${u.y.toFixed(2)}" stroke="rgba(210,218,224,${x?.7:.36})" stroke-width="${x?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${he}"/>
        <stop offset="62%" stop-color="${lt}"/>
        <stop offset="100%" stop-color="${Se}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${g.join("")}</g>
    <path d="${pt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${Se}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Se}"/>
    </g>
  `,n}var Tt="riffbox-studio",zt=3,Ae="kv",Ee=null;function ct(){return Ee||(Ee=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(Tt,zt);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),Ee)}function De(e){return`pluginUserPresets:${e}`}function dt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function ut(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,p=o,d=1;for(;r.has(p);)d+=1,p=`${o}-${d}`;r.add(p);let g=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:p,name:s,createdAt:g,values:dt(n.values)})}return a}function gt(e){return`riffbox:${De(e)}`}function Ne(e){try{let a=window.localStorage.getItem(gt(e));return a?ut(JSON.parse(a)):[]}catch{return[]}}function Me(e,a){try{return window.localStorage.setItem(gt(e),JSON.stringify(a)),!0}catch{return!1}}async function Dt(e){let a=await ct();return a?new Promise(r=>{try{let i=a.transaction(Ae,"readonly").objectStore(Ae).get(De(e));i.onsuccess=()=>r(ut(i.result)),i.onerror=()=>r(Ne(e))}catch{r(Ne(e))}}):Ne(e)}async function Wt(e,a){let r=await ct();return r?new Promise(i=>{try{let t=r.transaction(Ae,"readwrite");t.objectStore(Ae).put(JSON.parse(JSON.stringify(a)),De(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Me(e,a)),t.onabort=()=>i(Me(e,a))}catch{i(Me(e,a))}}):Me(e,a)}var tt=new WeakMap,ue=null,at=0;function Gt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=ue;return a&&!a.node?(a.node=e,tt.set(e,a),ue=null,a):tt.get(e)??null}function $t(e,a){if(!e)return;let r=Gt(e);r&&r.addControl(a)}function Ht(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:dt(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function Ot(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Ht(r.presets),n=[],s=[],o="__custom",p=!1,d=!1,g="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-prev",h.textContent="\u25C0",h.title="Previous preset",h.setAttribute("aria-label","Previous preset");let x=document.createElement("button");x.type="button",x.className="pp-wgk-preset-arrow pp-wgk-preset-next",x.textContent="\u25B6",x.title="Next preset",x.setAttribute("aria-label","Next preset");let b=document.createElement("span");b.className="pp-wgk-preset-pick";let u=document.createElement("select");u.className="pp-wgk-preset-select",u.setAttribute("aria-label","Preset"),u.title="Choose a factory or user preset",b.appendChild(u);let v=document.createElement("button");v.type="button",v.className="pp-wgk-preset-save",v.textContent="+ Save",v.title="Save the current knob positions as a custom preset",v.setAttribute("aria-label","Save current settings as a custom preset"),l.append(h,b,x,v);let f=document.createElement("form");f.className="pp-wgk-preset-form",f.hidden=!0;let y=document.createElement("input");y.type="text",y.className="pp-wgk-preset-input",y.maxLength=32,y.placeholder="Preset name",y.setAttribute("aria-label","New preset name"),y.autocomplete="off",y.spellcheck=!1;let M=document.createElement("button");M.type="submit",M.className="pp-wgk-preset-confirm",M.textContent="Save";let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-cancel",S.textContent="Cancel",f.append(y,M,S),a.append(l,f);let _=()=>[...t.map((m,w)=>({key:`f:${w}`,kind:"factory",name:m.name,values:m.values})),...n.map(m=>({key:`u:${m.id}`,kind:"user",name:m.name,values:m.values}))],E=()=>{let m=new Set,w=[];for(let P of s)m.has(P.paramId)||(m.add(P.paramId),w.push(P));return w},V=()=>{let m={};for(let w of E()){let P=w.getValue();Number.isFinite(P)&&(m[w.paramId]=P)}return m},C=(m,w)=>Object.prototype.hasOwnProperty.call(m,w.paramId)&&Number.isFinite(m[w.paramId])?m[w.paramId]:w.defaultValue,I=m=>{let w=E();if(w.length===0)return!1;for(let P of w){let L=P.getValue(),q=C(m.values,P);if(!Number.isFinite(L)||Math.abs(L-q)>Math.max(1e-4,Math.abs(q)*5e-4))return!1}return!0},F=()=>{let m=JSON.stringify([t.map(w=>w.name),n.map(w=>[w.id,w.name])]);if(m!==g){g=m,u.innerHTML="";let w=document.createElement("option");w.value="__custom",w.textContent="Custom",w.disabled=!0,u.appendChild(w);let P=document.createElement("optgroup");P.label="Factory Presets",t.forEach((q,z)=>{let Y=document.createElement("option");Y.value=`f:${z}`,Y.textContent=q.name,P.appendChild(Y)}),u.appendChild(P);let L=document.createElement("optgroup");if(L.label="User Saved Presets",n.length===0){let q=document.createElement("option");q.value="__none",q.textContent="No saved presets yet",q.disabled=!0,L.appendChild(q)}else n.forEach(q=>{let z=document.createElement("option");z.value=`u:${q.id}`,z.textContent=q.name,L.appendChild(z)});u.appendChild(L)}u.value=o,u.value!==o&&(u.value="__custom")},R=()=>{if(d||p)return;let w=_().find(P=>I(P));o=w?w.key:"__custom",F()},c=(m,w,P)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:m,presetKind:w,values:{...P}}}))}catch{}},N=m=>{d=!0;try{let w=new Map;for(let P of E())w.set(P.paramId,C(m.values,P));for(let P of s){let L=w.get(P.paramId);if(L!==void 0)try{P.apply(L)}catch{}}}finally{d=!1}o=m.key,F(),c(m.name,m.kind,V())},G=m=>{let w=_();if(w.length===0)return;let P=w.findIndex(z=>z.key===o),L=P<0?m>0?0:w.length-1:(P+m+w.length)%w.length;N(w[L]);let q=u.value;u.value=q};h.addEventListener("click",()=>G(-1)),x.addEventListener("click",()=>G(1)),u.addEventListener("change",()=>{let m=_().find(w=>w.key===u.value);m?N(m):F()});let se="",Z=()=>{let m=_().find(P=>P.key===o),w=`My Preset ${n.length+1}`;m&&m.name.toLowerCase()!=="init"&&(w=`${m.name} Custom`),n.some(P=>P.name.toLowerCase()===w.toLowerCase())&&(w=`My Preset ${n.length+1}`),se=w,y.value=w,f.hidden=!1,window.setTimeout(()=>{try{y.focus({preventScroll:!0}),y.select()}catch{}},0)},$=()=>{f.hidden=!0},ee=(m,w)=>{v.textContent=m,v.dataset.state=w?"saved":"error",window.setTimeout(()=>{p||(v.textContent="+ Save",delete v.dataset.state)},1300)},be=async()=>{let m=y.value.trim().slice(0,32)||se||`My Preset ${n.length+1}`,w=V(),P=n.find(z=>z.name.toLowerCase()===m.toLowerCase()),L="";if(P)P.values=w,P.createdAt=Date.now(),L=`u:${P.id}`;else{at+=1;let z=`p${Date.now().toString(36)}${at.toString(36)}`;n.push({id:z,name:m,values:w,createdAt:Date.now()}),L=`u:${z}`}let q=await Wt(i,n);p||($(),o=L,F(),ee(q?"Saved":"Save failed",q),c(m,"user",w))};v.addEventListener("click",()=>{if(!f.hidden){$();return}Z()}),S.addEventListener("click",()=>{$();try{v.focus({preventScroll:!0})}catch{}}),y.addEventListener("keydown",m=>{m.key==="Escape"&&(m.preventDefault(),$())}),f.addEventListener("submit",m=>{m.preventDefault(),be()});let te=()=>{window.setTimeout(R,0)};e.addEventListener("pointerup",te),e.addEventListener("keyup",te),e.addEventListener("wheel",()=>window.setTimeout(R,30),{passive:!0});let oe={node:null,element:l,addControl:m=>{s.push(m)}};return ue=oe,F(),(async()=>{let m=await Dt(i);if(p)return;n=m;let w=_();o.startsWith("u:")&&!w.some(P=>P.key===o)&&(o="__custom"),F(),R()})(),{element:l,destroy:()=>{p=!0,ue===oe&&(ue=null),e.removeEventListener("pointerup",te),e.removeEventListener("keyup",te)}}}function ht(e){ie("pp-wgk-base",me);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let g of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${g}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let g=document.createElement("span");g.className="pp-wgk-kicker",g.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(g)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let g=Re(e.subtitle);g.className="pp-wgk-subtitle",r.appendChild(g)}let o=Ot(a,r,e);a.appendChild(r);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let d=document.createElement("div");return d.className="pp-wgk-body",a.appendChild(d),{root:a,body:d,header:r,titleEl:t,taglineEl:p,presetBar:o.element}}function We(e=2,a={}){ie("pp-wgk-base",me);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function Ge(e){ie("pp-wgk-base",me);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}function $e(e=""){ie("pp-wgk-base",me);let a=document.createElement("div");return a.className=`pp-wgk-panel${e?` ${e}`:""}`,a}var Le=0;function Qt(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function Ut(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function mt(e,a,r,i={}){ie("pp-wgk-base",me),Le+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Le}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||he,s=i.size||70,o=i.cap||"obsidian",p=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":lt),d=t.label||t.id,g=document.createElement("div");if(g.className="pp-wgk-knob",g.style.setProperty("--wgk-knob-size",`${s}px`),g.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let c=Re(d.toUpperCase());c.className="pp-wgk-knob-label",c.title=d,g.appendChild(c)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",d);let h=X(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),x=Rt(o,n,p,Le,h);l.appendChild(x),g.appendChild(l);let b=null;i.showValue!==!1&&(b=Re(""),b.className="pp-wgk-knob-value",g.appendChild(b));let u=x.querySelector(".pp-wgk-knob-arc"),v=x.querySelector(".pp-wgk-knob-arc-glow"),f=x.querySelector(".pp-wgk-knob-pointer"),y=document.createElement("span");y.className="pp-wgk-knob-aura",y.setAttribute("aria-hidden","true"),l.insertBefore(y,x),e&&ea(e,g,l,v,u,n);let M=Number(t.minValue),S=Number(t.maxValue),_=Number(t.defaultValue),E=_e(t,X(t,Number.isFinite(r)?r:_)),V=()=>{let c=X(t,E),N=-135+c*270;if(u&&v)if(c>.004){let G=pt(50,50,41.5,-135,N);u.setAttribute("d",G),v.setAttribute("d",G),u.style.opacity="1",v.style.opacity="0.7"}else u.setAttribute("d",""),v.setAttribute("d","");f&&f.setAttribute("transform",`rotate(${N.toFixed(2)} 50 50)`),b&&(b.textContent=Ze(t,E)),l.setAttribute("aria-valuemin",String(M)),l.setAttribute("aria-valuemax",String(S)),l.setAttribute("aria-valuenow",String(E)),l.setAttribute("aria-valuetext",Ze(t,E))},C=(c,N=!1)=>{if(!Number.isFinite(c))return;let G=_e(t,X(t,c));if(!N&&Math.abs(G-E)<1e-12){V();return}E=G,V(),N&&(i.onInput?i.onInput(E):qt(e,t.id,E),Ut(g,t.id,E))},I=(c,N=!1)=>C(_e(t,D(c)),N),F=null;l.addEventListener("pointerdown",c=>{if(!(c.button!==void 0&&c.button!==0)){F={pointerId:c.pointerId,startY:c.clientY,startNorm:X(t,E)};try{l.setPointerCapture(c.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),c.preventDefault()}}),l.addEventListener("pointermove",c=>{if(!F||F.pointerId!==c.pointerId)return;let N=c.shiftKey?480:150;I(F.startNorm+(F.startY-c.clientY)/N,!0)});let R=c=>{!F||c&&F.pointerId!==c.pointerId||(F=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",R),l.addEventListener("pointercancel",R),l.addEventListener("lostpointercapture",R),l.addEventListener("wheel",c=>{c.preventDefault();let N=X(t,E),G=(c.deltaY<0?1:-1)*(c.shiftKey?.008:.025);I(N+G,!0)},{passive:!1}),l.addEventListener("dblclick",()=>C(_,!0)),l.addEventListener("keydown",c=>{let N=X(t,E);if(c.key==="ArrowUp"||c.key==="ArrowRight")N+=c.shiftKey?.1:.02;else if(c.key==="ArrowDown"||c.key==="ArrowLeft")N-=c.shiftKey?.1:.02;else if(c.key==="PageUp")N+=.1;else if(c.key==="PageDown")N-=.1;else if(c.key==="Home")N=0;else if(c.key==="End")N=1;else return;c.preventDefault(),I(N,!0)}),e&&$t(e,{paramId:t.id,getValue:()=>E,apply:c=>C(c,!0),defaultValue:_}),Qt(g,t.id,c=>C(c,!1)),V(),{el:g,info:t,getValue:()=>E,setValue:C,setFromCode:c=>{Number.isFinite(c)&&(E=_e(t,X(t,c)),V())}}}var ne=32,H=64,rt=new WeakMap;function jt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function nt(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?K(i,a,r):a}function it(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ne),wave:new Float32Array(H),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Kt(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function Yt(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of s){let d=Number(i[p]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of o){let d=Number(i[p]);Number.isFinite(d)&&d>=0&&(n=Math.max(n,Math.min(1.5,d)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=nt(t),e.meterPeak=nt(n)}function Jt(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?K((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,Kt(e),Yt(e,a);let t=0,n=0,s=0,o=0,p=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let f=e.timeFloat,y=0,M=0;for(let _=0;_<f.length;_++){let E=f[_];y+=E*E;let V=E<0?-E:E;V>M&&(M=V)}t=Math.sqrt(y/Math.max(1,f.length)),n=M;let S=Math.max(1,Math.floor(f.length/H));for(let _=0;_<H;_++)r.wave[_]=K(f[Math.min(f.length-1,_*S)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let f=e.timeBytes,y=0,M=0;for(let _=0;_<f.length;_++){let E=(f[_]-128)/128;y+=E*E;let V=E<0?-E:E;V>M&&(M=V)}t=Math.sqrt(y/Math.max(1,f.length)),n=M;let S=Math.max(1,Math.floor(f.length/H));for(let _=0;_<H;_++)r.wave[_]=K(((f[Math.min(f.length-1,_*S)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let f=e.freq.length,y=Math.max(2,Math.floor(f*.06)),M=Math.max(y+1,Math.floor(f*.28)),S=Math.max(M+1,Math.floor(f*.82)),_=(E,V)=>{let C=0,I=Math.min(f,V);for(let F=E;F<I;F++)C+=e.freq[F];return I>E?C/(I-E)/255:0};s=_(1,y),o=_(y,M),p=_(M,S);for(let E=0;E<ne;E++){let V=E/ne,C=(E+1)/ne,I=Math.max(1,Math.floor(1+Math.pow(V,1.8)*(f-2))),F=Math.max(I+1,Math.floor(1+Math.pow(C,1.8)*(f-2))),R=0;for(let c=I;c<Math.min(f,F);c++)R=Math.max(R,e.freq[c]);r.spectrum[E]=Math.pow(R/255,.82)}}}catch{}let g=D(Math.max(t*2.8,e.meterLevel));n=D(Math.max(n*1.35,e.meterPeak,g*.82));let l=g>.014||n>.03;if(!d)for(let f=0;f<ne;f++){let y=l?n*Math.pow(1-f/ne,.8)*(.55+.45*Math.sin(a*.004+f*.7)):0;r.spectrum[f]+=(Math.max(0,y)-r.spectrum[f])*.25}let h=K(i*28,.05,.7),x=K(i*6.5,.02,.25);r.level+=(g-r.level)*(g>r.level?h:x),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(D(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(D(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(D(p*1.35)-r.high)*(p>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(g-e.slowLevel)*(g>e.slowLevel?.12:.045);let b=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let u=D(Math.max(b*2.2,(n-e.slowLevel*.55)*1.15));r.transient=u,u>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,u*1.15)),e.springVel+=u*6.5),e.kick*=Math.exp(-i*4.8);let v=l?r.level*.55+r.peak*.65:0;return e.springVel+=(v-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=D(Math.max(e.kick,e.spring*.55)),r}function Xt(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=it(e);return r.triedAnalyser=!0,r}let a=rt.get(e);return a||(a=it(e),rt.set(e,a)),a}function st(e){let a=Xt(e);return Jt(a,jt())}var de=[],Zt=new WeakMap,ot=new WeakMap,Te=new WeakMap,ge=0,Pe=0;function ea(e,a,r,i,t,n){de.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),ia()}function ta(e){let a=(e||he).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function qe(e,a){let[r,i,t]=ta(e);return`rgba(${r},${i},${t},${D(a).toFixed(3)})`}function aa(e,a){if(!e||ot.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(H),new Float32Array(H),new Float32Array(H)],deadFrames:0};a.overlayList.push(n),ot.set(e,n)}function ra(e,a,r,i){let t=Te.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Te.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>aa(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function na(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let p=r/1e3,d=a.level,g=a.peak,l=Math.min(1.4,a.spring),h=D(d*.62+l*.48+g*.18),x=he;e.trails.pop();let b=new Float32Array(H);for(let _=0;_<H;_++){let E=a.wave[_]||0,V=Math.sin(p*2.2+_*.36)*.14+Math.sin(p*3.7+_*.91)*.05;b[_]=E*(.35+g*.9+l*.35)+V*(a.active?.25:.55)}e.trails.unshift(b),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let u=o*.58,v=o*(.04+Math.min(.14,h*.1+g*.055));for(let _=e.trails.length-1;_>=0;_--){let E=e.trails[_],V=(.1+h*.32)*(1-_*.3);n.beginPath();for(let C=0;C<H;C++){let I=C/(H-1)*s,F=u+E[C]*v;C===0?n.moveTo(I,F):n.lineTo(I,F)}n.strokeStyle=qe(x,V),n.lineWidth=Math.max(.7,(.8+h*1.35)*(1-_*.2)*(s/480)),n.lineJoin="round",n.shadowColor=x,n.shadowBlur=4+g*8+l*5,n.stroke()}let f=ne,y=Math.max(1,s*.0035),M=Math.max(1.2,(s-y*(f-1))/f-y),S=o*(.06+Math.min(.2,h*.15+l*.06));for(let _=0;_<f;_++){let E=a.spectrum[_]||0;!a.active&&E<.01&&(E=.05+.05*Math.max(0,Math.sin(p*2.4+_*.55)));let V=Math.pow(D(E),.85)*(.35+h*.75),C=Math.max(1,V*S),I=_*(M+y),F=n.createLinearGradient(0,o,0,o-C);F.addColorStop(0,qe(he,.08+h*.18)),F.addColorStop(.65,qe(Se,.2+h*.3)),F.addColorStop(1,`rgba(74,222,128,${(.16+h*.42).toFixed(3)})`),n.fillStyle=F,n.shadowColor=x,n.shadowBlur=2+g*5,n.fillRect(I,o-C,M,C)}n.restore()}function ze(e){ge=0;let a=!1;for(let r=de.length-1;r>=0;r--){let i=de[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&de.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&ra(t,i.node,i.accent,e);let n=st(i.node),s=D(n.level*.52+n.peak*.42+n.kick*.55),o=K(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=K(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}de.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=Te.get(i);if(!t)return;let n=st(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,na(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=Zt.get(s);if(!o)continue;let p=Number(s.dataset.ppSet||"0");e-p>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",D(n.level*.5+n.kick*.7).toFixed(3))}}),a?(Pe=0,ge=requestAnimationFrame(ze)):(Pe+=1,Pe<40&&(ge=requestAnimationFrame(ze)))}function ia(){typeof requestAnimationFrame=="function"&&(ge||(Pe=0,ge=requestAnimationFrame(ze)))}var bt={identifier:"com.riffbox.wam.eq4",name:"PocketProd EQ-4",vendor:"PocketProd.",description:"Four-band parametric EQ with high-pass filter and live spectrum analyzer.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","eq","equalizer","parametric"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},sa=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=["low","lm","hm","high"];class s extends i{constructor(p){super(p),this._z=[]}_generateWamParameterInfo(){return{hpFreq:new t("hpFreq",{type:"float",label:"HP Freq",defaultValue:30,minValue:20,maxValue:1e3,exponent:.4,units:"Hz"}),lowFreq:new t("lowFreq",{type:"float",label:"Low Freq",defaultValue:90,minValue:30,maxValue:500,exponent:.4,units:"Hz"}),lowGain:new t("lowGain",{type:"float",label:"Low Gain",defaultValue:0,minValue:-18,maxValue:18,units:"dB"}),lowQ:new t("lowQ",{type:"float",label:"Low Q",defaultValue:.9,minValue:.2,maxValue:8,units:""}),lmFreq:new t("lmFreq",{type:"float",label:"Low-Mid Freq",defaultValue:400,minValue:150,maxValue:2500,exponent:.4,units:"Hz"}),lmGain:new t("lmGain",{type:"float",label:"Low-Mid Gain",defaultValue:0,minValue:-18,maxValue:18,units:"dB"}),lmQ:new t("lmQ",{type:"float",label:"Low-Mid Q",defaultValue:1.2,minValue:.2,maxValue:8,units:""}),hmFreq:new t("hmFreq",{type:"float",label:"High-Mid Freq",defaultValue:2200,minValue:800,maxValue:8e3,exponent:.4,units:"Hz"}),hmGain:new t("hmGain",{type:"float",label:"High-Mid Gain",defaultValue:0,minValue:-18,maxValue:18,units:"dB"}),hmQ:new t("hmQ",{type:"float",label:"High-Mid Q",defaultValue:1.2,minValue:.2,maxValue:8,units:""}),highFreq:new t("highFreq",{type:"float",label:"High Freq",defaultValue:6500,minValue:2e3,maxValue:18e3,exponent:.4,units:"Hz"}),highGain:new t("highGain",{type:"float",label:"High Gain",defaultValue:0,minValue:-18,maxValue:18,units:"dB"}),highQ:new t("highQ",{type:"float",label:"High Q",defaultValue:.9,minValue:.2,maxValue:8,units:""})}}_initialize(){super._initialize(),this._z=[];for(let p=0;p<5;p++)this._z.push([0,0,0,0])}_coeffs(p,d,g,l,h){let x=Math.min(h*.45,Math.max(10,d)),b=2*Math.PI*x/h,u=Math.cos(b),v=Math.sin(b),f=Math.max(.1,l),y=v/(2*f),M,S,_,E=1+y,V=-2*u,C=1-y;if(p==="hp")M=(1+u)/2,S=-(1+u),_=M;else{let I=Math.pow(10,g/40);M=1+y*I,S=-2*u,_=1-y*I,E=1+y/I}return[M/E,S/E,_/E,V/E,C/E]}_process(p,d,g,l){let h=g[0],x=l[0];if(!x||x.length===0)return;let b=a.sampleRate,u=this._parameterInterpolators,v=S=>S.values[p],f=[this._coeffs("hp",v(u.hpFreq),0,.707,b),this._coeffs("peak",v(u.lowFreq),v(u.lowGain),v(u.lowQ),b),this._coeffs("peak",v(u.lmFreq),v(u.lmGain),v(u.lmQ),b),this._coeffs("peak",v(u.hmFreq),v(u.hmGain),v(u.hmQ),b),this._coeffs("peak",v(u.highFreq),v(u.highGain),v(u.highQ),b)],y=!!(h&&h.length>0),M=Math.min(2,x.length);for(let S=0;S<M;S++){let _=x[S],E=y?h[Math.min(S,h.length-1)]:null,V=S*2;for(let C=p;C<d;C++){let I=E?E[C]:0;for(let F=0;F<5;F++){let R=f[F],c=this._z[F],N=R[0]*I+c[V];c[V]=R[1]*I-R[3]*N+c[V+1],c[V+1]=R[2]*I-R[4]*N,I=N}_[C]=I}}}}if(!r.PocketProdEq4Processor){r.PocketProdEq4Processor=s;try{a.registerProcessor(e,s)}catch(o){console.warn(o)}}return s},Fe=class extends Xe{static async addModules(a,r){await super.addModules(a,r),await j(a.audioWorklet,sa,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._analyser=null}getAnalyser(){if(!this._analyser){let a=this.context.createAnalyser();a.fftSize=1024,a.smoothingTimeConstant=.78,a.minDecibels=-90,a.maxDecibels=-10,this.connect(a),this._analyser=a}return this._analyser}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}};var He=class extends Ke{constructor(a,r){super(a,r),Object.assign(this._descriptor,bt)}async createAudioNode(){await Fe.addModules(this.audioContext,this.moduleId);let a=new Fe(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r="#fbbf24",i={},t={};try{let[A,m]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);i=A||{},t=m||{}}catch(A){console.warn("EQ-4 GUI could not read parameters",A)}let n=new Map;for(let A of Object.values(i)){if(!A||typeof A!="object")continue;let m=typeof A.id=="string"&&A.id?A.id:"";m&&n.set(m,{...A,id:m})}let s=A=>{let m=t[A]?.value;return Number.isFinite(m)?m:n.get(A)?.defaultValue??0},o=A=>A>=1e3?`${(A/1e3).toFixed(2)} kHz`:`${Math.round(A)} Hz`,p=A=>`${A>=0?"+":""}${A.toFixed(1)} dB`,d=A=>`Q ${A.toFixed(2)}`,g=ht({title:"EQ-4",subtitle:"PARAMETRIC EQ",tagline:"High-pass plus four parametric bands with a live spectrum analyzer and smooth response curve.",accent:r,variant:"black",screws:!0,presetId:bt.identifier,presets:[{name:"Vocal Clarity",values:{hpFreq:85,lowFreq:120,lowGain:-1.5,lowQ:.9,lmFreq:320,lmGain:-2,lmQ:1.4,hmFreq:3200,hmGain:2.5,hmQ:1.6,highFreq:1e4,highGain:3.5,highQ:.8}},{name:"Warm Low End",values:{hpFreq:25,lowFreq:110,lowGain:3,lowQ:.7,lmFreq:450,lmGain:1.5,lmQ:1.1,hmFreq:2e3,hmGain:-2,hmQ:1.2,highFreq:6e3,highGain:-1.5,highQ:.9}},{name:"Drum Punch",values:{hpFreq:30,lowFreq:70,lowGain:4.5,lowQ:1.2,lmFreq:300,lmGain:-3.5,lmQ:1.6,hmFreq:3500,hmGain:2.5,hmQ:1.4,highFreq:8e3,highGain:1.5,highQ:.9}},{name:"Broadcast Voice",values:{hpFreq:100,lowFreq:180,lowGain:-2.5,lowQ:1.1,lmFreq:1300,lmGain:1.5,lmQ:1,hmFreq:3900,hmGain:-3,hmQ:2,highFreq:7500,highGain:2.5,highQ:.8}},{name:"Air & Sheen",values:{hpFreq:70,lowFreq:160,lowGain:-1,lowQ:1,lmFreq:250,lmGain:-1,lmQ:1,hmFreq:5e3,hmGain:2,hmQ:.9,highFreq:12500,highGain:5,highQ:.7}},{name:"Mud Cut 300Hz",values:{hpFreq:35,lowFreq:300,lowGain:-5.5,lowQ:1.4,lmFreq:900,lmGain:.5,lmQ:1,hmFreq:8e3,hmGain:1.5,hmQ:.8,highFreq:12e3,highGain:1,highQ:.7}},{name:"808 Sub Sculpt",values:{hpFreq:24,lowFreq:52,lowGain:5,lowQ:1.2,lmFreq:180,lmGain:-2.5,lmQ:1.2,hmFreq:2500,hmGain:2,hmQ:1,highFreq:9e3,highGain:1,highQ:.7}},{name:"De-Harsh",values:{hpFreq:85,lowFreq:150,lowGain:-1,lowQ:1,lmFreq:320,lmGain:-1.5,lmQ:1.2,hmFreq:3600,hmGain:-4.5,hmQ:1.8,highFreq:7400,highGain:-2.5,highQ:2.2}}]}),l=g.root,h=g.body;l.classList.add("pp-eq"),l.style.background="radial-gradient(120% 90% at 20% 0%, rgba(251,191,36,0.18), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(34,211,238,0.12), transparent 58%), linear-gradient(160deg, #15120b 0%, #08090d 52%, #120f0a 100%)",l.style.borderColor="rgba(251,191,36,0.24)",ie("pp-eq-style",`.pp-eq-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,191,36,0.24);background:#07090d;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 20px rgba(0,0,0,0.44);}
.pp-eq-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,191,36,0.2);background:rgba(0,0,0,0.3);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-eq-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#fff3d6;}
.pp-eq-strip span:last-child{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#fbbf24;letter-spacing:0.04em;}
.pp-eq-band{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px 9px 9px;border-left:3px solid var(--pp-eq-band,#fbbf24);background:linear-gradient(180deg, rgba(255,255,255,0.035), rgba(0,0,0,0.2));}
.pp-eq-band-head{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;}
.pp-eq-band-title{display:inline-flex;align-items:center;gap:6px;min-width:0;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--pp-eq-band,#fbbf24);}
.pp-eq-band-dot{width:7px;height:7px;border-radius:50%;background:var(--pp-eq-band,#fbbf24);box-shadow:0 0 8px var(--pp-eq-band,#fbbf24);flex:none;}
.pp-eq-band-hint{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;color:#8993a3;white-space:nowrap;flex:none;}
.pp-eq-hp{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0;padding:8px 12px 9px;}
.pp-eq-hp-copy{display:flex;flex-direction:column;gap:2px;min-width:0;}
.pp-eq-hp-title{font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#cbd5e1;}
.pp-eq-hp-sub{font-size:9px;line-height:1.3;color:#8993a3;}
.pp-eq-hp .pp-wgk-knob{width:82px;flex:none;}
@media (max-width:350px){.pp-eq .pp-wgk-title-wrap{flex-basis:100%;}.pp-eq .pp-wgk-subtitle{text-align:left;}}`);let x=document.createElement("div");x.className="pp-eq-strip";let b=document.createElement("span"),u=document.createElement("span");x.append(b,u),h.appendChild(x);let v=document.createElement("canvas");v.width=540,v.height=224,v.className="pp-eq-canvas",v.setAttribute("aria-label","EQ-4 live spectrum analyzer and EQ response curve"),h.appendChild(v);let f=new Map,y=(A,m,w={})=>{let P=n.get(m);if(!P)return null;let L=mt(a,P,s(m),{accent:w.accent||r,size:w.size||58,cap:w.cap||"obsidian",label:w.label,format:w.format});return f.set(m,L),A.appendChild(L.el),L},M=(A,m)=>{let w=f.get(A);return w&&Number.isFinite(w.getValue())?w.getValue():s(A)||m},S=[{key:"low",label:"Low",color:"#22d3ee"},{key:"lm",label:"Low-Mid",color:"#fbbf24"},{key:"hm",label:"High-Mid",color:"#f472b6"},{key:"high",label:"High",color:"#4ade80"}];h.appendChild(Ge("Bands"));let _=We(1,{gap:"6px"});S.forEach(A=>{let m=$e("pp-eq-band");m.style.setProperty("--pp-eq-band",A.color);let w=document.createElement("div");w.className="pp-eq-band-head";let P=document.createElement("span");P.className="pp-eq-band-title";let L=document.createElement("span");L.className="pp-eq-band-dot",P.append(L,document.createTextNode(A.label));let q=document.createElement("span");q.className="pp-eq-band-hint",q.textContent="FREQ \xB7 GAIN \xB7 Q",w.append(P,q),m.appendChild(w);let z=We(3,{gap:"7px 6px"});y(z,`${A.key}Freq`,{label:"Freq",format:o,accent:A.color,size:58}),y(z,`${A.key}Gain`,{label:"Gain",format:p,accent:A.color,size:58}),y(z,`${A.key}Q`,{label:"Q",format:d,accent:A.color,size:58}),m.appendChild(z),_.appendChild(m)}),h.appendChild(_),h.appendChild(Ge("High-Pass Filter"));let E=$e("pp-eq-hp"),V=document.createElement("div");V.className="pp-eq-hp-copy";let C=document.createElement("span");C.className="pp-eq-hp-title",C.textContent="Rumble Filter";let I=document.createElement("span");I.className="pp-eq-hp-sub",I.textContent="Steep low-end roll-off below the cutoff.",V.append(C,I),E.append(V),y(E,"hpFreq",{label:"HP Freq",format:o,accent:"#94a3b8",size:60}),h.appendChild(E);let F=A=>{let m=A&&A.detail&&A.detail.data;if(!m||!m.id)return;let w=n.get(m.id);if(!w)return;let P=Number(m.value);if(!Number.isFinite(P))return;m.normalized&&(P=w.minValue+P*(w.maxValue-w.minValue));let L=f.get(m.id);L&&L.setFromCode(P)};a.addEventListener("wam-automation",F);let R=typeof a.getAnalyser=="function"?a.getAnalyser():null,c=v.getContext("2d"),N=0,G=!0,se=0,Z=null,$=40,ee=new Float32Array($),be="",te="",oe=()=>{if(!G)return;se+=.016;let A=Math.max(20,M("hpFreq",30)),m=S.map(k=>({...k,freq:Math.max(20,M(`${k.key}Freq`,100)),gain:M(`${k.key}Gain`,0),q:Math.max(.2,M(`${k.key}Q`,1))})),w=m.reduce((k,B)=>k+B.gain,0),P=`HP ${o(A)} \xB7 LOW ${o(m[0].freq)} \xB7 LOW-MID ${o(m[1].freq)}`,L=`HIGH-MID ${o(m[2].freq)} \xB7 HIGH ${o(m[3].freq)} \xB7 SUM ${p(w)}`;P!==be&&(be=P,b.textContent=P),L!==te&&(te=L,u.textContent=L);let q=null;if(R)try{(!Z||Z.length!==R.frequencyBinCount)&&(Z=new Uint8Array(R.frequencyBinCount)),R.getByteFrequencyData(Z),q=Z}catch{q=null}let z=!1;if(q&&q.length>4)for(let k=0;k<$;k++){let B=Math.min(q.length-1,Math.floor(Math.pow((k+1)/$,1.7)*Math.min(q.length-1,Math.floor(q.length*.72)))),T=(q[B]||0)/255;T>.02&&(z=!0),ee[k]+=(T-ee[k])*.22}if(!z)for(let k=0;k<$;k++){let B=(k+.5)/$,T=Math.exp(-B*2.2)*.56,Q=0;for(let ke=0;ke<m.length;ke++){let kt=m[ke].freq,vt=Math.log(kt/20)/Math.log(2e4/20),je=(B-vt)/.07;Q+=Math.exp(-je*je)*(.11+.05*Math.sin(se*1.3+ke*1.7))}let re=Math.max(.03,Math.min(1,T+Q+.05*Math.sin(se*2.1+B*19)));ee[k]+=(re-ee[k])*.16}if(!c){N=requestAnimationFrame(oe);return}let Y=v.width,le=v.height;c.clearRect(0,0,Y,le);let fe=c.createLinearGradient(0,0,0,le);fe.addColorStop(0,"#0c1018"),fe.addColorStop(.55,"#07090d"),fe.addColorStop(1,"#0b0d11"),c.fillStyle=fe,c.fillRect(0,0,Y,le);let W=34,Oe=14,O=26,Ve=22,ae=Y-W-Oe,J=le-O-Ve,U=20,pe=2e4,ft=Math.log(pe/U),oa=k=>W+(Math.log(Math.max(U,Math.min(pe,k)))/Math.log(pe/U)-Math.log(U)/Math.log(pe/U))/1*ae,Ce=k=>W+Math.log(Math.max(U,Math.min(pe,k))/U)/ft*ae,Be=O+J*.52,wt=J*.44/18,we=k=>Be-Math.max(-22,Math.min(22,k))*wt;c.lineWidth=1,c.strokeStyle="rgba(255,255,255,0.06)",[100,1e3,1e4].forEach(k=>{let B=Ce(k);c.beginPath(),c.moveTo(B,O),c.lineTo(B,O+J),c.stroke()}),[12,6,0,-6,-12].forEach(k=>{let B=we(k);c.strokeStyle=k===0?"rgba(255,255,255,0.16)":"rgba(255,255,255,0.055)",c.beginPath(),c.moveTo(W,B),c.lineTo(W+ae,B),c.stroke()});let Qe=ae/$;for(let k=0;k<$;k++){let B=ee[k];if(B<=.004)continue;let T=B*J*.82,Q=W+k*Qe,re=c.createLinearGradient(0,O+J-T,0,O+J);re.addColorStop(0,"rgba(251,191,36,0.5)"),re.addColorStop(1,"rgba(251,191,36,0.03)"),c.fillStyle=re,c.fillRect(Q+1,O+J-T,Math.max(1,Qe-2),T)}let Ue=k=>{let B=0;if(k<A){let T=Math.log2(A/k);B-=Math.min(48,T*18)}for(let T of m){let Q=Math.log2(k/T.freq),re=1/Math.max(.25,T.q*.75);B+=T.gain/(1+Math.pow(Q*re*1.8,2))}return B},Ie=[],xt=m.map(k=>({x:Ce(k.freq),y:we(Ue(k.freq)),color:k.color,gain:k.gain}));c.beginPath();for(let k=0;k<=180;k++){let B=U*Math.pow(pe/U,k/180),T=W+k/180*ae,Q=we(Ue(B));Ie.push([T,Q]),k===0?c.moveTo(T,Q):c.lineTo(T,Q)}c.save(),c.beginPath(),Ie.forEach(([k,B],T)=>T===0?c.moveTo(k,B):c.lineTo(k,B)),c.lineTo(W+ae,Be),c.lineTo(W,Be),c.closePath();let xe=c.createLinearGradient(0,O,0,O+J);xe.addColorStop(0,"rgba(251,191,36,0.17)"),xe.addColorStop(.55,"rgba(251,191,36,0.03)"),xe.addColorStop(1,"rgba(34,211,238,0.08)"),c.fillStyle=xe,c.fill(),c.restore(),c.beginPath(),Ie.forEach(([k,B],T)=>T===0?c.moveTo(k,B):c.lineTo(k,B)),c.save(),c.shadowColor="rgba(251,191,36,0.75)",c.shadowBlur=8,c.strokeStyle="#fbbf24",c.lineWidth=2.4,c.lineJoin="round",c.stroke(),c.restore(),xt.forEach((k,B)=>{c.save(),c.shadowColor=k.color,c.shadowBlur=9,c.fillStyle=k.color,c.beginPath(),c.arc(k.x,k.y,4.2,0,Math.PI*2),c.fill(),c.restore(),c.fillStyle="#0b0d11",c.beginPath(),c.arc(k.x,k.y,1.5,0,Math.PI*2),c.fill(),c.font='700 8px "JetBrains Mono", ui-monospace, monospace',c.textAlign=B===3?"right":B===0?"left":"center",c.textBaseline="bottom",c.fillStyle=k.color;let T=k.y>O+18?k.y-8:k.y+15;c.fillText(`${m[B].label.toUpperCase()} ${p(k.gain)}`,Math.max(W+4,Math.min(W+ae-4,k.x)),T)}),c.font='700 10px "JetBrains Mono", ui-monospace, monospace',c.textBaseline="top",c.textAlign="left",c.fillStyle="#fbbf24",c.fillText("LIVE SPECTRUM + 4-BAND RESPONSE",W,8),c.textAlign="right",c.fillStyle="#9aa7b8",c.fillText("\xB118 dB",Y-Oe,8),c.textAlign="center",c.font='600 8.5px "JetBrains Mono", ui-monospace, monospace',c.fillStyle="#7d8797",["100","1k","10k"].forEach((k,B)=>c.fillText(k,Ce([100,1e3,1e4][B]),le-Ve+5)),c.textAlign="right",[12,0,-12].forEach(k=>c.fillText(`${k>0?"+":""}${k}`,W-5,we(k)-4)),c.textAlign="left",c.fillStyle="#fbbf24",c.fillText(`HP ${o(A)}`,W,le-Ve+5),N=requestAnimationFrame(oe)};return N=requestAnimationFrame(oe),l.disconnectGui=()=>{if(G=!1,cancelAnimationFrame(N),a.removeEventListener("wam-automation",F),R)try{typeof a.disconnect=="function"&&a.disconnect(R)}catch{}},l}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{He as default};
