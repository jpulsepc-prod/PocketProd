var Ut=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},kt=Ut,qt=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),c=Math.min(this._storageCapacity()-s,o),d=o-c;return this._copy(t,0,this.storage,s,c),this._copy(t,c,this.storage,0,d),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),c=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let d=Math.min(this._storageCapacity()-n,c),h=c-d;this._copy(this.storage,n,t,0,d),this._copy(this.storage,0,t,d,h)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,c){for(let d=0;d<c;d++)s[o+d]=t[n+d]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},vt=qt,jt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*o;return t.getStorageForCapacity(c,s)}constructor(t,n,s,o,c=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=r.DefaultArrayCapacity:c=Math.max(c,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},Kt=jt;var Yt=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,h)=>{let l=0;switch(d){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=l,this._encodeEventType[d]=h,this._decodeEventType[h]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,h=this._encodeParameterId[d.id],{value:l,normalized:b}=d;this._eventBytesView.setUint16(n,h),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,{currentBar:h,currentBarStarted:l,tempo:b,timeSigNumerator:k,timeSigDenominator:f,playing:m}=d;this._eventBytesView.setUint32(n,h),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,b),n+=8,this._eventBytesView.setUint8(n,k),n+=1,this._eventBytesView.setUint8(n,f),n+=1,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,{bytes:h}=d,l=0;for(;l<3;)this._eventBytesView.setUint8(n,h[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:k}=t;c=new TextEncoder().encode(k.instanceId)}else{let{data:k}=t;c=k.bytes}let d=c.length,h=this._eventSizeBytes[s];n=this._writeHeader(h+d,s,o),this._eventBytesView.setUint32(n,d),n+=4;let l=n+d;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,d).set(c),n+=d}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let h=this._decodeParameterId[o];return{type:n,time:s,data:{id:h,value:c,normalized:d}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let h=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let b=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:c,tempo:d,timeSigNumerator:h,timeSigDenominator:l,playing:b}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],c=0;for(;c<3;)o[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(o);if(c.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let h={instanceId:new TextDecoder().decode(c)};return{type:n,time:s,data:h}}else return{type:n,time:s,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,c=0;for(;c<n;){let d=t[c],h=this._encode(d),l=h.byteLength,b=0;if(s>=l)l===0?o++:b=this._rb.push(h);else break;s-=b,c++}return c-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(c),n-=s;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},yt=Yt,Qt=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},fe=Qt,Jt=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},Xt=Jt,Zt=e=>{let a=globalThis,r=(c,d)=>d===0?c:c**1.5**-d,i=(c,d)=>d===0?c:c**1.5**d,t=(c,d,h,l=0)=>r(d===0&&h===1?c:(c-d)/(h-d)||0,l),n=(c,d,h,l=0)=>d===0&&h===1?i(c,l):i(c,l)*(h-d)+d,s=(c,d,h)=>c>=d&&c<=h;class o{constructor(d,h={}){let{type:l,label:b,defaultValue:k,minValue:f,maxValue:m,discreteStep:p,exponent:w,choices:y,units:M}=h;l===void 0&&(l="float"),b===void 0&&(b=""),k===void 0&&(k=0),y===void 0&&(y=[]),l==="boolean"||l==="choice"?(p=1,f=0,y.length?m=y.length-1:m=1):(f===void 0&&(f=0),m===void 0&&(m=1),p===void 0&&(p=0),w===void 0&&(w=0),M===void 0&&(M=""));let P=`Param config error | ${d}: `;if(f>=m)throw Error(P.concat("minValue must be less than maxValue"));if(!s(k,f,m))throw Error(P.concat("defaultValue out of range"));if(p%1||p<0)throw Error(P.concat("discreteStep must be a non-negative integer"));if(p>0&&(f%1||m%1||k%1))throw Error(P.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!y.length)throw Error(P.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=b,this.type=l,this.defaultValue=k,this.minValue=f,this.maxValue=m,this.discreteStep=p,this.exponent=w,this.choices=y,this.units=M}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return n(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(a.AudioWorkletProcessor){let c=a.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=o)}return o},ea=Zt,ta=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=s;this._discrete=!!d,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,c=t._tableReferences[s];if(c){let d=c.indexOf(o);d!==-1&&c.splice(d,1),c.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),c=this._tableKey,{id:d}=this.info;if(o!==c){if(t._tables[o]){let h=t._tableReferences[o];h?h.push(d):t._tableReferences[o]=[d]}else{let h=Math.abs(s);h=Math.pow(3-h,h*(h+2));let l=h===1,b=this._N,k=new Float32Array(b+1);if(l)for(let f=0;f<=b;++f)k[f]=f/b;else for(let f=0;f<=b;++f)k[f]=(f/b)**h;t._tables[o]=k,t._tableReferences[o]=[d]}this._removeTableReference(c),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let c=o-s,d=0,h=this._N-this._n;if(this._discrete||!h)d=c;else{if(h<c&&(d=Math.min(c-h,r),o-=d),o>s)if(this._inverted)for(let l=s;l<o;++l){let b=1-this._table[this._N-++this._n];this.values[l]=this._startValue+b*this._deltaValue}else for(let l=s;l<o;++l){let b=this._table[++this._n];this.values[l]=this._startValue+b*this._deltaValue}d>0&&(s=o,o+=d)}d>0&&(this.values.fill(this._endValue,s,o),this._filled+=d),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},aa=ta,ra=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:c}=t;class d extends r{constructor(l){super();let{groupId:b,moduleId:k,instanceId:f,useSab:m}=l.processorOptions;if(!k)throw Error("must provide moduleId argument in processorOptions!");if(!f)throw Error("must provide instanceId argument in processorOptions!");this.groupId=b,this.moduleId=k,this.instanceId=f,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!m&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let b=0;for(;b<l.length;)this._eventQueue.push({id:0,event:l[b]}),b++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,b,k){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let f=this._getProcessingSlices(),m=0;for(;m<f.length;){let{range:p,events:w}=f[m],[y,M]=p,P=0;for(;P<w.length;)this._processEvent(w[P]),P++;this._interpolateParameterValues(y,M),this._process(y,M,l,b,k),m++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let b=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new c(b,256)})}_configureSab(){let b=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(b),this._eventReader.setParameterIds(b)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:b}})}async _onMessage(l){if(l.data.request){let{id:b,request:k,content:f}=l.data,m={id:b,response:k},p=k.split("/"),w=p[0],y=p[1];if(m.content="error",w==="get")if(y==="parameterInfo"){let{parameterIds:M}=f;M.length||(M=Object.keys(this._parameterInfo));let P={},v=0;for(;v<M.length;){let _=M[v];P[_]=this._parameterInfo[_],v++}m.content=P}else if(y==="parameterValues"){let{normalized:M,parameterIds:P}=f;m.content=this._getParameterValues(M,P)}else y==="state"?m.content=this._getState():y==="compensationDelay"&&(m.content=this.getCompensationDelay());else if(w==="set"){if(y==="parameterValues"){let{parameterValues:M}=f;this._setParameterValues(M,!0),delete m.content}else if(y==="state"){let{state:M}=f;this._setState(M),delete m.content}}else if(w==="add"){if(y==="event"){let{event:M}=f;this._eventQueue.push({id:b,event:M}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(y==="events"){let M=this._eventQueue.map(P=>P.id);this.clearEvents(),m.content=M}}else if(w==="connect"){if(y==="events"){let{wamInstanceId:M,output:P}=f;this._connectEvents(M,P),delete m.content}}else if(w==="disconnect"){if(y==="events"){let{wamInstanceId:M,output:P}=f;this._disconnectEvents(M,P),delete m.content}}else if(w==="initialize"){if(y==="processor")this._initialize(),this._initialized=!0,delete m.content;else if(y==="eventSab"){let{mainToAudioEventSab:M,audioToMainEventSab:P}=f;this._audioToMainEventSab=P,this._mainToAudioEventSab=M;let v=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,v),this._eventReader=new s(n,this._mainToAudioEventSab,v),this._eventSabReady=!0,delete m.content}}this.port.postMessage(m)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,b){let k={};(!b||!b.length)&&(b=Object.keys(this._parameterState));let f=0;for(;f<b.length;){let m=b[f],p=this._parameterState[m];k[m]={id:m,value:l?p.normalizedValue:p.value,normalized:l},f++}return k}_setParameterValues(l,b){let k=Object.keys(l),f=0;for(;f<k.length;)this._setParameterValue(l[k[f]],b),f++}_setParameterValue(l,b){let{id:k,value:f,normalized:m}=l,p=this._parameterState[k];if(!p)return;m?p.normalizedValue=f:p.value=f;let w=this._parameterInterpolators[k];b?w.setEndValue(p.value):w.setStartValue(p.value)}_interpolateParameterValues(l,b){let k=Object.keys(this._parameterInterpolators),f=0;for(;f<k.length;)this._parameterInterpolators[k[f]].process(l,b),f++}_connectEvents(l,b){i.connectEvents(this.groupId,this.instanceId,l,b)}_disconnectEvents(l,b){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,b)}_getProcessingSlices(){let l="add/event",{currentTime:b,sampleRate:k}=a,f={};this._eventQueueRequiresSort&&(this._eventQueue.sort((M,P)=>M.event.time-P.event.time),this._eventQueueRequiresSort=!1);let m=0;for(;m<this._eventQueue.length;){let{id:M,event:P}=this._eventQueue[m],v=P.time-b,_=v>0?Math.round(v*k):0;if(_<this._samplesPerQuantum)f[_]?f[_].push(P):f[_]=[P],M?this.port.postMessage({id:M,response:l}):this._eventSabReady?this._eventWriter.write(P):this.port.postMessage({event:P}),this._eventQueue.shift(),m=-1;else break;m++}let p=[],w=Object.keys(f);w[0]!=="0"&&(w.unshift("0"),f[0]=[]);let y=w.length-1;for(m=0;m<w.length;){let M=w[m],P=parseInt(M),v=m<y?parseInt(w[m+1]):this._samplesPerQuantum;p.push({range:[P,v],events:f[M]}),m++}return p}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,b,k,f,m){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},na=ra,je=vt(),Ke=yt(),_t=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await fe(r,vt,a),await fe(r,yt,a),await fe(r,Kt,a),await fe(r,Xt,a),await fe(r,ea,a),await fe(r,aa,a),await fe(r,na,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,c)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||c()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=Ke.getStorageForEventCapacity(je,n),this._audioToMainEventSab=Ke.getStorageForEventCapacity(je,n),this._eventWriter=new Ke(je,this._mainToAudioEventSab,s),this._eventReader=new Ke(je,this._audioToMainEventSab,s);let o="initialize/eventSab",c=this._generateMessageId();new Promise((d,h)=>{this._pendingResponses[c]=d,this.port.postMessage({id:c,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var q=e=>Math.max(0,Math.min(1,e)),we=(e,a,r)=>e<a?a:e>r?r:e;function De(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function ye(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(i===0&&t===1)return q(n(a));let s=(a-i)/(t-i||1);return q(n(Number.isFinite(s)?s:0))}function Ye(e,a){let r=q(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=h=>i===0?h:Math.pow(h,Math.pow(1.5,i)),o=t===0&&n===1?s(r):s(r)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=o;return c>0&&(d=t+Math.round((o-t)/c)*c),we(d,t,n)}function Et(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-c)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=a.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function ia(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function ot(e){let a=document.createElement("span");return a.textContent=e,a}var at=`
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
`,Mt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},He="#FF8800",It="#FFB259",Xe="#4ADE80";function Te(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function Bt(e,a,r,i,t){let n=Te(e,a,r,i),s=Te(e,a,r,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function sa(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=Mt[e]||Mt.obsidian,o=-135+q(t)*270,c=Te(50,50,39.6,o),d=Te(50,50,45.2,o),h=[];for(let l=0;l<=12;l++){let b=-135+270*l/12,k=l%2===0,f=Te(50,50,k?45.5:46.2,b),m=Te(50,50,k?49:48.2,b);h.push(`<line x1="${f.x.toFixed(2)}" y1="${f.y.toFixed(2)}" x2="${m.x.toFixed(2)}" y2="${m.y.toFixed(2)}" stroke="rgba(210,218,224,${k?.7:.36})" stroke-width="${k?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${He}"/>
        <stop offset="62%" stop-color="${It}"/>
        <stop offset="100%" stop-color="${Xe}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${h.join("")}</g>
    <path d="${Bt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${Xe}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Xe}"/>
    </g>
  `,n}var oa="riffbox-studio",la=3,et="kv",Qe=null;function Lt(){return Qe||(Qe=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(oa,la);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),Qe)}function ct(e){return`pluginUserPresets:${e}`}function Nt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function Rt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,c=o,d=1;for(;r.has(c);)d+=1,c=`${o}-${d}`;r.add(c);let h=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:c,name:s,createdAt:h,values:Nt(n.values)})}return a}function Tt(e){return`riffbox:${ct(e)}`}function nt(e){try{let a=window.localStorage.getItem(Tt(e));return a?Rt(JSON.parse(a)):[]}catch{return[]}}function Je(e,a){try{return window.localStorage.setItem(Tt(e),JSON.stringify(a)),!0}catch{return!1}}async function pa(e){let a=await Lt();return a?new Promise(r=>{try{let i=a.transaction(et,"readonly").objectStore(et).get(ct(e));i.onsuccess=()=>r(Rt(i.result)),i.onerror=()=>r(nt(e))}catch{r(nt(e))}}):nt(e)}async function ca(e,a){let r=await Lt();return r?new Promise(i=>{try{let t=r.transaction(et,"readwrite");t.objectStore(et).put(JSON.parse(JSON.stringify(a)),ct(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Je(e,a)),t.onabort=()=>i(Je(e,a))}catch{i(Je(e,a))}}):Je(e,a)}var St=new WeakMap,Oe=null,Pt=0;function da(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Oe;return a&&!a.node?(a.node=e,St.set(e,a),Oe=null,a):St.get(e)??null}function ua(e,a){if(!e)return;let r=da(e);r&&r.addControl(a)}function ga(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:Nt(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function ha(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=ga(r.presets),n=[],s=[],o="__custom",c=!1,d=!1,h="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let b=document.createElement("button");b.type="button",b.className="pp-wgk-preset-arrow pp-wgk-preset-prev",b.textContent="\u25C0",b.title="Previous preset",b.setAttribute("aria-label","Previous preset");let k=document.createElement("button");k.type="button",k.className="pp-wgk-preset-arrow pp-wgk-preset-next",k.textContent="\u25B6",k.title="Next preset",k.setAttribute("aria-label","Next preset");let f=document.createElement("span");f.className="pp-wgk-preset-pick";let m=document.createElement("select");m.className="pp-wgk-preset-select",m.setAttribute("aria-label","Preset"),m.title="Choose a factory or user preset",f.appendChild(m);let p=document.createElement("button");p.type="button",p.className="pp-wgk-preset-save",p.textContent="+ Save",p.title="Save the current knob positions as a custom preset",p.setAttribute("aria-label","Save current settings as a custom preset"),l.append(b,f,k,p);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let y=document.createElement("input");y.type="text",y.className="pp-wgk-preset-input",y.maxLength=32,y.placeholder="Preset name",y.setAttribute("aria-label","New preset name"),y.autocomplete="off",y.spellcheck=!1;let M=document.createElement("button");M.type="submit",M.className="pp-wgk-preset-confirm",M.textContent="Save";let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-cancel",P.textContent="Cancel",w.append(y,M,P),a.append(l,w);let v=()=>[...t.map((S,g)=>({key:`f:${g}`,kind:"factory",name:S.name,values:S.values})),...n.map(S=>({key:`u:${S.id}`,kind:"user",name:S.name,values:S.values}))],_=()=>{let S=new Set,g=[];for(let x of s)S.has(x.paramId)||(S.add(x.paramId),g.push(x));return g},N=()=>{let S={};for(let g of _()){let x=g.getValue();Number.isFinite(x)&&(S[g.paramId]=x)}return S},T=(S,g)=>Object.prototype.hasOwnProperty.call(S,g.paramId)&&Number.isFinite(S[g.paramId])?S[g.paramId]:g.defaultValue,$=S=>{let g=_();if(g.length===0)return!1;for(let x of g){let A=x.getValue(),C=T(S.values,x);if(!Number.isFinite(A)||Math.abs(A-C)>Math.max(1e-4,Math.abs(C)*5e-4))return!1}return!0},I=()=>{let S=JSON.stringify([t.map(g=>g.name),n.map(g=>[g.id,g.name])]);if(S!==h){h=S,m.innerHTML="";let g=document.createElement("option");g.value="__custom",g.textContent="Custom",g.disabled=!0,m.appendChild(g);let x=document.createElement("optgroup");x.label="Factory Presets",t.forEach((C,V)=>{let D=document.createElement("option");D.value=`f:${V}`,D.textContent=C.name,x.appendChild(D)}),m.appendChild(x);let A=document.createElement("optgroup");if(A.label="User Saved Presets",n.length===0){let C=document.createElement("option");C.value="__none",C.textContent="No saved presets yet",C.disabled=!0,A.appendChild(C)}else n.forEach(C=>{let V=document.createElement("option");V.value=`u:${C.id}`,V.textContent=C.name,A.appendChild(V)});m.appendChild(A)}m.value=o,m.value!==o&&(m.value="__custom")},u=()=>{if(d||c)return;let g=v().find(x=>$(x));o=g?g.key:"__custom",I()},E=(S,g,x)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:S,presetKind:g,values:{...x}}}))}catch{}},R=S=>{d=!0;try{let g=new Map;for(let x of _())g.set(x.paramId,T(S.values,x));for(let x of s){let A=g.get(x.paramId);if(A!==void 0)try{x.apply(A)}catch{}}}finally{d=!1}o=S.key,I(),E(S.name,S.kind,N())},B=S=>{let g=v();if(g.length===0)return;let x=g.findIndex(V=>V.key===o),A=x<0?S>0?0:g.length-1:(x+S+g.length)%g.length;R(g[A]);let C=m.value;m.value=C};b.addEventListener("click",()=>B(-1)),k.addEventListener("click",()=>B(1)),m.addEventListener("change",()=>{let S=v().find(g=>g.key===m.value);S?R(S):I()});let ee="",xe=()=>{let S=v().find(x=>x.key===o),g=`My Preset ${n.length+1}`;S&&S.name.toLowerCase()!=="init"&&(g=`${S.name} Custom`),n.some(x=>x.name.toLowerCase()===g.toLowerCase())&&(g=`My Preset ${n.length+1}`),ee=g,y.value=g,w.hidden=!1,window.setTimeout(()=>{try{y.focus({preventScroll:!0}),y.select()}catch{}},0)},se=()=>{w.hidden=!0},Be=(S,g)=>{p.textContent=S,p.dataset.state=g?"saved":"error",window.setTimeout(()=>{c||(p.textContent="+ Save",delete p.dataset.state)},1300)},_e=async()=>{let S=y.value.trim().slice(0,32)||ee||`My Preset ${n.length+1}`,g=N(),x=n.find(V=>V.name.toLowerCase()===S.toLowerCase()),A="";if(x)x.values=g,x.createdAt=Date.now(),A=`u:${x.id}`;else{Pt+=1;let V=`p${Date.now().toString(36)}${Pt.toString(36)}`;n.push({id:V,name:S,values:g,createdAt:Date.now()}),A=`u:${V}`}let C=await ca(i,n);c||(se(),o=A,I(),Be(C?"Saved":"Save failed",C),E(S,"user",g))};p.addEventListener("click",()=>{if(!w.hidden){se();return}xe()}),P.addEventListener("click",()=>{se();try{p.focus({preventScroll:!0})}catch{}}),y.addEventListener("keydown",S=>{S.key==="Escape"&&(S.preventDefault(),se())}),w.addEventListener("submit",S=>{S.preventDefault(),_e()});let ge=()=>{window.setTimeout(u,0)};e.addEventListener("pointerup",ge),e.addEventListener("keyup",ge),e.addEventListener("wheel",()=>window.setTimeout(u,30),{passive:!0});let j={node:null,element:l,addControl:S=>{s.push(S)}};return Oe=j,I(),(async()=>{let S=await pa(i);if(c)return;n=S;let g=v();o.startsWith("u:")&&!g.some(x=>x.key===o)&&(o="__custom"),I(),u()})(),{element:l,destroy:()=>{c=!0,Oe===j&&(Oe=null),e.removeEventListener("pointerup",ge),e.removeEventListener("keyup",ge)}}}function Dt(e){De("pp-wgk-base",at);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let h of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${h}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let h=document.createElement("span");h.className="pp-wgk-kicker",h.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(h)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let h=ot(e.subtitle);h.className="pp-wgk-subtitle",r.appendChild(h)}let o=ha(a,r,e);a.appendChild(r);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,a.appendChild(c));let d=document.createElement("div");return d.className="pp-wgk-body",a.appendChild(d),{root:a,body:d,header:r,titleEl:t,taglineEl:c,presetBar:o.element}}function Wt(e=2,a={}){De("pp-wgk-base",at);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function zt(e){De("pp-wgk-base",at);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var it=0;function ma(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function ba(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function $t(e,a,r,i={}){De("pp-wgk-base",at),it+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${it}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||He,s=i.size||70,o=i.cap||"obsidian",c=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":It),d=t.label||t.id,h=document.createElement("div");if(h.className="pp-wgk-knob",h.style.setProperty("--wgk-knob-size",`${s}px`),h.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let E=ot(d.toUpperCase());E.className="pp-wgk-knob-label",E.title=d,h.appendChild(E)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",d);let b=ye(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),k=sa(o,n,c,it,b);l.appendChild(k),h.appendChild(l);let f=null;i.showValue!==!1&&(f=ot(""),f.className="pp-wgk-knob-value",h.appendChild(f));let m=k.querySelector(".pp-wgk-knob-arc"),p=k.querySelector(".pp-wgk-knob-arc-glow"),w=k.querySelector(".pp-wgk-knob-pointer"),y=document.createElement("span");y.className="pp-wgk-knob-aura",y.setAttribute("aria-hidden","true"),l.insertBefore(y,k),e&&_a(e,h,l,p,m,n);let M=Number(t.minValue),P=Number(t.maxValue),v=Number(t.defaultValue),_=Ye(t,ye(t,Number.isFinite(r)?r:v)),N=()=>{let E=ye(t,_),R=-135+E*270;if(m&&p)if(E>.004){let B=Bt(50,50,41.5,-135,R);m.setAttribute("d",B),p.setAttribute("d",B),m.style.opacity="1",p.style.opacity="0.7"}else m.setAttribute("d",""),p.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${R.toFixed(2)} 50 50)`),f&&(f.textContent=Et(t,_)),l.setAttribute("aria-valuemin",String(M)),l.setAttribute("aria-valuemax",String(P)),l.setAttribute("aria-valuenow",String(_)),l.setAttribute("aria-valuetext",Et(t,_))},T=(E,R=!1)=>{if(!Number.isFinite(E))return;let B=Ye(t,ye(t,E));if(!R&&Math.abs(B-_)<1e-12){N();return}_=B,N(),R&&(i.onInput?i.onInput(_):ia(e,t.id,_),ba(h,t.id,_))},$=(E,R=!1)=>T(Ye(t,q(E)),R),I=null;l.addEventListener("pointerdown",E=>{if(!(E.button!==void 0&&E.button!==0)){I={pointerId:E.pointerId,startY:E.clientY,startNorm:ye(t,_)};try{l.setPointerCapture(E.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),E.preventDefault()}}),l.addEventListener("pointermove",E=>{if(!I||I.pointerId!==E.pointerId)return;let R=E.shiftKey?480:150;$(I.startNorm+(I.startY-E.clientY)/R,!0)});let u=E=>{!I||E&&I.pointerId!==E.pointerId||(I=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",u),l.addEventListener("pointercancel",u),l.addEventListener("lostpointercapture",u),l.addEventListener("wheel",E=>{E.preventDefault();let R=ye(t,_),B=(E.deltaY<0?1:-1)*(E.shiftKey?.008:.025);$(R+B,!0)},{passive:!1}),l.addEventListener("dblclick",()=>T(v,!0)),l.addEventListener("keydown",E=>{let R=ye(t,_);if(E.key==="ArrowUp"||E.key==="ArrowRight")R+=E.shiftKey?.1:.02;else if(E.key==="ArrowDown"||E.key==="ArrowLeft")R-=E.shiftKey?.1:.02;else if(E.key==="PageUp")R+=.1;else if(E.key==="PageDown")R-=.1;else if(E.key==="Home")R=0;else if(E.key==="End")R=1;else return;E.preventDefault(),$(R,!0)}),e&&ua(e,{paramId:t.id,getValue:()=>_,apply:E=>T(E,!0),defaultValue:v}),ma(h,t.id,E=>T(E,!1)),N(),{el:h,info:t,getValue:()=>_,setValue:T,setFromCode:E=>{Number.isFinite(E)&&(_=Ye(t,ye(t,E)),N())}}}var Ie=32,ie=64,At=new WeakMap;function fa(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function Ct(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?we(i,a,r):a}function Vt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(Ie),wave:new Float32Array(ie),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function wa(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function xa(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of s){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of o){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(n=Math.max(n,Math.min(1.5,d)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=Ct(t),e.meterPeak=Ct(n)}function ka(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?we((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,wa(e),xa(e,a);let t=0,n=0,s=0,o=0,c=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,y=0,M=0;for(let v=0;v<w.length;v++){let _=w[v];y+=_*_;let N=_<0?-_:_;N>M&&(M=N)}t=Math.sqrt(y/Math.max(1,w.length)),n=M;let P=Math.max(1,Math.floor(w.length/ie));for(let v=0;v<ie;v++)r.wave[v]=we(w[Math.min(w.length-1,v*P)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,y=0,M=0;for(let v=0;v<w.length;v++){let _=(w[v]-128)/128;y+=_*_;let N=_<0?-_:_;N>M&&(M=N)}t=Math.sqrt(y/Math.max(1,w.length)),n=M;let P=Math.max(1,Math.floor(w.length/ie));for(let v=0;v<ie;v++)r.wave[v]=we(((w[Math.min(w.length-1,v*P)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let w=e.freq.length,y=Math.max(2,Math.floor(w*.06)),M=Math.max(y+1,Math.floor(w*.28)),P=Math.max(M+1,Math.floor(w*.82)),v=(_,N)=>{let T=0,$=Math.min(w,N);for(let I=_;I<$;I++)T+=e.freq[I];return $>_?T/($-_)/255:0};s=v(1,y),o=v(y,M),c=v(M,P);for(let _=0;_<Ie;_++){let N=_/Ie,T=(_+1)/Ie,$=Math.max(1,Math.floor(1+Math.pow(N,1.8)*(w-2))),I=Math.max($+1,Math.floor(1+Math.pow(T,1.8)*(w-2))),u=0;for(let E=$;E<Math.min(w,I);E++)u=Math.max(u,e.freq[E]);r.spectrum[_]=Math.pow(u/255,.82)}}}catch{}let h=q(Math.max(t*2.8,e.meterLevel));n=q(Math.max(n*1.35,e.meterPeak,h*.82));let l=h>.014||n>.03;if(!d)for(let w=0;w<Ie;w++){let y=l?n*Math.pow(1-w/Ie,.8)*(.55+.45*Math.sin(a*.004+w*.7)):0;r.spectrum[w]+=(Math.max(0,y)-r.spectrum[w])*.25}let b=we(i*28,.05,.7),k=we(i*6.5,.02,.25);r.level+=(h-r.level)*(h>r.level?b:k),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(q(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(q(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(q(c*1.35)-r.high)*(c>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(h-e.slowLevel)*(h>e.slowLevel?.12:.045);let f=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let m=q(Math.max(f*2.2,(n-e.slowLevel*.55)*1.15));r.transient=m,m>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,m*1.15)),e.springVel+=m*6.5),e.kick*=Math.exp(-i*4.8);let p=l?r.level*.55+r.peak*.65:0;return e.springVel+=(p-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=q(Math.max(e.kick,e.spring*.55)),r}function va(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=Vt(e);return r.triedAnalyser=!0,r}let a=At.get(e);return a||(a=Vt(e),At.set(e,a)),a}function tt(e){let a=va(e);return ka(a,fa())}var $e=[],ya=new WeakMap,Ft=new WeakMap,lt=new WeakMap,Ge=0,Ze=0;function _a(e,a,r,i,t,n){$e.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),Aa()}function Ea(e){let a=(e||He).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function st(e,a){let[r,i,t]=Ea(e);return`rgba(${r},${i},${t},${q(a).toFixed(3)})`}function Ma(e,a){if(!e||Ft.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(ie),new Float32Array(ie),new Float32Array(ie)],deadFrames:0};a.overlayList.push(n),Ft.set(e,n)}function Sa(e,a,r,i){let t=lt.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},lt.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>Ma(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function Pa(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let c=r/1e3,d=a.level,h=a.peak,l=Math.min(1.4,a.spring),b=q(d*.62+l*.48+h*.18),k=He;e.trails.pop();let f=new Float32Array(ie);for(let v=0;v<ie;v++){let _=a.wave[v]||0,N=Math.sin(c*2.2+v*.36)*.14+Math.sin(c*3.7+v*.91)*.05;f[v]=_*(.35+h*.9+l*.35)+N*(a.active?.25:.55)}e.trails.unshift(f),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let m=o*.58,p=o*(.04+Math.min(.14,b*.1+h*.055));for(let v=e.trails.length-1;v>=0;v--){let _=e.trails[v],N=(.1+b*.32)*(1-v*.3);n.beginPath();for(let T=0;T<ie;T++){let $=T/(ie-1)*s,I=m+_[T]*p;T===0?n.moveTo($,I):n.lineTo($,I)}n.strokeStyle=st(k,N),n.lineWidth=Math.max(.7,(.8+b*1.35)*(1-v*.2)*(s/480)),n.lineJoin="round",n.shadowColor=k,n.shadowBlur=4+h*8+l*5,n.stroke()}let w=Ie,y=Math.max(1,s*.0035),M=Math.max(1.2,(s-y*(w-1))/w-y),P=o*(.06+Math.min(.2,b*.15+l*.06));for(let v=0;v<w;v++){let _=a.spectrum[v]||0;!a.active&&_<.01&&(_=.05+.05*Math.max(0,Math.sin(c*2.4+v*.55)));let N=Math.pow(q(_),.85)*(.35+b*.75),T=Math.max(1,N*P),$=v*(M+y),I=n.createLinearGradient(0,o,0,o-T);I.addColorStop(0,st(He,.08+b*.18)),I.addColorStop(.65,st(Xe,.2+b*.3)),I.addColorStop(1,`rgba(74,222,128,${(.16+b*.42).toFixed(3)})`),n.fillStyle=I,n.shadowColor=k,n.shadowBlur=2+h*5,n.fillRect($,o-T,M,T)}n.restore()}function pt(e){Ge=0;let a=!1;for(let r=$e.length-1;r>=0;r--){let i=$e[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&$e.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&Sa(t,i.node,i.accent,e);let n=tt(i.node),s=q(n.level*.52+n.peak*.42+n.kick*.55),o=we(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=we(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}$e.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=lt.get(i);if(!t)return;let n=tt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,Pa(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=ya.get(s);if(!o)continue;let c=Number(s.dataset.ppSet||"0");e-c>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",q(n.level*.5+n.kick*.7).toFixed(3))}}),a?(Ze=0,Ge=requestAnimationFrame(pt)):(Ze+=1,Ze<40&&(Ge=requestAnimationFrame(pt)))}function Aa(){typeof requestAnimationFrame=="function"&&(Ge||(Ze=0,Ge=requestAnimationFrame(pt)))}var Ot={identifier:"com.riffbox.wam.ghost-layer",name:"PocketProd Ghost Layer",vendor:"PocketProd.",description:"Underground vocal doubler and widener with two detuned Haas voices and a mono-safe stereo spreader.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","vocal","doubler","widener","haas","stereo"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Ca=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r;class n extends i{constructor(o){super(o),this._blocks=0}_generateWamParameterInfo(){return{width:new t("width",{type:"float",label:"Width",defaultValue:.7,minValue:0,maxValue:1,units:""}),detune:new t("detune",{type:"float",label:"Detune",defaultValue:12,minValue:5,maxValue:25,units:"ct"}),haas:new t("haas",{type:"float",label:"Haas",defaultValue:18,minValue:10,maxValue:35,units:"ms"}),lowCut:new t("lowCut",{type:"float",label:"Low-Cut",defaultValue:120,minValue:40,maxValue:400,exponent:.4,units:"Hz"}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:.4,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let o=a.sampleRate||48e3,c=1,d=Math.ceil(o*.16)+2048;for(;c<d;)c<<=1;this._size=c,this._mask=c-1,this._buf=new Float32Array(c),this._w=0,this._phA=0,this._phB=.5,this._hp=[0,0,0,0],this._ap=[0,0,0,0],this._ll=0,this._rr=0,this._lr=0,this._envL=0,this._envR=0,this._meter={corr:0,left:0,right:0},this._blocks=0}_process(o,c,d,h){let l=d[0],b=h[0];if(!b||b.length===0)return;let k=a.sampleRate||48e3,f=this._parameterInterpolators,m=z=>f[z].values[o],p=Math.max(0,Math.min(1,m("width"))),w=Math.max(0,Math.min(60,m("detune"))),y=Math.max(1,Math.min(60,m("haas"))),M=Math.max(20,Math.min(2e3,m("lowCut"))),P=Math.max(0,Math.min(1,m("mix"))),v=!!(l&&l.length>0),_=v?l.length:0,N=Math.min(2,b.length),T=b[0],$=N>1?b[1]:null,I=this._buf,u=this._size,E=this._mask,R=Math.max(256,k*.022),B=1/R,ee=Math.pow(2,w/1200),xe=1/ee,se=(1-ee)*B,Be=(1-xe)*B,_e=y/1e3*k,ge=y*1.3/1e3*k,j=this._phA,ae=this._phB,S=Math.tan(Math.PI*M/k),g=1.4142,x=1/(1+S*(S+g)),A=S*x,C=S*A,V=this._hp[0],D=this._hp[1],L=this._hp[2],H=this._hp[3],G=.55,K=-.35,he=this._ap[0],Y=this._ap[1],oe=this._ap[2],Q=this._ap[3],re=this._w,F=this._ll,U=this._rr,le=this._lr,O=this._envL,te=this._envR,J=1-Math.exp(-1/(.25*k)),pe=Math.exp(-1/(.15*k)),Ee=z=>{let X=re-z;X<0&&(X+=u);let ce=X|0,ke=X-ce,ne=I[ce&E],de=I[ce+1&E];return ne+(de-ne)*ke},Me=z=>z>.95?.95+Math.tanh((z-.95)*2)*.25:z<-.95?-.95-Math.tanh((-z-.95)*2)*.25:z,Se=Math.PI;for(let z=o;z<c;z++){let X=v?l[0][z]:0,ce=v&&_>1?l[1][z]:X,ke=Number.isFinite(X)?X:0,ne=Number.isFinite(ce)?ce:0,de=(ke+ne)*.5;re=re+1&E,I[re]=de;let Le=Math.sin(Se*j),Pe=Le*Le,Ne=1-Pe,Ae=j+.5;Ae>=1&&(Ae-=1);let We=Ee(_e+j*R)*Pe+Ee(_e+Ae*R)*Ne;j+=se,j>=1?j-=1:j<0&&(j+=1);let Ce=Math.sin(Se*ae),Re=Ce*Ce,Ue=1-Re,W=ae+.5;W>=1&&(W-=1);let Z=Ee(ge+ae*R)*Re+Ee(ge+W*R)*Ue;ae+=Be,ae>=1?ae-=1:ae<0&&(ae+=1);let ve=de*.3+We*.92+Z*.38,ze=de*.3+We*.38+Z*.92,Ve=ve-D,Fe=x*V+A*Ve,ue=D+A*V+C*Ve;V=2*Fe-V,D=2*ue-D;let ut=ve-g*Fe-ue;Ve=ze-H,Fe=x*L+A*Ve,ue=H+A*L+C*Ve,L=2*Fe-L,H=2*ue-H;let gt=ze-g*Fe-ue,ht=(ut+gt)*.5,qe=(ut-gt)*.5,mt=-G*qe+he+G*Y;he=qe,Y=mt;let bt=-K*qe+oe+K*Q;oe=qe,Q=bt;let ft=(mt+bt)*.5,Gt=ht+p*ft,Ht=ht-p*ft,me=Me(ke*(1-P)+Gt*P),be=Me(ne*(1-P)+Ht*P);Number.isFinite(me)||(me=0),Number.isFinite(be)||(be=0),T[z]=me,$&&($[z]=be),F+=J*(me*me-F),U+=J*(be*be-U),le+=J*(me*be-le);let wt=me<0?-me:me,xt=be<0?-be:be;O=wt>O*pe?wt:O*pe,te=xt>te*pe?xt:te*pe}if(this._w=re,this._phA=j,this._phB=ae,this._hp=[V,D,L,H],this._ap=[he,Y,oe,Q],this._ll=F,this._rr=U,this._lr=le,this._envL=O,this._envR=te,this._blocks++,this._blocks>=8){this._blocks=0;let z=le/(Math.sqrt(F*U)+1e-9),X=Math.max(-1,Math.min(1,Number.isFinite(z)?z:0));this._meter.corr=X,this._meter.left=Math.min(1.25,O),this._meter.right=Math.min(1.25,te);try{this.port.postMessage({__ppMeter:{corr:this._meter.corr,left:this._meter.left,right:this._meter.right}})}catch{}}}}if(!r.PocketProdGhostLayerProcessor){r.PocketProdGhostLayerProcessor=n;try{a.registerProcessor(e,n)}catch(s){console.warn(s)}}return n},rt=class extends _t{static async addModules(a,r){await super.addModules(a,r),await fe(a.audioWorklet,Ca,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={corr:0,left:0,right:0},this.port.addEventListener("message",r=>{let i=r.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},dt=class extends kt{constructor(a,r){super(a,r),Object.assign(this._descriptor,Ot)}async createAudioNode(){await rt.addModules(this.audioContext,this.moduleId);let a=new rt(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},i={};try{let[g,x]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=g||{},i=x||{}}catch(g){console.warn("Ghost Layer GUI could not read parameters",g)}let t=new Map;for(let g of Object.values(r)){if(!g||typeof g!="object")continue;let x=typeof g.id=="string"&&g.id?g.id:"";x&&t.set(x,{...g,id:x})}let n=g=>{let x=i[g]?.value;return Number.isFinite(x)?x:t.get(g)?.defaultValue??0},s=g=>`${Math.round(g*100)}%`,o=Dt({title:"Ghost Layer",subtitle:"VOCAL DOUBLER \xB7 WIDE",tagline:"Two detuned ghosts, Haas micro-delay and a mono-safe all-pass widener.",accent:"#c084fc",variant:"purple",screws:!0,presetId:Ot.identifier,presets:[{name:"Wide Underground Double",values:{width:.82,detune:16,haas:22,lowCut:130,mix:.55}},{name:"Natural Emo Rap",values:{width:.5,detune:9,haas:14,lowCut:160,mix:.38}},{name:"Clean Pop Polish",values:{width:.62,detune:10,haas:16,lowCut:150,mix:.45}},{name:"Emo Rap Double",values:{width:.7,detune:13,haas:20,lowCut:120,mix:.5}},{name:"Wide Trap Ad-Lib",values:{width:.95,detune:20,haas:30,lowCut:100,mix:.65}},{name:"Mono-Safe Pop Stack",values:{width:.35,detune:7,haas:11,lowCut:190,mix:.45}},{name:"Subtle Country Double",values:{width:.52,detune:8.5,haas:15,lowCut:170,mix:.34}},{name:"Hyperpop Stack",values:{width:.9,detune:23,haas:28,lowCut:110,mix:.7}}]}),c=o.root,d=o.body;c.classList.add("pp-gl"),c.style.background="radial-gradient(120% 90% at 18% 0%, rgba(192,132,252,0.28), transparent 55%), radial-gradient(90% 80% at 88% 0%, rgba(129,140,248,0.20), transparent 56%), linear-gradient(160deg, #1b142c 0%, #090611 52%, #150f25 100%)",c.style.borderColor="rgba(192,132,252,0.24)",c.style.setProperty("--wgk-ink","#f5efff"),c.style.setProperty("--wgk-ink-soft","#a99bc4"),c.style.setProperty("--wgk-line","rgba(192,132,252,0.22)"),c.style.setProperty("--wgk-inset","rgba(8,5,16,0.42)"),De("pp-gl-style",`.pp-gl::before{display:none !important;}
.pp-gl .pp-wgk-tagline{color:#a99bc4;}
.pp-gl-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(192,132,252,0.22);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-gl-strip-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#f3e8ff;letter-spacing:0.02em;}
.pp-gl-mono{display:inline-flex;align-items:center;gap:5px;font-size:8px;font-weight:700;letter-spacing:0.09em;color:#5ce1b9;white-space:nowrap;flex:none;}
.pp-gl-monodot{width:6px;height:6px;border-radius:50%;background:#5ce1b9;box-shadow:0 0 7px #5ce1b9;flex:none;}
.pp-gl-canvas{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(192,132,252,0.22);background:#070510;box-shadow:inset 0 1px 0 rgba(255,255,255,0.06),0 8px 18px rgba(0,0,0,0.42);}
.pp-gl-mascot{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(192,132,252,0.26);background:#080512;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07),0 8px 20px rgba(0,0,0,0.44);}
.pp-gl-voices{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;justify-content:space-between;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(192,132,252,0.16);background:rgba(8,5,16,0.34);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#a99bc4;letter-spacing:0.04em;}
.pp-gl-voices span:last-child{color:#5ce1b9;white-space:nowrap;}
@media (max-width:350px){.pp-gl .pp-wgk-title-wrap{flex-basis:100%;}.pp-gl .pp-wgk-subtitle{text-align:left;}}`);let h=document.createElement("div");h.className="pp-gl-strip";let l=document.createElement("span");l.className="pp-gl-strip-main";let b=document.createElement("span");b.className="pp-gl-mono";let k=document.createElement("span");k.className="pp-gl-monodot";let f=document.createElement("span");f.textContent="MONO SAFE",b.append(k,f),h.append(l,b),d.appendChild(h);let m=document.createElement("canvas");m.width=480,m.height=246,m.className="pp-gl-mascot",m.setAttribute("aria-label","Ghost Layer floating neon ghost mascot splitting into stereo twins with Width and Detune"),d.appendChild(m);let p=m.getContext("2d"),w=document.createElement("canvas");w.width=480,w.height=204,w.className="pp-gl-canvas",w.setAttribute("aria-label","Ghost Layer live stereo field visualizer"),d.appendChild(w);let y=document.createElement("div");y.className="pp-gl-voices";let M=document.createElement("span");M.textContent="DRY \xB7 +DETUNE \xB7 \u2212DETUNE";let P=document.createElement("span");P.textContent="ALL-PASS WIDENER",y.append(M,P),d.appendChild(y),d.appendChild(zt("Ghost Voices"));let v=Wt(3,{gap:"10px 8px",narrowCols:2}),_=new Map,N=(g,x,A,C="obsidian",V=58)=>{let D=t.get(g);if(!D)return null;let L=$t(a,D,n(g),{accent:x,size:V,cap:C,format:A});return _.set(g,L),v.appendChild(L.el),L};N("width","#c084fc",s,"obsidian"),N("detune","#818cf8",g=>`${Math.round(g)} ct`,"navy"),N("haas","#22d3ee",g=>`${Math.round(g)} ms`,"aluminum"),N("lowCut","#5ce1b9",g=>`${Math.round(g)} Hz`,"green"),N("mix","#f2ede2",s,"bakelite"),d.appendChild(v);let T=(g,x)=>{let A=_.get(g),C=A?A.getValue():n(g);return Number.isFinite(C)?C:x},$=g=>Math.max(0,Math.min(1,Number.isFinite(g)?g:0)),I=g=>{let x=g&&g.detail&&g.detail.data;if(!x||!x.id)return;let A=t.get(x.id);if(!A)return;let C=Number(x.value);if(!Number.isFinite(C))return;x.normalized&&(C=A.minValue+C*(A.maxValue-A.minValue));let V=_.get(x.id);V&&V.setFromCode(C)};a.addEventListener("wam-automation",I);let u=w.getContext("2d"),E=0,R=!0,B=0,ee=0,xe=0,se=0,Be="",_e=null,ge=g=>{p.beginPath(),p.moveTo(-42,6),p.bezierCurveTo(-42,-44,42,-44,42,6),p.lineTo(42,30);for(let x=4;x>=0;x--){let A=-42+(x+1)*16.8,C=-42+x*16.8,V=Math.sin(B*3.4+x*1.3+g)*5;p.quadraticCurveTo((A+C)/2,44+V,C,32+V*.35)}p.closePath()},j=(g,x,A,C,V,D,L)=>{if(C<=.01)return;p.save(),p.translate(g,x),p.scale(A,A);let H=p.createRadialGradient(0,-4,4,0,0,96);H.addColorStop(0,`rgba(216,180,254,${Math.min(1,C*(.35+L.level*.28+L.spring*.2))})`),H.addColorStop(.45,V),H.addColorStop(1,"rgba(20,6,40,0)"),p.globalCompositeOperation="lighter",p.globalAlpha=.34+L.level*.22+L.spring*.25,p.fillStyle=H,p.beginPath(),p.arc(0,0,96+L.spring*10,0,Math.PI*2),p.fill(),p.globalCompositeOperation="source-over",p.globalAlpha=C;let G=p.createLinearGradient(0,-48,0,46);G.addColorStop(0,"rgba(245,236,255,0.9)"),G.addColorStop(.42,V),G.addColorStop(1,"rgba(30,12,62,0.42)"),ge(D),p.fillStyle=G,p.shadowColor=V,p.shadowBlur=12+L.level*10+L.spring*14,p.fill(),p.shadowBlur=0,p.strokeStyle="rgba(250,245,255,0.68)",p.lineWidth=1.6,p.stroke(),p.fillStyle="rgba(255,255,255,0.16)",p.beginPath(),p.ellipse(-14,-28,16,9,-.4,0,Math.PI*2),p.fill();let K=Math.sin(B*.9+D)>.965?.16:1,he=.5+L.level*.4+L.spring*.28;for(let Y of[-1,1]){let oe=Y*15,Q=-6;p.save(),p.shadowColor="#f0abfc",p.shadowBlur=4+he*14,p.fillStyle="#fdf4ff",p.beginPath(),p.ellipse(oe,Q,7.5,10.5*K,0,0,Math.PI*2),p.fill(),p.restore(),p.fillStyle="#2e1065",p.beginPath(),p.ellipse(oe+Y*1.4+Math.sin(B*1.7+D)*1.2,Q+1,3,4.6*K,0,0,Math.PI*2),p.fill(),p.fillStyle="#ffffff",p.beginPath(),p.arc(oe+Y*1.4+1,Q-2,1.4,0,Math.PI*2),p.fill()}p.fillStyle="rgba(46,16,101,0.85)",p.beginPath(),p.ellipse(0,13,5.5,4+Math.sin(B*2.2+D)*1.1,0,0,Math.PI*2),p.fill();for(let Y of[-1,1])p.fillStyle=V,p.beginPath(),p.ellipse(Y*46,12+Math.sin(B*2.4+D+Y)*3,10,6,Y*.5,0,Math.PI*2),p.fill(),p.strokeStyle="rgba(250,245,255,0.45)",p.lineWidth=1.2,p.stroke();p.restore()},ae=(g,x,A,C)=>{if(!p)return;let V=m.width,D=m.height,L=V*.5;p.clearRect(0,0,V,D);let H=p.createRadialGradient(L,D*.48,10,L,D*.48,V*.6);H.addColorStop(0,`rgba(88,36,140,${.45+g.level*.15})`),H.addColorStop(.55,"#0b0618"),H.addColorStop(1,"#05030d"),p.fillStyle=H,p.fillRect(0,0,V,D),p.save(),p.globalCompositeOperation="lighter";for(let O=0;O<24;O++){let te=Math.sin(O*31.7+2.3)*7713.9,J=L+(te-Math.floor(te)-.5)*V*.86,pe=D-(B*(14+O%5*4)+O*29)%D;p.fillStyle=O%2?"rgba(192,132,252,0.65)":"rgba(103,232,249,0.6)",p.globalAlpha=.25+.35*Math.abs(Math.sin(B*2.2+O)),p.beginPath(),p.arc(J,pe,1+O%3*.6,0,Math.PI*2),p.fill()}p.restore();let G=$(x*.72+(A-5)/20*.42+g.level*.08),K=14+G*104,he=Math.sin(B*1.6)*5,Y=Math.sin(B*1.6+.5+A*.04)*(6+G*4),oe=Math.sin(B*1.6+2.1+A*.05)*(6+G*4),Q=128+he,re=(C-18)*.012,F=.74+G*.12+g.spring*.05,U=.22+G*.68;j(L-K,Q+Y,F,U,"#8b5cf6",.7,g),j(L+K,Q+oe,F,U,"#ec4899",2.4,g);let le=.92-G*.58;j(L,Q-4,1+g.spring*.06,le,"#c084fc",0,g),p.save(),p.strokeStyle=`rgba(192,132,252,${.18+G*.32})`,p.lineWidth=1.2,p.setLineDash([4,6]),p.beginPath(),p.moveTo(L-K,42),p.quadraticCurveTo(L,22-re*200,L+K,42),p.stroke(),p.setLineDash([]);for(let O of[-1,1])p.fillStyle=O<0?"#8b5cf6":"#ec4899",p.beginPath(),p.arc(L+O*K,42+(O<0?(C-18)*.2:-(C-18)*.2),3,0,Math.PI*2),p.fill();p.restore(),p.font='700 9px "JetBrains Mono", ui-monospace, monospace',p.textBaseline="top",p.textAlign="left",p.fillStyle="#d8b4fe",p.fillText("GHOST LAYER \xB7 STEREO HAUNT",12,9),p.textAlign="right",p.fillStyle="#f0abfc",p.fillText(`SPLIT ${Math.round(G*100)}% \xB7 ${K>52?"WIDE":"TIGHT"}`,V-12,9),p.textBaseline="bottom",p.textAlign="left",p.fillStyle="rgba(216,180,254,0.8)",p.fillText(`WIDTH ${Math.round(x*100)}% \xB7 DETUNE \xB1${A} ct`,12,D-7),p.textAlign="right",p.fillStyle="rgba(103,232,249,0.8)",p.fillText(`HAAS ${C} ms \xB7 ${g.active?"HAUNTING":"FLOATING"}`,V-12,D-7)},S=()=>{if(!R)return;B+=.016;let g=tt(a),x=typeof a.getMeterState=="function"?a.getMeterState():{},A=$(T("width",.7)),C=Math.round(T("detune",12)),V=Math.round(T("haas",18)),D=Math.round(T("lowCut",120));ae(g,A,C,V);let L=Number.isFinite(x.corr)?x.corr:0,H=Number.isFinite(x.left)?x.left:0,G=Number.isFinite(x.right)?x.right:0,K=Math.abs(L)<.001&&H<.001&&G<.001,he=K?0:L,Y=K?.18+.08*Math.sin(B*1.7):H,oe=K?.18+.08*Math.sin(B*1.5+1.1):G;ee+=(he-ee)*.12,xe+=(Math.min(1,Y)-xe)*.2,se+=(Math.min(1,oe)-se)*.2;let Q=`2 voices \xB7 \xB1${C} ct \xB7 ${V} ms Haas`;Q!==Be&&(Be=Q,l.textContent=Q,l.title=`Low-cut ${D} Hz \xB7 Width ${Math.round(A*100)}%`);let re=ee>.05;if(re!==_e){_e=re;let F=re?"#5ce1b9":"#fbbf24";b.style.color=F,k.style.background=F,k.style.boxShadow=`0 0 7px ${F}`,f.textContent=re?"MONO SAFE":"CHECK PHASE"}if(u){let F=w.width,U=w.height;u.save(),u.clearRect(0,0,F,U);let le=u.createLinearGradient(0,0,F,U);le.addColorStop(0,"#170f2b"),le.addColorStop(.55,"#080512"),le.addColorStop(1,"#120a22"),u.fillStyle=le,u.fillRect(0,0,F,U);let O=u.createRadialGradient(F*.5,U*.18,6,F*.5,U*.18,F*.7);O.addColorStop(0,`rgba(192,132,252,${.14+A*.1})`),O.addColorStop(.6,"rgba(129,140,248,0.04)"),O.addColorStop(1,"rgba(0,0,0,0)"),u.fillStyle=O,u.fillRect(0,0,F,U);let te=U-66,J=te*.52;u.strokeStyle="rgba(192,132,252,0.12)",u.lineWidth=1;for(let W=1;W<4;W++){let Z=F/4*W;u.beginPath(),u.moveTo(Z,22),u.lineTo(Z,te),u.stroke()}for(let W=1;W<3;W++){let Z=22+(te-22)/3*W;u.beginPath(),u.moveTo(0,Z),u.lineTo(F,Z),u.stroke()}u.strokeStyle="rgba(255,255,255,0.08)",u.beginPath(),u.moveTo(0,J),u.lineTo(F,J),u.stroke(),u.setLineDash([4,5]),u.strokeStyle="rgba(192,132,252,0.30)",u.beginPath(),u.moveTo(F/2,22),u.lineTo(F/2,te),u.stroke(),u.setLineDash([]);let pe=.17+A*.27;for(let W=1;W<=3;W++)u.strokeStyle=`rgba(192,132,252,${.1+W*.04})`,u.lineWidth=1,u.beginPath(),u.ellipse(F/2,J,F*pe*(W/3),14+W*7,0,0,Math.PI*2),u.stroke();let Ee=.02+A*.02,Me=F/2-F*pe*(.95+.06*Math.sin(B*1.7)),Se=F/2+F*pe*(.95+.06*Math.sin(B*1.3+1.1)),z=22+(J-22)*(.72+Ee*8*Math.sin(B*2)),X=22+(J-22)*(.72+Ee*8*Math.sin(B*1.7+2.1));u.beginPath(),u.moveTo(F/2,J),u.lineTo(Me,z),u.lineTo(Se,X),u.closePath();let ce=u.createLinearGradient(F/2,J,F/2,22);ce.addColorStop(0,"rgba(192,132,252,0.10)"),ce.addColorStop(1,"rgba(129,140,248,0.03)"),u.fillStyle=ce,u.fill();let ke=(W,Z,ve,ze,Ve,Fe)=>{let ue=u.createRadialGradient(W,Z,0,W,Z,ve*3.6);ue.addColorStop(0,ze),ue.addColorStop(.45,Ve),ue.addColorStop(1,"rgba(0,0,0,0)"),u.globalAlpha=Fe,u.fillStyle=ue,u.beginPath(),u.arc(W,Z,ve*3.6,0,Math.PI*2),u.fill(),u.globalAlpha=1,u.fillStyle=ze,u.beginPath(),u.arc(W,Z,ve,0,Math.PI*2),u.fill()};u.strokeStyle="rgba(192,132,252,0.24)",u.lineWidth=1.1,u.beginPath(),u.arc(Me,z,10+4.5*Math.sin(B*2.3),0,Math.PI*2),u.stroke(),u.strokeStyle="rgba(129,140,248,0.24)",u.beginPath(),u.arc(Se,X,10+4.5*Math.sin(B*2.3+1.5),0,Math.PI*2),u.stroke(),ke(F/2,J,3.8,"#f2ede2","rgba(242,237,226,0.38)",.6),ke(Me,z,5.2+xe*3.2,"#c084fc","rgba(192,132,252,0.48)",.95),ke(Se,X,5.2+se*3.2,"#818cf8","rgba(129,140,248,0.48)",.95),u.font='700 11px "JetBrains Mono", ui-monospace, monospace',u.textBaseline="middle",u.fillStyle="rgba(216,180,254,0.82)",u.textAlign="center",u.fillText("+",Me+14,z-12),u.fillText("\u2212",Se-14,X-12),u.fillStyle="#f2ede2",u.font='700 9px "JetBrains Mono", ui-monospace, monospace',u.fillText("DRY",F/2,J+14),u.textBaseline="alphabetic",u.textAlign="left",u.font='700 11px "JetBrains Mono", ui-monospace, monospace',u.fillStyle="#d8b4fe",u.fillText("STEREO FIELD \xB7 2 VOICES",12,17),u.textAlign="right",u.fillStyle="rgba(216,180,254,0.78)",u.fillText(`WIDTH ${Math.round(A*100)}% \xB7 \xB1${C} ct`,F-12,17);let ne=U-39,de=86,Le=F-172,Pe=6;u.fillStyle="rgba(255,255,255,0.08)",u.fillRect(de,ne,Le,Pe);let Ne=de+Le/2;u.fillStyle="rgba(255,255,255,0.30)",u.fillRect(Ne-.5,ne-2,1,Pe+4);let Ae=Ne+Le/2*Math.max(-1,Math.min(1,ee)),We=ee>=0?"#5ce1b9":"#fb7185";u.fillStyle=We,u.fillRect(Math.min(Ne,Ae),ne+1,Math.max(1,Math.abs(Ae-Ne)),Pe-2),u.beginPath(),u.arc(Ae,ne+Pe/2,4.2,0,Math.PI*2),u.fill(),u.font='700 11px "JetBrains Mono", ui-monospace, monospace',u.fillStyle="#9d8fbb",u.textAlign="left",u.fillText("CORR",12,ne+7),u.textAlign="right",u.fillStyle=We,u.fillText(`${ee>=0?"+":""}${ee.toFixed(2)}`,F-12,ne+7);let Ce=U-18,Re=(F-172)/2,Ue=(W,Z,ve)=>{u.fillStyle="rgba(255,255,255,0.08)",u.fillRect(W,Ce,Re,5),u.fillStyle=ve,u.fillRect(W,Ce,Re*Math.max(0,Math.min(1,Z*1.8)),5)};Ue(de,xe,"#c084fc"),Ue(de+Re+8,se,"#818cf8"),u.font='700 9px "JetBrains Mono", ui-monospace, monospace',u.fillStyle="#9d8fbb",u.textAlign="left",u.fillText("L",12,Ce+5),u.textAlign="right",u.fillText("R",F-12,Ce+5),u.restore()}E=requestAnimationFrame(S)};return E=requestAnimationFrame(S),c.disconnectGui=()=>{R=!1,cancelAnimationFrame(E),a.removeEventListener("wam-automation",I)},c}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{dt as default};
