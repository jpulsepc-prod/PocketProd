var St=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Je=St,At=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let p=Math.min(this._availableWrite(n,s),t.length),c=Math.min(this._storageCapacity()-s,p),d=p-c;return this._copy(t,0,this.storage,s,c),this._copy(t,c,this.storage,0,d),Atomics.store(this.write_ptr,0,(s+p)%this._storageCapacity()),p}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let p=!Number.isInteger(t),c=Math.min(this._availableRead(n,s),p?t.length:t);if(p){let d=Math.min(this._storageCapacity()-n,c),g=c-d;this._copy(this.storage,n,t,0,d),this._copy(this.storage,0,t,d,g)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,p,c){for(let d=0;d<c;d++)s[p+d]=t[n+d]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},Xe=At,Ct=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,p=void 0){if(p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*p;return t.getStorageForCapacity(c,s)}constructor(t,n,s,p,c=void 0){if(!p.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=p,this._arrayElementSizeBytes=p.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=r.DefaultArrayCapacity:c=Math.max(c,r.DefaultArrayCapacity),this._arrayArray=new p(this._arrayLength),this._rb=new t(this._sab,p)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let p=!1;return this._rb.pop(t)===this._arrayLength&&(p=!0),p}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},Vt=Ct;var Ft=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let p=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(p,Uint8Array)}constructor(t,n,s,p=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,g)=>{let l=0;switch(d){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=l,this._encodeEventType[d]=g,this._decodeEventType[g]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,p===void 0?p=r.DefaultExtraBytesPerEvent:p=Math.max(p,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+p,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let p=0;return this._eventBytesView.setUint32(p,t),p+=4,this._eventBytesView.setUint8(p,this._encodeEventType[n]),p+=1,this._eventBytesView.setFloat64(p,Number.isFinite(s)?s:-1),p+=8,p}_encode(t){let n=0,{type:s,time:p}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,p);let{data:d}=t,g=this._encodeParameterId[d.id],{value:l,normalized:m}=d;this._eventBytesView.setUint16(n,g),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,p);let{data:d}=t,{currentBar:g,currentBarStarted:l,tempo:m,timeSigNumerator:v,timeSigDenominator:b,playing:u}=d;this._eventBytesView.setUint32(n,g),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,m),n+=8,this._eventBytesView.setUint8(n,v),n+=1,this._eventBytesView.setUint8(n,b),n+=1,this._eventBytesView.setUint8(n,u?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,p);let{data:d}=t,{bytes:g}=d,l=0;for(;l<3;)this._eventBytesView.setUint8(n,g[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:v}=t;c=new TextEncoder().encode(v.instanceId)}else{let{data:v}=t;c=v.bytes}let d=c.length,g=this._eventSizeBytes[s];n=this._writeHeader(g+d,s,p),this._eventBytesView.setUint32(n,d),n+=4;let l=n+d;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,d).set(c),n+=d}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let p=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(p in this._decodeParameterId))break;let g=this._decodeParameterId[p];return{type:n,time:s,data:{id:g,value:c,normalized:d}}}case"wam-transport":{let p=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let g=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let m=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:p,currentBarStarted:c,tempo:d,timeSigNumerator:g,timeSigDenominator:l,playing:m}}}case"wam-mpe":case"wam-midi":{let p=[0,0,0],c=0;for(;c<3;)p[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:s,data:{bytes:p}}}case"wam-osc":case"wam-sysex":case"wam-info":{let p=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(p);if(c.set(new Uint8Array(this._eventBytes,t,p)),t+=p,n==="wam-info"){let g={instanceId:new TextDecoder().decode(c)};return{type:n,time:s,data:g}}else return{type:n,time:s,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,p=0,c=0;for(;c<n;){let d=t[c],g=this._encode(d),l=g.byteLength,m=0;if(s>=l)l===0?p++:m=this._rb.push(g);else break;s-=m,c++}return c-p}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let p=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,p-4);s=this._rb.pop(c),n-=s;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},Ze=Ft,Lt=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},he=Lt,It=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},Bt=It,Nt=e=>{let a=globalThis,r=(c,d)=>d===0?c:c**1.5**-d,i=(c,d)=>d===0?c:c**1.5**d,t=(c,d,g,l=0)=>r(d===0&&g===1?c:(c-d)/(g-d)||0,l),n=(c,d,g,l=0)=>d===0&&g===1?i(c,l):i(c,l)*(g-d)+d,s=(c,d,g)=>c>=d&&c<=g;class p{constructor(d,g={}){let{type:l,label:m,defaultValue:v,minValue:b,maxValue:u,discreteStep:S,exponent:k,choices:E,units:x}=g;l===void 0&&(l="float"),m===void 0&&(m=""),v===void 0&&(v=0),E===void 0&&(E=[]),l==="boolean"||l==="choice"?(S=1,b=0,E.length?u=E.length-1:u=1):(b===void 0&&(b=0),u===void 0&&(u=1),S===void 0&&(S=0),k===void 0&&(k=0),x===void 0&&(x=""));let M=`Param config error | ${d}: `;if(b>=u)throw Error(M.concat("minValue must be less than maxValue"));if(!s(v,b,u))throw Error(M.concat("defaultValue out of range"));if(S%1||S<0)throw Error(M.concat("discreteStep must be a non-negative integer"));if(S>0&&(b%1||u%1||v%1))throw Error(M.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!E.length)throw Error(M.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=m,this.type=l,this.defaultValue=v,this.minValue=b,this.maxValue=u,this.discreteStep=S,this.exponent=k,this.choices=E,this.units=x}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return n(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(a.AudioWorkletProcessor){let c=a.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=p)}return p},Rt=Nt,Dt=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,p,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=s;this._discrete=!!d,this._N=this._discrete?0:p,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:p}=this.info,c=t._tableReferences[s];if(c){let d=c.indexOf(p);d!==-1&&c.splice(d,1),c.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let p=[this._N,s].join("_"),c=this._tableKey,{id:d}=this.info;if(p!==c){if(t._tables[p]){let g=t._tableReferences[p];g?g.push(d):t._tableReferences[p]=[d]}else{let g=Math.abs(s);g=Math.pow(3-g,g*(g+2));let l=g===1,m=this._N,v=new Float32Array(m+1);if(l)for(let b=0;b<=m;++b)v[b]=b/m;else for(let b=0;b<=m;++b)v[b]=(b/m)**g;t._tables[p]=v,t._tableReferences[p]=[d]}this._removeTableReference(c),this._skew=s,this._tableKey=p,this._table=t._tables[this._tableKey]}}setStartValue(s,p=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,p?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,p){if(this.done)return;let c=p-s,d=0,g=this._N-this._n;if(this._discrete||!g)d=c;else{if(g<c&&(d=Math.min(c-g,r),p-=d),p>s)if(this._inverted)for(let l=s;l<p;++l){let m=1-this._table[this._N-++this._n];this.values[l]=this._startValue+m*this._deltaValue}else for(let l=s;l<p;++l){let m=this._table[++this._n];this.values[l]=this._startValue+m*this._deltaValue}d>0&&(s=p,p+=d)}d>0&&(this.values.fill(this._endValue,s,p),this._filled+=d),this._currentValue=this.values[p-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Tt=Dt,zt=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:p,WamParameterInterpolator:c}=t;class d extends r{constructor(l){super();let{groupId:m,moduleId:v,instanceId:b,useSab:u}=l.processorOptions;if(!v)throw Error("must provide moduleId argument in processorOptions!");if(!b)throw Error("must provide instanceId argument in processorOptions!");this.groupId=m,this.moduleId=v,this.instanceId=b,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!u&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let m=0;for(;m<l.length;)this._eventQueue.push({id:0,event:l[m]}),m++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,m,v){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let b=this._getProcessingSlices(),u=0;for(;u<b.length;){let{range:S,events:k}=b[u],[E,x]=S,M=0;for(;M<k.length;)this._processEvent(k[M]),M++;this._interpolateParameterValues(E,x),this._process(E,x,l,m,v),u++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let m=this._parameterInfo[l];this._parameterState[l]=new p(this._parameterInfo[l]),this._parameterInterpolators[l]=new c(m,256)})}_configureSab(){let m=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(m),this._eventReader.setParameterIds(m)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:m}})}async _onMessage(l){if(l.data.request){let{id:m,request:v,content:b}=l.data,u={id:m,response:v},S=v.split("/"),k=S[0],E=S[1];if(u.content="error",k==="get")if(E==="parameterInfo"){let{parameterIds:x}=b;x.length||(x=Object.keys(this._parameterInfo));let M={},f=0;for(;f<x.length;){let y=x[f];M[y]=this._parameterInfo[y],f++}u.content=M}else if(E==="parameterValues"){let{normalized:x,parameterIds:M}=b;u.content=this._getParameterValues(x,M)}else E==="state"?u.content=this._getState():E==="compensationDelay"&&(u.content=this.getCompensationDelay());else if(k==="set"){if(E==="parameterValues"){let{parameterValues:x}=b;this._setParameterValues(x,!0),delete u.content}else if(E==="state"){let{state:x}=b;this._setState(x),delete u.content}}else if(k==="add"){if(E==="event"){let{event:x}=b;this._eventQueue.push({id:m,event:x}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(k==="remove"){if(E==="events"){let x=this._eventQueue.map(M=>M.id);this.clearEvents(),u.content=x}}else if(k==="connect"){if(E==="events"){let{wamInstanceId:x,output:M}=b;this._connectEvents(x,M),delete u.content}}else if(k==="disconnect"){if(E==="events"){let{wamInstanceId:x,output:M}=b;this._disconnectEvents(x,M),delete u.content}}else if(k==="initialize"){if(E==="processor")this._initialize(),this._initialized=!0,delete u.content;else if(E==="eventSab"){let{mainToAudioEventSab:x,audioToMainEventSab:M}=b;this._audioToMainEventSab=M,this._mainToAudioEventSab=x;let f=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,f),this._eventReader=new s(n,this._mainToAudioEventSab,f),this._eventSabReady=!0,delete u.content}}this.port.postMessage(u)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,m){let v={};(!m||!m.length)&&(m=Object.keys(this._parameterState));let b=0;for(;b<m.length;){let u=m[b],S=this._parameterState[u];v[u]={id:u,value:l?S.normalizedValue:S.value,normalized:l},b++}return v}_setParameterValues(l,m){let v=Object.keys(l),b=0;for(;b<v.length;)this._setParameterValue(l[v[b]],m),b++}_setParameterValue(l,m){let{id:v,value:b,normalized:u}=l,S=this._parameterState[v];if(!S)return;u?S.normalizedValue=b:S.value=b;let k=this._parameterInterpolators[v];m?k.setEndValue(S.value):k.setStartValue(S.value)}_interpolateParameterValues(l,m){let v=Object.keys(this._parameterInterpolators),b=0;for(;b<v.length;)this._parameterInterpolators[v[b]].process(l,m),b++}_connectEvents(l,m){i.connectEvents(this.groupId,this.instanceId,l,m)}_disconnectEvents(l,m){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,m)}_getProcessingSlices(){let l="add/event",{currentTime:m,sampleRate:v}=a,b={};this._eventQueueRequiresSort&&(this._eventQueue.sort((x,M)=>x.event.time-M.event.time),this._eventQueueRequiresSort=!1);let u=0;for(;u<this._eventQueue.length;){let{id:x,event:M}=this._eventQueue[u],f=M.time-m,y=f>0?Math.round(f*v):0;if(y<this._samplesPerQuantum)b[y]?b[y].push(M):b[y]=[M],x?this.port.postMessage({id:x,response:l}):this._eventSabReady?this._eventWriter.write(M):this.port.postMessage({event:M}),this._eventQueue.shift(),u=-1;else break;u++}let S=[],k=Object.keys(b);k[0]!=="0"&&(k.unshift("0"),b[0]=[]);let E=k.length-1;for(u=0;u<k.length;){let x=k[u],M=parseInt(x),f=u<E?parseInt(k[u+1]):this._samplesPerQuantum;S.push({range:[M,f],events:b[x]}),u++}return S}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,m,v,b,u){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},Wt=zt,Fe=Xe(),Le=Ze(),et=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await he(r,Xe,a),await he(r,Ze,a),await he(r,Vt,a),await he(r,Bt,a),await he(r,Rt,a),await he(r,Tt,a),await he(r,Wt,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((p,c)=>{this._pendingResponses[n]=p,this._pendingEvents[n]=()=>{s||c()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(p=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(p=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,p=this._pendingResponses[n];p&&(delete this._pendingResponses[n],p(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=Le.getStorageForEventCapacity(Fe,n),this._audioToMainEventSab=Le.getStorageForEventCapacity(Fe,n),this._eventWriter=new Le(Fe,this._mainToAudioEventSab,s),this._eventReader=new Le(Fe,this._audioToMainEventSab,s);let p="initialize/eventSab",c=this._generateMessageId();new Promise((d,g)=>{this._pendingResponses[c]=d,this.port.postMessage({id:c,request:p,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var J=e=>Math.max(0,Math.min(1,e)),me=(e,a,r)=>e<a?a:e>r?r:e;function _e(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function we(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=p=>r===0?p:Math.pow(p,Math.pow(1.5,-r));if(i===0&&t===1)return J(n(a));let s=(a-i)/(t-i||1);return J(n(Number.isFinite(s)?s:0))}function Ie(e,a){let r=J(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=g=>i===0?g:Math.pow(g,Math.pow(1.5,i)),p=t===0&&n===1?s(r):s(r)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=p;return c>0&&(d=t+Math.round((p-t)/c)*c),me(d,t,n)}function tt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-c)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let p=a.toFixed(s);return p.includes(".")&&(p=p.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${p} ${e.units}`:p}function $t(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Ge(e){let a=document.createElement("span");return a.textContent=e,a}var ze=`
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
`,at={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Se="#FF8800",ct="#FFB259",Re="#4ADE80";function ye(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function dt(e,a,r,i,t){let n=ye(e,a,r,i),s=ye(e,a,r,t),p=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${p} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Ot(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=at[e]||at.obsidian,p=-135+J(t)*270,c=ye(50,50,39.6,p),d=ye(50,50,45.2,p),g=[];for(let l=0;l<=12;l++){let m=-135+270*l/12,v=l%2===0,b=ye(50,50,v?45.5:46.2,m),u=ye(50,50,v?49:48.2,m);g.push(`<line x1="${b.x.toFixed(2)}" y1="${b.y.toFixed(2)}" x2="${u.x.toFixed(2)}" y2="${u.y.toFixed(2)}" stroke="rgba(210,218,224,${v?.7:.36})" stroke-width="${v?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${Se}"/>
        <stop offset="62%" stop-color="${ct}"/>
        <stop offset="100%" stop-color="${Re}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${g.join("")}</g>
    <path d="${dt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${Re}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Re}"/>
    </g>
  `,n}var Ht="riffbox-studio",Gt=3,Te="kv",Be=null;function ut(){return Be||(Be=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(Ht,Gt);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),Be)}function je(e){return`pluginUserPresets:${e}`}function gt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function ht(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let p=typeof n.id=="string"&&n.id?n.id:`p${i}`,c=p,d=1;for(;r.has(c);)d+=1,c=`${p}-${d}`;r.add(c);let g=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:c,name:s,createdAt:g,values:gt(n.values)})}return a}function mt(e){return`riffbox:${je(e)}`}function $e(e){try{let a=window.localStorage.getItem(mt(e));return a?ht(JSON.parse(a)):[]}catch{return[]}}function Ne(e,a){try{return window.localStorage.setItem(mt(e),JSON.stringify(a)),!0}catch{return!1}}async function Ut(e){let a=await ut();return a?new Promise(r=>{try{let i=a.transaction(Te,"readonly").objectStore(Te).get(je(e));i.onsuccess=()=>r(ht(i.result)),i.onerror=()=>r($e(e))}catch{r($e(e))}}):$e(e)}async function qt(e,a){let r=await ut();return r?new Promise(i=>{try{let t=r.transaction(Te,"readwrite");t.objectStore(Te).put(JSON.parse(JSON.stringify(a)),je(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Ne(e,a)),t.onabort=()=>i(Ne(e,a))}catch{i(Ne(e,a))}}):Ne(e,a)}var rt=new WeakMap,Me=null,nt=0;function jt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Me;return a&&!a.node?(a.node=e,rt.set(e,a),Me=null,a):rt.get(e)??null}function Kt(e,a){if(!e)return;let r=jt(e);r&&r.addControl(a)}function Qt(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:gt(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function Yt(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Qt(r.presets),n=[],s=[],p="__custom",c=!1,d=!1,g="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let m=document.createElement("button");m.type="button",m.className="pp-wgk-preset-arrow pp-wgk-preset-prev",m.textContent="\u25C0",m.title="Previous preset",m.setAttribute("aria-label","Previous preset");let v=document.createElement("button");v.type="button",v.className="pp-wgk-preset-arrow pp-wgk-preset-next",v.textContent="\u25B6",v.title="Next preset",v.setAttribute("aria-label","Next preset");let b=document.createElement("span");b.className="pp-wgk-preset-pick";let u=document.createElement("select");u.className="pp-wgk-preset-select",u.setAttribute("aria-label","Preset"),u.title="Choose a factory or user preset",b.appendChild(u);let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-save",S.textContent="+ Save",S.title="Save the current knob positions as a custom preset",S.setAttribute("aria-label","Save current settings as a custom preset"),l.append(m,b,v,S);let k=document.createElement("form");k.className="pp-wgk-preset-form",k.hidden=!0;let E=document.createElement("input");E.type="text",E.className="pp-wgk-preset-input",E.maxLength=32,E.placeholder="Preset name",E.setAttribute("aria-label","New preset name"),E.autocomplete="off",E.spellcheck=!1;let x=document.createElement("button");x.type="submit",x.className="pp-wgk-preset-confirm",x.textContent="Save";let M=document.createElement("button");M.type="button",M.className="pp-wgk-preset-cancel",M.textContent="Cancel",k.append(E,x,M),a.append(l,k);let f=()=>[...t.map((h,w)=>({key:`f:${w}`,kind:"factory",name:h.name,values:h.values})),...n.map(h=>({key:`u:${h.id}`,kind:"user",name:h.name,values:h.values}))],y=()=>{let h=new Set,w=[];for(let A of s)h.has(A.paramId)||(h.add(A.paramId),w.push(A));return w},I=()=>{let h={};for(let w of y()){let A=w.getValue();Number.isFinite(A)&&(h[w.paramId]=A)}return h},C=(h,w)=>Object.prototype.hasOwnProperty.call(h,w.paramId)&&Number.isFinite(h[w.paramId])?h[w.paramId]:w.defaultValue,D=h=>{let w=y();if(w.length===0)return!1;for(let A of w){let R=A.getValue(),z=C(h.values,A);if(!Number.isFinite(R)||Math.abs(R-z)>Math.max(1e-4,Math.abs(z)*5e-4))return!1}return!0},V=()=>{let h=JSON.stringify([t.map(w=>w.name),n.map(w=>[w.id,w.name])]);if(h!==g){g=h,u.innerHTML="";let w=document.createElement("option");w.value="__custom",w.textContent="Custom",w.disabled=!0,u.appendChild(w);let A=document.createElement("optgroup");A.label="Factory Presets",t.forEach((z,q)=>{let j=document.createElement("option");j.value=`f:${q}`,j.textContent=z.name,A.appendChild(j)}),u.appendChild(A);let R=document.createElement("optgroup");if(R.label="User Saved Presets",n.length===0){let z=document.createElement("option");z.value="__none",z.textContent="No saved presets yet",z.disabled=!0,R.appendChild(z)}else n.forEach(z=>{let q=document.createElement("option");q.value=`u:${z.id}`,q.textContent=z.name,R.appendChild(q)});u.appendChild(R)}u.value=p,u.value!==p&&(u.value="__custom")},O=()=>{if(d||c)return;let w=f().find(A=>D(A));p=w?w.key:"__custom",V()},P=(h,w,A)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:h,presetKind:w,values:{...A}}}))}catch{}},T=h=>{d=!0;try{let w=new Map;for(let A of y())w.set(A.paramId,C(h.values,A));for(let A of s){let R=w.get(A.paramId);if(R!==void 0)try{A.apply(R)}catch{}}}finally{d=!1}p=h.key,V(),P(h.name,h.kind,I())},o=h=>{let w=f();if(w.length===0)return;let A=w.findIndex(q=>q.key===p),R=A<0?h>0?0:w.length-1:(A+h+w.length)%w.length;T(w[R]);let z=u.value;u.value=z};m.addEventListener("click",()=>o(-1)),v.addEventListener("click",()=>o(1)),u.addEventListener("change",()=>{let h=f().find(w=>w.key===u.value);h?T(h):V()});let pe="",ve=()=>{let h=f().find(A=>A.key===p),w=`My Preset ${n.length+1}`;h&&h.name.toLowerCase()!=="init"&&(w=`${h.name} Custom`),n.some(A=>A.name.toLowerCase()===w.toLowerCase())&&(w=`My Preset ${n.length+1}`),pe=w,E.value=w,k.hidden=!1,window.setTimeout(()=>{try{E.focus({preventScroll:!0}),E.select()}catch{}},0)},te=()=>{k.hidden=!0},ce=(h,w)=>{S.textContent=h,S.dataset.state=w?"saved":"error",window.setTimeout(()=>{c||(S.textContent="+ Save",delete S.dataset.state)},1300)},ie=async()=>{let h=E.value.trim().slice(0,32)||pe||`My Preset ${n.length+1}`,w=I(),A=n.find(q=>q.name.toLowerCase()===h.toLowerCase()),R="";if(A)A.values=w,A.createdAt=Date.now(),R=`u:${A.id}`;else{nt+=1;let q=`p${Date.now().toString(36)}${nt.toString(36)}`;n.push({id:q,name:h,values:w,createdAt:Date.now()}),R=`u:${q}`}let z=await qt(i,n);c||(te(),p=R,V(),ce(z?"Saved":"Save failed",z),P(h,"user",w))};S.addEventListener("click",()=>{if(!k.hidden){te();return}ve()}),M.addEventListener("click",()=>{te();try{S.focus({preventScroll:!0})}catch{}}),E.addEventListener("keydown",h=>{h.key==="Escape"&&(h.preventDefault(),te())}),k.addEventListener("submit",h=>{h.preventDefault(),ie()});let se=()=>{window.setTimeout(O,0)};e.addEventListener("pointerup",se),e.addEventListener("keyup",se),e.addEventListener("wheel",()=>window.setTimeout(O,30),{passive:!0});let be={node:null,element:l,addControl:h=>{s.push(h)}};return Me=be,V(),(async()=>{let h=await Ut(i);if(c)return;n=h;let w=f();p.startsWith("u:")&&!w.some(A=>A.key===p)&&(p="__custom"),V(),O()})(),{element:l,destroy:()=>{c=!0,Me===be&&(Me=null),e.removeEventListener("pointerup",se),e.removeEventListener("keyup",se)}}}function bt(e){_e("pp-wgk-base",ze);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let g of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${g}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let g=document.createElement("span");g.className="pp-wgk-kicker",g.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(g)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let g=Ge(e.subtitle);g.className="pp-wgk-subtitle",r.appendChild(g)}let p=Yt(a,r,e);a.appendChild(r);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,a.appendChild(c));let d=document.createElement("div");return d.className="pp-wgk-body",a.appendChild(d),{root:a,body:d,header:r,titleEl:t,taglineEl:c,presetBar:p.element}}function ft(e=2,a={}){_e("pp-wgk-base",ze);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function wt(e){_e("pp-wgk-base",ze);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var Oe=0;function Jt(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function Xt(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function Ke(e,a,r,i={}){_e("pp-wgk-base",ze),Oe+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Oe}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||Se,s=i.size||70,p=i.cap||"obsidian",c=i.pointerColor||(p==="aluminum"||p==="cream"?"#1b2028":ct),d=t.label||t.id,g=document.createElement("div");if(g.className="pp-wgk-knob",g.style.setProperty("--wgk-knob-size",`${s}px`),g.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let P=Ge(d.toUpperCase());P.className="pp-wgk-knob-label",P.title=d,g.appendChild(P)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",d);let m=we(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),v=Ot(p,n,c,Oe,m);l.appendChild(v),g.appendChild(l);let b=null;i.showValue!==!1&&(b=Ge(""),b.className="pp-wgk-knob-value",g.appendChild(b));let u=v.querySelector(".pp-wgk-knob-arc"),S=v.querySelector(".pp-wgk-knob-arc-glow"),k=v.querySelector(".pp-wgk-knob-pointer"),E=document.createElement("span");E.className="pp-wgk-knob-aura",E.setAttribute("aria-hidden","true"),l.insertBefore(E,v),e&&ia(e,g,l,S,u,n);let x=Number(t.minValue),M=Number(t.maxValue),f=Number(t.defaultValue),y=Ie(t,we(t,Number.isFinite(r)?r:f)),I=()=>{let P=we(t,y),T=-135+P*270;if(u&&S)if(P>.004){let o=dt(50,50,41.5,-135,T);u.setAttribute("d",o),S.setAttribute("d",o),u.style.opacity="1",S.style.opacity="0.7"}else u.setAttribute("d",""),S.setAttribute("d","");k&&k.setAttribute("transform",`rotate(${T.toFixed(2)} 50 50)`),b&&(b.textContent=tt(t,y)),l.setAttribute("aria-valuemin",String(x)),l.setAttribute("aria-valuemax",String(M)),l.setAttribute("aria-valuenow",String(y)),l.setAttribute("aria-valuetext",tt(t,y))},C=(P,T=!1)=>{if(!Number.isFinite(P))return;let o=Ie(t,we(t,P));if(!T&&Math.abs(o-y)<1e-12){I();return}y=o,I(),T&&(i.onInput?i.onInput(y):$t(e,t.id,y),Xt(g,t.id,y))},D=(P,T=!1)=>C(Ie(t,J(P)),T),V=null;l.addEventListener("pointerdown",P=>{if(!(P.button!==void 0&&P.button!==0)){V={pointerId:P.pointerId,startY:P.clientY,startNorm:we(t,y)};try{l.setPointerCapture(P.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),P.preventDefault()}}),l.addEventListener("pointermove",P=>{if(!V||V.pointerId!==P.pointerId)return;let T=P.shiftKey?480:150;D(V.startNorm+(V.startY-P.clientY)/T,!0)});let O=P=>{!V||P&&V.pointerId!==P.pointerId||(V=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",O),l.addEventListener("pointercancel",O),l.addEventListener("lostpointercapture",O),l.addEventListener("wheel",P=>{P.preventDefault();let T=we(t,y),o=(P.deltaY<0?1:-1)*(P.shiftKey?.008:.025);D(T+o,!0)},{passive:!1}),l.addEventListener("dblclick",()=>C(f,!0)),l.addEventListener("keydown",P=>{let T=we(t,y);if(P.key==="ArrowUp"||P.key==="ArrowRight")T+=P.shiftKey?.1:.02;else if(P.key==="ArrowDown"||P.key==="ArrowLeft")T-=P.shiftKey?.1:.02;else if(P.key==="PageUp")T+=.1;else if(P.key==="PageDown")T-=.1;else if(P.key==="Home")T=0;else if(P.key==="End")T=1;else return;P.preventDefault(),D(T,!0)}),e&&Kt(e,{paramId:t.id,getValue:()=>y,apply:P=>C(P,!0),defaultValue:f}),Jt(g,t.id,P=>C(P,!1)),I(),{el:g,info:t,getValue:()=>y,setValue:C,setFromCode:P=>{Number.isFinite(P)&&(y=Ie(t,we(t,P)),I())}}}var ke=32,re=64,it=new WeakMap;function Zt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function st(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?me(i,a,r):a}function ot(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ke),wave:new Float32Array(re),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function ea(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function ta(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of s){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let p=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of p){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(n=Math.max(n,Math.min(1.5,d)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=st(t),e.meterPeak=st(n)}function aa(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?me((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,ea(e),ta(e,a);let t=0,n=0,s=0,p=0,c=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let k=e.timeFloat,E=0,x=0;for(let f=0;f<k.length;f++){let y=k[f];E+=y*y;let I=y<0?-y:y;I>x&&(x=I)}t=Math.sqrt(E/Math.max(1,k.length)),n=x;let M=Math.max(1,Math.floor(k.length/re));for(let f=0;f<re;f++)r.wave[f]=me(k[Math.min(k.length-1,f*M)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let k=e.timeBytes,E=0,x=0;for(let f=0;f<k.length;f++){let y=(k[f]-128)/128;E+=y*y;let I=y<0?-y:y;I>x&&(x=I)}t=Math.sqrt(E/Math.max(1,k.length)),n=x;let M=Math.max(1,Math.floor(k.length/re));for(let f=0;f<re;f++)r.wave[f]=me(((k[Math.min(k.length-1,f*M)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let k=e.freq.length,E=Math.max(2,Math.floor(k*.06)),x=Math.max(E+1,Math.floor(k*.28)),M=Math.max(x+1,Math.floor(k*.82)),f=(y,I)=>{let C=0,D=Math.min(k,I);for(let V=y;V<D;V++)C+=e.freq[V];return D>y?C/(D-y)/255:0};s=f(1,E),p=f(E,x),c=f(x,M);for(let y=0;y<ke;y++){let I=y/ke,C=(y+1)/ke,D=Math.max(1,Math.floor(1+Math.pow(I,1.8)*(k-2))),V=Math.max(D+1,Math.floor(1+Math.pow(C,1.8)*(k-2))),O=0;for(let P=D;P<Math.min(k,V);P++)O=Math.max(O,e.freq[P]);r.spectrum[y]=Math.pow(O/255,.82)}}}catch{}let g=J(Math.max(t*2.8,e.meterLevel));n=J(Math.max(n*1.35,e.meterPeak,g*.82));let l=g>.014||n>.03;if(!d)for(let k=0;k<ke;k++){let E=l?n*Math.pow(1-k/ke,.8)*(.55+.45*Math.sin(a*.004+k*.7)):0;r.spectrum[k]+=(Math.max(0,E)-r.spectrum[k])*.25}let m=me(i*28,.05,.7),v=me(i*6.5,.02,.25);r.level+=(g-r.level)*(g>r.level?m:v),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(J(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(J(p*1.2)-r.mid)*(p>r.mid?.45:.16),r.high+=(J(c*1.35)-r.high)*(c>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(g-e.slowLevel)*(g>e.slowLevel?.12:.045);let b=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let u=J(Math.max(b*2.2,(n-e.slowLevel*.55)*1.15));r.transient=u,u>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,u*1.15)),e.springVel+=u*6.5),e.kick*=Math.exp(-i*4.8);let S=l?r.level*.55+r.peak*.65:0;return e.springVel+=(S-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=J(Math.max(e.kick,e.spring*.55)),r}function ra(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=ot(e);return r.triedAnalyser=!0,r}let a=it.get(e);return a||(a=ot(e),it.set(e,a)),a}function lt(e){let a=ra(e);return aa(a,Zt())}var Ee=[],na=new WeakMap,pt=new WeakMap,Ue=new WeakMap,Pe=0,De=0;function ia(e,a,r,i,t,n){Ee.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),ca()}function sa(e){let a=(e||Se).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function He(e,a){let[r,i,t]=sa(e);return`rgba(${r},${i},${t},${J(a).toFixed(3)})`}function oa(e,a){if(!e||pt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(re),new Float32Array(re),new Float32Array(re)],deadFrames:0};a.overlayList.push(n),pt.set(e,n)}function la(e,a,r,i){let t=Ue.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Ue.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>oa(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function pa(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,p=t.height;n.clearRect(0,0,s,p);let c=r/1e3,d=a.level,g=a.peak,l=Math.min(1.4,a.spring),m=J(d*.62+l*.48+g*.18),v=Se;e.trails.pop();let b=new Float32Array(re);for(let f=0;f<re;f++){let y=a.wave[f]||0,I=Math.sin(c*2.2+f*.36)*.14+Math.sin(c*3.7+f*.91)*.05;b[f]=y*(.35+g*.9+l*.35)+I*(a.active?.25:.55)}e.trails.unshift(b),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let u=p*.58,S=p*(.04+Math.min(.14,m*.1+g*.055));for(let f=e.trails.length-1;f>=0;f--){let y=e.trails[f],I=(.1+m*.32)*(1-f*.3);n.beginPath();for(let C=0;C<re;C++){let D=C/(re-1)*s,V=u+y[C]*S;C===0?n.moveTo(D,V):n.lineTo(D,V)}n.strokeStyle=He(v,I),n.lineWidth=Math.max(.7,(.8+m*1.35)*(1-f*.2)*(s/480)),n.lineJoin="round",n.shadowColor=v,n.shadowBlur=4+g*8+l*5,n.stroke()}let k=ke,E=Math.max(1,s*.0035),x=Math.max(1.2,(s-E*(k-1))/k-E),M=p*(.06+Math.min(.2,m*.15+l*.06));for(let f=0;f<k;f++){let y=a.spectrum[f]||0;!a.active&&y<.01&&(y=.05+.05*Math.max(0,Math.sin(c*2.4+f*.55)));let I=Math.pow(J(y),.85)*(.35+m*.75),C=Math.max(1,I*M),D=f*(x+E),V=n.createLinearGradient(0,p,0,p-C);V.addColorStop(0,He(Se,.08+m*.18)),V.addColorStop(.65,He(Re,.2+m*.3)),V.addColorStop(1,`rgba(74,222,128,${(.16+m*.42).toFixed(3)})`),n.fillStyle=V,n.shadowColor=v,n.shadowBlur=2+g*5,n.fillRect(D,p-C,x,C)}n.restore()}function qe(e){Pe=0;let a=!1;for(let r=Ee.length-1;r>=0;r--){let i=Ee[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Ee.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&la(t,i.node,i.accent,e);let n=lt(i.node),s=J(n.level*.52+n.peak*.42+n.kick*.55),p=me(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",p.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=me(.28+n.level*.32+p*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,p*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=p>.15?`drop-shadow(0 0 ${(2+p*6).toFixed(1)}px ${i.accent})`:"")}Ee.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=Ue.get(i);if(!t)return;let n=lt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,pa(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let p=na.get(s);if(!p)continue;let c=Number(s.dataset.ppSet||"0");e-c>160&&p.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",J(n.level*.5+n.kick*.7).toFixed(3))}}),a?(De=0,Pe=requestAnimationFrame(qe)):(De+=1,De<40&&(Pe=requestAnimationFrame(qe)))}function ca(){typeof requestAnimationFrame=="function"&&(Pe||(De=0,Pe=requestAnimationFrame(qe)))}var xt="#e2a96b";var kt={identifier:"com.riffbox.wam.dusty-platter",name:"PocketProd Dusty Platter",vendor:"PocketProd.",description:"Vinyl emulation with an 8-decade EQ curve, mechanical noise, wear, dust/crackle impulse generator and warp depth.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","vinyl","lofi","lo-fi","izotope vinyl","crackle","dust","warp","turntable","retro"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},da=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=6.283185307179586,s=(d,g,l)=>d<g?g:d>l?l:d,p=[[240,3200,900,3],[150,4300,900,2.2],[95,5600,800,1.6],[68,7500,1200,1.2],[48,9800,1e3,.4],[36,12500,3e3,1.2],[28,15500,2200,.6],[20,19e3,1200,0]];class c extends i{constructor(g){super(g),this._blocks=0}_generateWamParameterInfo(){return{decade:new t("decade",{type:"choice",label:"Decade EQ",defaultValue:4,minValue:0,maxValue:7,choices:["1930s","1940s","1950s","1960s","1970s","1980s","1990s","2000s"]}),mechanical:new t("mechanical",{type:"float",label:"Mechanical Noise",defaultValue:.25,minValue:0,maxValue:1,units:""}),wear:new t("wear",{type:"float",label:"Wear",defaultValue:.25,minValue:0,maxValue:1,units:""}),dust:new t("dust",{type:"float",label:"Dust / Crackle",defaultValue:.35,minValue:0,maxValue:1,units:""}),warp:new t("warp",{type:"float",label:"Warp Depth",defaultValue:.2,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let g=a.sampleRate||48e3;this._sr=g;let l=1024,m=Math.ceil(g*.07)+512;for(;l<m;)l<<=1;this._size=l,this._mask=l-1,this._ringL=new Float32Array(l),this._ringR=new Float32Array(l),this._write=0,this._wowPhase=0,this._wow2Phase=0,this._eq=new Float64Array(12),this._eqDecade=-1,this._b0=[1,1,1],this._b1=[0,0,0],this._b2=[0,0,0],this._a1=[0,0,0],this._a2=[0,0,0],this._rngL=324508639,this._rngR=610839776,this._mechLpL=0,this._mechLpR=0,this._humPhase=0,this._hum2Phase=0,this._wearLpL=0,this._wearLpR=0,this._clickEnvL=0,this._clickEnvR=0,this._blocks=0}_updateEq(g,l){if(this._eqDecade===g)return;this._eqDecade=g;let m=p[g]||p[4],v=l*.45,b=s(m[0],15,v),u=s(Math.max(b*1.5,m[1]),100,v),S=s(m[2],80,v),k=m[3],E=x=>{let M=n*(x===0?b:x===2?u:S)/l,f=Math.cos(M),y=Math.sin(M);if(x===1){let D=Math.pow(10,k/40),V=y/(2*.9),O=1+V/D;return[(1+V*D)/O,-2*f/O,(1-V*D)/O,-2*f/O,(1-V/D)/O]}let I=y/(2*.707),C=1+I;return x===0?[(1+f)/2/C,-(1+f)/C,(1+f)/2/C,-2*f/C,(1-I)/C]:[(1-f)/2/C,(1-f)/C,(1-f)/2/C,-2*f/C,(1-I)/C]};for(let x=0;x<3;x++){let M=E(x);this._b0[x]=M[0],this._b1[x]=M[1],this._b2[x]=M[2],this._a1[x]=M[3],this._a2[x]=M[4]}}_process(g,l,m,v){let b=m[0],u=v[0];if(!u||u.length===0)return;let S=this._sr||a.sampleRate||48e3,k=this._parameterInterpolators,E=F=>k[F].values[g],x=s(Math.round(E("decade")),0,7),M=s(E("mechanical"),0,1),f=s(E("wear"),0,1),y=s(E("dust"),0,1),I=s(E("warp"),0,1);this._updateEq(x,S);let C=!!(b&&b.length>0),D=C?b.length:0,V=Math.min(2,u.length),O=u[0],P=V>1?u[1]:null,T=I>5e-4,o=M>5e-4,pe=f>5e-4,ve=y>5e-4,te=1+f*5,ce=f*.12,ie=Math.tanh(ce),se=1/(.65+f*4.35),be=s(15e3*Math.pow(.15,f),1800,S*.45),_=1-Math.exp(-n*be/S),h=this._write,w=this._wowPhase,A=this._wow2Phase,R=this._ringL,z=this._ringR,q=this._size,j=this._mask,W=this._rngL,Q=this._rngR,Y=this._mechLpL,H=this._mechLpR,B=this._humPhase,fe=this._hum2Phase,ne=this._wearLpL,oe=this._wearLpR,xe=this._clickEnvL,de=this._clickEnvR,ue=this._eq,G=(F,le)=>{let X=le%q;X<0&&(X+=q);let N=X|0,$=X-N,ee=N+1&j,K=F[N],Z=F[ee];return K+(Z-K)*$},U=(F,le)=>{let X=F;for(let N=0;N<3;N++){let $=le+N*2,ee=ue[$],K=ue[$+1],Z=this._b0[N]*X+ee;ue[$]=this._b1[N]*X-this._a1[N]*Z+K,ue[$+1]=this._b2[N]*X-this._a2[N]*Z,X=Z}return X};for(let F=g;F<l;F++){let le=C?b[0][F]:0,X=C&&D>1?b[1][F]:le,N=Number.isFinite(le)?le:0,$=Number.isFinite(X)?X:0;if(R[h]=N,z[h]=$,T){w+=.55/S,w>=1&&(w-=1),A+=2.8/S,A>=1&&(A-=1);let ee=Math.sin(n*w)+.18*Math.sin(n*A),K=Math.max(1,(.01+I*.009*ee)*S),Z=h-K;N=G(R,Z),$=G(z,Z)}if(h=h+1&j,N=U(N,0),$=U($,6),pe){let ee=(Math.tanh(N*te+ce)-ie)*se,K=(Math.tanh($*te+ce)-ie)*se;ne+=_*(ee-ne),oe+=_*(K-oe),N=ne,$=oe}if(o){W=Math.imul(W,1664525)+1013904223>>>0;let ee=W/2147483648-1;Q=Math.imul(Q,1664525)+1013904223>>>0;let K=Q/2147483648-1;Y+=.035*(ee-Y),H+=.035*(K-H),B+=60/S,B>=1&&(B-=1),fe+=120/S,fe>=1&&(fe-=1);let Z=Math.sin(n*B)*.55+Math.sin(n*fe)*.22,L=ee-Y*.8,ae=K-H*.8;N+=(Y*1.3+L*.16+Z*.42)*M*.34,$+=(H*1.3+ae*.16+Z*.42)*M*.34}if(ve){W=Math.imul(W,1664525)+1013904223>>>0;let ee=W/2147483648-1;Q=Math.imul(Q,1664525)+1013904223>>>0;let K=Q/2147483648-1;xe*=.94,de*=.94,W=Math.imul(W,1664525)+1013904223>>>0,W/4294967296<5e-4+y*.0024&&(W=Math.imul(W,1664525)+1013904223>>>0,xe=Math.max(xe,.3+.7*(W/4294967296))),Q=Math.imul(Q,1664525)+1013904223>>>0,Q/4294967296<5e-4+y*.0024&&(Q=Math.imul(Q,1664525)+1013904223>>>0,de=Math.max(de,.3+.7*(Q/4294967296))),N+=(ee*xe*1.5+ee*.015*y)*y*.5,$+=(K*de*1.5+K*.015*y)*y*.5}N=Math.tanh(N*1.04)/1.04,$=Math.tanh($*1.04)/1.04,Number.isFinite(N)||(N=0),Number.isFinite($)||($=0),O[F]=N,P&&(P[F]=$)}this._write=h,this._wowPhase=w,this._wow2Phase=A,this._rngL=W,this._rngR=Q,this._mechLpL=Y,this._mechLpR=H,this._humPhase=B,this._hum2Phase=fe,this._wearLpL=ne,this._wearLpR=oe,this._clickEnvL=xe,this._clickEnvR=de,this._blocks++}}if(!r.PocketProdDustyPlatterProcessor){r.PocketProdDustyPlatterProcessor=c;try{a.registerProcessor(e,c)}catch(d){console.warn(d)}}return c},We=class extends et{static async addModules(a,r){await super.addModules(a,r),await he(a.audioWorklet,da,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}})}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},Ae=["1930s","1940s","1950s","1960s","1970s","1980s","1990s","2000s"],vt=["240 Hz \u2013 3.2 kHz","150 Hz \u2013 4.3 kHz","95 Hz \u2013 5.6 kHz","68 Hz \u2013 7.5 kHz","48 Hz \u2013 9.8 kHz","36 Hz \u2013 12.5 kHz","28 Hz \u2013 15.5 kHz","20 Hz \u2013 19 kHz"],Qe=class extends Je{constructor(a,r){super(a,r),Object.assign(this._descriptor,kt)}async createAudioNode(){await We.addModules(this.audioContext,this.moduleId);let a=new We(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},i={};try{let[_,h]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=_||{},i=h||{}}catch(_){console.warn("Dusty Platter GUI could not read parameters",_)}let t=new Map;for(let _ of Object.values(r)){if(!_||typeof _!="object")continue;let h=typeof _.id=="string"&&_.id?_.id:"";h&&t.set(h,{..._,id:h})}let n=_=>{let h=i[_]?.value;return Number.isFinite(h)?h:t.get(_)?.defaultValue??0},s=(_,h)=>{t.get(_)&&Promise.resolve(a.setParameterValues({[_]:{id:_,value:h,normalized:!1}})).catch(()=>{})},p=_=>Math.max(0,Math.min(1,Number.isFinite(_)?_:0)),c=Math.max(0,Math.min(7,Math.round(n("decade")))),d=bt({title:"Dusty Platter",subtitle:"VINYL DECK",tagline:"Vintage 1950s\u20132000s record player deck. Spin the decade selector dial and season the groove.",accent:xt,variant:"console",screws:!0,presetId:kt.identifier,presets:[{name:"Light Dust",values:{decade:6,mechanical:.15,wear:.1,dust:.2,warp:.08}},{name:"Worn 45",values:{decade:3,mechanical:.45,wear:.55,dust:.5,warp:.3}},{name:"Crackle Tape",values:{decade:5,mechanical:.3,wear:.4,dust:.8,warp:.15}},{name:"Warped Groove",values:{decade:4,mechanical:.25,wear:.35,dust:.45,warp:.75}},{name:"Heavy Static",values:{decade:2,mechanical:.7,wear:.8,dust:.9,warp:.5}},{name:"Dusty Vinyl 1970",values:{decade:4,mechanical:.5,wear:.7,dust:.75,warp:.35}},{name:"Old LP",values:{decade:1,mechanical:.4,wear:.65,dust:.6,warp:.4}},{name:"Radio Static",values:{decade:2,mechanical:.85,wear:.6,dust:.95,warp:.2}}]}),g=d.root,l=d.body;g.style.background="repeating-linear-gradient(90deg, rgba(255,220,170,0.045) 0 1px, rgba(0,0,0,0.1) 1px 3px, transparent 3px 7px), radial-gradient(120% 90% at 22% 0%, rgba(218,160,94,0.26), transparent 58%), linear-gradient(160deg, #3d2919 0%, #20140c 52%, #2e1d11 100%)",g.style.borderColor="rgba(226,169,107,0.32)",g.style.setProperty("--wgk-ink","#f7ead9"),g.style.setProperty("--wgk-ink-soft","#c6aa8a"),g.style.setProperty("--wgk-line","rgba(226,169,107,0.22)"),g.style.setProperty("--wgk-inset","rgba(10,6,3,0.34)"),_e("pp-dp-style",`.pp-dp-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(226,169,107,0.26);background:rgba(12,7,4,0.5);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-dp-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#f7ead9;letter-spacing:0.04em;}
.pp-dp-tag{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#e2a96b;letter-spacing:0.1em;}
.pp-dp-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(226,169,107,0.28);background:#100b07;touch-action:none;outline:none;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(0,0,0,0.45);}
.pp-dp-canvas:focus-visible{box-shadow:0 0 0 2px #e2a96b, 0 8px 20px rgba(0,0,0,0.45);}`);let m=document.createElement("div");m.className="pp-dp-readout";let v=document.createElement("span");v.className="pp-dp-main";let b=document.createElement("span");b.className="pp-dp-tag",m.append(v,b),l.appendChild(m);let u=document.createElement("canvas");u.width=480,u.height=228,u.className="pp-dp-canvas",u.tabIndex=0,u.setAttribute("role","slider"),u.setAttribute("aria-label","Record player deck with decade selector dial"),u.setAttribute("aria-valuemin","0"),u.setAttribute("aria-valuemax","7"),u.setAttribute("aria-valuenow",String(c)),u.setAttribute("aria-valuetext",Ae[c]),l.appendChild(u),l.appendChild(wt("Groove Condition")),t.get("mechanical")&&(t.get("mechanical").format=_=>`${Math.round(_*100)}%`),t.get("wear")&&(t.get("wear").format=_=>`${Math.round(_*100)}%`),t.get("dust")&&(t.get("dust").format=_=>`${Math.round(_*100)}%`),t.get("warp")&&(t.get("warp").format=_=>`${Math.round(_*100)}%`);let S=ft(2,{gap:"7px 10px"}),k=new Map,E=[],x=(_,h,w)=>{let A=t.get(_);if(!A)return;let R=Ke(a,A,n(_),{accent:w,size:64,cap:"bakelite",label:h,pointerColor:"#fef3c7"});k.set(_,R),E.push({id:_,knob:R}),S.appendChild(R.el)};x("mechanical","Mechanical","#e2a96b"),x("wear","Wear","#fb923c"),x("dust","Dust / Crackle","#facc15"),x("warp","Warp Depth","#c4b5fd"),l.appendChild(S);let M=(_,h)=>{let w=k.get(_);return w&&Number.isFinite(w.getValue())?w.getValue():n(_)||h},f=()=>{v.textContent=`${Ae[c]} EQUALIZATION \xB7 ${vt[c]}`,b.textContent="33\u2153 RPM \xB7 STEREO",u.setAttribute("aria-valuenow",String(c)),u.setAttribute("aria-valuetext",Ae[c])};f(),t.get("decade")&&Ke(a,t.get("decade"),c,{accent:xt,label:"Decade EQ",showLabel:!1,showValue:!1,onInput:_=>{let h=Math.max(0,Math.min(7,Math.round(_)));c=h,s("decade",h),f()}});let y=_=>{let h=u.getBoundingClientRect();return!h.width||!h.height?{x:0,y:0}:{x:(_.clientX-h.left)/h.width*u.width,y:(_.clientY-h.top)/h.height*u.height}},I=()=>({x:u.width*.705,y:u.height*.5}),C=_=>{let h=I();if(_.x<u.width*.5)return;let w=_.x-h.x,A=_.y-h.y;if(Math.hypot(w,A)<14)return;let R=Math.atan2(w,-A)*180/Math.PI,q=(Math.max(-135,Math.min(135,R))+135)/270,j=Math.max(0,Math.min(7,Math.round(q*7)));j!==c&&(c=j,s("decade",j),f())},D=!1,V=_=>{let h=y(_);if(!(h.x<u.width*.5)){D=!0;try{u.setPointerCapture(_.pointerId)}catch{}C(h),u.focus({preventScroll:!0}),_.preventDefault()}},O=_=>{D&&(C(y(_)),_.preventDefault())},P=()=>{D=!1};u.addEventListener("pointerdown",V),u.addEventListener("pointermove",O),u.addEventListener("pointerup",P),u.addEventListener("pointercancel",P),u.addEventListener("keydown",_=>{let h=c;if(_.key==="ArrowLeft"||_.key==="ArrowDown")h-=1;else if(_.key==="ArrowRight"||_.key==="ArrowUp")h+=1;else if(_.key==="Home")h=0;else if(_.key==="End")h=7;else return;_.preventDefault(),h=Math.max(0,Math.min(7,h)),h!==c&&(c=h,s("decade",h),f())});let T=_=>{let h=_&&_.detail&&_.detail.data;if(!h||!h.id)return;let w=t.get(h.id);if(!w)return;let A=Number(h.value);if(Number.isFinite(A)){h.normalized&&(A=w.minValue+A*(w.maxValue-w.minValue));for(let R of E)R.id===h.id&&R.knob.setFromCode(A);h.id==="decade"&&(c=Math.max(0,Math.min(7,Math.round(A))),f())}};a.addEventListener("wam-automation",T);let o=u.getContext("2d"),pe=0,ve=!0,te=0,ce=c,ie=0,se=performance.now(),be=_=>{if(!ve)return;let h=Math.min(.05,Math.max(.001,(_-se)/1e3||.016));se=_,ie+=h;let w=p(M("mechanical",.25)),A=p(M("wear",.25)),R=p(M("dust",.35)),z=p(M("warp",.2)),q=2.25+Math.sin(ie*(.8+z*2.4))*z*.75;te+=h*q,ce+=(c-ce)*Math.min(1,h*12);let j=u.width,W=u.height;if(!o){pe=requestAnimationFrame(be);return}o.clearRect(0,0,j,W);let Q=o.createLinearGradient(0,0,0,W);Q.addColorStop(0,"#2a1c11"),Q.addColorStop(.5,"#130d08"),Q.addColorStop(1,"#0c0805"),o.fillStyle=Q,o.fillRect(0,0,j,W),o.strokeStyle="rgba(226,169,107,0.06)",o.lineWidth=1;for(let L=8;L<W;L+=12)o.beginPath(),o.moveTo(0,L),o.lineTo(j,L),o.stroke();let Y=j*.235,H=W*.5,B=Math.min(j*.18,W*.38),fe=1+Math.sin(ie*(1.8+z*3))*z*.015;o.save(),o.translate(Y,H),o.shadowColor="rgba(0,0,0,0.8)",o.shadowBlur=18,o.shadowOffsetY=7,o.fillStyle="#211913",o.beginPath(),o.arc(0,0,B+9,0,Math.PI*2),o.fill(),o.restore();let ne=o.createLinearGradient(Y-B,H-B,Y+B,H+B);ne.addColorStop(0,"#e7cfa9"),ne.addColorStop(.3,"#7c6248"),ne.addColorStop(.55,"#c9a87e"),ne.addColorStop(.8,"#4e3b2b"),ne.addColorStop(1,"#b18d63"),o.fillStyle=ne,o.beginPath(),o.arc(Y,H,B+5,0,Math.PI*2),o.fill(),o.save(),o.translate(Y,H),o.scale(fe,2-fe);let oe=o.createRadialGradient(-B*.28,-B*.3,2,0,0,B);oe.addColorStop(0,"#38322d"),oe.addColorStop(.4,"#181614"),oe.addColorStop(.82,"#0b0a09"),oe.addColorStop(1,"#25201b"),o.fillStyle=oe,o.beginPath(),o.arc(0,0,B,0,Math.PI*2),o.fill(),o.save(),o.rotate(te*.22);for(let L=0;L<8;L++){let ae=B*(.42+L*.068);o.strokeStyle=`rgba(226,169,107,${.12+A*.14})`,o.lineWidth=.8,o.beginPath(),o.arc(0,0,ae,0,Math.PI*2),o.stroke()}o.restore(),o.save(),o.rotate(te);for(let L=0;L<3;L++){let ae=L*Math.PI*2/3;o.strokeStyle=`rgba(255,240,218,${.1+.08*Math.sin(ie*2+L)})`,o.lineWidth=2.2,o.beginPath(),o.arc(0,0,B*.78,ae,ae+.3),o.stroke()}let xe=Math.round(R*26);for(let L=0;L<xe;L++){let ae=te*.6+L*2.399%(Math.PI*2),ge=B*(.22+L*.137%.72),Ce=L%4===0?2:1.4;o.fillStyle=`rgba(255,236,205,${.16+L%3*.1})`,o.fillRect(Math.cos(ae)*ge,Math.sin(ae)*ge,Ce,Ce)}o.restore(),o.restore();let de=o.createRadialGradient(Y-B*.15,H-B*.15,1,Y,H,B*.31);de.addColorStop(0,"#e8c48f"),de.addColorStop(1,"#a97543"),o.fillStyle=de,o.beginPath(),o.arc(Y,H,B*.3,0,Math.PI*2),o.fill(),o.save(),o.translate(Y,H),o.rotate(te*.4),o.strokeStyle="rgba(42,24,10,0.7)",o.lineWidth=2,o.beginPath(),o.moveTo(0,-B*.2),o.lineTo(0,-B*.08),o.stroke(),o.restore(),o.fillStyle="#0c0b0a",o.beginPath(),o.arc(Y,H,B*.055,0,Math.PI*2),o.fill(),o.fillStyle="rgba(35,21,10,0.85)",o.font='700 7px "JetBrains Mono", ui-monospace, monospace',o.textAlign="center",o.textBaseline="middle",o.fillText("PP",Y,H-B*.4);let ue=Y+B+25;o.strokeStyle="rgba(235,222,200,0.72)",o.lineWidth=2.4,o.lineCap="round",o.beginPath(),o.moveTo(ue+12,H-B*1.12),o.lineTo(ue-2,H-B*.46),o.stroke(),o.fillStyle="#d6b587",o.beginPath(),o.arc(ue+12,H-B*1.12,5.5,0,Math.PI*2),o.fill(),o.fillStyle="#f0e2ca",o.fillRect(ue-6,H-B*.52,8,13);let G=j*.705,U=W*.5,F=Math.min(66,W*.29),le=-135,X=270,N=o.createLinearGradient(G-F,U-F,G+F,U+F);N.addColorStop(0,"#f0d49d"),N.addColorStop(.35,"#9a7640"),N.addColorStop(.65,"#e0bd82"),N.addColorStop(1,"#6d522d"),o.fillStyle=N,o.beginPath(),o.arc(G,U,F+9,0,Math.PI*2),o.fill();let $=o.createRadialGradient(G-F*.25,U-F*.3,2,G,U,F);$.addColorStop(0,"#f7e8c8"),$.addColorStop(.55,"#d8ba86"),$.addColorStop(1,"#9f7a47"),o.fillStyle=$,o.beginPath(),o.arc(G,U,F,0,Math.PI*2),o.fill(),o.strokeStyle="rgba(62,40,18,0.55)",o.lineWidth=1,o.beginPath(),o.arc(G,U,F,0,Math.PI*2),o.stroke(),o.textAlign="center",o.textBaseline="middle";for(let L=0;L<8;L++){let ge=(le+X*L/7-90)*Math.PI/180,Ce=G+Math.cos(ge)*(F-8),yt=U+Math.sin(ge)*(F-8),_t=G+Math.cos(ge)*(F-1),Et=U+Math.sin(ge)*(F-1),Ve=L===c;o.strokeStyle=Ve?"#7c2d12":"rgba(62,40,18,0.55)",o.lineWidth=Ve?2.4:1.2,o.beginPath(),o.moveTo(Ce,yt),o.lineTo(_t,Et),o.stroke();let Ye=F+18,Mt=G+Math.cos(ge)*Ye,Pt=U+Math.sin(ge)*Ye;o.font=`${Ve?"700 8px":"600 7px"} "JetBrains Mono", ui-monospace, monospace`,o.fillStyle=Ve?"#fde68a":"rgba(226,169,107,0.68)",o.fillText(Ae[L].replace("s",""),Mt,Pt+(L===4?1:0))}let K=(le+X*ce/7-90)*Math.PI/180;o.save(),o.shadowColor="rgba(239,68,68,0.6)",o.shadowBlur=8,o.strokeStyle="#991b1b",o.lineWidth=3,o.lineCap="round",o.beginPath(),o.moveTo(G+Math.cos(K)*(F*.18),U+Math.sin(K)*(F*.18)),o.lineTo(G+Math.cos(K)*(F-6),U+Math.sin(K)*(F-6)),o.stroke(),o.restore();let Z=o.createRadialGradient(G-3,U-4,1,G,U,F*.2);Z.addColorStop(0,"#fff7e0"),Z.addColorStop(1,"#7c5a31"),o.fillStyle=Z,o.beginPath(),o.arc(G,U,F*.2,0,Math.PI*2),o.fill(),o.textAlign="center",o.textBaseline="middle",o.font='800 15px "JetBrains Mono", ui-monospace, monospace',o.fillStyle="#3a2411",o.fillText(Ae[c],G,U+F*.34),o.font='700 6.5px "JetBrains Mono", ui-monospace, monospace',o.fillStyle="rgba(58,36,17,0.78)",o.fillText("DECADE EQ",G,U-F*.32),o.textAlign="left",o.textBaseline="top",o.font='700 9px "JetBrains Mono", ui-monospace, monospace',o.fillStyle="#e2a96b",o.fillText("SIDE A \xB7 33\u2153 RPM",16,12),o.textAlign="right",o.fillStyle="#f7ead9",o.fillText("VINYL DECK",j-16,12),o.textBaseline="bottom",o.textAlign="left",o.font='600 8px "JetBrains Mono", ui-monospace, monospace',o.fillStyle="rgba(230,203,164,0.85)",o.fillText(`DUST ${Math.round(R*100)}% \xB7 WEAR ${Math.round(A*100)}% \xB7 WARP ${Math.round(z*100)}%`,16,W-10),o.textAlign="right",o.fillStyle="rgba(226,169,107,0.85)",o.fillText(`${vt[c]}`,j-16,W-10),o.fillStyle=`rgba(250,204,21,${.25+w*.55})`;for(let L=0;L<5;L++){let ae=3+w*9*(.4+.6*Math.abs(Math.sin(ie*3.2+L*.8)));o.fillRect(18+L*6,W-25-ae,3,ae)}pe=requestAnimationFrame(be)};return pe=requestAnimationFrame(be),g.disconnectGui=()=>{ve=!1,cancelAnimationFrame(pe),a.removeEventListener("wam-automation",T),u.removeEventListener("pointerdown",V),u.removeEventListener("pointermove",O),u.removeEventListener("pointerup",P),u.removeEventListener("pointercancel",P)},g}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{Qe as default};
