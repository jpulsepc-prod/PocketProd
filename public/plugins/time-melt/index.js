var Ft=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Je=Ft,Ct=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,s),t.length),p=Math.min(this._storageCapacity()-s,l),c=l-p;return this._copy(t,0,this.storage,s,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(s+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let l=!Number.isInteger(t),p=Math.min(this._availableRead(n,s),l?t.length:t);if(l){let c=Math.min(this._storageCapacity()-n,p),d=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,d)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,l,p){for(let c=0;c<p;c++)s[l+c]=t[n+c]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},Xe=Ct,It=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,l=void 0){if(l===void 0?l=r.DefaultArrayCapacity:l=Math.max(l,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*l;return t.getStorageForCapacity(p,s)}constructor(t,n,s,l,p=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},Bt=It;var Lt=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let l=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,s,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,d)=>{let o=0;switch(c){case"wam-automation":o=r.WamAutomationEventBytes;break;case"wam-transport":o=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":o=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":o=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=o,this._encodeEventType[c]=d,this._decodeEventType[d]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,l===void 0?l=r.DefaultExtraBytesPerEvent:l=Math.max(l,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(s)?s:-1),l+=8,l}_encode(t){let n=0,{type:s,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,l);let{data:c}=t,d=this._encodeParameterId[c.id],{value:o,normalized:g}=c;this._eventBytesView.setUint16(n,d),n+=2,this._eventBytesView.setFloat64(n,o),n+=8,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,l);let{data:c}=t,{currentBar:d,currentBarStarted:o,tempo:g,timeSigNumerator:h,timeSigDenominator:m,playing:b}=c;this._eventBytesView.setUint32(n,d),n+=4,this._eventBytesView.setFloat64(n,o),n+=8,this._eventBytesView.setFloat64(n,g),n+=8,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,l);let{data:c}=t,{bytes:d}=c,o=0;for(;o<3;)this._eventBytesView.setUint8(n,d[o]),n+=1,o++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:h}=t;p=new TextEncoder().encode(h.instanceId)}else{let{data:h}=t;p=h.bytes}let c=p.length,d=this._eventSizeBytes[s];n=this._writeHeader(d+c,s,l),this._eventBytesView.setUint32(n,c),n+=4;let o=n+c;o>this._eventBytesAvailable&&console.error(`Event requires ${o} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let d=this._decodeParameterId[l];return{type:n,time:s,data:{id:d,value:p,normalized:c}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getUint8(t);t+=1;let o=this._eventBytesView.getUint8(t);t+=1;let g=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:l,currentBarStarted:p,tempo:c,timeSigNumerator:d,timeSigDenominator:o,playing:g}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],p=0;for(;p<3;)l[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:s,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(l);if(p.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let d={instanceId:new TextDecoder().decode(p)};return{type:n,time:s,data:d}}else return{type:n,time:s,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,l=0,p=0;for(;p<n;){let c=t[p],d=this._encode(c),o=d.byteLength,g=0;if(s>=o)o===0?l++:g=this._rb.push(d);else break;s-=g,p++}return p-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let l=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,l-4);s=this._rb.pop(p),n-=s;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},Ze=Lt,Nt=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},te=Nt,Rt=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},Tt=Rt,Wt=e=>{let a=globalThis,r=(p,c)=>c===0?p:p**1.5**-c,i=(p,c)=>c===0?p:p**1.5**c,t=(p,c,d,o=0)=>r(c===0&&d===1?p:(p-c)/(d-c)||0,o),n=(p,c,d,o=0)=>c===0&&d===1?i(p,o):i(p,o)*(d-c)+c,s=(p,c,d)=>p>=c&&p<=d;class l{constructor(c,d={}){let{type:o,label:g,defaultValue:h,minValue:m,maxValue:b,discreteStep:S,exponent:f,choices:x,units:E}=d;o===void 0&&(o="float"),g===void 0&&(g=""),h===void 0&&(h=0),x===void 0&&(x=[]),o==="boolean"||o==="choice"?(S=1,m=0,x.length?b=x.length-1:b=1):(m===void 0&&(m=0),b===void 0&&(b=1),S===void 0&&(S=0),f===void 0&&(f=0),E===void 0&&(E=""));let P=`Param config error | ${c}: `;if(m>=b)throw Error(P.concat("minValue must be less than maxValue"));if(!s(h,m,b))throw Error(P.concat("defaultValue out of range"));if(S%1||S<0)throw Error(P.concat("discreteStep must be a non-negative integer"));if(S>0&&(m%1||b%1||h%1))throw Error(P.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(o==="choice"&&!x.length)throw Error(P.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=g,this.type=o,this.defaultValue=h,this.minValue=m,this.maxValue=b,this.discreteStep=S,this.exponent=f,this.choices=x,this.units=E}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=l)}return l},Dt=Wt,zt=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,l,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=s;this._discrete=!!c,this._N=this._discrete?0:l,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:l}=this.info,p=t._tableReferences[s];if(p){let c=p.indexOf(l);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,s].join("_"),p=this._tableKey,{id:c}=this.info;if(l!==p){if(t._tables[l]){let d=t._tableReferences[l];d?d.push(c):t._tableReferences[l]=[c]}else{let d=Math.abs(s);d=Math.pow(3-d,d*(d+2));let o=d===1,g=this._N,h=new Float32Array(g+1);if(o)for(let m=0;m<=g;++m)h[m]=m/g;else for(let m=0;m<=g;++m)h[m]=(m/g)**d;t._tables[l]=h,t._tableReferences[l]=[c]}this._removeTableReference(p),this._skew=s,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(s,l=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,l){if(this.done)return;let p=l-s,c=0,d=this._N-this._n;if(this._discrete||!d)c=p;else{if(d<p&&(c=Math.min(p-d,r),l-=c),l>s)if(this._inverted)for(let o=s;o<l;++o){let g=1-this._table[this._N-++this._n];this.values[o]=this._startValue+g*this._deltaValue}else for(let o=s;o<l;++o){let g=this._table[++this._n];this.values[o]=this._startValue+g*this._deltaValue}c>0&&(s=l,l+=c)}c>0&&(this.values.fill(this._endValue,s,l),this._filled+=c),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Ot=zt,$t=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:l,WamParameterInterpolator:p}=t;class c extends r{constructor(o){super();let{groupId:g,moduleId:h,instanceId:m,useSab:b}=o.processorOptions;if(!h)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=g,this.moduleId=h,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!b&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...o){let g=0;for(;g<o.length;)this._eventQueue.push({id:0,event:o[g]}),g++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...o){i.emitEvents(this,...o)}clearEvents(){this._eventQueue=[]}process(o,g,h){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),b=0;for(;b<m.length;){let{range:S,events:f}=m[b],[x,E]=S,P=0;for(;P<f.length;)this._processEvent(f[P]),P++;this._interpolateParameterValues(x,E),this._process(x,E,o,g,h),b++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(o=>{let g=this._parameterInfo[o];this._parameterState[o]=new l(this._parameterInfo[o]),this._parameterInterpolators[o]=new p(g,256)})}_configureSab(){let g=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(g),this._eventReader.setParameterIds(g)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:g}})}async _onMessage(o){if(o.data.request){let{id:g,request:h,content:m}=o.data,b={id:g,response:h},S=h.split("/"),f=S[0],x=S[1];if(b.content="error",f==="get")if(x==="parameterInfo"){let{parameterIds:E}=m;E.length||(E=Object.keys(this._parameterInfo));let P={},y=0;for(;y<E.length;){let _=E[y];P[_]=this._parameterInfo[_],y++}b.content=P}else if(x==="parameterValues"){let{normalized:E,parameterIds:P}=m;b.content=this._getParameterValues(E,P)}else x==="state"?b.content=this._getState():x==="compensationDelay"&&(b.content=this.getCompensationDelay());else if(f==="set"){if(x==="parameterValues"){let{parameterValues:E}=m;this._setParameterValues(E,!0),delete b.content}else if(x==="state"){let{state:E}=m;this._setState(E),delete b.content}}else if(f==="add"){if(x==="event"){let{event:E}=m;this._eventQueue.push({id:g,event:E}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(f==="remove"){if(x==="events"){let E=this._eventQueue.map(P=>P.id);this.clearEvents(),b.content=E}}else if(f==="connect"){if(x==="events"){let{wamInstanceId:E,output:P}=m;this._connectEvents(E,P),delete b.content}}else if(f==="disconnect"){if(x==="events"){let{wamInstanceId:E,output:P}=m;this._disconnectEvents(E,P),delete b.content}}else if(f==="initialize"){if(x==="processor")this._initialize(),this._initialized=!0,delete b.content;else if(x==="eventSab"){let{mainToAudioEventSab:E,audioToMainEventSab:P}=m;this._audioToMainEventSab=P,this._mainToAudioEventSab=E;let y=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,y),this._eventReader=new s(n,this._mainToAudioEventSab,y),this._eventSabReady=!0,delete b.content}}this.port.postMessage(b)}else o.data.destroy&&this.destroy()}_onTransport(o){console.error("_onTransport not implemented!")}_onMidi(o){console.error("_onMidi not implemented!")}_onSysex(o){console.error("_onMidi not implemented!")}_onMpe(o){console.error("_onMpe not implemented!")}_onOsc(o){console.error("_onOsc not implemented!")}_setState(o){o.parameterValues&&this._setParameterValues(o.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(o,g){let h={};(!g||!g.length)&&(g=Object.keys(this._parameterState));let m=0;for(;m<g.length;){let b=g[m],S=this._parameterState[b];h[b]={id:b,value:o?S.normalizedValue:S.value,normalized:o},m++}return h}_setParameterValues(o,g){let h=Object.keys(o),m=0;for(;m<h.length;)this._setParameterValue(o[h[m]],g),m++}_setParameterValue(o,g){let{id:h,value:m,normalized:b}=o,S=this._parameterState[h];if(!S)return;b?S.normalizedValue=m:S.value=m;let f=this._parameterInterpolators[h];g?f.setEndValue(S.value):f.setStartValue(S.value)}_interpolateParameterValues(o,g){let h=Object.keys(this._parameterInterpolators),m=0;for(;m<h.length;)this._parameterInterpolators[h[m]].process(o,g),m++}_connectEvents(o,g){i.connectEvents(this.groupId,this.instanceId,o,g)}_disconnectEvents(o,g){if(typeof o>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,o,g)}_getProcessingSlices(){let o="add/event",{currentTime:g,sampleRate:h}=a,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((E,P)=>E.event.time-P.event.time),this._eventQueueRequiresSort=!1);let b=0;for(;b<this._eventQueue.length;){let{id:E,event:P}=this._eventQueue[b],y=P.time-g,_=y>0?Math.round(y*h):0;if(_<this._samplesPerQuantum)m[_]?m[_].push(P):m[_]=[P],E?this.port.postMessage({id:E,response:o}):this._eventSabReady?this._eventWriter.write(P):this.port.postMessage({event:P}),this._eventQueue.shift(),b=-1;else break;b++}let S=[],f=Object.keys(m);f[0]!=="0"&&(f.unshift("0"),m[0]=[]);let x=f.length-1;for(b=0;b<f.length;){let E=f[b],P=parseInt(E),y=b<x?parseInt(f[b+1]):this._samplesPerQuantum;S.push({range:[P,y],events:m[E]}),b++}return S}_processEvent(o){switch(o.type){case"wam-automation":this._setParameterValue(o.data,!0);break;case"wam-transport":this._onTransport(o.data);break;case"wam-midi":this._onMidi(o.data);break;case"wam-sysex":this._onSysex(o.data);break;case"wam-mpe":this._onMpe(o.data);break;case"wam-osc":this._onOsc(o.data);break;default:break}}_process(o,g,h,m,b){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Ht=$t,Pe=Xe(),Ae=Ze(),et=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await te(r,Xe,a),await te(r,Ze,a),await te(r,Bt,a),await te(r,Tt,a),await te(r,Dt,a),await te(r,Ot,a),await te(r,Ht,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((l,p)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{s||p()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(l=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(l=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=Ae.getStorageForEventCapacity(Pe,n),this._audioToMainEventSab=Ae.getStorageForEventCapacity(Pe,n),this._eventWriter=new Ae(Pe,this._mainToAudioEventSab,s),this._eventReader=new Ae(Pe,this._audioToMainEventSab,s);let l="initialize/eventSab",p=this._generateMessageId();new Promise((c,d)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(o=>{this._onEvent(o)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var H=e=>Math.max(0,Math.min(1,e)),K=(e,a,r)=>e<a?a:e>r?r:e;function ce(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function ne(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>r===0?l:Math.pow(l,Math.pow(1.5,-r));if(i===0&&t===1)return H(n(a));let s=(a-i)/(t-i||1);return H(n(Number.isFinite(s)?s:0))}function Ve(e,a){let r=H(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=d=>i===0?d:Math.pow(d,Math.pow(1.5,i)),l=t===0&&n===1?s(r):s(r)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=l;return p>0&&(c=t+Math.round((l-t)/p)*p),K(c,t,n)}function tt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let l=a.toFixed(s);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function ct(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Le(e){let a=document.createElement("span");return a.textContent=e,a}var ve=`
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
`,at={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ue="#FF8800",dt="#FFB259",Ie="#4ADE80";function de(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function ut(e,a,r,i,t){let n=de(e,a,r,i),s=de(e,a,r,t),l=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${l} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Gt(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=at[e]||at.obsidian,l=-135+H(t)*270,p=de(50,50,39.6,l),c=de(50,50,45.2,l),d=[];for(let o=0;o<=12;o++){let g=-135+270*o/12,h=o%2===0,m=de(50,50,h?45.5:46.2,g),b=de(50,50,h?49:48.2,g);d.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="rgba(210,218,224,${h?.7:.36})" stroke-width="${h?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${ue}"/>
        <stop offset="62%" stop-color="${dt}"/>
        <stop offset="100%" stop-color="${Ie}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${d.join("")}</g>
    <path d="${ut(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${Ie}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Ie}"/>
    </g>
  `,n}var Ut="riffbox-studio",qt=3,Ne="kv",Fe=null;function gt(){return Fe||(Fe=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(Ut,qt);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),Fe)}function $e(e){return`pluginUserPresets:${e}`}function mt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function ht(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${i}`,p=l,c=1;for(;r.has(p);)c+=1,p=`${l}-${c}`;r.add(p);let d=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:p,name:s,createdAt:d,values:mt(n.values)})}return a}function bt(e){return`riffbox:${$e(e)}`}function Te(e){try{let a=window.localStorage.getItem(bt(e));return a?ht(JSON.parse(a)):[]}catch{return[]}}function Ce(e,a){try{return window.localStorage.setItem(bt(e),JSON.stringify(a)),!0}catch{return!1}}async function jt(e){let a=await gt();return a?new Promise(r=>{try{let i=a.transaction(Ne,"readonly").objectStore(Ne).get($e(e));i.onsuccess=()=>r(ht(i.result)),i.onerror=()=>r(Te(e))}catch{r(Te(e))}}):Te(e)}async function Kt(e,a){let r=await gt();return r?new Promise(i=>{try{let t=r.transaction(Ne,"readwrite");t.objectStore(Ne).put(JSON.parse(JSON.stringify(a)),$e(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Ce(e,a)),t.onabort=()=>i(Ce(e,a))}catch{i(Ce(e,a))}}):Ce(e,a)}var rt=new WeakMap,xe=null,nt=0;function Qt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=xe;return a&&!a.node?(a.node=e,rt.set(e,a),xe=null,a):rt.get(e)??null}function ft(e,a){if(!e)return;let r=Qt(e);r&&r.addControl(a)}function Yt(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:mt(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function Jt(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Yt(r.presets),n=[],s=[],l="__custom",p=!1,c=!1,d="",o=document.createElement("div");o.className="pp-wgk-presetbar",o.setAttribute("role","group"),o.setAttribute("aria-label","Plugin presets");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-prev",g.textContent="\u25C0",g.title="Previous preset",g.setAttribute("aria-label","Previous preset");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-next",h.textContent="\u25B6",h.title="Next preset",h.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let b=document.createElement("select");b.className="pp-wgk-preset-select",b.setAttribute("aria-label","Preset"),b.title="Choose a factory or user preset",m.appendChild(b);let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-save",S.textContent="+ Save",S.title="Save the current knob positions as a custom preset",S.setAttribute("aria-label","Save current settings as a custom preset"),o.append(g,m,h,S);let f=document.createElement("form");f.className="pp-wgk-preset-form",f.hidden=!0;let x=document.createElement("input");x.type="text",x.className="pp-wgk-preset-input",x.maxLength=32,x.placeholder="Preset name",x.setAttribute("aria-label","New preset name"),x.autocomplete="off",x.spellcheck=!1;let E=document.createElement("button");E.type="submit",E.className="pp-wgk-preset-confirm",E.textContent="Save";let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-cancel",P.textContent="Cancel",f.append(x,E,P),a.append(o,f);let y=()=>[...t.map((w,k)=>({key:`f:${k}`,kind:"factory",name:w.name,values:w.values})),...n.map(w=>({key:`u:${w.id}`,kind:"user",name:w.name,values:w.values}))],_=()=>{let w=new Set,k=[];for(let A of s)w.has(A.paramId)||(w.add(A.paramId),k.push(A));return k},L=()=>{let w={};for(let k of _()){let A=k.getValue();Number.isFinite(A)&&(w[k.paramId]=A)}return w},I=(w,k)=>Object.prototype.hasOwnProperty.call(w,k.paramId)&&Number.isFinite(w[k.paramId])?w[k.paramId]:k.defaultValue,D=w=>{let k=_();if(k.length===0)return!1;for(let A of k){let B=A.getValue(),T=I(w.values,A);if(!Number.isFinite(B)||Math.abs(B-T)>Math.max(1e-4,Math.abs(T)*5e-4))return!1}return!0},V=()=>{let w=JSON.stringify([t.map(k=>k.name),n.map(k=>[k.id,k.name])]);if(w!==d){d=w,b.innerHTML="";let k=document.createElement("option");k.value="__custom",k.textContent="Custom",k.disabled=!0,b.appendChild(k);let A=document.createElement("optgroup");A.label="Factory Presets",t.forEach((T,F)=>{let j=document.createElement("option");j.value=`f:${F}`,j.textContent=T.name,A.appendChild(j)}),b.appendChild(A);let B=document.createElement("optgroup");if(B.label="User Saved Presets",n.length===0){let T=document.createElement("option");T.value="__none",T.textContent="No saved presets yet",T.disabled=!0,B.appendChild(T)}else n.forEach(T=>{let F=document.createElement("option");F.value=`u:${T.id}`,F.textContent=T.name,B.appendChild(F)});b.appendChild(B)}b.value=l,b.value!==l&&(b.value="__custom")},N=()=>{if(c||p)return;let k=y().find(A=>D(A));l=k?k.key:"__custom",V()},M=(w,k,A)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:w,presetKind:k,values:{...A}}}))}catch{}},u=w=>{c=!0;try{let k=new Map;for(let A of _())k.set(A.paramId,I(w.values,A));for(let A of s){let B=k.get(A.paramId);if(B!==void 0)try{A.apply(B)}catch{}}}finally{c=!1}l=w.key,V(),M(w.name,w.kind,L())},z=w=>{let k=y();if(k.length===0)return;let A=k.findIndex(F=>F.key===l),B=A<0?w>0?0:k.length-1:(A+w+k.length)%k.length;u(k[B]);let T=b.value;b.value=T};g.addEventListener("click",()=>z(-1)),h.addEventListener("click",()=>z(1)),b.addEventListener("change",()=>{let w=y().find(k=>k.key===b.value);w?u(w):V()});let ie="",Q=()=>{let w=y().find(A=>A.key===l),k=`My Preset ${n.length+1}`;w&&w.name.toLowerCase()!=="init"&&(k=`${w.name} Custom`),n.some(A=>A.name.toLowerCase()===k.toLowerCase())&&(k=`My Preset ${n.length+1}`),ie=k,x.value=k,f.hidden=!1,window.setTimeout(()=>{try{x.focus({preventScroll:!0}),x.select()}catch{}},0)},Y=()=>{f.hidden=!0},ae=(w,k)=>{S.textContent=w,S.dataset.state=k?"saved":"error",window.setTimeout(()=>{p||(S.textContent="+ Save",delete S.dataset.state)},1300)},ee=async()=>{let w=x.value.trim().slice(0,32)||ie||`My Preset ${n.length+1}`,k=L(),A=n.find(F=>F.name.toLowerCase()===w.toLowerCase()),B="";if(A)A.values=k,A.createdAt=Date.now(),B=`u:${A.id}`;else{nt+=1;let F=`p${Date.now().toString(36)}${nt.toString(36)}`;n.push({id:F,name:w,values:k,createdAt:Date.now()}),B=`u:${F}`}let T=await Kt(i,n);p||(Y(),l=B,V(),ae(T?"Saved":"Save failed",T),M(w,"user",k))};S.addEventListener("click",()=>{if(!f.hidden){Y();return}Q()}),P.addEventListener("click",()=>{Y();try{S.focus({preventScroll:!0})}catch{}}),x.addEventListener("keydown",w=>{w.key==="Escape"&&(w.preventDefault(),Y())}),f.addEventListener("submit",w=>{w.preventDefault(),ee()});let O=()=>{window.setTimeout(N,0)};e.addEventListener("pointerup",O),e.addEventListener("keyup",O),e.addEventListener("wheel",()=>window.setTimeout(N,30),{passive:!0});let v={node:null,element:o,addControl:w=>{s.push(w)}};return xe=v,V(),(async()=>{let w=await jt(i);if(p)return;n=w;let k=y();l.startsWith("u:")&&!k.some(A=>A.key===l)&&(l="__custom"),V(),N()})(),{element:o,destroy:()=>{p=!0,xe===v&&(xe=null),e.removeEventListener("pointerup",O),e.removeEventListener("keyup",O)}}}function wt(e){ce("pp-wgk-base",ve);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let d of["tl","tr","bl","br"]){let o=document.createElement("span");o.className=`pp-wgk-screw pp-wgk-screw--${d}`,a.appendChild(o)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let d=document.createElement("span");d.className="pp-wgk-kicker",d.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(d)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let d=Le(e.subtitle);d.className="pp-wgk-subtitle",r.appendChild(d)}let l=Jt(a,r,e);a.appendChild(r);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:p,presetBar:l.element}}function xt(e=2,a={}){ce("pp-wgk-base",ve);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function He(e){ce("pp-wgk-base",ve);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var We=0;function Xt(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function Zt(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function kt(e,a,r,i={}){ce("pp-wgk-base",ve),We+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${We}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||ue,s=i.size||70,l=i.cap||"obsidian",p=i.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":dt),c=t.label||t.id,d=document.createElement("div");if(d.className="pp-wgk-knob",d.style.setProperty("--wgk-knob-size",`${s}px`),d.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let M=Le(c.toUpperCase());M.className="pp-wgk-knob-label",M.title=c,d.appendChild(M)}let o=document.createElement("div");o.className="pp-wgk-knob-stage",o.tabIndex=0,o.setAttribute("role","slider"),o.setAttribute("aria-label",c);let g=ne(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),h=Gt(l,n,p,We,g);o.appendChild(h),d.appendChild(o);let m=null;i.showValue!==!1&&(m=Le(""),m.className="pp-wgk-knob-value",d.appendChild(m));let b=h.querySelector(".pp-wgk-knob-arc"),S=h.querySelector(".pp-wgk-knob-arc-glow"),f=h.querySelector(".pp-wgk-knob-pointer"),x=document.createElement("span");x.className="pp-wgk-knob-aura",x.setAttribute("aria-hidden","true"),o.insertBefore(x,h),e&&sa(e,d,o,S,b,n);let E=Number(t.minValue),P=Number(t.maxValue),y=Number(t.defaultValue),_=Ve(t,ne(t,Number.isFinite(r)?r:y)),L=()=>{let M=ne(t,_),u=-135+M*270;if(b&&S)if(M>.004){let z=ut(50,50,41.5,-135,u);b.setAttribute("d",z),S.setAttribute("d",z),b.style.opacity="1",S.style.opacity="0.7"}else b.setAttribute("d",""),S.setAttribute("d","");f&&f.setAttribute("transform",`rotate(${u.toFixed(2)} 50 50)`),m&&(m.textContent=tt(t,_)),o.setAttribute("aria-valuemin",String(E)),o.setAttribute("aria-valuemax",String(P)),o.setAttribute("aria-valuenow",String(_)),o.setAttribute("aria-valuetext",tt(t,_))},I=(M,u=!1)=>{if(!Number.isFinite(M))return;let z=Ve(t,ne(t,M));if(!u&&Math.abs(z-_)<1e-12){L();return}_=z,L(),u&&(i.onInput?i.onInput(_):ct(e,t.id,_),Zt(d,t.id,_))},D=(M,u=!1)=>I(Ve(t,H(M)),u),V=null;o.addEventListener("pointerdown",M=>{if(!(M.button!==void 0&&M.button!==0)){V={pointerId:M.pointerId,startY:M.clientY,startNorm:ne(t,_)};try{o.setPointerCapture(M.pointerId)}catch{}o.style.cursor="grabbing",o.focus({preventScroll:!0}),M.preventDefault()}}),o.addEventListener("pointermove",M=>{if(!V||V.pointerId!==M.pointerId)return;let u=M.shiftKey?480:150;D(V.startNorm+(V.startY-M.clientY)/u,!0)});let N=M=>{!V||M&&V.pointerId!==M.pointerId||(V=null,o.style.cursor="ns-resize")};return o.addEventListener("pointerup",N),o.addEventListener("pointercancel",N),o.addEventListener("lostpointercapture",N),o.addEventListener("wheel",M=>{M.preventDefault();let u=ne(t,_),z=(M.deltaY<0?1:-1)*(M.shiftKey?.008:.025);D(u+z,!0)},{passive:!1}),o.addEventListener("dblclick",()=>I(y,!0)),o.addEventListener("keydown",M=>{let u=ne(t,_);if(M.key==="ArrowUp"||M.key==="ArrowRight")u+=M.shiftKey?.1:.02;else if(M.key==="ArrowDown"||M.key==="ArrowLeft")u-=M.shiftKey?.1:.02;else if(M.key==="PageUp")u+=.1;else if(M.key==="PageDown")u-=.1;else if(M.key==="Home")u=0;else if(M.key==="End")u=1;else return;M.preventDefault(),D(u,!0)}),e&&ft(e,{paramId:t.id,getValue:()=>_,apply:M=>I(M,!0),defaultValue:y}),Xt(d,t.id,M=>I(M,!1)),L(),{el:d,info:t,getValue:()=>_,setValue:I,setFromCode:M=>{Number.isFinite(M)&&(_=Ve(t,ne(t,M)),L())}}}function Ge(e,a,r={}){ce("pp-wgk-base",ve);let i=r.accent||ue,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let s=[],l=K(Math.round(a),0,Math.max(0,e.length-1)),p=K(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),c=()=>{s.forEach((o,g)=>{let h=g===l;o.setAttribute("aria-pressed",String(h)),o.style.borderColor=h?i:"",o.style.background=h?r.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",o.style.color=h?r.variant==="push"?"":"#ffffff":"",o.style.boxShadow=h&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((o,g)=>{let h=document.createElement("button");h.type="button",h.className="pp-wgk-btn",h.title=o,h.setAttribute("aria-label",o);let m=Le(o);m.style.display="block",m.style.overflow="hidden",m.style.textOverflow="ellipsis",m.style.whiteSpace="nowrap",h.appendChild(m),h.addEventListener("click",()=>{l!==g&&(l=g,c(),r.onChange&&r.onChange(l))}),s.push(h),t.appendChild(h)});let d=(o,g=!1)=>{let h=K(Math.round(o),0,Math.max(0,e.length-1));if(h===l){c();return}l=h,c(),g&&r.onChange&&r.onChange(l)};if(r.node&&r.paramId){let o=r.paramId;ft(r.node,{paramId:o,getValue:()=>l,apply:g=>{let h=K(Math.round(g),0,Math.max(0,e.length-1));d(h,!0),ct(r.node,o,h)},defaultValue:p})}return c(),{el:t,getIndex:()=>l,setIndex:d}}var pe=32,J=64,it=new WeakMap;function ea(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function st(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?K(i,a,r):a}function ot(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(pe),wave:new Float32Array(J),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function ta(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function aa(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of s){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of l){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=st(t),e.meterPeak=st(n)}function ra(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?K((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,ta(e),aa(e,a);let t=0,n=0,s=0,l=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let f=e.timeFloat,x=0,E=0;for(let y=0;y<f.length;y++){let _=f[y];x+=_*_;let L=_<0?-_:_;L>E&&(E=L)}t=Math.sqrt(x/Math.max(1,f.length)),n=E;let P=Math.max(1,Math.floor(f.length/J));for(let y=0;y<J;y++)r.wave[y]=K(f[Math.min(f.length-1,y*P)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let f=e.timeBytes,x=0,E=0;for(let y=0;y<f.length;y++){let _=(f[y]-128)/128;x+=_*_;let L=_<0?-_:_;L>E&&(E=L)}t=Math.sqrt(x/Math.max(1,f.length)),n=E;let P=Math.max(1,Math.floor(f.length/J));for(let y=0;y<J;y++)r.wave[y]=K(((f[Math.min(f.length-1,y*P)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let f=e.freq.length,x=Math.max(2,Math.floor(f*.06)),E=Math.max(x+1,Math.floor(f*.28)),P=Math.max(E+1,Math.floor(f*.82)),y=(_,L)=>{let I=0,D=Math.min(f,L);for(let V=_;V<D;V++)I+=e.freq[V];return D>_?I/(D-_)/255:0};s=y(1,x),l=y(x,E),p=y(E,P);for(let _=0;_<pe;_++){let L=_/pe,I=(_+1)/pe,D=Math.max(1,Math.floor(1+Math.pow(L,1.8)*(f-2))),V=Math.max(D+1,Math.floor(1+Math.pow(I,1.8)*(f-2))),N=0;for(let M=D;M<Math.min(f,V);M++)N=Math.max(N,e.freq[M]);r.spectrum[_]=Math.pow(N/255,.82)}}}catch{}let d=H(Math.max(t*2.8,e.meterLevel));n=H(Math.max(n*1.35,e.meterPeak,d*.82));let o=d>.014||n>.03;if(!c)for(let f=0;f<pe;f++){let x=o?n*Math.pow(1-f/pe,.8)*(.55+.45*Math.sin(a*.004+f*.7)):0;r.spectrum[f]+=(Math.max(0,x)-r.spectrum[f])*.25}let g=K(i*28,.05,.7),h=K(i*6.5,.02,.25);r.level+=(d-r.level)*(d>r.level?g:h),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(H(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(H(l*1.2)-r.mid)*(l>r.mid?.45:.16),r.high+=(H(p*1.35)-r.high)*(p>r.high?.45:.16),r.active=o,r.time=a/1e3,e.slowLevel+=(d-e.slowLevel)*(d>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let b=H(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));r.transient=b,b>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,b*1.15)),e.springVel+=b*6.5),e.kick*=Math.exp(-i*4.8);let S=o?r.level*.55+r.peak*.65:0;return e.springVel+=(S-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=H(Math.max(e.kick,e.spring*.55)),r}function na(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=ot(e);return r.triedAnalyser=!0,r}let a=it.get(e);return a||(a=ot(e),it.set(e,a)),a}function lt(e){let a=na(e);return ra(a,ea())}var we=[],ia=new WeakMap,pt=new WeakMap,ze=new WeakMap,ke=0,Be=0;function sa(e,a,r,i,t,n){we.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),da()}function oa(e){let a=(e||ue).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function De(e,a){let[r,i,t]=oa(e);return`rgba(${r},${i},${t},${H(a).toFixed(3)})`}function la(e,a){if(!e||pt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(J),new Float32Array(J),new Float32Array(J)],deadFrames:0};a.overlayList.push(n),pt.set(e,n)}function pa(e,a,r,i){let t=ze.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},ze.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>la(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function ca(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,l=t.height;n.clearRect(0,0,s,l);let p=r/1e3,c=a.level,d=a.peak,o=Math.min(1.4,a.spring),g=H(c*.62+o*.48+d*.18),h=ue;e.trails.pop();let m=new Float32Array(J);for(let y=0;y<J;y++){let _=a.wave[y]||0,L=Math.sin(p*2.2+y*.36)*.14+Math.sin(p*3.7+y*.91)*.05;m[y]=_*(.35+d*.9+o*.35)+L*(a.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let b=l*.58,S=l*(.04+Math.min(.14,g*.1+d*.055));for(let y=e.trails.length-1;y>=0;y--){let _=e.trails[y],L=(.1+g*.32)*(1-y*.3);n.beginPath();for(let I=0;I<J;I++){let D=I/(J-1)*s,V=b+_[I]*S;I===0?n.moveTo(D,V):n.lineTo(D,V)}n.strokeStyle=De(h,L),n.lineWidth=Math.max(.7,(.8+g*1.35)*(1-y*.2)*(s/480)),n.lineJoin="round",n.shadowColor=h,n.shadowBlur=4+d*8+o*5,n.stroke()}let f=pe,x=Math.max(1,s*.0035),E=Math.max(1.2,(s-x*(f-1))/f-x),P=l*(.06+Math.min(.2,g*.15+o*.06));for(let y=0;y<f;y++){let _=a.spectrum[y]||0;!a.active&&_<.01&&(_=.05+.05*Math.max(0,Math.sin(p*2.4+y*.55)));let L=Math.pow(H(_),.85)*(.35+g*.75),I=Math.max(1,L*P),D=y*(E+x),V=n.createLinearGradient(0,l,0,l-I);V.addColorStop(0,De(ue,.08+g*.18)),V.addColorStop(.65,De(Ie,.2+g*.3)),V.addColorStop(1,`rgba(74,222,128,${(.16+g*.42).toFixed(3)})`),n.fillStyle=V,n.shadowColor=h,n.shadowBlur=2+d*5,n.fillRect(D,l-I,E,I)}n.restore()}function Oe(e){ke=0;let a=!1;for(let r=we.length-1;r>=0;r--){let i=we[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&we.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&pa(t,i.node,i.accent,e);let n=lt(i.node),s=H(n.level*.52+n.peak*.42+n.kick*.55),l=K(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",l.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=K(.28+n.level*.32+l*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${i.accent})`:"")}we.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=ze.get(i);if(!t)return;let n=lt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,ca(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let l=ia.get(s);if(!l)continue;let p=Number(s.dataset.ppSet||"0");e-p>160&&l.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",H(n.level*.5+n.kick*.7).toFixed(3))}}),a?(Be=0,ke=requestAnimationFrame(Oe)):(Be+=1,Be<40&&(ke=requestAnimationFrame(Oe)))}function da(){typeof requestAnimationFrame=="function"&&(ke||(Be=0,ke=requestAnimationFrame(Oe)))}var Ue="#38bdf8",vt={identifier:"com.riffbox.wam.time-melt",name:"PocketProd TimeMelt",vendor:"PocketProd.",description:"Half-time effect with a 0.5x circular ring-buffer loop, 1/16 to 2-bar sync windows, Smooth/Fade crossfade, Low/High band split and Mix.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","half time","halftime","time","loop","pitch","cableguys","creative"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},ua=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=Math.PI,s=[.25,.5,1,2,4,8],l=(c,d,o)=>c<d?d:c>o?o:c;class p extends i{constructor(d){super(d),this._blocks=0}_generateWamParameterInfo(){return{window:new t("window",{type:"choice",label:"Loop Window",defaultValue:3,minValue:0,maxValue:5,choices:["1/16","1/8","1/4","1/2","1 Bar","2 Bars"]}),tempo:new t("tempo",{type:"float",label:"Tempo (Sync)",defaultValue:120,minValue:70,maxValue:180,exponent:.4,units:"BPM"}),smooth:new t("smooth",{type:"float",label:"Smooth / Fade",defaultValue:.45,minValue:0,maxValue:1,units:""}),band:new t("band",{type:"choice",label:"Band Split",defaultValue:0,minValue:0,maxValue:1,choices:["Low","High"]}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:1,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let d=a.sampleRate||48e3;this._sr=d;let o=Math.ceil(d*14.2)+32;this._size=o,this._ringL=new Float32Array(o),this._ringR=new Float32Array(o),this._write=0,this._phase=0,this._L=Math.max(64,d*2*(60/120)),this._ic1L=0,this._ic2L=0,this._ic1R=0,this._ic2R=0,this._blocks=0,this._meter={phase:0,windowSec:1,band:0,mix:1}}_process(d,o,g,h){let m=g[0],b=h[0];if(!b||b.length===0)return;let S=this._sr||a.sampleRate||48e3,f=this._parameterInterpolators,x=R=>f[R].values[d],E=l(x("tempo"),70,180),P=l(Math.round(x("window")),0,s.length-1),y=s[P],_=Math.round(x("band"))<1,L=l(x("smooth"),0,1),I=Math.max(64,S*(60/E)*y),D=Math.max(1,o-d),V=1-Math.exp(-D/(.12*S)),N=this._L;(!Number.isFinite(N)||N<64)&&(N=I),N+=(I-N)*V;let M=!!(m&&m.length>0),u=M?m.length:0,z=Math.min(2,b.length),ie=b[0],Q=z>1?b[1]:null,Y=this._ringL,ae=this._ringR,ee=this._size,O=this._write,v=this._phase,w=Math.tan(n*700/S),A=1/(1+w*(w+1.4142)),B=w*A,T=w*B,F=this._ic1L,j=this._ic2L,W=this._ic1R,se=this._ic2R,U=(R,re)=>{let X=re%ee;X<0&&(X+=ee);let G=X|0,oe=X-G,Z=G+1>=ee?0:G+1,$=R[G],q=R[Z];return $+(q-$)*oe};for(let R=d;R<o;R++){let re=M?m[0][R]:0,X=M&&u>1?m[1][R]:re,G=Number.isFinite(re)?re:0,oe=Number.isFinite(X)?X:0,Z=G-j,$=A*F+B*Z,q=j+B*F+T*Z;F=2*$-F,j=2*q-j;let ge=q,ye=G-ge;Z=oe-se,$=A*W+B*Z,q=se+B*W+T*Z,W=2*$-W,se=2*q-se;let me=q,le=oe-me,_e=_?ge:ye,Ee=_?me:le;Y[O]=_e,ae[O]=Ee,O++,O>=ee&&(O=0);let he=v*N,je=O-1-N-.5*he,Ke=O-1-1.5*N-.5*he,yt=U(Y,je),_t=U(ae,je),Et=U(Y,Ke),Mt=U(ae,Ke),Me=l(f.smooth?f.smooth.values[R]:L,0,1),Se=l(f.mix?f.mix.values[R]:x("mix"),0,1),Qe=(1-Me)*v+Me*Math.sin(v*n*.5),Ye=(1-Me)*(1-v)+Me*Math.cos(v*n*.5),St=yt*Qe+Et*Ye,Pt=_t*Qe+Mt*Ye,At=St+(_?ye:ge),Vt=Pt+(_?le:me),be=G*(1-Se)+At*Se,fe=oe*(1-Se)+Vt*Se;Number.isFinite(be)||(be=0),Number.isFinite(fe)||(fe=0),be=Math.tanh(be*1.02)/1.02,fe=Math.tanh(fe*1.02)/1.02,ie[R]=be,Q&&(Q[R]=fe),v+=1/N,v>=1?v-=1:v<0&&(v=0)}if(this._L=N,this._write=O,this._phase=v,this._ic1L=F,this._ic2L=j,this._ic1R=W,this._ic2R=se,this._meter.phase=v,this._meter.windowSec=N/S,this._meter.band=_?0:1,this._meter.mix=l(f.mix?f.mix.values[o-1]:x("mix"),0,1),this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{phase:this._meter.phase,windowSec:this._meter.windowSec,band:this._meter.band,mix:this._meter.mix}})}catch{}}}}if(!r.PocketProdTimeMeltProcessor){r.PocketProdTimeMeltProcessor=p;try{a.registerProcessor(e,p)}catch(c){console.warn(c)}}return p},Re=class extends et{static async addModules(a,r){await super.addModules(a,r),await te(a.audioWorklet,ua,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={phase:0,windowSec:1,band:0,mix:1},this.port.addEventListener("message",r=>{let i=r.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}};var qe=class extends Je{constructor(a,r){super(a,r),Object.assign(this._descriptor,vt)}async createAudioNode(){await Re.addModules(this.audioContext,this.moduleId);let a=new Re(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},i={};try{let[v,C]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=v||{},i=C||{}}catch(v){console.warn("TimeMelt GUI could not read parameters",v)}let t=new Map;for(let v of Object.values(r)){if(!v||typeof v!="object")continue;let C=typeof v.id=="string"&&v.id?v.id:"";C&&t.set(C,{...v,id:C})}let n=v=>{let C=i[v]?.value;return Number.isFinite(C)?C:t.get(v)?.defaultValue??0},s=(v,C)=>{t.get(v)&&Promise.resolve(a.setParameterValues({[v]:{id:v,value:C,normalized:!1}})).catch(()=>{})},l=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0)),p=["1/16","1/8","1/4","1/2","1 Bar","2 Bars"],c=[.25,.5,1,2,4,8],d=Math.max(0,Math.min(5,Math.round(n("window")))),o=Math.max(0,Math.min(1,Math.round(n("band")))),g=wt({title:"TimeMelt",subtitle:"0.5\xD7 LOOP WINDOW",tagline:"Sleek loop-window visualizer. Watch the half-speed playhead sweep across the frozen buffer.",accent:Ue,variant:"black",screws:!0,presetId:vt.identifier,presets:[{name:"1/2 Speed Trap Melody",values:{window:4,tempo:120,smooth:.35,band:1,mix:1}},{name:"Classic Half-Time",values:{window:3,tempo:120,smooth:.45,band:1,mix:1}},{name:"Quick Stutter",values:{window:0,tempo:120,smooth:.25,band:0,mix:.85}},{name:"Tape Echo Loop",values:{window:2,tempo:120,smooth:.6,band:0,mix:.75}},{name:"High Band Drift",values:{window:4,tempo:110,smooth:.55,band:1,mix:.9}},{name:"Frozen Wash",values:{window:5,tempo:100,smooth:.8,band:0,mix:1}},{name:"Half-Time Drums",values:{window:3,tempo:120,smooth:.3,band:0,mix:.92}},{name:"Slow Jam",values:{window:5,tempo:82,smooth:.7,band:0,mix:1}}]}),h=g.root,m=g.body;h.style.background="radial-gradient(120% 90% at 82% 0%, rgba(251,191,36,0.1), transparent 52%), radial-gradient(100% 80% at 10% 0%, rgba(56,189,248,0.18), transparent 58%), linear-gradient(160deg, #071019 0%, #03080d 52%, #07111a 100%)",ce("pp-tm-style",`.pp-tm-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(56,189,248,0.26);background:#040c14;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(0,0,0,0.42);}
.pp-tm-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(56,189,248,0.2);background:rgba(2,10,18,0.6);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-tm-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#e0f2fe;letter-spacing:0.04em;}
.pp-tm-tag{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#fbbf24;letter-spacing:0.08em;}`);let b=document.createElement("div");b.className="pp-tm-readout";let S=document.createElement("span");S.className="pp-tm-main";let f=document.createElement("span");f.className="pp-tm-tag",b.append(S,f),m.appendChild(b);let x=document.createElement("canvas");x.width=480,x.height=200,x.className="pp-tm-canvas",x.setAttribute("aria-label","TimeMelt half-speed loop-window visualizer"),m.appendChild(x),m.appendChild(He("Loop Window"));let E=Ge(p,d,{accent:Ue,variant:"key",columns:3,ariaLabel:"Loop window length",node:a,paramId:"window",defaultIndex:Math.round(t.get("window")?.defaultValue??3),onChange:v=>{d=v,s("window",v),N()}});m.appendChild(E.el);let P=Ge(["Low","High"],o,{accent:"#fbbf24",variant:"pill",columns:2,ariaLabel:"Band split",node:a,paramId:"band",defaultIndex:Math.round(t.get("band")?.defaultValue??0),onChange:v=>{o=v,s("band",v),N()}});m.appendChild(P.el),t.get("tempo")&&(t.get("tempo").format=v=>`${Math.round(v)} BPM`),t.get("smooth")&&(t.get("smooth").format=v=>`${Math.round(v*100)}%`),t.get("mix")&&(t.get("mix").format=v=>`${Math.round(v*100)}%`),m.appendChild(He("Sync & Blend"));let y=xt(3,{gap:"6px 8px",narrowCols:3}),_=new Map,L=[],I=(v,C)=>{let w=t.get(v);if(!w)return;let k=kt(a,w,n(v),{accent:C,size:58,cap:"obsidian"});_.set(v,k),L.push({id:v,knob:k}),y.appendChild(k.el)};I("tempo",Ue),I("smooth","#fbbf24"),I("mix","#f2ede2"),m.appendChild(y);let D=(v,C)=>{let w=_.get(v);return w&&Number.isFinite(w.getValue())?w.getValue():n(v)||C},V=()=>60/Math.max(70,Math.min(180,D("tempo",120)))*(c[d]||1),N=()=>{let v=V();S.textContent=`WINDOW ${p[d]} \xB7 ${v.toFixed(2)} s \xB7 ${Math.round(D("tempo",120))} BPM`,f.textContent=`${o===0?"LOW BAND":"HIGH BAND"} \xB7 0.5\xD7`};N();let M=v=>{let C=v&&v.detail&&v.detail.data;if(!C||!C.id)return;let w=t.get(C.id);if(!w)return;let k=Number(C.value);if(Number.isFinite(k)){C.normalized&&(k=w.minValue+k*(w.maxValue-w.minValue));for(let A of L)A.id===C.id&&A.knob.setFromCode(k);C.id==="window"?(d=Math.max(0,Math.min(5,Math.round(k))),E.setIndex(d)):C.id==="band"&&(o=Math.max(0,Math.min(1,Math.round(k))),P.setIndex(o)),N()}};a.addEventListener("wam-automation",M);let u=x.getContext("2d"),z=0,ie=!0,Q=0,Y=0,ae=performance.now(),ee=(v,C)=>{let w=Math.sin(v*Math.PI*2*3+C*.6)*.44+Math.sin(v*Math.PI*2*7-C*.4)*.2+Math.sin(v*Math.PI*2*13+.7)*.08,k=.7+.3*Math.sin(v*Math.PI*2*1.5+C*.25);return w*k},O=v=>{if(!ie)return;let C=Math.min(.05,Math.max(.001,(v-ae)/1e3||.016));ae=v,Y+=C;let w=typeof a.getMeterState=="function"?a.getMeterState():{phase:0,windowSec:V(),band:o,mix:1},k=Math.max(.12,Number.isFinite(w.windowSec)&&w.windowSec>.03?w.windowSec:V());Q=(Q+C/(2*k))%1;let A=x.width,B=x.height;if(!u){z=requestAnimationFrame(O);return}u.clearRect(0,0,A,B);let T=u.createLinearGradient(0,0,0,B);T.addColorStop(0,"#081420"),T.addColorStop(.55,"#040c14"),T.addColorStop(1,"#06101a"),u.fillStyle=T,u.fillRect(0,0,A,B);let F=22,j=20,W=28,se=28,U=A-F-j,R=B-W-se,re=W+R/2;u.lineWidth=1,u.strokeStyle="rgba(56,189,248,0.08)";for(let $=0;$<=8;$++){let q=F+U*$/8;u.beginPath(),u.moveTo(q,W),u.lineTo(q,W+R),u.stroke()}for(let $=0;$<=4;$++){let q=W+R*$/4;u.strokeStyle=$===2?"rgba(56,189,248,0.18)":"rgba(56,189,248,0.07)",u.beginPath(),u.moveTo(F,q),u.lineTo(F+U,q),u.stroke()}u.fillStyle="rgba(7, 27, 43, 0.55)",u.fillRect(F,W,U,R),u.strokeStyle="rgba(56,189,248,0.28)",u.strokeRect(F+.5,W+.5,U-1,R-1);let X=($,q,ge,ye,me)=>{u.beginPath();for(let le=0;le<=150;le++){let _e=le/150,Ee=F+_e*U,he=re+ee((_e+$)%1,Y)*R*.38*me;le===0?u.moveTo(Ee,he):u.lineTo(Ee,he)}u.strokeStyle=ge,u.globalAlpha=q,u.lineWidth=ye,u.lineJoin="round",u.lineCap="round",u.stroke(),u.globalAlpha=1};X(Q*.5,.2,"#38bdf8",1.4,.72),X(0,.86,"#38bdf8",2.1,1);let G=F+Q*U;u.save(),u.beginPath(),u.rect(F,W,Math.max(0,G-F),R),u.clip(),u.fillStyle="rgba(251,191,36,0.08)",u.fillRect(F,W,U,R),X(0,.95,"#fbbf24",2.4,1),u.restore(),u.setLineDash([4,4]),u.strokeStyle="rgba(251,191,36,0.4)",u.lineWidth=1,u.beginPath(),u.moveTo(F+U,W),u.lineTo(F+U,W+R),u.stroke(),u.setLineDash([]),u.save(),u.strokeStyle="rgba(255,231,163,0.95)",u.lineWidth=1.8,u.shadowColor="rgba(251,191,36,0.85)",u.shadowBlur=10,u.beginPath(),u.moveTo(G,W),u.lineTo(G,W+R),u.stroke();let oe=re+ee(Q,Y)*R*.38;u.beginPath(),u.arc(G,oe,4.2,0,Math.PI*2),u.fillStyle="#fff7e0",u.fill(),u.strokeStyle="#fbbf24",u.lineWidth=1.8,u.stroke(),u.beginPath(),u.moveTo(G-5,W-5),u.lineTo(G+5,W-5),u.lineTo(G,W+1),u.closePath(),u.fillStyle="#fbbf24",u.fill(),u.restore();let Z=F+Q*2%1*U;u.strokeStyle="rgba(56,189,248,0.35)",u.lineWidth=1,u.beginPath(),u.moveTo(Z,W+R-6),u.lineTo(Z,W+R),u.stroke(),u.font='700 9.5px "JetBrains Mono", ui-monospace, monospace',u.textBaseline="top",u.textAlign="left",u.fillStyle="#7dd3fc",u.fillText("LOOP WINDOW \xB7 0.5\xD7 HALF-SPEED",F,8),u.textAlign="right",u.fillStyle="#fbbf24",u.fillText(`${k.toFixed(2)} s \xB7 ${p[d]}`,A-j,8),u.textBaseline="bottom",u.textAlign="left",u.fillStyle="rgba(125,211,252,0.74)",u.fillText("PHASE",F,B-8),u.textAlign="right",u.fillStyle="rgba(253,224,71,0.85)",u.fillText(`${o===0?"LOW":"HIGH"} BAND \xB7 SWEEP ${Math.round(Q*100)}%`,A-j,B-8),z=requestAnimationFrame(O)};return z=requestAnimationFrame(O),h.disconnectGui=()=>{ie=!1,cancelAnimationFrame(z),a.removeEventListener("wam-automation",M)},h}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{qe as default};
