var Et=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Xe=Et,Mt=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),p=Math.min(this._storageCapacity()-s,o),c=o-p;return this._copy(t,0,this.storage,s,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),p=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let c=Math.min(this._storageCapacity()-n,p),u=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,u)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,p){for(let c=0;c<p;c++)s[o+c]=t[n+c]}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=a)}return a},Ze=Mt,St=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=a.DefaultArrayCapacity:o=Math.max(o,a.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*o;return t.getStorageForCapacity(p,s)}constructor(t,n,s,o,p=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=a.DefaultArrayCapacity:p=Math.max(p,a.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=a)}return a},Pt=St;var At=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=a.DefaultExtraBytesPerEvent:s=Math.max(s,a.DefaultExtraBytesPerEvent);let o=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,u)=>{let l=0;switch(c){case"wam-automation":l=a.WamAutomationEventBytes;break;case"wam-transport":l=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=l,this._encodeEventType[c]=u,this._decodeEventType[u]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,u=this._encodeParameterId[c.id],{value:l,normalized:g}=c;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,{currentBar:u,currentBarStarted:l,tempo:g,timeSigNumerator:h,timeSigDenominator:m,playing:b}=c;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,g),n+=8,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,{bytes:u}=c,l=0;for(;l<3;)this._eventBytesView.setUint8(n,u[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:h}=t;p=new TextEncoder().encode(h.instanceId)}else{let{data:h}=t;p=h.bytes}let c=p.length,u=this._eventSizeBytes[s];n=this._writeHeader(u+c,s,o),this._eventBytesView.setUint32(n,c),n+=4;let l=n+c;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let u=this._decodeParameterId[o];return{type:n,time:s,data:{id:u,value:p,normalized:c}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let g=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:p,tempo:c,timeSigNumerator:u,timeSigDenominator:l,playing:g}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],p=0;for(;p<3;)o[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(o);if(p.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let u={instanceId:new TextDecoder().decode(p)};return{type:n,time:s,data:u}}else return{type:n,time:s,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,p=0;for(;p<n;){let c=t[p],u=this._encode(c),l=u.byteLength,g=0;if(s>=l)l===0?o++:g=this._rb.push(u);else break;s-=g,p++}return p-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(p),n-=s;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=a)}return a},et=At,Ft=(e,r,...a)=>{let i=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},Z=Ft,Ct=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=a)}return a},Vt=Ct,It=e=>{let r=globalThis,a=(p,c)=>c===0?p:p**1.5**-c,i=(p,c)=>c===0?p:p**1.5**c,t=(p,c,u,l=0)=>a(c===0&&u===1?p:(p-c)/(u-c)||0,l),n=(p,c,u,l=0)=>c===0&&u===1?i(p,l):i(p,l)*(u-c)+c,s=(p,c,u)=>p>=c&&p<=u;class o{constructor(c,u={}){let{type:l,label:g,defaultValue:h,minValue:m,maxValue:b,discreteStep:S,exponent:f,choices:x,units:w}=u;l===void 0&&(l="float"),g===void 0&&(g=""),h===void 0&&(h=0),x===void 0&&(x=[]),l==="boolean"||l==="choice"?(S=1,m=0,x.length?b=x.length-1:b=1):(m===void 0&&(m=0),b===void 0&&(b=1),S===void 0&&(S=0),f===void 0&&(f=0),w===void 0&&(w=""));let E=`Param config error | ${c}: `;if(m>=b)throw Error(E.concat("minValue must be less than maxValue"));if(!s(h,m,b))throw Error(E.concat("defaultValue out of range"));if(S%1||S<0)throw Error(E.concat("discreteStep must be a non-negative integer"));if(S>0&&(m%1||b%1||h%1))throw Error(E.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!x.length)throw Error(E.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=g,this.type=l,this.defaultValue=h,this.minValue=m,this.maxValue=b,this.discreteStep=S,this.exponent=f,this.choices=x,this.units=w}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(r.AudioWorkletProcessor){let p=r.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=o)}return o},Bt=It,Nt=e=>{let r=globalThis,a=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(a),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=s;this._discrete=!!c,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,p=t._tableReferences[s];if(p){let c=p.indexOf(o);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),p=this._tableKey,{id:c}=this.info;if(o!==p){if(t._tables[o]){let u=t._tableReferences[o];u?u.push(c):t._tableReferences[o]=[c]}else{let u=Math.abs(s);u=Math.pow(3-u,u*(u+2));let l=u===1,g=this._N,h=new Float32Array(g+1);if(l)for(let m=0;m<=g;++m)h[m]=m/g;else for(let m=0;m<=g;++m)h[m]=(m/g)**u;t._tables[o]=h,t._tableReferences[o]=[c]}this._removeTableReference(p),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let p=o-s,c=0,u=this._N-this._n;if(this._discrete||!u)c=p;else{if(u<p&&(c=Math.min(p-u,a),o-=c),o>s)if(this._inverted)for(let l=s;l<o;++l){let g=1-this._table[this._N-++this._n];this.values[l]=this._startValue+g*this._deltaValue}else for(let l=s;l<o;++l){let g=this._table[++this._n];this.values[l]=this._startValue+g*this._deltaValue}c>0&&(s=o,o+=c)}c>0&&(this.values.fill(this._endValue,s,o),this._filled+=c),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Lt=Nt,Rt=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:i}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:p}=t;class c extends a{constructor(l){super();let{groupId:g,moduleId:h,instanceId:m,useSab:b}=l.processorOptions;if(!h)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=g,this.moduleId=h,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!b&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let g=0;for(;g<l.length;)this._eventQueue.push({id:0,event:l[g]}),g++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,g,h){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),b=0;for(;b<m.length;){let{range:S,events:f}=m[b],[x,w]=S,E=0;for(;E<f.length;)this._processEvent(f[E]),E++;this._interpolateParameterValues(x,w),this._process(x,w,l,g,h),b++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let g=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(g,256)})}_configureSab(){let g=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(g),this._eventReader.setParameterIds(g)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:g}})}async _onMessage(l){if(l.data.request){let{id:g,request:h,content:m}=l.data,b={id:g,response:h},S=h.split("/"),f=S[0],x=S[1];if(b.content="error",f==="get")if(x==="parameterInfo"){let{parameterIds:w}=m;w.length||(w=Object.keys(this._parameterInfo));let E={},k=0;for(;k<w.length;){let _=w[k];E[_]=this._parameterInfo[_],k++}b.content=E}else if(x==="parameterValues"){let{normalized:w,parameterIds:E}=m;b.content=this._getParameterValues(w,E)}else x==="state"?b.content=this._getState():x==="compensationDelay"&&(b.content=this.getCompensationDelay());else if(f==="set"){if(x==="parameterValues"){let{parameterValues:w}=m;this._setParameterValues(w,!0),delete b.content}else if(x==="state"){let{state:w}=m;this._setState(w),delete b.content}}else if(f==="add"){if(x==="event"){let{event:w}=m;this._eventQueue.push({id:g,event:w}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(f==="remove"){if(x==="events"){let w=this._eventQueue.map(E=>E.id);this.clearEvents(),b.content=w}}else if(f==="connect"){if(x==="events"){let{wamInstanceId:w,output:E}=m;this._connectEvents(w,E),delete b.content}}else if(f==="disconnect"){if(x==="events"){let{wamInstanceId:w,output:E}=m;this._disconnectEvents(w,E),delete b.content}}else if(f==="initialize"){if(x==="processor")this._initialize(),this._initialized=!0,delete b.content;else if(x==="eventSab"){let{mainToAudioEventSab:w,audioToMainEventSab:E}=m;this._audioToMainEventSab=E,this._mainToAudioEventSab=w;let k=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,k),this._eventReader=new s(n,this._mainToAudioEventSab,k),this._eventSabReady=!0,delete b.content}}this.port.postMessage(b)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,g){let h={};(!g||!g.length)&&(g=Object.keys(this._parameterState));let m=0;for(;m<g.length;){let b=g[m],S=this._parameterState[b];h[b]={id:b,value:l?S.normalizedValue:S.value,normalized:l},m++}return h}_setParameterValues(l,g){let h=Object.keys(l),m=0;for(;m<h.length;)this._setParameterValue(l[h[m]],g),m++}_setParameterValue(l,g){let{id:h,value:m,normalized:b}=l,S=this._parameterState[h];if(!S)return;b?S.normalizedValue=m:S.value=m;let f=this._parameterInterpolators[h];g?f.setEndValue(S.value):f.setStartValue(S.value)}_interpolateParameterValues(l,g){let h=Object.keys(this._parameterInterpolators),m=0;for(;m<h.length;)this._parameterInterpolators[h[m]].process(l,g),m++}_connectEvents(l,g){i.connectEvents(this.groupId,this.instanceId,l,g)}_disconnectEvents(l,g){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,g)}_getProcessingSlices(){let l="add/event",{currentTime:g,sampleRate:h}=r,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((w,E)=>w.event.time-E.event.time),this._eventQueueRequiresSort=!1);let b=0;for(;b<this._eventQueue.length;){let{id:w,event:E}=this._eventQueue[b],k=E.time-g,_=k>0?Math.round(k*h):0;if(_<this._samplesPerQuantum)m[_]?m[_].push(E):m[_]=[E],w?this.port.postMessage({id:w,response:l}):this._eventSabReady?this._eventWriter.write(E):this.port.postMessage({event:E}),this._eventQueue.shift(),b=-1;else break;b++}let S=[],f=Object.keys(m);f[0]!=="0"&&(f.unshift("0"),m[0]=[]);let x=f.length-1;for(b=0;b<f.length;){let w=f[b],E=parseInt(w),k=b<x?parseInt(f[b+1]):this._samplesPerQuantum;S.push({range:[E,k],events:m[w]}),b++}return S}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,g,h,m,b){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Tt=Rt,Ee=Ze(),Me=et(),tt=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await Z(a,Ze,r),await Z(a,et,r),await Z(a,Pt,r),await Z(a,Vt,r),await Z(a,Bt,r),await Z(a,Lt,r),await Z(a,Tt,r)}constructor(e,r){let{audioContext:a,groupId:i,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:i,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let i=e[r],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,p)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||p()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:i,eventSab:t}=r;if(a){let{id:n,content:s}=r,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=Me.getStorageForEventCapacity(Ee,n),this._audioToMainEventSab=Me.getStorageForEventCapacity(Ee,n),this._eventWriter=new Me(Ee,this._mainToAudioEventSab,s),this._eventReader=new Me(Ee,this._audioToMainEventSab,s);let o="initialize/eventSab",p=this._generateMessageId();new Promise((c,u)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var W=e=>Math.max(0,Math.min(1,e)),j=(e,r,a)=>e<r?r:e>a?a:e;function de(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function se(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>a===0?o:Math.pow(o,Math.pow(1.5,-a));if(i===0&&t===1)return W(n(r));let s=(r-i)/(t-i||1);return W(n(Number.isFinite(s)?s:0))}function Se(e,r){let a=W(r),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=u=>i===0?u:Math.pow(u,Math.pow(1.5,i)),o=t===0&&n===1?s(a):s(a)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=o;return p>0&&(c=t+Math.round((o-t)/p)*p),j(c,t,n)}function rt(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-p)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=r.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function dt(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function Ve(e){let r=document.createElement("span");return r.textContent=e,r}var _e=`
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
`,at={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},he="#FF8800",ut="#FFB259",Fe="#4ADE80";function ge(e,r,a,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function gt(e,r,a,i,t){let n=ge(e,r,a,i),s=ge(e,r,a,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Dt(e,r,a,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=at[e]||at.obsidian,o=-135+W(t)*270,p=ge(50,50,39.6,o),c=ge(50,50,45.2,o),u=[];for(let l=0;l<=12;l++){let g=-135+270*l/12,h=l%2===0,m=ge(50,50,h?45.5:46.2,g),b=ge(50,50,h?49:48.2,g);u.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="rgba(210,218,224,${h?.7:.36})" stroke-width="${h?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="62%" stop-color="${ut}"/>
        <stop offset="100%" stop-color="${Fe}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${gt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${Fe}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Fe}"/>
    </g>
  `,n}var zt="riffbox-studio",Wt=3,Ie="kv",Pe=null;function ht(){return Pe||(Pe=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=i=>{r||(r=!0,e(i))};try{let i=indexedDB.open(zt,Wt);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>a(i.result),i.onerror=()=>a(null),i.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),Pe)}function We(e){return`pluginUserPresets:${e}`}function mt(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,i]of Object.entries(e)){let t=Number(i);a&&Number.isFinite(t)&&(r[a]=t)}return r}function bt(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,p=o,c=1;for(;a.has(p);)c+=1,p=`${o}-${c}`;a.add(p);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:p,name:s,createdAt:u,values:mt(n.values)})}return r}function ft(e){return`riffbox:${We(e)}`}function Le(e){try{let r=window.localStorage.getItem(ft(e));return r?bt(JSON.parse(r)):[]}catch{return[]}}function Ae(e,r){try{return window.localStorage.setItem(ft(e),JSON.stringify(r)),!0}catch{return!1}}async function Ot(e){let r=await ht();return r?new Promise(a=>{try{let i=r.transaction(Ie,"readonly").objectStore(Ie).get(We(e));i.onsuccess=()=>a(bt(i.result)),i.onerror=()=>a(Le(e))}catch{a(Le(e))}}):Le(e)}async function $t(e,r){let a=await ht();return a?new Promise(i=>{try{let t=a.transaction(Ie,"readwrite");t.objectStore(Ie).put(JSON.parse(JSON.stringify(r)),We(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Ae(e,r)),t.onabort=()=>i(Ae(e,r))}catch{i(Ae(e,r))}}):Ae(e,r)}var nt=new WeakMap,ve=null,it=0;function Gt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=ve;return r&&!r.node?(r.node=e,nt.set(e,r),ve=null,r):nt.get(e)??null}function wt(e,r){if(!e)return;let a=Gt(e);a&&a.addControl(r)}function Ht(e){let r=[],a=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:mt(i.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function Ut(e,r,a){let i=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Ht(a.presets),n=[],s=[],o="__custom",p=!1,c=!1,u="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-prev",g.textContent="\u25C0",g.title="Previous preset",g.setAttribute("aria-label","Previous preset");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-next",h.textContent="\u25B6",h.title="Next preset",h.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let b=document.createElement("select");b.className="pp-wgk-preset-select",b.setAttribute("aria-label","Preset"),b.title="Choose a factory or user preset",m.appendChild(b);let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-save",S.textContent="+ Save",S.title="Save the current knob positions as a custom preset",S.setAttribute("aria-label","Save current settings as a custom preset"),l.append(g,m,h,S);let f=document.createElement("form");f.className="pp-wgk-preset-form",f.hidden=!0;let x=document.createElement("input");x.type="text",x.className="pp-wgk-preset-input",x.maxLength=32,x.placeholder="Preset name",x.setAttribute("aria-label","New preset name"),x.autocomplete="off",x.spellcheck=!1;let w=document.createElement("button");w.type="submit",w.className="pp-wgk-preset-confirm",w.textContent="Save";let E=document.createElement("button");E.type="button",E.className="pp-wgk-preset-cancel",E.textContent="Cancel",f.append(x,w,E),r.append(l,f);let k=()=>[...t.map((v,y)=>({key:`f:${y}`,kind:"factory",name:v.name,values:v.values})),...n.map(v=>({key:`u:${v.id}`,kind:"user",name:v.name,values:v.values}))],_=()=>{let v=new Set,y=[];for(let A of s)v.has(A.paramId)||(v.add(A.paramId),y.push(A));return y},L=()=>{let v={};for(let y of _()){let A=y.getValue();Number.isFinite(A)&&(v[y.paramId]=A)}return v},B=(v,y)=>Object.prototype.hasOwnProperty.call(v,y.paramId)&&Number.isFinite(v[y.paramId])?v[y.paramId]:y.defaultValue,R=v=>{let y=_();if(y.length===0)return!1;for(let A of y){let V=A.getValue(),I=B(v.values,A);if(!Number.isFinite(V)||Math.abs(V-I)>Math.max(1e-4,Math.abs(I)*5e-4))return!1}return!0},P=()=>{let v=JSON.stringify([t.map(y=>y.name),n.map(y=>[y.id,y.name])]);if(v!==u){u=v,b.innerHTML="";let y=document.createElement("option");y.value="__custom",y.textContent="Custom",y.disabled=!0,b.appendChild(y);let A=document.createElement("optgroup");A.label="Factory Presets",t.forEach((I,T)=>{let ee=document.createElement("option");ee.value=`f:${T}`,ee.textContent=I.name,A.appendChild(ee)}),b.appendChild(A);let V=document.createElement("optgroup");if(V.label="User Saved Presets",n.length===0){let I=document.createElement("option");I.value="__none",I.textContent="No saved presets yet",I.disabled=!0,V.appendChild(I)}else n.forEach(I=>{let T=document.createElement("option");T.value=`u:${I.id}`,T.textContent=I.name,V.appendChild(T)});b.appendChild(V)}b.value=o,b.value!==o&&(b.value="__custom")},O=()=>{if(c||p)return;let y=k().find(A=>R(A));o=y?y.key:"__custom",P()},d=(v,y,A)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:v,presetKind:y,values:{...A}}}))}catch{}},N=v=>{c=!0;try{let y=new Map;for(let A of _())y.set(A.paramId,B(v.values,A));for(let A of s){let V=y.get(A.paramId);if(V!==void 0)try{A.apply(V)}catch{}}}finally{c=!1}o=v.key,P(),d(v.name,v.kind,L())},H=v=>{let y=k();if(y.length===0)return;let A=y.findIndex(T=>T.key===o),V=A<0?v>0?0:y.length-1:(A+v+y.length)%y.length;N(y[V]);let I=b.value;b.value=I};g.addEventListener("click",()=>H(-1)),h.addEventListener("click",()=>H(1)),b.addEventListener("change",()=>{let v=k().find(y=>y.key===b.value);v?N(v):P()});let K="",me=()=>{let v=k().find(A=>A.key===o),y=`My Preset ${n.length+1}`;v&&v.name.toLowerCase()!=="init"&&(y=`${v.name} Custom`),n.some(A=>A.name.toLowerCase()===y.toLowerCase())&&(y=`My Preset ${n.length+1}`),K=y,x.value=y,f.hidden=!1,window.setTimeout(()=>{try{x.focus({preventScroll:!0}),x.select()}catch{}},0)},$=()=>{f.hidden=!0},Q=(v,y)=>{S.textContent=v,S.dataset.state=y?"saved":"error",window.setTimeout(()=>{p||(S.textContent="+ Save",delete S.dataset.state)},1300)},M=async()=>{let v=x.value.trim().slice(0,32)||K||`My Preset ${n.length+1}`,y=L(),A=n.find(T=>T.name.toLowerCase()===v.toLowerCase()),V="";if(A)A.values=y,A.createdAt=Date.now(),V=`u:${A.id}`;else{it+=1;let T=`p${Date.now().toString(36)}${it.toString(36)}`;n.push({id:T,name:v,values:y,createdAt:Date.now()}),V=`u:${T}`}let I=await $t(i,n);p||($(),o=V,P(),Q(I?"Saved":"Save failed",I),d(v,"user",y))};S.addEventListener("click",()=>{if(!f.hidden){$();return}me()}),E.addEventListener("click",()=>{$();try{S.focus({preventScroll:!0})}catch{}}),x.addEventListener("keydown",v=>{v.key==="Escape"&&(v.preventDefault(),$())}),f.addEventListener("submit",v=>{v.preventDefault(),M()});let F=()=>{window.setTimeout(O,0)};e.addEventListener("pointerup",F),e.addEventListener("keyup",F),e.addEventListener("wheel",()=>window.setTimeout(O,30),{passive:!0});let D={node:null,element:l,addControl:v=>{s.push(v)}};return ve=D,P(),(async()=>{let v=await Ot(i);if(p)return;n=v;let y=k();o.startsWith("u:")&&!y.some(A=>A.key===o)&&(o="__custom"),P(),O()})(),{element:l,destroy:()=>{p=!0,ve===D&&(ve=null),e.removeEventListener("pointerup",F),e.removeEventListener("keyup",F)}}}function xt(e){de("pp-wgk-base",_e);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${u}`,r.appendChild(l)}let a=document.createElement("div");a.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),a.appendChild(i),e.subtitle){let u=Ve(e.subtitle);u.className="pp-wgk-subtitle",a.appendChild(u)}let o=Ut(r,a,e);r.appendChild(a);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,r.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",r.appendChild(c),{root:r,body:c,header:a,titleEl:t,taglineEl:p,presetBar:o.element}}function Oe(e=2,r={}){de("pp-wgk-base",_e);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function $e(e){de("pp-wgk-base",_e);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}var Re=0;function qt(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function jt(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function kt(e,r,a,i={}){de("pp-wgk-base",_e),Re+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Re}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||he,s=i.size||70,o=i.cap||"obsidian",p=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":ut),c=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${s}px`),u.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let d=Ve(c.toUpperCase());d.className="pp-wgk-knob-label",d.title=c,u.appendChild(d)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",c);let g=se(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),h=Dt(o,n,p,Re,g);l.appendChild(h),u.appendChild(l);let m=null;i.showValue!==!1&&(m=Ve(""),m.className="pp-wgk-knob-value",u.appendChild(m));let b=h.querySelector(".pp-wgk-knob-arc"),S=h.querySelector(".pp-wgk-knob-arc-glow"),f=h.querySelector(".pp-wgk-knob-pointer"),x=document.createElement("span");x.className="pp-wgk-knob-aura",x.setAttribute("aria-hidden","true"),l.insertBefore(x,h),e&&er(e,u,l,S,b,n);let w=Number(t.minValue),E=Number(t.maxValue),k=Number(t.defaultValue),_=Se(t,se(t,Number.isFinite(a)?a:k)),L=()=>{let d=se(t,_),N=-135+d*270;if(b&&S)if(d>.004){let H=gt(50,50,41.5,-135,N);b.setAttribute("d",H),S.setAttribute("d",H),b.style.opacity="1",S.style.opacity="0.7"}else b.setAttribute("d",""),S.setAttribute("d","");f&&f.setAttribute("transform",`rotate(${N.toFixed(2)} 50 50)`),m&&(m.textContent=rt(t,_)),l.setAttribute("aria-valuemin",String(w)),l.setAttribute("aria-valuemax",String(E)),l.setAttribute("aria-valuenow",String(_)),l.setAttribute("aria-valuetext",rt(t,_))},B=(d,N=!1)=>{if(!Number.isFinite(d))return;let H=Se(t,se(t,d));if(!N&&Math.abs(H-_)<1e-12){L();return}_=H,L(),N&&(i.onInput?i.onInput(_):dt(e,t.id,_),jt(u,t.id,_))},R=(d,N=!1)=>B(Se(t,W(d)),N),P=null;l.addEventListener("pointerdown",d=>{if(!(d.button!==void 0&&d.button!==0)){P={pointerId:d.pointerId,startY:d.clientY,startNorm:se(t,_)};try{l.setPointerCapture(d.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),d.preventDefault()}}),l.addEventListener("pointermove",d=>{if(!P||P.pointerId!==d.pointerId)return;let N=d.shiftKey?480:150;R(P.startNorm+(P.startY-d.clientY)/N,!0)});let O=d=>{!P||d&&P.pointerId!==d.pointerId||(P=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",O),l.addEventListener("pointercancel",O),l.addEventListener("lostpointercapture",O),l.addEventListener("wheel",d=>{d.preventDefault();let N=se(t,_),H=(d.deltaY<0?1:-1)*(d.shiftKey?.008:.025);R(N+H,!0)},{passive:!1}),l.addEventListener("dblclick",()=>B(k,!0)),l.addEventListener("keydown",d=>{let N=se(t,_);if(d.key==="ArrowUp"||d.key==="ArrowRight")N+=d.shiftKey?.1:.02;else if(d.key==="ArrowDown"||d.key==="ArrowLeft")N-=d.shiftKey?.1:.02;else if(d.key==="PageUp")N+=.1;else if(d.key==="PageDown")N-=.1;else if(d.key==="Home")N=0;else if(d.key==="End")N=1;else return;d.preventDefault(),R(N,!0)}),e&&wt(e,{paramId:t.id,getValue:()=>_,apply:d=>B(d,!0),defaultValue:k}),qt(u,t.id,d=>B(d,!1)),L(),{el:u,info:t,getValue:()=>_,setValue:B,setFromCode:d=>{Number.isFinite(d)&&(_=Se(t,se(t,d)),L())}}}function Ge(e,r,a={}){de("pp-wgk-base",_e);let i=a.accent||he,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${a.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,a.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),a.ariaLabel&&t.setAttribute("role","group"),a.ariaLabel&&t.setAttribute("aria-label",a.ariaLabel);let s=[],o=j(Math.round(r),0,Math.max(0,e.length-1)),p=j(Math.round(a.defaultIndex??r),0,Math.max(0,e.length-1)),c=()=>{s.forEach((l,g)=>{let h=g===o;l.setAttribute("aria-pressed",String(h)),l.style.borderColor=h?i:"",l.style.background=h?a.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",l.style.color=h?a.variant==="push"?"":"#ffffff":"",l.style.boxShadow=h&&a.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,g)=>{let h=document.createElement("button");h.type="button",h.className="pp-wgk-btn",h.title=l,h.setAttribute("aria-label",l);let m=Ve(l);m.style.display="block",m.style.overflow="hidden",m.style.textOverflow="ellipsis",m.style.whiteSpace="nowrap",h.appendChild(m),h.addEventListener("click",()=>{o!==g&&(o=g,c(),a.onChange&&a.onChange(o))}),s.push(h),t.appendChild(h)});let u=(l,g=!1)=>{let h=j(Math.round(l),0,Math.max(0,e.length-1));if(h===o){c();return}o=h,c(),g&&a.onChange&&a.onChange(o)};if(a.node&&a.paramId){let l=a.paramId;wt(a.node,{paramId:l,getValue:()=>o,apply:g=>{let h=j(Math.round(g),0,Math.max(0,e.length-1));u(h,!0),dt(a.node,l,h)},defaultValue:p})}return c(),{el:t,getIndex:()=>o,setIndex:u}}var ce=32,Y=64,st=new WeakMap;function Kt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function ot(e,r=0,a=1){let i=Number(e);return Number.isFinite(i)?j(i,r,a):r}function lt(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ce),wave:new Float32Array(Y),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Yt(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let i=r.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(a=i)}}catch{}if(!a)try{let i=r&&r.context;if(i&&typeof i.createAnalyser=="function"&&typeof r.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function Qt(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,i=null;try{a&&typeof a.getMeterState=="function"&&(i=a.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of s){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of o){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=ot(t),e.meterPeak=ot(n)}function Jt(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let i=e.lastSample>0?j((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,Yt(e),Qt(e,r);let t=0,n=0,s=0,o=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let f=e.timeFloat,x=0,w=0;for(let k=0;k<f.length;k++){let _=f[k];x+=_*_;let L=_<0?-_:_;L>w&&(w=L)}t=Math.sqrt(x/Math.max(1,f.length)),n=w;let E=Math.max(1,Math.floor(f.length/Y));for(let k=0;k<Y;k++)a.wave[k]=j(f[Math.min(f.length-1,k*E)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let f=e.timeBytes,x=0,w=0;for(let k=0;k<f.length;k++){let _=(f[k]-128)/128;x+=_*_;let L=_<0?-_:_;L>w&&(w=L)}t=Math.sqrt(x/Math.max(1,f.length)),n=w;let E=Math.max(1,Math.floor(f.length/Y));for(let k=0;k<Y;k++)a.wave[k]=j(((f[Math.min(f.length-1,k*E)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let f=e.freq.length,x=Math.max(2,Math.floor(f*.06)),w=Math.max(x+1,Math.floor(f*.28)),E=Math.max(w+1,Math.floor(f*.82)),k=(_,L)=>{let B=0,R=Math.min(f,L);for(let P=_;P<R;P++)B+=e.freq[P];return R>_?B/(R-_)/255:0};s=k(1,x),o=k(x,w),p=k(w,E);for(let _=0;_<ce;_++){let L=_/ce,B=(_+1)/ce,R=Math.max(1,Math.floor(1+Math.pow(L,1.8)*(f-2))),P=Math.max(R+1,Math.floor(1+Math.pow(B,1.8)*(f-2))),O=0;for(let d=R;d<Math.min(f,P);d++)O=Math.max(O,e.freq[d]);a.spectrum[_]=Math.pow(O/255,.82)}}}catch{}let u=W(Math.max(t*2.8,e.meterLevel));n=W(Math.max(n*1.35,e.meterPeak,u*.82));let l=u>.014||n>.03;if(!c)for(let f=0;f<ce;f++){let x=l?n*Math.pow(1-f/ce,.8)*(.55+.45*Math.sin(r*.004+f*.7)):0;a.spectrum[f]+=(Math.max(0,x)-a.spectrum[f])*.25}let g=j(i*28,.05,.7),h=j(i*6.5,.02,.25);a.level+=(u-a.level)*(u>a.level?g:h),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-i*5.2)),a.bass+=(W(s*1.25)-a.bass)*(s>a.bass?.45:.16),a.mid+=(W(o*1.2)-a.mid)*(o>a.mid?.45:.16),a.high+=(W(p*1.35)-a.high)*(p>a.high?.45:.16),a.active=l,a.time=r/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let b=W(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));a.transient=b,b>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,b*1.15)),e.springVel+=b*6.5),e.kick*=Math.exp(-i*4.8);let S=l?a.level*.55+a.peak*.65:0;return e.springVel+=(S-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=W(Math.max(e.kick,e.spring*.55)),a}function Xt(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=lt(e);return a.triedAnalyser=!0,a}let r=st.get(e);return r||(r=lt(e),st.set(e,r)),r}function pt(e){let r=Xt(e);return Jt(r,Kt())}var ke=[],Zt=new WeakMap,ct=new WeakMap,De=new WeakMap,ye=0,Ce=0;function er(e,r,a,i,t,n){ke.push({node:e,el:r,stage:a,glowEl:i,arcEl:t,accent:n,deadFrames:0}),ir()}function tr(e){let r=(e||he).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Te(e,r){let[a,i,t]=tr(e);return`rgba(${a},${i},${t},${W(r).toFixed(3)})`}function rr(e,r){if(!e||ct.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",a.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(Y),new Float32Array(Y),new Float32Array(Y)],deadFrames:0};r.overlayList.push(n),ct.set(e,n)}function ar(e,r,a,i){let t=De.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},De.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>rr(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function nr(e,r,a){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let p=a/1e3,c=r.level,u=r.peak,l=Math.min(1.4,r.spring),g=W(c*.62+l*.48+u*.18),h=he;e.trails.pop();let m=new Float32Array(Y);for(let k=0;k<Y;k++){let _=r.wave[k]||0,L=Math.sin(p*2.2+k*.36)*.14+Math.sin(p*3.7+k*.91)*.05;m[k]=_*(.35+u*.9+l*.35)+L*(r.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let b=o*.58,S=o*(.04+Math.min(.14,g*.1+u*.055));for(let k=e.trails.length-1;k>=0;k--){let _=e.trails[k],L=(.1+g*.32)*(1-k*.3);n.beginPath();for(let B=0;B<Y;B++){let R=B/(Y-1)*s,P=b+_[B]*S;B===0?n.moveTo(R,P):n.lineTo(R,P)}n.strokeStyle=Te(h,L),n.lineWidth=Math.max(.7,(.8+g*1.35)*(1-k*.2)*(s/480)),n.lineJoin="round",n.shadowColor=h,n.shadowBlur=4+u*8+l*5,n.stroke()}let f=ce,x=Math.max(1,s*.0035),w=Math.max(1.2,(s-x*(f-1))/f-x),E=o*(.06+Math.min(.2,g*.15+l*.06));for(let k=0;k<f;k++){let _=r.spectrum[k]||0;!r.active&&_<.01&&(_=.05+.05*Math.max(0,Math.sin(p*2.4+k*.55)));let L=Math.pow(W(_),.85)*(.35+g*.75),B=Math.max(1,L*E),R=k*(w+x),P=n.createLinearGradient(0,o,0,o-B);P.addColorStop(0,Te(he,.08+g*.18)),P.addColorStop(.65,Te(Fe,.2+g*.3)),P.addColorStop(1,`rgba(74,222,128,${(.16+g*.42).toFixed(3)})`),n.fillStyle=P,n.shadowColor=h,n.shadowBlur=2+u*5,n.fillRect(R,o-B,w,B)}n.restore()}function ze(e){ye=0;let r=!1;for(let a=ke.length-1;a>=0;a--){let i=ke[a];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&ke.splice(a,1);continue}i.deadFrames=0,r=!0;let t=i.el.closest(".pp-wgk");t&&ar(t,i.node,i.accent,e);let n=pt(i.node),s=W(n.level*.52+n.peak*.42+n.kick*.55),o=j(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=j(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}ke.forEach(a=>{if(!a.el.isConnected)return;let i=a.el.closest(".pp-wgk");if(!i)return;let t=De.get(i);if(!t)return;let n=pt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(r=!0,nr(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=Zt.get(s);if(!o)continue;let p=Number(s.dataset.ppSet||"0");e-p>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",W(n.level*.5+n.kick*.7).toFixed(3))}}),r?(Ce=0,ye=requestAnimationFrame(ze)):(Ce+=1,Ce<40&&(ye=requestAnimationFrame(ze)))}function ir(){typeof requestAnimationFrame=="function"&&(ye||(Ce=0,ye=requestAnimationFrame(ze)))}var sr="#fbbf24",vt={identifier:"com.riffbox.wam.master-maximizer",name:"PocketProd Master Maximizer",vendor:"PocketProd.",description:"IRC-style transparent brickwall lookahead limiter with Threshold, Ceiling, Fast/Smooth character and true-peak clip protection.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","mastering","limiter","maximizer","loudness","brickwall","true-peak","ozone"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},or=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=a,n=(g,h,m)=>g<h?h:g>m?m:g,s=.0025,o=96,p=12,c=6,u=1.035;class l extends i{constructor(h){super(h),this._blocks=0}_generateWamParameterInfo(){return{threshold:new t("threshold",{type:"float",label:"Threshold",defaultValue:-6,minValue:-24,maxValue:0,units:"dB"}),ceiling:new t("ceiling",{type:"float",label:"Ceiling",defaultValue:-.3,minValue:-6,maxValue:0,units:"dB"}),character:new t("character",{type:"choice",label:"Character",defaultValue:1,minValue:0,maxValue:1,choices:["Fast","Smooth"]}),tp:new t("tp",{type:"choice",label:"Peak Mode",defaultValue:1,minValue:0,maxValue:1,choices:["Sample Peak","True Peak"]})}}_initialize(){super._initialize();let h=r.sampleRate||48e3;this._delay=Math.max(1,Math.round(s*h));let m=this._delay+8;this._size=m,this._bufL=new Float32Array(m),this._bufR=new Float32Array(m),this._write=0,this._env=1,this._preGainSm=1,this._tpCoef=[];for(let b=1;b<4;b++){let S=b/4,f=new Float32Array(p),x=0;for(let w=0;w<p;w++){let E=w-c+1-S,k=Math.abs(E)<1e-9?1:Math.sin(Math.PI*E)/(Math.PI*E),_=.5+.5*Math.cos(Math.PI*E/c);f[w]=k*_,x+=f[w]}for(let w=0;w<p;w++)f[w]/=x||1;this._tpCoef.push(f)}this._tpHistL=new Float32Array(p),this._tpHistR=new Float32Array(p),this._tpPos=0,this._hist=new Float32Array(o),this._histPos=0,this._meterGr=0,this._blocks=0}_process(h,m,b,S){let f=b[0],x=S[0];if(!x||x.length===0)return;let w=this._parameterInterpolators,E=q=>w[q].values[h],k=r.sampleRate||48e3,_=n(E("threshold"),-24,0),L=n(E("ceiling"),-6,0),B=Math.round(E("character"))===0?0:1,R=Math.round(E("tp"))===1,P=Math.pow(10,L/20),O=Math.max(1e-4,Math.pow(10,_/20)),d=P/O,N=B===0?3e-4:.0015,H=B===0?.03:.12,K=1-Math.exp(-1/(N*k)),me=1-Math.exp(-1/(H*k)),$=!!(f&&f.length>0),Q=$?f[0]:null,M=$&&f.length>1?f[1]:Q,F=x[0],D=x.length>1?x[1]:null,G=this._bufL,v=this._bufR,y=this._size,A=this._delay,V=this._write,I=this._env,T=this._preGainSm,ee=this._tpHistL,J=this._tpHistR,te=this._tpCoef,z=this._tpPos,oe=0,re=0,ae=.004;for(let q=h;q<m;q++){let le=Q?Q[q]:0,pe=M?M[q]:le,be=Number.isFinite(le)?le:0,fe=Number.isFinite(pe)?pe:0;T+=(d-T)*ae,ee[z]=be,J[z]=fe;let we=Math.max(Math.abs(be),Math.abs(fe));if(R)for(let Ne=0;Ne<3;Ne++){let Ke=te[Ne],Ye=0,Qe=0;for(let xe=0;xe<p;xe++){let ue=z+xe-c;ue<0?ue+=p:ue>=p&&(ue-=p),Ye+=Ke[xe]*ee[ue],Qe+=Ke[xe]*J[ue]}let Je=Math.max(Math.abs(Ye),Math.abs(Qe))*u;Je>we&&(we=Je)}z++,z>=p&&(z=0);let C=we*T,U=C>P?P/C:1;U<I?I+=(U-I)*K:I+=(U-I)*me,I=n(I,1e-5,1),G[V]=be,v[V]=fe;let X=V-A;X<0&&(X+=y);let yt=G[X],_t=v[X];V++,V>=y&&(V=0);let Ue=T*I,ne=yt*Ue,ie=_t*Ue;ne>P?ne=P:ne<-P&&(ne=-P),ie>P?ie=P:ie<-P&&(ie=-P),Number.isFinite(ne)||(ne=0),Number.isFinite(ie)||(ie=0),F[q]=ne,D&&(D[q]=ie);let qe=I<.9999?-20*Math.log10(Math.max(1e-5,I)):0;qe>oe&&(oe=qe);let je=Math.max(Math.abs(ne),Math.abs(ie));je>re&&(re=je)}if(this._write=V,this._env=I,this._preGainSm=T,this._tpPos=z,this._hist[this._histPos]=oe,this._histPos=this._histPos+1>=o?0:this._histPos+1,this._meterGr=this._meterGr*.62+oe*.38,this._blocks++,this._blocks>=2){this._blocks=0;try{this.port.postMessage({__ppMeter:{gr:this._meterGr,history:Array.from(this._hist)}})}catch{}}}}return a.PocketProdMasterMaximizerProcessor||(a.PocketProdMasterMaximizerProcessor=l,r.registerProcessor(e,l)),l},Be=class extends tt{static async addModules(r,a){await super.addModules(r,a),await Z(r.audioWorklet,or,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={gr:0,history:[]},this.port.addEventListener("message",a=>{let i=a.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},He=class extends Xe{constructor(r,a){super(r,a),Object.assign(this._descriptor,vt)}async createAudioNode(){await Be.addModules(this.audioContext,this.moduleId);let r=new Be(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},i={};try{let[M,F]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=M||{},i=F||{}}catch(M){console.warn("Master Maximizer GUI could not read parameters",M)}let t=new Map;for(let M of Object.values(a)){if(!M||typeof M!="object")continue;let F=typeof M.id=="string"&&M.id?M.id:"";F&&t.set(F,{...M,id:F})}let n=M=>{let F=i[M]?.value;return Number.isFinite(F)?F:t.get(M)?.defaultValue??0},s=(M,F)=>{t.get(M)&&Promise.resolve(r.setParameterValues({[M]:{id:M,value:F,normalized:!1}})).catch(()=>{})},o=M=>Math.max(0,Math.min(1,Number.isFinite(M)?M:0)),p=M=>Math.max(0,Math.min(24,Number.isFinite(M)?M:0)),c=Math.max(0,Math.min(1,Math.round(n("character")))),u=Math.max(0,Math.min(1,Math.round(n("tp")))),l=xt({title:"Master Maximizer",subtitle:"LOOKAHEAD LIMITER",tagline:"Scrolling real-time gain-reduction trace graph with sample or true-peak brickwall ceiling.",accent:sr,variant:"black",screws:!0,presetId:vt.identifier,presets:[{name:"Streaming Ready",values:{threshold:-8,ceiling:-1,character:1,tp:1}},{name:"Club Loud",values:{threshold:-12,ceiling:-.3,character:0,tp:1}},{name:"Transparent",values:{threshold:-3,ceiling:-.1,character:1,tp:1}},{name:"Drum Bus",values:{threshold:-6,ceiling:-.5,character:0,tp:0}},{name:"Vinyl Warmth",values:{threshold:-5,ceiling:-.8,character:1,tp:0}},{name:"Trap Master",values:{threshold:-10,ceiling:-.2,character:0,tp:1}},{name:"CD Loud",values:{threshold:-9,ceiling:-.1,character:0,tp:0}},{name:"Podcast Safe",values:{threshold:-7,ceiling:-1.5,character:1,tp:1}},{name:"EDM Festival",values:{threshold:-11,ceiling:-.3,character:0,tp:1}}]}),g=l.root,h=l.body;g.classList.add("pp-mx"),g.style.background="radial-gradient(120% 90% at 20% 0%, rgba(251,191,36,0.22), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(251,146,60,0.14), transparent 58%), linear-gradient(160deg, #1b150a 0%, #080704 50%, #151006 100%)",g.style.borderColor="rgba(251,191,36,0.3)",de("pp-mx-style",`.pp-mx .pp-wgk-title{font-size:17.5px;letter-spacing:0.03em;}
@media (max-width:350px){.pp-mx .pp-wgk-title-wrap{flex-basis:100%;}.pp-mx .pp-wgk-subtitle{text-align:left;}}
.pp-mx-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(251,191,36,0.28);background:#0a0804;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.46);}
.pp-mx-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,191,36,0.26);background:rgba(0,0,0,0.36);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-mx-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#fef3c7;}
.pp-mx-tag{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#fbbf24;letter-spacing:0.07em;}`);let m=document.createElement("div");m.className="pp-mx-readout";let b=document.createElement("span");b.className="pp-mx-main";let S=document.createElement("span");S.className="pp-mx-tag",m.append(b,S),h.appendChild(m);let f=document.createElement("canvas");f.width=480,f.height=234,f.className="pp-mx-canvas",f.setAttribute("aria-label","Master Maximizer scrolling real-time gain-reduction trace"),h.appendChild(f),t.get("threshold")&&(t.get("threshold").format=M=>`${M.toFixed(1)} dB`),t.get("ceiling")&&(t.get("ceiling").format=M=>`${M.toFixed(1)} dBFS`),h.appendChild($e("Limiter Threshold & Ceiling"));let x=Oe(2,{gap:"6px 10px"}),w=new Map,E=[],k=(M,F)=>{let D=t.get(M);if(!D)return;let G=kt(r,D,n(M),{accent:F,size:64,cap:"obsidian"});w.set(M,G),E.push({id:M,knob:G}),x.appendChild(G.el)};k("threshold","#fbbf24"),k("ceiling","#fb923c"),h.appendChild(x),h.appendChild($e("Dynamics & Peak"));let _=Ge(["Fast","Smooth"],c,{accent:"#fbbf24",variant:"key",columns:2,ariaLabel:"Limiter character",node:r,paramId:"character",defaultIndex:1,onChange:M=>{c=M,s("character",M),P()}}),L=Ge(["Sample Peak","True Peak"],u,{accent:"#fb923c",variant:"key",columns:2,ariaLabel:"Peak detection mode",node:r,paramId:"tp",defaultIndex:1,onChange:M=>{u=M,s("tp",M),P()}}),B=Oe(2,{gap:"6px"});B.append(_.el,L.el),h.appendChild(B);let R=(M,F)=>{let D=w.get(M);return D&&Number.isFinite(D.getValue())?D.getValue():n(M)||F},P=()=>{let M=Math.max(-24,Math.min(0,R("threshold",-6))),F=Math.max(-6,Math.min(0,R("ceiling",-.3)));b.textContent=`THRESHOLD ${M.toFixed(1)} dB \xB7 CEILING ${F.toFixed(1)} dBFS`,S.textContent=`${u===1?"TRUE PEAK":"SAMPLE PEAK"} \xB7 ${c===0?"FAST":"SMOOTH"}`};P();let O=M=>{let F=M&&M.detail&&M.detail.data;if(!F||!F.id)return;let D=t.get(F.id);if(!D)return;let G=Number(F.value);if(Number.isFinite(G)){F.normalized&&(G=D.minValue+G*(D.maxValue-D.minValue));for(let v of E)v.id===F.id&&v.knob.setFromCode(G);F.id==="character"?(c=Math.max(0,Math.min(1,Math.round(G))),_.setIndex(c)):F.id==="tp"&&(u=Math.max(0,Math.min(1,Math.round(G))),L.setIndex(u)),P()}};r.addEventListener("wam-automation",O);let d=f.getContext("2d"),N=0,H=!0,K=0,me=0,$=[];for(let M=0;M<150;M++)$.push(0);let Q=()=>{if(!H)return;me+=.016;let M=typeof r.getMeterState=="function"?r.getMeterState():{gr:0,history:[]},F=p(M.gr),D=Array.isArray(M.history)?M.history.filter(C=>Number.isFinite(C)):[];if(F<.01&&D.length>0){let C=D.slice(-12);F=p(C.reduce((U,X)=>Math.max(U,X),0))}K+=(F-K)*.26,K<.015&&F===0&&(K=0);let G=p(Math.max(F,K*.9));$.push(G),$.length>150&&$.shift();let v=f.width,y=f.height;if(!d){N=requestAnimationFrame(Q);return}d.clearRect(0,0,v,y);let A=d.createLinearGradient(0,0,0,y);A.addColorStop(0,"#1b1408"),A.addColorStop(.52,"#0a0804"),A.addColorStop(1,"#140f06"),d.fillStyle=A,d.fillRect(0,0,v,y);let V=42,I=18,T=42,ee=34,J=v-V-I,te=y-T-ee,z=T,oe=T+te,re=18;d.fillStyle="rgba(255,255,255,0.022)",d.fillRect(V,z,J,te),d.font='700 7.5px "JetBrains Mono", ui-monospace, monospace',d.textBaseline="middle";for(let C=0;C<=re;C+=3){let U=z+C/re*te;d.strokeStyle=C===0?"rgba(251,191,36,0.42)":C%6===0?"rgba(251,191,36,0.16)":"rgba(251,191,36,0.08)",d.lineWidth=C===0?1.3:1,d.beginPath(),d.moveTo(V,U),d.lineTo(V+J,U),d.stroke(),C%3===0&&(d.fillStyle=C===0?"#fbbf24":"rgba(253,230,138,0.56)",d.textAlign="right",d.fillText(C===0?"0 dB":`-${C}`,V-6,U))}for(let C=0;C<=6;C++){let U=V+J*C/6;d.strokeStyle="rgba(251,191,36,0.055)",d.beginPath(),d.moveTo(U,z),d.lineTo(U,oe),d.stroke()}let ae=$.length,q=C=>V+J-(ae-1-C)/149*J,le=C=>z+Math.max(0,Math.min(1,C*.95/re))*te;d.beginPath(),d.moveTo(q(0),z);for(let C=0;C<ae;C++)d.lineTo(q(C),le($[C]));d.lineTo(q(ae-1),z),d.closePath();let pe=d.createLinearGradient(0,z,0,oe);pe.addColorStop(0,"rgba(251,191,36,0.05)"),pe.addColorStop(.44,"rgba(251,191,36,0.26)"),pe.addColorStop(1,"rgba(249,115,22,0.46)"),d.fillStyle=pe,d.fill(),d.save(),d.beginPath();for(let C=0;C<ae;C++){let U=q(C),X=le($[C]);C===0?d.moveTo(U,X):d.lineTo(U,X)}d.shadowColor="rgba(251,191,36,0.8)",d.shadowBlur=8,d.strokeStyle="#fbbf24",d.lineWidth=2.2,d.lineJoin="round",d.stroke(),d.restore();let be=q(ae-1),fe=le($[ae-1]);d.save(),d.shadowColor="rgba(254,243,199,0.9)",d.shadowBlur=10,d.beginPath(),d.arc(be,fe,3.4,0,Math.PI*2),d.fillStyle="#fff7d6",d.fill(),d.restore();let we=Math.max(0,Math.min(1,K*.95/re))*te;d.fillStyle="rgba(251,191,36,0.2)",d.fillRect(v-9,z,4,te),d.fillStyle="#fbbf24",d.fillRect(v-9,z,4,we),d.font='700 9px "JetBrains Mono", ui-monospace, monospace',d.textAlign="left",d.textBaseline="top",d.fillStyle="#fbbf24",d.fillText("SCROLLING GAIN REDUCTION \xB7 18 dB RANGE",V,9),d.textAlign="right",d.fillStyle="#fff7d6",d.font='800 13px "JetBrains Mono", ui-monospace, monospace',d.fillText(`-${K.toFixed(1)} dB GR`,v-I,7),d.font='700 7.5px "JetBrains Mono", ui-monospace, monospace',d.fillStyle="rgba(253,230,138,0.74)",d.fillText(`${u===1?"TRUE PEAK":"SAMPLE PEAK"} \xB7 ${c===0?"FAST":"SMOOTH"}`,v-I,25),d.textBaseline="bottom",d.textAlign="left",d.fillStyle="rgba(253,230,138,0.74)",d.font='700 7.5px "JetBrains Mono", ui-monospace, monospace',d.fillText(`THR ${Math.max(-24,Math.min(0,R("threshold",-6))).toFixed(1)} dB \xB7 CEIL ${Math.max(-6,Math.min(0,R("ceiling",-.3))).toFixed(1)} dBFS`,V,y-8),d.textAlign="right",d.fillStyle="rgba(253,230,138,0.62)",d.fillText("NOW \u2192",v-I,y-8),d.textAlign="center",d.fillStyle="rgba(253,230,138,0.5)",d.fillText("SCROLL",V+J/2,y-8),N=requestAnimationFrame(Q)};return N=requestAnimationFrame(Q),g.disconnectGui=()=>{H=!1,cancelAnimationFrame(N),r.removeEventListener("wam-automation",O)},g}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{He as default};
