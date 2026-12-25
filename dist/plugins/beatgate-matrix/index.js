var Ft=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},tt=Ft,Bt=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,o),t.length),c=Math.min(this._storageCapacity()-o,l),p=l-c;return this._copy(t,0,this.storage,o,c),this._copy(t,c,this.storage,0,p),Atomics.store(this.write_ptr,0,(o+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===n)return 0;let l=!Number.isInteger(t),c=Math.min(this._availableRead(n,o),l?t.length:t);if(l){let p=Math.min(this._storageCapacity()-n,c),d=c-p;this._copy(this.storage,n,t,0,p),this._copy(this.storage,0,t,p,d)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let o=t-n-1;return n>=t&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(t,n,o,l,c){for(let p=0;p<c;p++)o[l+p]=t[n+p]}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=a)}return a},rt=Bt,It=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,o,l=void 0){if(l===void 0?l=a.DefaultArrayCapacity:l=Math.max(l,a.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*l;return t.getStorageForCapacity(c,o)}constructor(t,n,o,l,c=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=a.DefaultArrayCapacity:c=Math.max(c,a.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(t)!=this._arrayLength&&(o=!1),o}read(t,n){if(t.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;n&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=a)}return a},Nt=It;var Lt=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,o=void 0){o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent);let l=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,o,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((p,d)=>{let i=0;switch(p){case"wam-automation":i=a.WamAutomationEventBytes;break;case"wam-transport":i=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":i=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":i=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[p]=i,this._encodeEventType[p]=d,this._decodeEventType[d]=p}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=n,l===void 0?l=a.DefaultExtraBytesPerEvent:l=Math.max(l,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,o){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(o)?o:-1),l+=8,l}_encode(t){let n=0,{type:o,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:p}=t,d=this._encodeParameterId[p.id],{value:i,normalized:u}=p;this._eventBytesView.setUint16(n,d),n+=2,this._eventBytesView.setFloat64(n,i),n+=8,this._eventBytesView.setUint8(n,u?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:p}=t,{currentBar:d,currentBarStarted:i,tempo:u,timeSigNumerator:h,timeSigDenominator:b,playing:g}=p;this._eventBytesView.setUint32(n,d),n+=4,this._eventBytesView.setFloat64(n,i),n+=8,this._eventBytesView.setFloat64(n,u),n+=8,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,b),n+=1,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:p}=t,{bytes:d}=p,i=0;for(;i<3;)this._eventBytesView.setUint8(n,d[i]),n+=1,i++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:h}=t;c=new TextEncoder().encode(h.instanceId)}else{let{data:h}=t;c=h.bytes}let p=c.length,d=this._eventSizeBytes[o];n=this._writeHeader(d+p,o,l),this._eventBytesView.setUint32(n,p),n+=4;let i=n+p;i>this._eventBytesAvailable&&console.error(`Event requires ${i} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,p).set(c),n+=p}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let o=this._eventBytesView.getFloat64(t);switch(o===-1&&(o=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let p=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let d=this._decodeParameterId[l];return{type:n,time:o,data:{id:d,value:c,normalized:p}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let p=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getUint8(t);t+=1;let i=this._eventBytesView.getUint8(t);t+=1;let u=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:o,data:{currentBar:l,currentBarStarted:c,tempo:p,timeSigNumerator:d,timeSigDenominator:i,playing:u}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],c=0;for(;c<3;)l[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:o,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(l);if(c.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let d={instanceId:new TextDecoder().decode(c)};return{type:n,time:o,data:d}}else return{type:n,time:o,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,o=this._rb.availableWrite,l=0,c=0;for(;c<n;){let p=t[c],d=this._encode(p),i=d.byteLength,u=0;if(o>=i)i===0?l++:u=this._rb.push(d);else break;o-=u,c++}return c-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,o=0;for(;n>0;){o=this._rb.pop(this._eventSizeArray),n-=o;let l=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,l-4);o=this._rb.pop(c),n-=o;let p=this._decode();p&&t.push(p)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let o=-1;n in this._parameterCodes?o=this._parameterCodes[n]:(o=this._generateParameterCode(),this._parameterCodes[n]=o),this._encodeParameterId[n]=o,this._decodeParameterId[o]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=a)}return a},at=Lt,Rt=(e,r,...a)=>{let s=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},de=Rt,Tt=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=a)}return a},Dt=Tt,Wt=e=>{let r=globalThis,a=(c,p)=>p===0?c:c**1.5**-p,s=(c,p)=>p===0?c:c**1.5**p,t=(c,p,d,i=0)=>a(p===0&&d===1?c:(c-p)/(d-p)||0,i),n=(c,p,d,i=0)=>p===0&&d===1?s(c,i):s(c,i)*(d-p)+p,o=(c,p,d)=>c>=p&&c<=d;class l{constructor(p,d={}){let{type:i,label:u,defaultValue:h,minValue:b,maxValue:g,discreteStep:P,exponent:w,choices:v,units:_}=d;i===void 0&&(i="float"),u===void 0&&(u=""),h===void 0&&(h=0),v===void 0&&(v=[]),i==="boolean"||i==="choice"?(P=1,b=0,v.length?g=v.length-1:g=1):(b===void 0&&(b=0),g===void 0&&(g=1),P===void 0&&(P=0),w===void 0&&(w=0),_===void 0&&(_=""));let A=`Param config error | ${p}: `;if(b>=g)throw Error(A.concat("minValue must be less than maxValue"));if(!o(h,b,g))throw Error(A.concat("defaultValue out of range"));if(P%1||P<0)throw Error(A.concat("discreteStep must be a non-negative integer"));if(P>0&&(b%1||g%1||h%1))throw Error(A.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(i==="choice"&&!v.length)throw Error(A.concat("choice type parameter requires list of strings in choices"));this.id=p,this.label=u,this.type=i,this.defaultValue=h,this.minValue=b,this.maxValue=g,this.discreteStep=P,this.exponent=w,this.choices=v,this.units=_}normalize(p){return t(p,this.minValue,this.maxValue,this.exponent)}denormalize(p){return n(p,this.minValue,this.maxValue,this.exponent)}valueString(p){return this.choices?this.choices[p]:this.units!==""?`${p} ${this.units}`:`${p}`}}if(r.AudioWorkletProcessor){let c=r.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=l)}return l},zt=Wt,$t=e=>{let r=globalThis,a=128,s="0_0";class t{static _tables;static _tableReferences;constructor(o,l,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(a),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:p}=o;this._discrete=!!p,this._N=this._discrete?0:l,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===s)return;let{id:l}=this.info,c=t._tableReferences[o];if(c){let p=c.indexOf(l);p!==-1&&c.splice(p,1),c.length===0&&(delete t._tables[o],delete t._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,o].join("_"),c=this._tableKey,{id:p}=this.info;if(l!==c){if(t._tables[l]){let d=t._tableReferences[l];d?d.push(p):t._tableReferences[l]=[p]}else{let d=Math.abs(o);d=Math.pow(3-d,d*(d+2));let i=d===1,u=this._N,h=new Float32Array(u+1);if(i)for(let b=0;b<=u;++b)h[b]=b/u;else for(let b=0;b<=u;++b)h[b]=(b/u)**d;t._tables[l]=h,t._tableReferences[l]=[p]}this._removeTableReference(c),this._skew=o,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(o,l=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,l){if(this.done)return;let c=l-o,p=0,d=this._N-this._n;if(this._discrete||!d)p=c;else{if(d<c&&(p=Math.min(c-d,a),l-=p),l>o)if(this._inverted)for(let i=o;i<l;++i){let u=1-this._table[this._N-++this._n];this.values[i]=this._startValue+u*this._deltaValue}else for(let i=o;i<l;++i){let u=this._table[++this._n];this.values[i]=this._startValue+u*this._deltaValue}p>0&&(o=l,l+=p)}p>0&&(this.values.fill(this._endValue,o,l),this._filled+=p),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Ot=$t,Gt=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:s}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:o,WamParameter:l,WamParameterInterpolator:c}=t;class p extends a{constructor(i){super();let{groupId:u,moduleId:h,instanceId:b,useSab:g}=i.processorOptions;if(!h)throw Error("must provide moduleId argument in processorOptions!");if(!b)throw Error("must provide instanceId argument in processorOptions!");this.groupId=u,this.moduleId=h,this.instanceId=b,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!g&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...i){let u=0;for(;u<i.length;)this._eventQueue.push({id:0,event:i[u]}),u++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...i){s.emitEvents(this,...i)}clearEvents(){this._eventQueue=[]}process(i,u,h){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let b=this._getProcessingSlices(),g=0;for(;g<b.length;){let{range:P,events:w}=b[g],[v,_]=P,A=0;for(;A<w.length;)this._processEvent(w[A]),A++;this._interpolateParameterValues(v,_),this._process(v,_,i,u,h),g++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(i=>{let u=this._parameterInfo[i];this._parameterState[i]=new l(this._parameterInfo[i]),this._parameterInterpolators[i]=new c(u,256)})}_configureSab(){let u=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(u),this._eventReader.setParameterIds(u)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:u}})}async _onMessage(i){if(i.data.request){let{id:u,request:h,content:b}=i.data,g={id:u,response:h},P=h.split("/"),w=P[0],v=P[1];if(g.content="error",w==="get")if(v==="parameterInfo"){let{parameterIds:_}=b;_.length||(_=Object.keys(this._parameterInfo));let A={},k=0;for(;k<_.length;){let M=_[k];A[M]=this._parameterInfo[M],k++}g.content=A}else if(v==="parameterValues"){let{normalized:_,parameterIds:A}=b;g.content=this._getParameterValues(_,A)}else v==="state"?g.content=this._getState():v==="compensationDelay"&&(g.content=this.getCompensationDelay());else if(w==="set"){if(v==="parameterValues"){let{parameterValues:_}=b;this._setParameterValues(_,!0),delete g.content}else if(v==="state"){let{state:_}=b;this._setState(_),delete g.content}}else if(w==="add"){if(v==="event"){let{event:_}=b;this._eventQueue.push({id:u,event:_}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(v==="events"){let _=this._eventQueue.map(A=>A.id);this.clearEvents(),g.content=_}}else if(w==="connect"){if(v==="events"){let{wamInstanceId:_,output:A}=b;this._connectEvents(_,A),delete g.content}}else if(w==="disconnect"){if(v==="events"){let{wamInstanceId:_,output:A}=b;this._disconnectEvents(_,A),delete g.content}}else if(w==="initialize"){if(v==="processor")this._initialize(),this._initialized=!0,delete g.content;else if(v==="eventSab"){let{mainToAudioEventSab:_,audioToMainEventSab:A}=b;this._audioToMainEventSab=A,this._mainToAudioEventSab=_;let k=Object.keys(this._parameterInfo);this._eventWriter=new o(n,this._audioToMainEventSab,k),this._eventReader=new o(n,this._mainToAudioEventSab,k),this._eventSabReady=!0,delete g.content}}this.port.postMessage(g)}else i.data.destroy&&this.destroy()}_onTransport(i){console.error("_onTransport not implemented!")}_onMidi(i){console.error("_onMidi not implemented!")}_onSysex(i){console.error("_onMidi not implemented!")}_onMpe(i){console.error("_onMpe not implemented!")}_onOsc(i){console.error("_onOsc not implemented!")}_setState(i){i.parameterValues&&this._setParameterValues(i.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(i,u){let h={};(!u||!u.length)&&(u=Object.keys(this._parameterState));let b=0;for(;b<u.length;){let g=u[b],P=this._parameterState[g];h[g]={id:g,value:i?P.normalizedValue:P.value,normalized:i},b++}return h}_setParameterValues(i,u){let h=Object.keys(i),b=0;for(;b<h.length;)this._setParameterValue(i[h[b]],u),b++}_setParameterValue(i,u){let{id:h,value:b,normalized:g}=i,P=this._parameterState[h];if(!P)return;g?P.normalizedValue=b:P.value=b;let w=this._parameterInterpolators[h];u?w.setEndValue(P.value):w.setStartValue(P.value)}_interpolateParameterValues(i,u){let h=Object.keys(this._parameterInterpolators),b=0;for(;b<h.length;)this._parameterInterpolators[h[b]].process(i,u),b++}_connectEvents(i,u){s.connectEvents(this.groupId,this.instanceId,i,u)}_disconnectEvents(i,u){if(typeof i>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,i,u)}_getProcessingSlices(){let i="add/event",{currentTime:u,sampleRate:h}=r,b={};this._eventQueueRequiresSort&&(this._eventQueue.sort((_,A)=>_.event.time-A.event.time),this._eventQueueRequiresSort=!1);let g=0;for(;g<this._eventQueue.length;){let{id:_,event:A}=this._eventQueue[g],k=A.time-u,M=k>0?Math.round(k*h):0;if(M<this._samplesPerQuantum)b[M]?b[M].push(A):b[M]=[A],_?this.port.postMessage({id:_,response:i}):this._eventSabReady?this._eventWriter.write(A):this.port.postMessage({event:A}),this._eventQueue.shift(),g=-1;else break;g++}let P=[],w=Object.keys(b);w[0]!=="0"&&(w.unshift("0"),b[0]=[]);let v=w.length-1;for(g=0;g<w.length;){let _=w[g],A=parseInt(_),k=g<v?parseInt(w[g+1]):this._samplesPerQuantum;P.push({range:[A,k],events:b[_]}),g++}return P}_processEvent(i){switch(i.type){case"wam-automation":this._setParameterValue(i.data,!0);break;case"wam-transport":this._onTransport(i.data);break;case"wam-midi":this._onMidi(i.data);break;case"wam-sysex":this._onSysex(i.data);break;case"wam-mpe":this._onMpe(i.data);break;case"wam-osc":this._onOsc(i.data);break;default:break}}_process(i,u,h,b,g){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=p)),p},Ut=Gt,Be=rt(),Ie=at(),nt=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await de(a,rt,r),await de(a,at,r),await de(a,Nt,r),await de(a,Dt,r),await de(a,zt,r),await de(a,Ot,r),await de(a,Ut,r)}constructor(e,r){let{audioContext:a,groupId:s,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:s,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let s=e[r],t="add/event",n=this._generateMessageId(),o=!1;new Promise((l,c)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{o||c()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(l=>{o=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(l=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:s,eventSab:t}=r;if(a){let{id:n,content:o}=r,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(o))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:o}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=Ie.getStorageForEventCapacity(Be,n),this._audioToMainEventSab=Ie.getStorageForEventCapacity(Be,n),this._eventWriter=new Ie(Be,this._mainToAudioEventSab,o),this._eventReader=new Ie(Be,this._audioToMainEventSab,o);let l="initialize/eventSab",c=this._generateMessageId();new Promise((p,d)=>{this._pendingResponses[c]=p,this.port.postMessage({id:c,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(p=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(i=>{this._onEvent(i)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var K=e=>Math.max(0,Math.min(1,e)),ee=(e,r,a)=>e<r?r:e>a?a:e;function me(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function ge(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>a===0?l:Math.pow(l,Math.pow(1.5,-a));if(s===0&&t===1)return K(n(r));let o=(r-s)/(t-s||1);return K(n(Number.isFinite(o)?o:0))}function Ne(e,r){let a=K(r),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=d=>s===0?d:Math.pow(d,Math.pow(1.5,s)),l=t===0&&n===1?o(a):o(a)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,p=l;return c>0&&(p=t+Math.round((l-t)/c)*c),ee(p,t,n)}function st(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-c)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),o=2;t>=500?o=0:t>=20||n>=100?o=1:t>=1?o=2:o=3;let l=r.toFixed(o);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function ht(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function We(e){let r=document.createElement("span");return r.textContent=e,r}var Pe=`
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
`,it={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ve="#FF8800",mt="#FFB259",Te="#4ADE80";function xe(e,r,a,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function bt(e,r,a,s,t){let n=xe(e,r,a,s),o=xe(e,r,a,t),l=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${l} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function Ht(e,r,a,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let o=it[e]||it.obsidian,l=-135+K(t)*270,c=xe(50,50,39.6,l),p=xe(50,50,45.2,l),d=[];for(let i=0;i<=12;i++){let u=-135+270*i/12,h=i%2===0,b=xe(50,50,h?45.5:46.2,u),g=xe(50,50,h?49:48.2,u);d.push(`<line x1="${b.x.toFixed(2)}" y1="${b.y.toFixed(2)}" x2="${g.x.toFixed(2)}" y2="${g.y.toFixed(2)}" stroke="rgba(210,218,224,${h?.7:.36})" stroke-width="${h?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${s}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${o[0]}"/>
        <stop offset="46%" stop-color="${o[1]}"/>
        <stop offset="100%" stop-color="${o[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${s}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${s}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${ve}"/>
        <stop offset="62%" stop-color="${mt}"/>
        <stop offset="100%" stop-color="${Te}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${d.join("")}</g>
    <path d="${bt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}" stroke="${Te}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Te}"/>
    </g>
  `,n}var jt="riffbox-studio",qt=3,ze="kv",Le=null;function ft(){return Le||(Le=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=s=>{r||(r=!0,e(s))};try{let s=indexedDB.open(jt,qt);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>a(s.result),s.onerror=()=>a(null),s.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),Le)}function Ye(e){return`pluginUserPresets:${e}`}function wt(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,s]of Object.entries(e)){let t=Number(s);a&&Number.isFinite(t)&&(r[a]=t)}return r}function xt(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,o=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!o)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${s}`,c=l,p=1;for(;a.has(c);)p+=1,c=`${l}-${p}`;a.add(c);let d=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:c,name:o,createdAt:d,values:wt(n.values)})}return r}function vt(e){return`riffbox:${Ye(e)}`}function Ue(e){try{let r=window.localStorage.getItem(vt(e));return r?xt(JSON.parse(r)):[]}catch{return[]}}function Re(e,r){try{return window.localStorage.setItem(vt(e),JSON.stringify(r)),!0}catch{return!1}}async function Kt(e){let r=await ft();return r?new Promise(a=>{try{let s=r.transaction(ze,"readonly").objectStore(ze).get(Ye(e));s.onsuccess=()=>a(xt(s.result)),s.onerror=()=>a(Ue(e))}catch{a(Ue(e))}}):Ue(e)}async function Yt(e,r){let a=await ft();return a?new Promise(s=>{try{let t=a.transaction(ze,"readwrite");t.objectStore(ze).put(JSON.parse(JSON.stringify(r)),Ye(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(Re(e,r)),t.onabort=()=>s(Re(e,r))}catch{s(Re(e,r))}}):Re(e,r)}var ot=new WeakMap,Me=null,lt=0;function Qt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=Me;return r&&!r.node?(r.node=e,ot.set(e,r),Me=null,r):ot.get(e)??null}function Qe(e,r){if(!e)return;let a=Qt(e);a&&a.addControl(r)}function kt(e,r){!e||!r||typeof r.paramId!="string"||!r.paramId||Qe(e,{paramId:r.paramId,getValue:r.getValue,apply:r.apply,defaultValue:Number.isFinite(r.defaultValue)?Number(r.defaultValue):0})}function Jt(e){let r=[],a=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:wt(s.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function Xt(e,r,a){let s=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=Jt(a.presets),n=[],o=[],l="__custom",c=!1,p=!1,d="",i=document.createElement("div");i.className="pp-wgk-presetbar",i.setAttribute("role","group"),i.setAttribute("aria-label","Plugin presets");let u=document.createElement("button");u.type="button",u.className="pp-wgk-preset-arrow pp-wgk-preset-prev",u.textContent="\u25C0",u.title="Previous preset",u.setAttribute("aria-label","Previous preset");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-next",h.textContent="\u25B6",h.title="Next preset",h.setAttribute("aria-label","Next preset");let b=document.createElement("span");b.className="pp-wgk-preset-pick";let g=document.createElement("select");g.className="pp-wgk-preset-select",g.setAttribute("aria-label","Preset"),g.title="Choose a factory or user preset",b.appendChild(g);let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-save",P.textContent="+ Save",P.title="Save the current knob positions as a custom preset",P.setAttribute("aria-label","Save current settings as a custom preset"),i.append(u,b,h,P);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let v=document.createElement("input");v.type="text",v.className="pp-wgk-preset-input",v.maxLength=32,v.placeholder="Preset name",v.setAttribute("aria-label","New preset name"),v.autocomplete="off",v.spellcheck=!1;let _=document.createElement("button");_.type="submit",_.className="pp-wgk-preset-confirm",_.textContent="Save";let A=document.createElement("button");A.type="button",A.className="pp-wgk-preset-cancel",A.textContent="Cancel",w.append(v,_,A),r.append(i,w);let k=()=>[...t.map((y,E)=>({key:`f:${E}`,kind:"factory",name:y.name,values:y.values})),...n.map(y=>({key:`u:${y.id}`,kind:"user",name:y.name,values:y.values}))],M=()=>{let y=new Set,E=[];for(let C of o)y.has(C.paramId)||(y.add(C.paramId),E.push(C));return E},L=()=>{let y={};for(let E of M()){let C=E.getValue();Number.isFinite(C)&&(y[E.paramId]=C)}return y},N=(y,E)=>Object.prototype.hasOwnProperty.call(y,E.paramId)&&Number.isFinite(y[E.paramId])?y[E.paramId]:E.defaultValue,R=y=>{let E=M();if(E.length===0)return!1;for(let C of E){let W=C.getValue(),z=N(y.values,C);if(!Number.isFinite(W)||Math.abs(W-z)>Math.max(1e-4,Math.abs(z)*5e-4))return!1}return!0},B=()=>{let y=JSON.stringify([t.map(E=>E.name),n.map(E=>[E.id,E.name])]);if(y!==d){d=y,g.innerHTML="";let E=document.createElement("option");E.value="__custom",E.textContent="Custom",E.disabled=!0,g.appendChild(E);let C=document.createElement("optgroup");C.label="Factory Presets",t.forEach((z,D)=>{let ce=document.createElement("option");ce.value=`f:${D}`,ce.textContent=z.name,C.appendChild(ce)}),g.appendChild(C);let W=document.createElement("optgroup");if(W.label="User Saved Presets",n.length===0){let z=document.createElement("option");z.value="__none",z.textContent="No saved presets yet",z.disabled=!0,W.appendChild(z)}else n.forEach(z=>{let D=document.createElement("option");D.value=`u:${z.id}`,D.textContent=z.name,W.appendChild(D)});g.appendChild(W)}g.value=l,g.value!==l&&(g.value="__custom")},O=()=>{if(p||c)return;let E=k().find(C=>R(C));l=E?E.key:"__custom",B()},S=(y,E,C)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:y,presetKind:E,values:{...C}}}))}catch{}},T=y=>{p=!0;try{let E=new Map;for(let C of M())E.set(C.paramId,N(y.values,C));for(let C of o){let W=E.get(C.paramId);if(W!==void 0)try{C.apply(W)}catch{}}}finally{p=!1}l=y.key,B(),S(y.name,y.kind,L())},H=y=>{let E=k();if(E.length===0)return;let C=E.findIndex(D=>D.key===l),W=C<0?y>0?0:E.length-1:(C+y+E.length)%E.length;T(E[W]);let z=g.value;g.value=z};u.addEventListener("click",()=>H(-1)),h.addEventListener("click",()=>H(1)),g.addEventListener("change",()=>{let y=k().find(E=>E.key===g.value);y?T(y):B()});let f="",j=()=>{let y=k().find(C=>C.key===l),E=`My Preset ${n.length+1}`;y&&y.name.toLowerCase()!=="init"&&(E=`${y.name} Custom`),n.some(C=>C.name.toLowerCase()===E.toLowerCase())&&(E=`My Preset ${n.length+1}`),f=E,v.value=E,w.hidden=!1,window.setTimeout(()=>{try{v.focus({preventScroll:!0}),v.select()}catch{}},0)},ne=()=>{w.hidden=!0},X=(y,E)=>{P.textContent=y,P.dataset.state=E?"saved":"error",window.setTimeout(()=>{c||(P.textContent="+ Save",delete P.dataset.state)},1300)},be=async()=>{let y=v.value.trim().slice(0,32)||f||`My Preset ${n.length+1}`,E=L(),C=n.find(D=>D.name.toLowerCase()===y.toLowerCase()),W="";if(C)C.values=E,C.createdAt=Date.now(),W=`u:${C.id}`;else{lt+=1;let D=`p${Date.now().toString(36)}${lt.toString(36)}`;n.push({id:D,name:y,values:E,createdAt:Date.now()}),W=`u:${D}`}let z=await Yt(s,n);c||(ne(),l=W,B(),X(z?"Saved":"Save failed",z),S(y,"user",E))};P.addEventListener("click",()=>{if(!w.hidden){ne();return}j()}),A.addEventListener("click",()=>{ne();try{P.focus({preventScroll:!0})}catch{}}),v.addEventListener("keydown",y=>{y.key==="Escape"&&(y.preventDefault(),ne())}),w.addEventListener("submit",y=>{y.preventDefault(),be()});let se=()=>{window.setTimeout(O,0)};e.addEventListener("pointerup",se),e.addEventListener("keyup",se),e.addEventListener("wheel",()=>window.setTimeout(O,30),{passive:!0});let oe={node:null,element:i,addControl:y=>{o.push(y)}};return Me=oe,B(),(async()=>{let y=await Kt(s);if(c)return;n=y;let E=k();l.startsWith("u:")&&!E.some(C=>C.key===l)&&(l="__custom"),B(),O()})(),{element:i,destroy:()=>{c=!0,Me===oe&&(Me=null),e.removeEventListener("pointerup",se),e.removeEventListener("keyup",se)}}}function yt(e){me("pp-wgk-base",Pe);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let d of["tl","tr","bl","br"]){let i=document.createElement("span");i.className=`pp-wgk-screw pp-wgk-screw--${d}`,r.appendChild(i)}let a=document.createElement("div");a.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let d=document.createElement("span");d.className="pp-wgk-kicker",d.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(d)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",t.append(n,o),s.appendChild(t),a.appendChild(s),e.subtitle){let d=We(e.subtitle);d.className="pp-wgk-subtitle",a.appendChild(d)}let l=Xt(r,a,e);r.appendChild(a);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,r.appendChild(c));let p=document.createElement("div");return p.className="pp-wgk-body",r.appendChild(p),{root:r,body:p,header:a,titleEl:t,taglineEl:c,presetBar:l.element}}function _t(e=2,r={}){me("pp-wgk-base",Pe);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function $e(e){me("pp-wgk-base",Pe);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}var He=0;function Zt(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function er(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function Et(e,r,a,s={}){me("pp-wgk-base",Pe),He+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${He}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||ve,o=s.size||70,l=s.cap||"obsidian",c=s.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":mt),p=t.label||t.id,d=document.createElement("div");if(d.className="pp-wgk-knob",d.style.setProperty("--wgk-knob-size",`${o}px`),d.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let S=We(p.toUpperCase());S.className="pp-wgk-knob-label",S.title=p,d.appendChild(S)}let i=document.createElement("div");i.className="pp-wgk-knob-stage",i.tabIndex=0,i.setAttribute("role","slider"),i.setAttribute("aria-label",p);let u=ge(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),h=Ht(l,n,c,He,u);i.appendChild(h),d.appendChild(i);let b=null;s.showValue!==!1&&(b=We(""),b.className="pp-wgk-knob-value",d.appendChild(b));let g=h.querySelector(".pp-wgk-knob-arc"),P=h.querySelector(".pp-wgk-knob-arc-glow"),w=h.querySelector(".pp-wgk-knob-pointer"),v=document.createElement("span");v.className="pp-wgk-knob-aura",v.setAttribute("aria-hidden","true"),i.insertBefore(v,h),e&&or(e,d,i,P,g,n);let _=Number(t.minValue),A=Number(t.maxValue),k=Number(t.defaultValue),M=Ne(t,ge(t,Number.isFinite(a)?a:k)),L=()=>{let S=ge(t,M),T=-135+S*270;if(g&&P)if(S>.004){let H=bt(50,50,41.5,-135,T);g.setAttribute("d",H),P.setAttribute("d",H),g.style.opacity="1",P.style.opacity="0.7"}else g.setAttribute("d",""),P.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${T.toFixed(2)} 50 50)`),b&&(b.textContent=st(t,M)),i.setAttribute("aria-valuemin",String(_)),i.setAttribute("aria-valuemax",String(A)),i.setAttribute("aria-valuenow",String(M)),i.setAttribute("aria-valuetext",st(t,M))},N=(S,T=!1)=>{if(!Number.isFinite(S))return;let H=Ne(t,ge(t,S));if(!T&&Math.abs(H-M)<1e-12){L();return}M=H,L(),T&&(s.onInput?s.onInput(M):ht(e,t.id,M),er(d,t.id,M))},R=(S,T=!1)=>N(Ne(t,K(S)),T),B=null;i.addEventListener("pointerdown",S=>{if(!(S.button!==void 0&&S.button!==0)){B={pointerId:S.pointerId,startY:S.clientY,startNorm:ge(t,M)};try{i.setPointerCapture(S.pointerId)}catch{}i.style.cursor="grabbing",i.focus({preventScroll:!0}),S.preventDefault()}}),i.addEventListener("pointermove",S=>{if(!B||B.pointerId!==S.pointerId)return;let T=S.shiftKey?480:150;R(B.startNorm+(B.startY-S.clientY)/T,!0)});let O=S=>{!B||S&&B.pointerId!==S.pointerId||(B=null,i.style.cursor="ns-resize")};return i.addEventListener("pointerup",O),i.addEventListener("pointercancel",O),i.addEventListener("lostpointercapture",O),i.addEventListener("wheel",S=>{S.preventDefault();let T=ge(t,M),H=(S.deltaY<0?1:-1)*(S.shiftKey?.008:.025);R(T+H,!0)},{passive:!1}),i.addEventListener("dblclick",()=>N(k,!0)),i.addEventListener("keydown",S=>{let T=ge(t,M);if(S.key==="ArrowUp"||S.key==="ArrowRight")T+=S.shiftKey?.1:.02;else if(S.key==="ArrowDown"||S.key==="ArrowLeft")T-=S.shiftKey?.1:.02;else if(S.key==="PageUp")T+=.1;else if(S.key==="PageDown")T-=.1;else if(S.key==="Home")T=0;else if(S.key==="End")T=1;else return;S.preventDefault(),R(T,!0)}),e&&Qe(e,{paramId:t.id,getValue:()=>M,apply:S=>N(S,!0),defaultValue:k}),Zt(d,t.id,S=>N(S,!1)),L(),{el:d,info:t,getValue:()=>M,setValue:N,setFromCode:S=>{Number.isFinite(S)&&(M=Ne(t,ge(t,S)),L())}}}function Mt(e,r,a={}){me("pp-wgk-base",Pe);let s=a.accent||ve,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${a.variant||"segment"}`,t.style.setProperty("--wgk-accent",s);let n=Math.max(1,a.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),a.ariaLabel&&t.setAttribute("role","group"),a.ariaLabel&&t.setAttribute("aria-label",a.ariaLabel);let o=[],l=ee(Math.round(r),0,Math.max(0,e.length-1)),c=ee(Math.round(a.defaultIndex??r),0,Math.max(0,e.length-1)),p=()=>{o.forEach((i,u)=>{let h=u===l;i.setAttribute("aria-pressed",String(h)),i.style.borderColor=h?s:"",i.style.background=h?a.variant==="push"?"":`color-mix(in srgb, ${s} 24%, rgba(12,16,22,0.78))`:"",i.style.color=h?a.variant==="push"?"":"#ffffff":"",i.style.boxShadow=h&&a.variant!=="push"?`0 0 12px color-mix(in srgb, ${s} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((i,u)=>{let h=document.createElement("button");h.type="button",h.className="pp-wgk-btn",h.title=i,h.setAttribute("aria-label",i);let b=We(i);b.style.display="block",b.style.overflow="hidden",b.style.textOverflow="ellipsis",b.style.whiteSpace="nowrap",h.appendChild(b),h.addEventListener("click",()=>{l!==u&&(l=u,p(),a.onChange&&a.onChange(l))}),o.push(h),t.appendChild(h)});let d=(i,u=!1)=>{let h=ee(Math.round(i),0,Math.max(0,e.length-1));if(h===l){p();return}l=h,p(),u&&a.onChange&&a.onChange(l)};if(a.node&&a.paramId){let i=a.paramId;Qe(a.node,{paramId:i,getValue:()=>l,apply:u=>{let h=ee(Math.round(u),0,Math.max(0,e.length-1));d(h,!0),ht(a.node,i,h)},defaultValue:c})}return p(),{el:t,getIndex:()=>l,setIndex:d}}var he=32,ae=64,pt=new WeakMap;function tr(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function ct(e,r=0,a=1){let s=Number(e);return Number.isFinite(s)?ee(s,r,a):r}function dt(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(he),wave:new Float32Array(ae),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function rr(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let s=r.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(a=s)}}catch{}if(!a)try{let s=r&&r.context;if(s&&typeof s.createAnalyser=="function"&&typeof r.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function ar(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,s=null;try{a&&typeof a.getMeterState=="function"&&(s=a.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of o){let p=Number(s[c]);Number.isFinite(p)&&p>=0&&(t=Math.max(t,Math.min(1.5,p)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of l){let p=Number(s[c]);Number.isFinite(p)&&p>=0&&(n=Math.max(n,Math.min(1.5,p)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=ct(t),e.meterPeak=ct(n)}function nr(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let s=e.lastSample>0?ee((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,rr(e),ar(e,r);let t=0,n=0,o=0,l=0,c=0,p=e.analyser;if(p)try{if(e.timeFloat){p.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,v=0,_=0;for(let k=0;k<w.length;k++){let M=w[k];v+=M*M;let L=M<0?-M:M;L>_&&(_=L)}t=Math.sqrt(v/Math.max(1,w.length)),n=_;let A=Math.max(1,Math.floor(w.length/ae));for(let k=0;k<ae;k++)a.wave[k]=ee(w[Math.min(w.length-1,k*A)]||0,-1,1)}else if(e.timeBytes){p.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,v=0,_=0;for(let k=0;k<w.length;k++){let M=(w[k]-128)/128;v+=M*M;let L=M<0?-M:M;L>_&&(_=L)}t=Math.sqrt(v/Math.max(1,w.length)),n=_;let A=Math.max(1,Math.floor(w.length/ae));for(let k=0;k<ae;k++)a.wave[k]=ee(((w[Math.min(w.length-1,k*A)]||128)-128)/128,-1,1)}if(e.freq){p.getByteFrequencyData(e.freq);let w=e.freq.length,v=Math.max(2,Math.floor(w*.06)),_=Math.max(v+1,Math.floor(w*.28)),A=Math.max(_+1,Math.floor(w*.82)),k=(M,L)=>{let N=0,R=Math.min(w,L);for(let B=M;B<R;B++)N+=e.freq[B];return R>M?N/(R-M)/255:0};o=k(1,v),l=k(v,_),c=k(_,A);for(let M=0;M<he;M++){let L=M/he,N=(M+1)/he,R=Math.max(1,Math.floor(1+Math.pow(L,1.8)*(w-2))),B=Math.max(R+1,Math.floor(1+Math.pow(N,1.8)*(w-2))),O=0;for(let S=R;S<Math.min(w,B);S++)O=Math.max(O,e.freq[S]);a.spectrum[M]=Math.pow(O/255,.82)}}}catch{}let d=K(Math.max(t*2.8,e.meterLevel));n=K(Math.max(n*1.35,e.meterPeak,d*.82));let i=d>.014||n>.03;if(!p)for(let w=0;w<he;w++){let v=i?n*Math.pow(1-w/he,.8)*(.55+.45*Math.sin(r*.004+w*.7)):0;a.spectrum[w]+=(Math.max(0,v)-a.spectrum[w])*.25}let u=ee(s*28,.05,.7),h=ee(s*6.5,.02,.25);a.level+=(d-a.level)*(d>a.level?u:h),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-s*5.2)),a.bass+=(K(o*1.25)-a.bass)*(o>a.bass?.45:.16),a.mid+=(K(l*1.2)-a.mid)*(l>a.mid?.45:.16),a.high+=(K(c*1.35)-a.high)*(c>a.high?.45:.16),a.active=i,a.time=r/1e3,e.slowLevel+=(d-e.slowLevel)*(d>e.slowLevel?.12:.045);let b=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let g=K(Math.max(b*2.2,(n-e.slowLevel*.55)*1.15));a.transient=g,g>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,g*1.15)),e.springVel+=g*6.5),e.kick*=Math.exp(-s*4.8);let P=i?a.level*.55+a.peak*.65:0;return e.springVel+=(P-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=K(Math.max(e.kick,e.spring*.55)),a}function sr(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=dt(e);return a.triedAnalyser=!0,a}let r=pt.get(e);return r||(r=dt(e),pt.set(e,r)),r}function ut(e){let r=sr(e);return nr(r,tr())}var Ee=[],ir=new WeakMap,gt=new WeakMap,qe=new WeakMap,Se=0,De=0;function or(e,r,a,s,t,n){Ee.push({node:e,el:r,stage:a,glowEl:s,arcEl:t,accent:n,deadFrames:0}),ur()}function lr(e){let r=(e||ve).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function je(e,r){let[a,s,t]=lr(e);return`rgba(${a},${s},${t},${K(r).toFixed(3)})`}function pr(e,r){if(!e||gt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",a.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(ae),new Float32Array(ae),new Float32Array(ae)],deadFrames:0};r.overlayList.push(n),gt.set(e,n)}function cr(e,r,a,s){let t=qe.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},qe.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>pr(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function dr(e,r,a){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let o=t.width,l=t.height;n.clearRect(0,0,o,l);let c=a/1e3,p=r.level,d=r.peak,i=Math.min(1.4,r.spring),u=K(p*.62+i*.48+d*.18),h=ve;e.trails.pop();let b=new Float32Array(ae);for(let k=0;k<ae;k++){let M=r.wave[k]||0,L=Math.sin(c*2.2+k*.36)*.14+Math.sin(c*3.7+k*.91)*.05;b[k]=M*(.35+d*.9+i*.35)+L*(r.active?.25:.55)}e.trails.unshift(b),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let g=l*.58,P=l*(.04+Math.min(.14,u*.1+d*.055));for(let k=e.trails.length-1;k>=0;k--){let M=e.trails[k],L=(.1+u*.32)*(1-k*.3);n.beginPath();for(let N=0;N<ae;N++){let R=N/(ae-1)*o,B=g+M[N]*P;N===0?n.moveTo(R,B):n.lineTo(R,B)}n.strokeStyle=je(h,L),n.lineWidth=Math.max(.7,(.8+u*1.35)*(1-k*.2)*(o/480)),n.lineJoin="round",n.shadowColor=h,n.shadowBlur=4+d*8+i*5,n.stroke()}let w=he,v=Math.max(1,o*.0035),_=Math.max(1.2,(o-v*(w-1))/w-v),A=l*(.06+Math.min(.2,u*.15+i*.06));for(let k=0;k<w;k++){let M=r.spectrum[k]||0;!r.active&&M<.01&&(M=.05+.05*Math.max(0,Math.sin(c*2.4+k*.55)));let L=Math.pow(K(M),.85)*(.35+u*.75),N=Math.max(1,L*A),R=k*(_+v),B=n.createLinearGradient(0,l,0,l-N);B.addColorStop(0,je(ve,.08+u*.18)),B.addColorStop(.65,je(Te,.2+u*.3)),B.addColorStop(1,`rgba(74,222,128,${(.16+u*.42).toFixed(3)})`),n.fillStyle=B,n.shadowColor=h,n.shadowBlur=2+d*5,n.fillRect(R,l-N,_,N)}n.restore()}function Ke(e){Se=0;let r=!1;for(let a=Ee.length-1;a>=0;a--){let s=Ee[a];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&Ee.splice(a,1);continue}s.deadFrames=0,r=!0;let t=s.el.closest(".pp-wgk");t&&cr(t,s.node,s.accent,e);let n=ut(s.node),o=K(n.level*.52+n.peak*.42+n.kick*.55),l=ee(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),s.stage.style.setProperty("--wgk-spring",l.toFixed(3)),s.stage.classList.toggle("is-hot",o>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=ee(.28+n.level*.32+l*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${s.accent})`:"")}Ee.forEach(a=>{if(!a.el.isConnected)return;let s=a.el.closest(".pp-wgk");if(!s)return;let t=qe.get(s);if(!t)return;let n=ut(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let o of t.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(r=!0,dr(o,n,e));for(let o of t.meterList){if(!o.isConnected)continue;let l=ir.get(o);if(!l)continue;let c=Number(o.dataset.ppSet||"0");e-c>160&&l.set(n.level,Math.max(n.peak,n.kick)),o.style.setProperty("--wgk-pulse",K(n.level*.5+n.kick*.7).toFixed(3))}}),r?(De=0,Se=requestAnimationFrame(Ke)):(De+=1,De<40&&(Se=requestAnimationFrame(Ke)))}function ur(){typeof requestAnimationFrame=="function"&&(Se||(De=0,Se=requestAnimationFrame(Ke)))}var Je="#fb923c",St=6.283185307179586,Pt={identifier:"com.riffbox.wam.beatgate-matrix",name:"PocketProd BeatGate Matrix",vendor:"PocketProd.",description:"Tempo-synced 16-step volume gating, reverse buffer playback and pitch-envelope scratch curves with Gross Beat style pattern presets.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","gate","trance gate","stutter","gross beat","reverse","scratch","creative"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},gr=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=a,n=6.283185307179586,o=(d,i,u)=>d<i?i:d>u?u:d,l=[1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0],c=(d,i,u)=>{let h=o(u,0,1);return h<=1e-4?d:i===0?Math.pow(d,1+2.2*h):i===1?1-Math.pow(1-d,1+2.2*h):o(i===2?d+.35*h*Math.sin(n*d):d+.28*h*Math.sin(n*2*d),0,1)};class p extends s{constructor(i){super(i),this._blocks=0}_generateWamParameterInfo(){let i={tempo:new t("tempo",{type:"float",label:"Tempo (Sync)",defaultValue:120,minValue:70,maxValue:180,exponent:.4,units:"BPM"}),reverse:new t("reverse",{type:"float",label:"Reverse Buffer",defaultValue:0,minValue:0,maxValue:1,units:""}),scratch:new t("scratch",{type:"float",label:"Scratch Amount",defaultValue:0,minValue:0,maxValue:1,units:""}),curve:new t("curve",{type:"choice",label:"Pitch Envelope",defaultValue:0,minValue:0,maxValue:3,choices:["Ramp","Swell","Bounce","Turntable"]})};for(let u=0;u<16;u++)i[`g${u}`]=new t(`g${u}`,{type:"boolean",label:`Step ${u+1}`,defaultValue:l[u],minValue:0,maxValue:1,discreteStep:1});return i}_initialize(){super._initialize();let i=r.sampleRate||48e3;this._sr=i;let u=1024,h=Math.ceil(i*.55)+4096;for(;u<h;)u<<=1;this._size=u,this._mask=u-1,this._ringL=new Float32Array(u),this._ringR=new Float32Array(u),this._write=0,this._step=0,this._stepPhase=0,this._stepSamples=Math.max(64,i*(60/120)/4),this._srcStart=-this._stepSamples,this._srcEnd=0,this._gateEnv=0,this._blocks=0,this._meter={step:0,phase:0,gateEnv:0,reverse:0,scratch:0,curve:0}}_process(i,u,h,b){let g=h[0],P=b[0];if(!P||P.length===0)return;let w=this._sr||r.sampleRate||48e3,v=this._parameterInterpolators,_=U=>v[U].values[i],A=o(_("tempo"),70,180),k=o(_("reverse"),0,1),M=o(_("scratch"),0,1),L=o(Math.round(_("curve")),0,3),N=this._gates||(this._gates=new Uint8Array(16));for(let U=0;U<16;U++){let ie=v[`g${U}`];N[U]=ie&&ie.values[i]>=.5?1:0}let R=Math.max(64,w*(60/A)/4),B=1/R,O=o(Math.max(k,M),0,1),S=1-Math.exp(-1/(.004*w)),T=1-Math.exp(-1/(.012*w)),H=!!(g&&g.length>0),f=H?g.length:0,j=Math.min(2,P.length),ne=P[0],X=j>1?P[1]:null,be=this._ringL,se=this._ringR,oe=this._size,ue=this._mask,y=this._write,E=this._step,C=this._stepPhase,W=this._srcStart,z=this._srcEnd,D=this._gateEnv,ce=(U,ie)=>{let te=ie%oe;te<0&&(te+=oe);let le=te|0,m=te-le,x=le+1&ue,F=U[le],V=U[x];return F+(V-F)*m};for(let U=i;U<u;U++){let ie=H?g[0][U]:0,te=H&&f>1?g[1][U]:ie,le=Number.isFinite(ie)?ie:0,m=Number.isFinite(te)?te:0;be[y]=le,se[y]=m;let x=C<0?0:C>=1?.999999:C,F=c(x,L,M),V=W+F*R,$=z-1-F*R,Y=V+($-V)*k,Z=ce(be,Y),Q=ce(se,Y),G=le*(1-O)+Z*O,q=m*(1-O)+Q*O,J=N[E]?1:0;D+=(J-D)*(J>D?S:T),D<1e-4&&J===0&&(D=0),D>.9999&&J===1&&(D=1),G*=D,q*=D,Number.isFinite(G)||(G=0),Number.isFinite(q)||(q=0),G=Math.tanh(G*1.02)/1.02,q=Math.tanh(q*1.02)/1.02,ne[U]=G,X&&(X[U]=q),y=y+1&ue,C+=B,C>=1&&(C-=1,E=E+1&15,z=y,W=y-R)}if(this._write=y,this._step=E,this._stepPhase=C,this._srcStart=W,this._srcEnd=z,this._stepSamples=R,this._gateEnv=D,this._meter.step=E,this._meter.phase=C,this._meter.gateEnv=D,this._meter.reverse=k,this._meter.scratch=M,this._meter.curve=L,this._blocks++,this._blocks>=4){this._blocks=0;try{this.port.postMessage({__ppMeter:{step:this._meter.step,phase:this._meter.phase,gateEnv:this._meter.gateEnv,reverse:this._meter.reverse,scratch:this._meter.scratch,curve:this._meter.curve}})}catch{}}}}if(!a.PocketProdBeatGateMatrixProcessor){a.PocketProdBeatGateMatrixProcessor=p;try{r.registerProcessor(e,p)}catch(d){console.warn(d)}}return p},Oe=class extends nt{static async addModules(r,a){await super.addModules(r,a),await de(r.audioWorklet,gr,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={step:0,phase:0,gateEnv:0,reverse:0,scratch:0,curve:0},this.port.addEventListener("message",a=>{let s=a.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},Xe=["Ramp","Swell","Bounce","Turntable"],At=[{name:"1/2 Gate",gates:[1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0],reverse:0,scratch:0,curve:0},{name:"Trance Gate",gates:[1,0,1,1,0,1,0,1,1,0,1,0,1,1,0,1],reverse:0,scratch:0,curve:0},{name:"Reverse",gates:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],reverse:1,scratch:0,curve:0},{name:"Turntable",gates:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],reverse:0,scratch:1,curve:3}],Ct=(e,r,a)=>{let s=Math.max(0,Math.min(1,a));return s<=1e-4?e:r===0?Math.pow(e,1+2.2*s):r===1?1-Math.pow(1-e,1+2.2*s):r===2?Math.max(0,Math.min(1,e+.35*s*Math.sin(St*e))):Math.max(0,Math.min(1,e+.28*s*Math.sin(St*2*e)))},Ze=class extends tt{constructor(r,a){super(r,a),Object.assign(this._descriptor,Pt)}async createAudioNode(){await Oe.addModules(this.audioContext,this.moduleId);let r=new Oe(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},s={};try{let[m,x]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=m||{},s=x||{}}catch(m){console.warn("BeatGate Matrix GUI could not read parameters",m)}let t=new Map;for(let m of Object.values(a)){if(!m||typeof m!="object")continue;let x=typeof m.id=="string"&&m.id?m.id:"";x&&t.set(x,{...m,id:x})}let n=m=>{let x=s[m]?.value;return Number.isFinite(x)?x:t.get(m)?.defaultValue??0},o=m=>{let x={};for(let[F,V]of Object.entries(m))!t.get(F)||!Number.isFinite(V)||(x[F]={id:F,value:V,normalized:!1});Object.keys(x).length!==0&&Promise.resolve(r.setParameterValues(x)).catch(()=>{})},l=(m,x)=>o({[m]:x}),c=m=>Math.max(0,Math.min(1,Number.isFinite(m)?m:0)),p=Array.from({length:16},(m,x)=>n(`g${x}`)>=.5?1:0),d=Math.max(0,Math.min(3,Math.round(n("curve")))),i=0,u=yt({title:"BeatGate Matrix",subtitle:"16-STEP GATE",tagline:"Touch-editable 16-step neon gate matrix with playhead sync, reverse buffer and scratch pitch envelopes.",accent:Je,variant:"obsidian",screws:!0,presetId:Pt.identifier,presets:[{name:"1/2 Bar Sidechain Pump",values:{tempo:120,reverse:0,scratch:0,curve:1,g0:1,g1:1,g2:1,g3:1,g4:1,g5:1,g6:1,g7:1,g8:0,g9:0,g10:0,g11:0,g12:0,g13:0,g14:0,g15:0}},{name:"Clean Gate",values:{tempo:120,reverse:0,scratch:0,curve:0,g0:1,g1:1,g2:1,g3:1,g4:1,g5:1,g6:1,g7:1,g8:1,g9:1,g10:1,g11:1,g12:1,g13:1,g14:1,g15:1}},{name:"Reverse Swell",values:{tempo:120,reverse:1,scratch:.25,curve:1,g0:1,g1:1,g2:1,g3:1,g4:0,g5:0,g6:0,g7:0,g8:1,g9:1,g10:1,g11:1,g12:0,g13:0,g14:0,g15:0}},{name:"Tape Scratch",values:{tempo:100,reverse:.5,scratch:.85,curve:3,g0:1,g1:1,g2:1,g3:0,g4:1,g5:1,g6:0,g7:0,g8:1,g9:1,g10:1,g11:0,g12:1,g13:0,g14:0,g15:0}},{name:"Bounce Stutter",values:{tempo:140,reverse:.2,scratch:.45,curve:2,g0:1,g1:1,g2:0,g3:1,g4:1,g5:0,g6:1,g7:0,g8:1,g9:1,g10:0,g11:1,g12:1,g13:0,g14:1,g15:0}},{name:"Slow Chop",values:{tempo:85,reverse:.75,scratch:.1,curve:0,g0:1,g1:1,g2:1,g3:1,g4:0,g5:0,g6:0,g7:0,g8:1,g9:1,g10:0,g11:0,g12:0,g13:0,g14:0,g15:0}},{name:"Trance Gate",values:{tempo:138,reverse:0,scratch:0,curve:0,g0:1,g1:0,g2:1,g3:0,g4:1,g5:1,g6:0,g7:1,g8:1,g9:0,g10:1,g11:0,g12:0,g13:1,g14:1,g15:0}},{name:"1/4 Pump",values:{tempo:128,reverse:0,scratch:0,curve:0,g0:1,g1:1,g2:1,g3:0,g4:1,g5:1,g6:1,g7:0,g8:1,g9:1,g10:1,g11:0,g12:1,g13:1,g14:1,g15:0}}]}),h=u.root,b=u.body;h.classList.add("pp-bgm"),h.style.background="radial-gradient(120% 90% at 20% 0%, rgba(146, 64, 14, 0.32), transparent 58%), linear-gradient(160deg, #1b120c 0%, #090706 52%, #160e0a 100%)",me("pp-bgm-style",`.pp-bgm-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.24);background:#0b0705;touch-action:none;cursor:crosshair;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.4);}
.pp-bgm-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;min-width:0;}
.pp-bgm-preset{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;min-height:52px;padding:4px 3px 3px;border:1px solid rgba(255,255,255,0.1);border-radius:9px;background:linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.18));color:#b8aa9c;font-family:inherit;font-size:8px;font-weight:700;letter-spacing:0.02em;cursor:pointer;touch-action:manipulation;overflow:hidden;}
.pp-bgm-preset canvas{display:block;width:100%;height:22px;border-radius:4px;background:rgba(0,0,0,0.35);}
.pp-bgm-preset span{display:block;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;}
.pp-bgm-preset[aria-pressed="true"]{border-color:#fb923c;color:#fff7ed;background:linear-gradient(180deg, rgba(251,146,60,0.24), rgba(124,45,18,0.24));box-shadow:0 0 12px rgba(251,146,60,0.28), inset 0 1px 0 rgba(255,255,255,0.2);}
@media (max-width:350px){.pp-bgm .pp-wgk-title-wrap{flex-basis:100%;}.pp-bgm .pp-wgk-subtitle{text-align:left;}.pp-bgm .pp-wgk-btns .pp-wgk-btn{padding-left:2px;padding-right:2px;font-size:8px;letter-spacing:0;}}`);let g=document.createElement("canvas");g.width=480,g.height=195,g.className="pp-bgm-canvas",g.setAttribute("aria-label","BeatGate Matrix touch-editable 16-step gate editor"),b.appendChild(g),b.appendChild($e("Preset Curves"));let P=document.createElement("div");P.className="pp-bgm-presets";let w=[],v=()=>{w.forEach((m,x)=>{m.btn.setAttribute("aria-pressed",String(x===i))})};At.forEach((m,x)=>{let F=document.createElement("button");F.type="button",F.className="pp-bgm-preset",F.title=m.name,F.setAttribute("aria-label",`${m.name} preset`);let V=document.createElement("canvas");V.width=96,V.height=28;let $=document.createElement("span");$.textContent=m.name,F.append(V,$);let Y=V.getContext("2d");if(Y){let Z=V.width,Q=V.height;Y.clearRect(0,0,Z,Q),Y.fillStyle="rgba(251,146,60,0.08)",Y.fillRect(0,0,Z,Q);for(let G=0;G<16;G++){let q=m.gates[G]===1,J=(G+.5)/16;m.reverse>.5&&(J=1-J);let ke=q?Ct(J,m.curve,m.scratch):0,fe=q?5+ke*(Q-9):2,Ae=3+G*((Z-6)/16),Ce=(Z-6)/16-1.4;Y.fillStyle=q?m.reverse>.5?"#f9a8d4":m.scratch>.5?"#c4b5fd":"#fb923c":"rgba(255,255,255,0.14)",Y.fillRect(Ae,Q-2-fe,Ce,fe)}}F.addEventListener("click",()=>{i=x,p=m.gates.slice(),d=m.curve,_.setIndex(d);let Z={reverse:m.reverse,scratch:m.scratch,curve:m.curve};for(let Q=0;Q<16;Q++)Z[`g${Q}`]=p[Q];o(Z),v(),R()}),w.push({btn:F}),P.appendChild(F)}),b.appendChild(P),b.appendChild($e("Pitch Envelope"));let _=Mt(Xe,d,{accent:Je,variant:"key",columns:4,ariaLabel:"Pitch envelope curve",node:r,paramId:"curve",defaultIndex:Math.round(t.get("curve")?.defaultValue??0),onChange:m=>{d=m,i=-1,l("curve",m),v(),R()}});b.appendChild(_.el),t.get("tempo")&&(t.get("tempo").format=m=>`${Math.round(m)} BPM`),t.get("reverse")&&(t.get("reverse").format=m=>`${Math.round(m*100)}%`),t.get("scratch")&&(t.get("scratch").format=m=>`${Math.round(m*100)}%`),b.appendChild($e("Transport"));let A=_t(3,{gap:"6px 8px",narrowCols:3}),k=new Map,M=[],L=(m,x)=>{let F=t.get(m);if(!F)return;let V=Et(r,F,n(m),{accent:x,size:58,cap:"obsidian"});k.set(m,V),M.push({id:m,knob:V}),A.appendChild(V.el)};L("tempo",Je),L("reverse","#f472b6"),L("scratch","#a78bfa"),b.appendChild(A);let N=(m,x)=>{let F=k.get(m);return F&&Number.isFinite(F.getValue())?F.getValue():n(m)||x},R=()=>{S.textContent=`${Math.round(N("tempo",120))} BPM \xB7 ${Xe[d]} \xB7 ${p.reduce((m,x)=>m+x,0)}/16 OPEN`,T.textContent=i>=0?At[i].name.toUpperCase():"CUSTOM"},B=[1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0];for(let m=0;m<16;m++){let x=m;kt(r,{paramId:`g${x}`,defaultValue:Number(t.get(`g${x}`)?.defaultValue??B[x]),getValue:()=>p[x],apply:F=>{let V=F>=.5?1:0;p[x]=V,i=-1,l(`g${x}`,V),v(),R()}})}let O=document.createElement("div");O.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,146,60,0.2);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;';let S=document.createElement("span");S.style.cssText="flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#fff1e6;";let T=document.createElement("span");T.style.cssText="flex:none;white-space:nowrap;font-size:8px;font-weight:700;letter-spacing:0.08em;color:#fdba74;",O.append(S,T),b.insertBefore(O,g),v(),R();let H=m=>{let x=m&&m.detail&&m.detail.data;if(!x||!x.id)return;let F=t.get(x.id);if(!F)return;let V=Number(x.value);if(Number.isFinite(V)){x.normalized&&(V=F.minValue+V*(F.maxValue-F.minValue));for(let $ of M)$.id===x.id&&$.knob.setFromCode(V);if(/^g\d+$/.test(x.id)){let $=parseInt(x.id.slice(1),10);$>=0&&$<16&&(p[$]=V>=.5?1:0,i=-1,v())}else x.id==="curve"&&(d=Math.max(0,Math.min(3,Math.round(V))),_.setIndex(d));(x.id==="reverse"||x.id==="scratch")&&(i=-1),v(),R()}};r.addEventListener("wam-automation",H);let f=g.getContext("2d"),j=18,ne=18,X=24,be=24,se=!1,oe=1,ue=-1,y=0,E=!0,C=0,W=-1,z=0,D=m=>{let x=g.getBoundingClientRect();if(!x.width||!x.height)return-1;let F=(m.clientX-x.left)/x.width*g.width,V=g.width-j-ne,$=Math.floor((F-j)/V*16);return $>=0&&$<16?$:-1},ce=m=>{m<0||m>=16||p[m]!==oe&&(p[m]=oe,i=-1,l(`g${m}`,oe),v(),R())},U=m=>{let x=D(m);if(!(x<0)){se=!0,ue=x,oe=p[x]?0:1;try{g.setPointerCapture(m.pointerId)}catch{}ce(x),m.preventDefault()}},ie=m=>{if(!se)return;let x=D(m);x<0||x===ue||(ue=x,ce(x),m.preventDefault())},te=()=>{se=!1,ue=-1};g.addEventListener("pointerdown",U),g.addEventListener("pointermove",ie),g.addEventListener("pointerup",te),g.addEventListener("pointercancel",te);let le=()=>{if(!E)return;z+=.016;let m=typeof r.getMeterState=="function"?r.getMeterState():{step:0,phase:0,gateEnv:0,reverse:0,scratch:0,curve:d},x=Number.isFinite(m.step)?(Math.round(m.step)%16+16)%16:0,V=c(m.phase)-C;V<-.5?V+=1:V>.5&&(V-=1),C=(C+V*.35+1)%1,x!==W&&(W=x);let $=g.width,Y=g.height;if(!f){y=requestAnimationFrame(le);return}f.clearRect(0,0,$,Y);let Z=f.createLinearGradient(0,0,0,Y);Z.addColorStop(0,"#1a0e08"),Z.addColorStop(.55,"#090605"),Z.addColorStop(1,"#120a07"),f.fillStyle=Z,f.fillRect(0,0,$,Y);let Q=$-j-ne,G=Y-X-be,q=Q/16,J=X+G,ke=Math.max(c(Number.isFinite(m.reverse)?m.reverse:0),N("reverse",0)),fe=Math.max(c(Number.isFinite(m.scratch)?m.scratch:0),N("scratch",0)),Ae=c(Number.isFinite(m.gateEnv)?m.gateEnv:0);f.lineWidth=1;for(let I=0;I<=4;I++){let re=j+Q*I/4;f.strokeStyle=I===0||I===4?"rgba(251,146,60,0.3)":"rgba(251,146,60,0.12)",f.beginPath(),f.moveTo(re,X),f.lineTo(re,X+G),f.stroke()}for(let I=0;I<=2;I++){let re=X+G*I/2;f.strokeStyle="rgba(255,255,255,0.06)",f.beginPath(),f.moveTo(j,re),f.lineTo(j+Q,re),f.stroke()}let Ce=[];for(let I=0;I<16;I++){let re=(I+.5)/16;ke>.5&&(re=1-re);let Ve=p[I]?Ct(re,d,fe):0,et=p[I]?.28+.68*Ve:.055;Ce.push(et);let ye=Math.max(3,et*(G-8)),_e=j+I*q+2.5,we=Math.max(2,q-5),Fe=J-ye,Vt=I===x;if(p[I]){f.save(),f.shadowColor=ke>.5?"rgba(244,114,182,0.75)":fe>.08?"rgba(167,139,250,0.7)":"rgba(251,146,60,0.85)",f.shadowBlur=Vt?14:8;let pe=f.createLinearGradient(0,Fe,0,J);ke>.5?(pe.addColorStop(0,"#fbcfe8"),pe.addColorStop(.45,"#f472b6"),pe.addColorStop(1,"#831843")):fe>.08?(pe.addColorStop(0,"#ddd6fe"),pe.addColorStop(.5,"#a78bfa"),pe.addColorStop(1,"#4c1d95")):(pe.addColorStop(0,"#fed7aa"),pe.addColorStop(.42,"#fb923c"),pe.addColorStop(1,"#9a3412")),f.fillStyle=pe,f.roundRect?(f.beginPath(),f.roundRect(_e,Fe,we,ye,Math.min(5,we/2)),f.fill()):f.fillRect(_e,Fe,we,ye),f.restore(),f.fillStyle="rgba(255,247,237,0.92)",f.fillRect(_e+1,Fe+.5,Math.max(1,we-2),1.6)}else f.fillStyle="rgba(255,255,255,0.1)",f.fillRect(_e,J-ye,we,ye),f.fillStyle="rgba(255,255,255,0.22)",f.fillRect(_e,J-2,we,2)}f.beginPath();for(let I=0;I<16;I++){let re=j+(I+.5)*q,Ve=J-Ce[I]*(G-8);I===0?f.moveTo(re,Ve):f.lineTo(re,Ve)}f.strokeStyle="rgba(253,186,116,0.55)",f.lineWidth=1.2,f.stroke();let Ge=j+(x+C)/16*Q;f.fillStyle="rgba(251,146,60,0.13)",f.fillRect(j+x*q,X,q,G),f.save(),f.strokeStyle="rgba(255,247,237,0.92)",f.lineWidth=1.7,f.shadowColor="rgba(255,237,213,0.8)",f.shadowBlur=8,f.beginPath(),f.moveTo(Ge,X),f.lineTo(Ge,X+G),f.stroke(),f.beginPath(),f.arc(Ge,X,3.4,0,Math.PI*2),f.fillStyle="#fff7ed",f.fill(),f.restore(),f.font='700 7px "JetBrains Mono", ui-monospace, monospace',f.textAlign="center",f.textBaseline="top";for(let I=0;I<16;I++)(I%4===0||I===x)&&(f.fillStyle=I===x?"#fff7ed":"rgba(253,186,116,0.58)",f.fillText(String(I+1),j+(I+.5)*q,J+6));f.textAlign="left",f.textBaseline="top",f.font='700 9px "JetBrains Mono", ui-monospace, monospace',f.fillStyle="#fdba74",f.fillText("NEON 16-STEP GATE \xB7 TOUCH / DRAG",j,7),f.textAlign="right",f.fillStyle="#fff1e6",f.fillText(`ENV ${Xe[d].toUpperCase()}${Ae>.05?` \xB7 GATE ${Math.round(Ae*100)}%`:""}`,$-ne,7),f.textBaseline="bottom",f.textAlign="left",f.fillStyle="rgba(253,186,116,0.72)",f.fillText(`STEP ${String(x+1).padStart(2,"0")} / 16`,j,Y-6),f.textAlign="right",f.fillStyle="rgba(255,241,230,0.72)",f.fillText(`${Math.round(N("tempo",120))} BPM \xB7 1 BAR`,$-ne,Y-6),y=requestAnimationFrame(le)};return y=requestAnimationFrame(le),h.disconnectGui=()=>{E=!1,cancelAnimationFrame(y),r.removeEventListener("wam-automation",H),g.removeEventListener("pointerdown",U),g.removeEventListener("pointermove",ie),g.removeEventListener("pointerup",te),g.removeEventListener("pointercancel",te)},h}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{Ze as default};
