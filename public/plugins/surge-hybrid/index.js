var ga=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},$t=ga,ma=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),p=Math.min(this._storageCapacity()-s,o),c=o-p;return this._copy(t,0,this.storage,s,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),p=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let c=Math.min(this._storageCapacity()-n,p),b=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,b)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,p){for(let c=0;c<p;c++)s[o+c]=t[n+c]}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=a)}return a},Ot=ma,ha=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=a.DefaultArrayCapacity:o=Math.max(o,a.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*o;return t.getStorageForCapacity(p,s)}constructor(t,n,s,o,p=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=a.DefaultArrayCapacity:p=Math.max(p,a.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=a)}return a},fa=ha;var ba=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=a.DefaultExtraBytesPerEvent:s=Math.max(s,a.DefaultExtraBytesPerEvent);let o=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,b)=>{let l=0;switch(c){case"wam-automation":l=a.WamAutomationEventBytes;break;case"wam-transport":l=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=l,this._encodeEventType[c]=b,this._decodeEventType[b]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,b=this._encodeParameterId[c.id],{value:l,normalized:x}=c;this._eventBytesView.setUint16(n,b),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,x?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,{currentBar:b,currentBarStarted:l,tempo:x,timeSigNumerator:v,timeSigDenominator:y,playing:m}=c;this._eventBytesView.setUint32(n,b),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,x),n+=8,this._eventBytesView.setUint8(n,v),n+=1,this._eventBytesView.setUint8(n,y),n+=1,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,{bytes:b}=c,l=0;for(;l<3;)this._eventBytesView.setUint8(n,b[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:v}=t;p=new TextEncoder().encode(v.instanceId)}else{let{data:v}=t;p=v.bytes}let c=p.length,b=this._eventSizeBytes[s];n=this._writeHeader(b+c,s,o),this._eventBytesView.setUint32(n,c),n+=4;let l=n+c;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let b=this._decodeParameterId[o];return{type:n,time:s,data:{id:b,value:p,normalized:c}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let b=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let x=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:p,tempo:c,timeSigNumerator:b,timeSigDenominator:l,playing:x}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],p=0;for(;p<3;)o[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(o);if(p.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let b={instanceId:new TextDecoder().decode(p)};return{type:n,time:s,data:b}}else return{type:n,time:s,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,p=0;for(;p<n;){let c=t[p],b=this._encode(c),l=b.byteLength,x=0;if(s>=l)l===0?o++:x=this._rb.push(b);else break;s-=x,p++}return p-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(p),n-=s;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=a)}return a},zt=ba,wa=(e,r,...a)=>{let i=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},Pe=wa,xa=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=a)}return a},va=xa,ka=e=>{let r=globalThis,a=(p,c)=>c===0?p:p**1.5**-c,i=(p,c)=>c===0?p:p**1.5**c,t=(p,c,b,l=0)=>a(c===0&&b===1?p:(p-c)/(b-c)||0,l),n=(p,c,b,l=0)=>c===0&&b===1?i(p,l):i(p,l)*(b-c)+c,s=(p,c,b)=>p>=c&&p<=b;class o{constructor(c,b={}){let{type:l,label:x,defaultValue:v,minValue:y,maxValue:m,discreteStep:C,exponent:M,choices:f,units:g}=b;l===void 0&&(l="float"),x===void 0&&(x=""),v===void 0&&(v=0),f===void 0&&(f=[]),l==="boolean"||l==="choice"?(C=1,y=0,f.length?m=f.length-1:m=1):(y===void 0&&(y=0),m===void 0&&(m=1),C===void 0&&(C=0),M===void 0&&(M=0),g===void 0&&(g=""));let u=`Param config error | ${c}: `;if(y>=m)throw Error(u.concat("minValue must be less than maxValue"));if(!s(v,y,m))throw Error(u.concat("defaultValue out of range"));if(C%1||C<0)throw Error(u.concat("discreteStep must be a non-negative integer"));if(C>0&&(y%1||m%1||v%1))throw Error(u.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!f.length)throw Error(u.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=x,this.type=l,this.defaultValue=v,this.minValue=y,this.maxValue=m,this.discreteStep=C,this.exponent=M,this.choices=f,this.units=g}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(r.AudioWorkletProcessor){let p=r.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=o)}return o},ya=ka,_a=e=>{let r=globalThis,a=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(a),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=s;this._discrete=!!c,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,p=t._tableReferences[s];if(p){let c=p.indexOf(o);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),p=this._tableKey,{id:c}=this.info;if(o!==p){if(t._tables[o]){let b=t._tableReferences[o];b?b.push(c):t._tableReferences[o]=[c]}else{let b=Math.abs(s);b=Math.pow(3-b,b*(b+2));let l=b===1,x=this._N,v=new Float32Array(x+1);if(l)for(let y=0;y<=x;++y)v[y]=y/x;else for(let y=0;y<=x;++y)v[y]=(y/x)**b;t._tables[o]=v,t._tableReferences[o]=[c]}this._removeTableReference(p),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let p=o-s,c=0,b=this._N-this._n;if(this._discrete||!b)c=p;else{if(b<p&&(c=Math.min(p-b,a),o-=c),o>s)if(this._inverted)for(let l=s;l<o;++l){let x=1-this._table[this._N-++this._n];this.values[l]=this._startValue+x*this._deltaValue}else for(let l=s;l<o;++l){let x=this._table[++this._n];this.values[l]=this._startValue+x*this._deltaValue}c>0&&(s=o,o+=c)}c>0&&(this.values.fill(this._endValue,s,o),this._filled+=c),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Ma=_a,Ea=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:i}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:p}=t;class c extends a{constructor(l){super();let{groupId:x,moduleId:v,instanceId:y,useSab:m}=l.processorOptions;if(!v)throw Error("must provide moduleId argument in processorOptions!");if(!y)throw Error("must provide instanceId argument in processorOptions!");this.groupId=x,this.moduleId=v,this.instanceId=y,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!m&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let x=0;for(;x<l.length;)this._eventQueue.push({id:0,event:l[x]}),x++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,x,v){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let y=this._getProcessingSlices(),m=0;for(;m<y.length;){let{range:C,events:M}=y[m],[f,g]=C,u=0;for(;u<M.length;)this._processEvent(M[u]),u++;this._interpolateParameterValues(f,g),this._process(f,g,l,x,v),m++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let x=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(x,256)})}_configureSab(){let x=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(x),this._eventReader.setParameterIds(x)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:x}})}async _onMessage(l){if(l.data.request){let{id:x,request:v,content:y}=l.data,m={id:x,response:v},C=v.split("/"),M=C[0],f=C[1];if(m.content="error",M==="get")if(f==="parameterInfo"){let{parameterIds:g}=y;g.length||(g=Object.keys(this._parameterInfo));let u={},d=0;for(;d<g.length;){let _=g[d];u[_]=this._parameterInfo[_],d++}m.content=u}else if(f==="parameterValues"){let{normalized:g,parameterIds:u}=y;m.content=this._getParameterValues(g,u)}else f==="state"?m.content=this._getState():f==="compensationDelay"&&(m.content=this.getCompensationDelay());else if(M==="set"){if(f==="parameterValues"){let{parameterValues:g}=y;this._setParameterValues(g,!0),delete m.content}else if(f==="state"){let{state:g}=y;this._setState(g),delete m.content}}else if(M==="add"){if(f==="event"){let{event:g}=y;this._eventQueue.push({id:x,event:g}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(M==="remove"){if(f==="events"){let g=this._eventQueue.map(u=>u.id);this.clearEvents(),m.content=g}}else if(M==="connect"){if(f==="events"){let{wamInstanceId:g,output:u}=y;this._connectEvents(g,u),delete m.content}}else if(M==="disconnect"){if(f==="events"){let{wamInstanceId:g,output:u}=y;this._disconnectEvents(g,u),delete m.content}}else if(M==="initialize"){if(f==="processor")this._initialize(),this._initialized=!0,delete m.content;else if(f==="eventSab"){let{mainToAudioEventSab:g,audioToMainEventSab:u}=y;this._audioToMainEventSab=u,this._mainToAudioEventSab=g;let d=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,d),this._eventReader=new s(n,this._mainToAudioEventSab,d),this._eventSabReady=!0,delete m.content}}this.port.postMessage(m)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,x){let v={};(!x||!x.length)&&(x=Object.keys(this._parameterState));let y=0;for(;y<x.length;){let m=x[y],C=this._parameterState[m];v[m]={id:m,value:l?C.normalizedValue:C.value,normalized:l},y++}return v}_setParameterValues(l,x){let v=Object.keys(l),y=0;for(;y<v.length;)this._setParameterValue(l[v[y]],x),y++}_setParameterValue(l,x){let{id:v,value:y,normalized:m}=l,C=this._parameterState[v];if(!C)return;m?C.normalizedValue=y:C.value=y;let M=this._parameterInterpolators[v];x?M.setEndValue(C.value):M.setStartValue(C.value)}_interpolateParameterValues(l,x){let v=Object.keys(this._parameterInterpolators),y=0;for(;y<v.length;)this._parameterInterpolators[v[y]].process(l,x),y++}_connectEvents(l,x){i.connectEvents(this.groupId,this.instanceId,l,x)}_disconnectEvents(l,x){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,x)}_getProcessingSlices(){let l="add/event",{currentTime:x,sampleRate:v}=r,y={};this._eventQueueRequiresSort&&(this._eventQueue.sort((g,u)=>g.event.time-u.event.time),this._eventQueueRequiresSort=!1);let m=0;for(;m<this._eventQueue.length;){let{id:g,event:u}=this._eventQueue[m],d=u.time-x,_=d>0?Math.round(d*v):0;if(_<this._samplesPerQuantum)y[_]?y[_].push(u):y[_]=[u],g?this.port.postMessage({id:g,response:l}):this._eventSabReady?this._eventWriter.write(u):this.port.postMessage({event:u}),this._eventQueue.shift(),m=-1;else break;m++}let C=[],M=Object.keys(y);M[0]!=="0"&&(M.unshift("0"),y[0]=[]);let f=M.length-1;for(m=0;m<M.length;){let g=M[m],u=parseInt(g),d=m<f?parseInt(M[m+1]):this._samplesPerQuantum;C.push({range:[u,d],events:y[g]}),m++}return C}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,x,v,y,m){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Sa=Ea,ft=Ot(),bt=zt(),Ht=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await Pe(a,Ot,r),await Pe(a,zt,r),await Pe(a,fa,r),await Pe(a,va,r),await Pe(a,ya,r),await Pe(a,Ma,r),await Pe(a,Sa,r)}constructor(e,r){let{audioContext:a,groupId:i,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:i,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let i=e[r],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,p)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||p()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:i,eventSab:t}=r;if(a){let{id:n,content:s}=r,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=bt.getStorageForEventCapacity(ft,n),this._audioToMainEventSab=bt.getStorageForEventCapacity(ft,n),this._eventWriter=new bt(ft,this._mainToAudioEventSab,s),this._eventReader=new bt(ft,this._audioToMainEventSab,s);let o="initialize/eventSab",p=this._generateMessageId();new Promise((c,b)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var Z=e=>Math.max(0,Math.min(1,e)),se=(e,r,a)=>e<r?r:e>a?a:e;function Ue(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function Be(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>a===0?o:Math.pow(o,Math.pow(1.5,-a));if(i===0&&t===1)return Z(n(r));let s=(r-i)/(t-i||1);return Z(n(Number.isFinite(s)?s:0))}function wt(e,r){let a=Z(r),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=b=>i===0?b:Math.pow(b,Math.pow(1.5,i)),o=t===0&&n===1?s(a):s(a)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=o;return p>0&&(c=t+Math.round((o-t)/p)*p),se(c,t,n)}function Gt(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-p)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=r.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function Zt(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function _t(e){let r=document.createElement("span");return r.textContent=e,r}var dt=`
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
`,Ut={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},rt="#FF8800",ea="#FFB259",kt="#4ADE80";function at(e,r,a,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function ta(e,r,a,i,t){let n=at(e,r,a,i),s=at(e,r,a,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Aa(e,r,a,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=Ut[e]||Ut.obsidian,o=-135+Z(t)*270,p=at(50,50,39.6,o),c=at(50,50,45.2,o),b=[];for(let l=0;l<=12;l++){let x=-135+270*l/12,v=l%2===0,y=at(50,50,v?45.5:46.2,x),m=at(50,50,v?49:48.2,x);b.push(`<line x1="${y.x.toFixed(2)}" y1="${y.y.toFixed(2)}" x2="${m.x.toFixed(2)}" y2="${m.y.toFixed(2)}" stroke="rgba(210,218,224,${v?.7:.36})" stroke-width="${v?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${rt}"/>
        <stop offset="62%" stop-color="${ea}"/>
        <stop offset="100%" stop-color="${kt}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${b.join("")}</g>
    <path d="${ta(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${kt}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${kt}"/>
    </g>
  `,n}var Pa="riffbox-studio",Ca=3,Mt="kv",xt=null;function aa(){return xt||(xt=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=i=>{r||(r=!0,e(i))};try{let i=indexedDB.open(Pa,Ca);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>a(i.result),i.onerror=()=>a(null),i.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),xt)}function Vt(e){return`pluginUserPresets:${e}`}function ra(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,i]of Object.entries(e)){let t=Number(i);a&&Number.isFinite(t)&&(r[a]=t)}return r}function na(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,p=o,c=1;for(;a.has(p);)c+=1,p=`${o}-${c}`;a.add(p);let b=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:p,name:s,createdAt:b,values:ra(n.values)})}return r}function sa(e){return`riffbox:${Vt(e)}`}function Pt(e){try{let r=window.localStorage.getItem(sa(e));return r?na(JSON.parse(r)):[]}catch{return[]}}function vt(e,r){try{return window.localStorage.setItem(sa(e),JSON.stringify(r)),!0}catch{return!1}}async function Ra(e){let r=await aa();return r?new Promise(a=>{try{let i=r.transaction(Mt,"readonly").objectStore(Mt).get(Vt(e));i.onsuccess=()=>a(na(i.result)),i.onerror=()=>a(Pt(e))}catch{a(Pt(e))}}):Pt(e)}async function Fa(e,r){let a=await aa();return a?new Promise(i=>{try{let t=a.transaction(Mt,"readwrite");t.objectStore(Mt).put(JSON.parse(JSON.stringify(r)),Vt(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(vt(e,r)),t.onabort=()=>i(vt(e,r))}catch{i(vt(e,r))}}):vt(e,r)}var qt=new WeakMap,pt=null,jt=0;function Ta(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=pt;return r&&!r.node?(r.node=e,qt.set(e,r),pt=null,r):qt.get(e)??null}function ia(e,r){if(!e)return;let a=Ta(e);a&&a.addControl(r)}function Va(e){let r=[],a=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:ra(i.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function Ba(e,r,a){let i=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Va(a.presets),n=[],s=[],o="__custom",p=!1,c=!1,b="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let x=document.createElement("button");x.type="button",x.className="pp-wgk-preset-arrow pp-wgk-preset-prev",x.textContent="\u25C0",x.title="Previous preset",x.setAttribute("aria-label","Previous preset");let v=document.createElement("button");v.type="button",v.className="pp-wgk-preset-arrow pp-wgk-preset-next",v.textContent="\u25B6",v.title="Next preset",v.setAttribute("aria-label","Next preset");let y=document.createElement("span");y.className="pp-wgk-preset-pick";let m=document.createElement("select");m.className="pp-wgk-preset-select",m.setAttribute("aria-label","Preset"),m.title="Choose a factory or user preset",y.appendChild(m);let C=document.createElement("button");C.type="button",C.className="pp-wgk-preset-save",C.textContent="+ Save",C.title="Save the current knob positions as a custom preset",C.setAttribute("aria-label","Save current settings as a custom preset"),l.append(x,y,v,C);let M=document.createElement("form");M.className="pp-wgk-preset-form",M.hidden=!0;let f=document.createElement("input");f.type="text",f.className="pp-wgk-preset-input",f.maxLength=32,f.placeholder="Preset name",f.setAttribute("aria-label","New preset name"),f.autocomplete="off",f.spellcheck=!1;let g=document.createElement("button");g.type="submit",g.className="pp-wgk-preset-confirm",g.textContent="Save";let u=document.createElement("button");u.type="button",u.className="pp-wgk-preset-cancel",u.textContent="Cancel",M.append(f,g,u),r.append(l,M);let d=()=>[...t.map((P,E)=>({key:`f:${E}`,kind:"factory",name:P.name,values:P.values})),...n.map(P=>({key:`u:${P.id}`,kind:"user",name:P.name,values:P.values}))],_=()=>{let P=new Set,E=[];for(let V of s)P.has(V.paramId)||(P.add(V.paramId),E.push(V));return E},S=()=>{let P={};for(let E of _()){let V=E.getValue();Number.isFinite(V)&&(P[E.paramId]=V)}return P},L=(P,E)=>Object.prototype.hasOwnProperty.call(P,E.paramId)&&Number.isFinite(P[E.paramId])?P[E.paramId]:E.defaultValue,I=P=>{let E=_();if(E.length===0)return!1;for(let V of E){let q=V.getValue(),G=L(P.values,V);if(!Number.isFinite(q)||Math.abs(q-G)>Math.max(1e-4,Math.abs(G)*5e-4))return!1}return!0},R=()=>{let P=JSON.stringify([t.map(E=>E.name),n.map(E=>[E.id,E.name])]);if(P!==b){b=P,m.innerHTML="";let E=document.createElement("option");E.value="__custom",E.textContent="Custom",E.disabled=!0,m.appendChild(E);let V=document.createElement("optgroup");V.label="Factory Presets",t.forEach((G,j)=>{let ke=document.createElement("option");ke.value=`f:${j}`,ke.textContent=G.name,V.appendChild(ke)}),m.appendChild(V);let q=document.createElement("optgroup");if(q.label="User Saved Presets",n.length===0){let G=document.createElement("option");G.value="__none",G.textContent="No saved presets yet",G.disabled=!0,q.appendChild(G)}else n.forEach(G=>{let j=document.createElement("option");j.value=`u:${G.id}`,j.textContent=G.name,q.appendChild(j)});m.appendChild(q)}m.value=o,m.value!==o&&(m.value="__custom")},N=()=>{if(c||p)return;let E=d().find(V=>I(V));o=E?E.key:"__custom",R()},w=(P,E,V)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:P,presetKind:E,values:{...V}}}))}catch{}},W=P=>{c=!0;try{let E=new Map;for(let V of _())E.set(V.paramId,L(P.values,V));for(let V of s){let q=E.get(V.paramId);if(q!==void 0)try{V.apply(q)}catch{}}}finally{c=!1}o=P.key,R(),w(P.name,P.kind,S())},z=P=>{let E=d();if(E.length===0)return;let V=E.findIndex(j=>j.key===o),q=V<0?P>0?0:E.length-1:(V+P+E.length)%E.length;W(E[q]);let G=m.value;m.value=G};x.addEventListener("click",()=>z(-1)),v.addEventListener("click",()=>z(1)),m.addEventListener("change",()=>{let P=d().find(E=>E.key===m.value);P?W(P):R()});let ne="",qe=()=>{let P=d().find(V=>V.key===o),E=`My Preset ${n.length+1}`;P&&P.name.toLowerCase()!=="init"&&(E=`${P.name} Custom`),n.some(V=>V.name.toLowerCase()===E.toLowerCase())&&(E=`My Preset ${n.length+1}`),ne=E,f.value=E,M.hidden=!1,window.setTimeout(()=>{try{f.focus({preventScroll:!0}),f.select()}catch{}},0)},xe=()=>{M.hidden=!0},ie=(P,E)=>{C.textContent=P,C.dataset.state=E?"saved":"error",window.setTimeout(()=>{p||(C.textContent="+ Save",delete C.dataset.state)},1300)},Le=async()=>{let P=f.value.trim().slice(0,32)||ne||`My Preset ${n.length+1}`,E=S(),V=n.find(j=>j.name.toLowerCase()===P.toLowerCase()),q="";if(V)V.values=E,V.createdAt=Date.now(),q=`u:${V.id}`;else{jt+=1;let j=`p${Date.now().toString(36)}${jt.toString(36)}`;n.push({id:j,name:P,values:E,createdAt:Date.now()}),q=`u:${j}`}let G=await Fa(i,n);p||(xe(),o=q,R(),ie(G?"Saved":"Save failed",G),w(P,"user",E))};C.addEventListener("click",()=>{if(!M.hidden){xe();return}qe()}),u.addEventListener("click",()=>{xe();try{C.focus({preventScroll:!0})}catch{}}),f.addEventListener("keydown",P=>{P.key==="Escape"&&(P.preventDefault(),xe())}),M.addEventListener("submit",P=>{P.preventDefault(),Le()});let fe=()=>{window.setTimeout(N,0)};e.addEventListener("pointerup",fe),e.addEventListener("keyup",fe),e.addEventListener("wheel",()=>window.setTimeout(N,30),{passive:!0});let ce={node:null,element:l,addControl:P=>{s.push(P)}};return pt=ce,R(),(async()=>{let P=await Ra(i);if(p)return;n=P;let E=d();o.startsWith("u:")&&!E.some(V=>V.key===o)&&(o="__custom"),R(),N()})(),{element:l,destroy:()=>{p=!0,pt===ce&&(pt=null),e.removeEventListener("pointerup",fe),e.removeEventListener("keyup",fe)}}}function oa(e){Ue("pp-wgk-base",dt);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let b of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${b}`,r.appendChild(l)}let a=document.createElement("div");a.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let b=document.createElement("span");b.className="pp-wgk-kicker",b.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(b)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),a.appendChild(i),e.subtitle){let b=_t(e.subtitle);b.className="pp-wgk-subtitle",a.appendChild(b)}let o=Ba(r,a,e);r.appendChild(a);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,r.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",r.appendChild(c),{root:r,body:c,header:a,titleEl:t,taglineEl:p,presetBar:o.element}}function Ce(e=2,r={}){Ue("pp-wgk-base",dt);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function ut(e=""){Ue("pp-wgk-base",dt);let r=document.createElement("div");return r.className=`pp-wgk-panel${e?` ${e}`:""}`,r}var Ct=0;function La(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function Ia(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function la(e,r,a,i={}){Ue("pp-wgk-base",dt),Ct+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Ct}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||rt,s=i.size||70,o=i.cap||"obsidian",p=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":ea),c=t.label||t.id,b=document.createElement("div");if(b.className="pp-wgk-knob",b.style.setProperty("--wgk-knob-size",`${s}px`),b.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let w=_t(c.toUpperCase());w.className="pp-wgk-knob-label",w.title=c,b.appendChild(w)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",c);let x=Be(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),v=Aa(o,n,p,Ct,x);l.appendChild(v),b.appendChild(l);let y=null;i.showValue!==!1&&(y=_t(""),y.className="pp-wgk-knob-value",b.appendChild(y));let m=v.querySelector(".pp-wgk-knob-arc"),C=v.querySelector(".pp-wgk-knob-arc-glow"),M=v.querySelector(".pp-wgk-knob-pointer"),f=document.createElement("span");f.className="pp-wgk-knob-aura",f.setAttribute("aria-hidden","true"),l.insertBefore(f,v),e&&Ha(e,b,l,C,m,n);let g=Number(t.minValue),u=Number(t.maxValue),d=Number(t.defaultValue),_=wt(t,Be(t,Number.isFinite(a)?a:d)),S=()=>{let w=Be(t,_),W=-135+w*270;if(m&&C)if(w>.004){let z=ta(50,50,41.5,-135,W);m.setAttribute("d",z),C.setAttribute("d",z),m.style.opacity="1",C.style.opacity="0.7"}else m.setAttribute("d",""),C.setAttribute("d","");M&&M.setAttribute("transform",`rotate(${W.toFixed(2)} 50 50)`),y&&(y.textContent=Gt(t,_)),l.setAttribute("aria-valuemin",String(g)),l.setAttribute("aria-valuemax",String(u)),l.setAttribute("aria-valuenow",String(_)),l.setAttribute("aria-valuetext",Gt(t,_))},L=(w,W=!1)=>{if(!Number.isFinite(w))return;let z=wt(t,Be(t,w));if(!W&&Math.abs(z-_)<1e-12){S();return}_=z,S(),W&&(i.onInput?i.onInput(_):Zt(e,t.id,_),Ia(b,t.id,_))},I=(w,W=!1)=>L(wt(t,Z(w)),W),R=null;l.addEventListener("pointerdown",w=>{if(!(w.button!==void 0&&w.button!==0)){R={pointerId:w.pointerId,startY:w.clientY,startNorm:Be(t,_)};try{l.setPointerCapture(w.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),w.preventDefault()}}),l.addEventListener("pointermove",w=>{if(!R||R.pointerId!==w.pointerId)return;let W=w.shiftKey?480:150;I(R.startNorm+(R.startY-w.clientY)/W,!0)});let N=w=>{!R||w&&R.pointerId!==w.pointerId||(R=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",N),l.addEventListener("pointercancel",N),l.addEventListener("lostpointercapture",N),l.addEventListener("wheel",w=>{w.preventDefault();let W=Be(t,_),z=(w.deltaY<0?1:-1)*(w.shiftKey?.008:.025);I(W+z,!0)},{passive:!1}),l.addEventListener("dblclick",()=>L(d,!0)),l.addEventListener("keydown",w=>{let W=Be(t,_);if(w.key==="ArrowUp"||w.key==="ArrowRight")W+=w.shiftKey?.1:.02;else if(w.key==="ArrowDown"||w.key==="ArrowLeft")W-=w.shiftKey?.1:.02;else if(w.key==="PageUp")W+=.1;else if(w.key==="PageDown")W-=.1;else if(w.key==="Home")W=0;else if(w.key==="End")W=1;else return;w.preventDefault(),I(W,!0)}),e&&ia(e,{paramId:t.id,getValue:()=>_,apply:w=>L(w,!0),defaultValue:d}),La(b,t.id,w=>L(w,!1)),S(),{el:b,info:t,getValue:()=>_,setValue:L,setFromCode:w=>{Number.isFinite(w)&&(_=wt(t,Be(t,w)),S())}}}function pa(e,r,a={}){Ue("pp-wgk-base",dt);let i=a.accent||rt,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${a.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,a.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),a.ariaLabel&&t.setAttribute("role","group"),a.ariaLabel&&t.setAttribute("aria-label",a.ariaLabel);let s=[],o=se(Math.round(r),0,Math.max(0,e.length-1)),p=se(Math.round(a.defaultIndex??r),0,Math.max(0,e.length-1)),c=()=>{s.forEach((l,x)=>{let v=x===o;l.setAttribute("aria-pressed",String(v)),l.style.borderColor=v?i:"",l.style.background=v?a.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",l.style.color=v?a.variant==="push"?"":"#ffffff":"",l.style.boxShadow=v&&a.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,x)=>{let v=document.createElement("button");v.type="button",v.className="pp-wgk-btn",v.title=l,v.setAttribute("aria-label",l);let y=_t(l);y.style.display="block",y.style.overflow="hidden",y.style.textOverflow="ellipsis",y.style.whiteSpace="nowrap",v.appendChild(y),v.addEventListener("click",()=>{o!==x&&(o=x,c(),a.onChange&&a.onChange(o))}),s.push(v),t.appendChild(v)});let b=(l,x=!1)=>{let v=se(Math.round(l),0,Math.max(0,e.length-1));if(v===o){c();return}o=v,c(),x&&a.onChange&&a.onChange(o)};if(a.node&&a.paramId){let l=a.paramId;ia(a.node,{paramId:l,getValue:()=>o,apply:x=>{let v=se(Math.round(x),0,Math.max(0,e.length-1));b(v,!0),Zt(a.node,l,v)},defaultValue:p})}return c(),{el:t,getIndex:()=>o,setIndex:b}}var Ge=32,pe=64,Kt=new WeakMap;function Da(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function Yt(e,r=0,a=1){let i=Number(e);return Number.isFinite(i)?se(i,r,a):r}function Qt(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(Ge),wave:new Float32Array(pe),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Na(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let i=r.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(a=i)}}catch{}if(!a)try{let i=r&&r.context;if(i&&typeof i.createAnalyser=="function"&&typeof r.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function Wa(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,i=null;try{a&&typeof a.getMeterState=="function"&&(i=a.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of s){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of o){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=Yt(t),e.meterPeak=Yt(n)}function $a(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let i=e.lastSample>0?se((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,Na(e),Wa(e,r);let t=0,n=0,s=0,o=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let M=e.timeFloat,f=0,g=0;for(let d=0;d<M.length;d++){let _=M[d];f+=_*_;let S=_<0?-_:_;S>g&&(g=S)}t=Math.sqrt(f/Math.max(1,M.length)),n=g;let u=Math.max(1,Math.floor(M.length/pe));for(let d=0;d<pe;d++)a.wave[d]=se(M[Math.min(M.length-1,d*u)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let M=e.timeBytes,f=0,g=0;for(let d=0;d<M.length;d++){let _=(M[d]-128)/128;f+=_*_;let S=_<0?-_:_;S>g&&(g=S)}t=Math.sqrt(f/Math.max(1,M.length)),n=g;let u=Math.max(1,Math.floor(M.length/pe));for(let d=0;d<pe;d++)a.wave[d]=se(((M[Math.min(M.length-1,d*u)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let M=e.freq.length,f=Math.max(2,Math.floor(M*.06)),g=Math.max(f+1,Math.floor(M*.28)),u=Math.max(g+1,Math.floor(M*.82)),d=(_,S)=>{let L=0,I=Math.min(M,S);for(let R=_;R<I;R++)L+=e.freq[R];return I>_?L/(I-_)/255:0};s=d(1,f),o=d(f,g),p=d(g,u);for(let _=0;_<Ge;_++){let S=_/Ge,L=(_+1)/Ge,I=Math.max(1,Math.floor(1+Math.pow(S,1.8)*(M-2))),R=Math.max(I+1,Math.floor(1+Math.pow(L,1.8)*(M-2))),N=0;for(let w=I;w<Math.min(M,R);w++)N=Math.max(N,e.freq[w]);a.spectrum[_]=Math.pow(N/255,.82)}}}catch{}let b=Z(Math.max(t*2.8,e.meterLevel));n=Z(Math.max(n*1.35,e.meterPeak,b*.82));let l=b>.014||n>.03;if(!c)for(let M=0;M<Ge;M++){let f=l?n*Math.pow(1-M/Ge,.8)*(.55+.45*Math.sin(r*.004+M*.7)):0;a.spectrum[M]+=(Math.max(0,f)-a.spectrum[M])*.25}let x=se(i*28,.05,.7),v=se(i*6.5,.02,.25);a.level+=(b-a.level)*(b>a.level?x:v),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-i*5.2)),a.bass+=(Z(s*1.25)-a.bass)*(s>a.bass?.45:.16),a.mid+=(Z(o*1.2)-a.mid)*(o>a.mid?.45:.16),a.high+=(Z(p*1.35)-a.high)*(p>a.high?.45:.16),a.active=l,a.time=r/1e3,e.slowLevel+=(b-e.slowLevel)*(b>e.slowLevel?.12:.045);let y=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let m=Z(Math.max(y*2.2,(n-e.slowLevel*.55)*1.15));a.transient=m,m>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,m*1.15)),e.springVel+=m*6.5),e.kick*=Math.exp(-i*4.8);let C=l?a.level*.55+a.peak*.65:0;return e.springVel+=(C-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=Z(Math.max(e.kick,e.spring*.55)),a}function Oa(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=Qt(e);return a.triedAnalyser=!0,a}let r=Kt.get(e);return r||(r=Qt(e),Kt.set(e,r)),r}function Jt(e){let r=Oa(e);return $a(r,Da())}var lt=[],za=new WeakMap,Xt=new WeakMap,Ft=new WeakMap,ct=0,yt=0;function Ha(e,r,a,i,t,n){lt.push({node:e,el:r,stage:a,glowEl:i,arcEl:t,accent:n,deadFrames:0}),Ka()}function Ga(e){let r=(e||rt).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Rt(e,r){let[a,i,t]=Ga(e);return`rgba(${a},${i},${t},${Z(r).toFixed(3)})`}function Ua(e,r){if(!e||Xt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",a.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(pe),new Float32Array(pe),new Float32Array(pe)],deadFrames:0};r.overlayList.push(n),Xt.set(e,n)}function qa(e,r,a,i){let t=Ft.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Ft.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>Ua(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function ja(e,r,a){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let p=a/1e3,c=r.level,b=r.peak,l=Math.min(1.4,r.spring),x=Z(c*.62+l*.48+b*.18),v=rt;e.trails.pop();let y=new Float32Array(pe);for(let d=0;d<pe;d++){let _=r.wave[d]||0,S=Math.sin(p*2.2+d*.36)*.14+Math.sin(p*3.7+d*.91)*.05;y[d]=_*(.35+b*.9+l*.35)+S*(r.active?.25:.55)}e.trails.unshift(y),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let m=o*.58,C=o*(.04+Math.min(.14,x*.1+b*.055));for(let d=e.trails.length-1;d>=0;d--){let _=e.trails[d],S=(.1+x*.32)*(1-d*.3);n.beginPath();for(let L=0;L<pe;L++){let I=L/(pe-1)*s,R=m+_[L]*C;L===0?n.moveTo(I,R):n.lineTo(I,R)}n.strokeStyle=Rt(v,S),n.lineWidth=Math.max(.7,(.8+x*1.35)*(1-d*.2)*(s/480)),n.lineJoin="round",n.shadowColor=v,n.shadowBlur=4+b*8+l*5,n.stroke()}let M=Ge,f=Math.max(1,s*.0035),g=Math.max(1.2,(s-f*(M-1))/M-f),u=o*(.06+Math.min(.2,x*.15+l*.06));for(let d=0;d<M;d++){let _=r.spectrum[d]||0;!r.active&&_<.01&&(_=.05+.05*Math.max(0,Math.sin(p*2.4+d*.55)));let S=Math.pow(Z(_),.85)*(.35+x*.75),L=Math.max(1,S*u),I=d*(g+f),R=n.createLinearGradient(0,o,0,o-L);R.addColorStop(0,Rt(rt,.08+x*.18)),R.addColorStop(.65,Rt(kt,.2+x*.3)),R.addColorStop(1,`rgba(74,222,128,${(.16+x*.42).toFixed(3)})`),n.fillStyle=R,n.shadowColor=v,n.shadowBlur=2+b*5,n.fillRect(I,o-L,g,L)}n.restore()}function Tt(e){ct=0;let r=!1;for(let a=lt.length-1;a>=0;a--){let i=lt[a];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&lt.splice(a,1);continue}i.deadFrames=0,r=!0;let t=i.el.closest(".pp-wgk");t&&qa(t,i.node,i.accent,e);let n=Jt(i.node),s=Z(n.level*.52+n.peak*.42+n.kick*.55),o=se(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=se(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}lt.forEach(a=>{if(!a.el.isConnected)return;let i=a.el.closest(".pp-wgk");if(!i)return;let t=Ft.get(i);if(!t)return;let n=Jt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(r=!0,ja(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=za.get(s);if(!o)continue;let p=Number(s.dataset.ppSet||"0");e-p>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",Z(n.level*.5+n.kick*.7).toFixed(3))}}),r?(yt=0,ct=requestAnimationFrame(Tt)):(yt+=1,yt<40&&(ct=requestAnimationFrame(Tt)))}function Ka(){typeof requestAnimationFrame=="function"&&(ct||(yt=0,ct=requestAnimationFrame(Tt)))}var ca={identifier:"com.riffbox.wam.surge-hybrid",name:"PocketProd SurgeHybrid",vendor:"PocketProd.",description:"Dual-scene hybrid polyphonic synth with Classic, FM2, FM3 and Wavetable oscillator algorithms, dual state-variable filters and Waveshaper drive.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["instrument","synth","hybrid","fm","wavetable","surge"],isInstrument:!0,website:"",hasAudioInput:!1,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!0,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Ya=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=a,n=Math.PI*2,s=(f,g,u)=>f<g?g:f>u?u:f,o=10,p=["Classic","FM 2","FM 3","Wavetable"],c=["Saw","Square","Pulse","Triangle","Sine"],b=[4,2,1,.5,.25,1/3,1/6],l=(f,g,u)=>{if(f===0)return 2*g-1;if(f===1)return g<.5?.85:-.85;if(f===2){let d=.15+u*.7;return g<d?.9:-.6}return f===3?1-4*Math.abs(g-.5):Math.sin(n*g)},x=(f,g,u)=>{let d=l(f,u,g),_=l((f+1)%5,u,1-g),S=Math.sin(n*u*(1+Math.floor(g*4)));return(d*(1-g)+_*g*.8+S*.25*g)*.8},v=(f,g,u,d,_)=>{let S=_-Math.floor(_);if(f===0)return l(g,S,u)*.9;if(f===1){let L=u*7.5;return Math.sin(n*S+L*Math.sin(n*S*d))*.85}if(f===2){let L=u*6,I=Math.sin(n*S*d*.5)*L*.55,R=Math.sin(n*S*d+I)*L;return Math.sin(n*S+R)*.8}return x(g,u,S)},y=(f,g,u,d,_,S,L)=>f.stage===0?0:(f.stage===1?(f.level+=1/Math.max(.002,g)/S,f.level>=1&&(f.level=1,f.stage=2)):f.stage===2?f.level+=(d-f.level)*Math.min(1,1/Math.max(.002,u)/S):f.stage===3?f.level+=(d-f.level)*.01:(f.level-=f.level/Math.max(.004,_)/S,f.level<=3e-4&&(f.level=0,f.stage=0)),f.level),m=(f,g,u,d,_,S)=>new t(f,Object.assign({type:"float",label:g,defaultValue:u,minValue:d,maxValue:_},S||{})),C=(f,g,u,d)=>new t(f,{type:"choice",label:g,defaultValue:u,minValue:0,maxValue:d.length-1,choices:d});class M extends i{constructor(g){super(g),this._blocks=0}_generateWamParameterInfo(){let g=(u,d,_)=>{let S={};return S[`${u}Algo`]=C(`${u}Algo`,"Osc Algorithm",d,p),S[`${u}Wave`]=C(`${u}Wave`,"Wave / Source",_,c),S[`${u}Shape`]=m(`${u}Shape`,"Shape / FM Index / WT Pos",.35,0,1),S[`${u}Ratio`]=m(`${u}Ratio`,"FM Ratio",2,.25,8),S[`${u}Level`]=m(`${u}Level`,"Scene Level",.75,0,1),S[`${u}Oct`]=C(`${u}Oct`,"Scene Octave",2,["-2","-1","0","+1","+2"]),S[`${u}Detune`]=m(`${u}Detune`,"Scene Detune",0,-50,50,{units:"ct"}),S[`${u}Pan`]=m(`${u}Pan`,"Scene Pan",u==="a"?-.2:.2,-1,1),S};return Object.assign({bpm:m("bpm","Tempo",120,60,180,{units:"BPM"}),sceneMix:m("sceneMix","Scene A / B Blend",.5,0,1),f1Type:C("f1Type","Filter 1 Type",0,["Low Pass","Band Pass","High Pass","Notch"]),f1Cutoff:m("f1Cutoff","Filter 1 Cutoff",2400,30,18e3,{units:"Hz",exponent:.6}),f1Res:m("f1Res","Filter 1 Resonance",.3,0,1),f2Type:C("f2Type","Filter 2 Type",2,["Low Pass","Band Pass","High Pass","Notch"]),f2Cutoff:m("f2Cutoff","Filter 2 Cutoff",6800,30,18e3,{units:"Hz",exponent:.6}),f2Res:m("f2Res","Filter 2 Resonance",.2,0,1),filterRoute:C("filterRoute","Filter Routing",1,["Serial","Parallel"]),filterMix:m("filterMix","Parallel Mix",.45,0,1),ampA:m("ampA","Amp Attack",.006,0,1),ampD:m("ampD","Amp Decay",.28,0,1),ampS:m("ampS","Amp Sustain",.72,0,1),ampR:m("ampR","Amp Release",.24,0,1),modA:m("modA","Mod Attack",.005,0,1),modD:m("modD","Mod Decay",.24,0,1),modS:m("modS","Mod Sustain",.3,0,1),modR:m("modR","Mod Release",.3,0,1),modFilterAmt:m("modFilterAmt","Filter Env Amount",.55,0,1),lfoRate:C("lfoRate","LFO Rate",3,["1/1","1/2","1/4","1/8","1/16","1/8T","1/16T"]),lfoTarget:C("lfoTarget","LFO Target",1,["Off","Cutoff","Pitch","Shape","Volume"]),lfoDepth:m("lfoDepth","LFO Depth",.25,0,1),drive:m("drive","Waveshaper Drive",.2,0,1),driveTone:m("driveTone","Post Drive Tone",.65,0,1),master:m("master","Master",.8,0,1)},g("a",0,0),g("b",2,1))}_initialize(){super._initialize(),this._sr=r.sampleRate||48e3,this._voices=[];for(let g=0;g<o;g++)this._voices.push({active:!1,pitch:60,freq:261.6,vel:.8,gate:!1,age:0,phA:0,phB:0,ic1:new Float32Array(4),ic2:new Float32Array(4),amp:{stage:0,level:0},mod:{stage:0,level:0}});this._age=0,this._lfoPhase=0,this._toneL=0,this._toneR=0,this._drivePh=0}_noteOn(g,u){let d=null,_=null;for(let S=0;S<o;S++){let L=this._voices[S];if(!L.active){d=L;break}(!_||L.age<_.age)&&(_=L)}d||(d=_),d.active=!0,d.pitch=g,d.freq=440*Math.pow(2,(g-69)/12),d.vel=s(u,.05,1),d.gate=!0,d.age=++this._age,d.phA=0,d.phB=0,d.ic1.fill(0),d.ic2.fill(0),d.amp.stage=1,d.amp.level=0,d.mod.stage=1,d.mod.level=0}_noteOff(g){for(let u=0;u<o;u++){let d=this._voices[u];d.active&&d.gate&&d.pitch===g&&(d.gate=!1,d.amp.stage!==0&&(d.amp.stage=4),d.mod.stage!==0&&(d.mod.stage=4))}}_allOff(){for(let g=0;g<o;g++){let u=this._voices[g];u.active=!1,u.gate=!1,u.amp.stage=0,u.amp.level=0,u.mod.stage=0,u.mod.level=0}}_onMidi(g){let u=g&&g.bytes;if(!u||u.length<2)return;let d=u[0]&240,_=u[1]&127,S=u[2]==null?0:u[2]&127;d===144&&S>0?this._noteOn(_,S/127):d===128||d===144&&S===0?this._noteOff(_):d===176&&(_===123||_===120)&&this._allOff()}_process(g,u,d,_){let S=_[0];if(!S||S.length===0)return;let L=S[0],I=S.length>1?S[1]:null,R=this._sr,N=this._parameterInterpolators,w=O=>N[O]?N[O].values[g]:0,W=s(w("bpm"),60,180),z=s(w("sceneMix"),0,1),ne=s(Math.round(w("f1Type")),0,3),qe=s(w("f1Cutoff"),30,R*.42),xe=s(w("f1Res"),0,1),ie=s(Math.round(w("f2Type")),0,3),Le=s(w("f2Cutoff"),30,R*.42),fe=s(w("f2Res"),0,1),ce=Math.round(w("filterRoute"))===1,ve=s(w("filterMix"),0,1),P=[.002+Math.pow(s(w("ampA"),0,1),2)*3,.004+Math.pow(s(w("ampD"),0,1),2)*3,s(w("ampS"),0,1),.005+Math.pow(s(w("ampR"),0,1),2)*4],E=[.002+Math.pow(s(w("modA"),0,1),2)*3,.004+Math.pow(s(w("modD"),0,1),2)*3,s(w("modS"),0,1),.005+Math.pow(s(w("modR"),0,1),2)*4],V=s(w("modFilterAmt"),0,1),q=s(Math.round(w("lfoRate")),0,b.length-1),G=W/60/b[q]/R,j=s(Math.round(w("lfoTarget")),0,4),ke=s(w("lfoDepth"),0,1),je=s(w("drive"),0,1),Ke=s(w("driveTone"),0,1),Ye=s(w("master"),0,1)*.62,ye=[];for(let O of["a","b"])ye.push({algo:s(Math.round(w(`${O}Algo`)),0,3),wave:s(Math.round(w(`${O}Wave`)),0,4),shape:s(w(`${O}Shape`),0,1),ratio:s(w(`${O}Ratio`),.25,8),level:s(w(`${O}Level`),0,1),oct:Math.round(w(`${O}Oct`))-2,det:s(w(`${O}Detune`),-50,50),pan:s(w(`${O}Pan`),-1,1)});let nt=ye[0].level*Math.sqrt(Math.max(1e-4,1-z*.75)),gt=ye[1].level*Math.sqrt(Math.max(1e-4,.25+z*.75))*.85,mt=.35+xe*12,Ie=.35+fe*12,ht=this._voices,Re=this._lfoPhase,De=this._toneL,Qe=this._toneR,k=this._drivePh,Je=.02+Ke*Ke*.45,Ne=1+je*10;for(let O=g;O<u;O++){Re+=G,Re>=1&&(Re-=1),k+=.25/R,k>=1&&(k-=1);let We=Math.sin(n*Re)*ke,Xe=0,h=0;for(let U=0;U<o;U++){let F=ht[U];if(!F.active)continue;let Y=y(F.amp,P[0],P[1],P[2],P[3],R,F.gate),ee=y(F.mod,E[0],E[1],E[2],E[3],R,F.gate);if(F.amp.stage===0){F.active=!1;continue}let de=ee*V*5,_e=0,$e=0,Ze=1;j===1?de+=We*4:j===2?_e=We*12:j===3?$e=We*.45:j===4&&(Ze=1-Math.max(0,We)*.8);let st=s(qe*Math.pow(2,de),25,R*.44),et=s(Le*Math.pow(2,de),25,R*.44),Me=Math.tan(Math.PI*st/R),be=1/mt,tt=1/(1+Me*(Me+be)),ue=Me*tt,Ee=Me*ue,we=Math.tan(Math.PI*et/R),oe=1/Ie,Se=1/(1+we*(we+oe)),ge=we*Se,Fe=we*ge,it=F.freq*Math.pow(2,_e/12),me=ye[0],H=it*Math.pow(2,me.oct+me.det/1200);F.phA+=H/R,F.phA>=1&&(F.phA-=Math.floor(F.phA));let le=v(me.algo,me.wave,s(me.shape+$e,0,1),me.ratio,F.phA)*nt,Q=ye[1],Ae=it*Math.pow(2,Q.oct+Q.det/1200);F.phB+=Ae/R,F.phB>=1&&(F.phB-=Math.floor(F.phB));let he=v(Q.algo,Q.wave,s(Q.shape-$e,0,1),Q.ratio,F.phB)*gt,ot=Math.cos((me.pan+1)*Math.PI*.25),Oe=Math.sin((me.pan+1)*Math.PI*.25),Te=Math.cos((Q.pan+1)*Math.PI*.25),ze=Math.sin((Q.pan+1)*Math.PI*.25),Ve=(le*ot+he*Te)*.62,He=(le*Oe+he*ze)*.62,re=F.ic1[0],K=F.ic1[1],J=F.ic1[2],X=F.ic1[3],te=Ve-K,$=tt*re+ue*te,ae=K+ue*re+Ee*te;re=2*$-re,K=2*ae-K;let Lt=ne===0?ae:ne===1?$:ne===2?Ve-be*$-ae:Ve-be*$;te=He-X,$=tt*J+ue*te,ae=X+ue*J+Ee*te,J=2*$-J,X=2*ae-X;let It=ne===0?ae:ne===1?$:ne===2?He-be*$-ae:He-be*$;F.ic1[0]=re,F.ic1[1]=K,F.ic1[2]=J,F.ic1[3]=X;let St=ce?Ve:Lt,At=ce?He:It;re=F.ic2[0],K=F.ic2[1],J=F.ic2[2],X=F.ic2[3],te=St-K,$=Se*re+ge*te,ae=K+ge*re+Fe*te,re=2*$-re,K=2*ae-K;let Dt=ie===0?ae:ie===1?$:ie===2?St-oe*$-ae:St-oe*$;te=At-X,$=Se*J+ge*te,ae=X+ge*J+Fe*te,J=2*$-J,X=2*ae-X;let Nt=ie===0?ae:ie===1?$:ie===2?At-oe*$-ae:At-oe*$;F.ic2[0]=re,F.ic2[1]=K,F.ic2[2]=J,F.ic2[3]=X;let da=ce?Lt*(1-ve)+Dt*ve:Dt,ua=ce?It*(1-ve)+Nt*ve:Nt,Wt=Y*F.vel*Ze;Xe+=da*Wt,h+=ua*Wt}let A=je>.001?Math.tanh(Xe*Ne)/Math.tanh(Ne):Xe,T=je>.001?Math.tanh(h*Ne)/Math.tanh(Ne):h;De+=Je*(A-De),Qe+=Je*(T-Qe);let B=De*Ye*1.3,D=Qe*Ye*1.3;B=Math.tanh(B*1.15)*.92,D=Math.tanh(D*1.15)*.92,L[O]=Number.isFinite(B)?B:0,I&&(I[O]=Number.isFinite(D)?D:0)}if(this._lfoPhase=Re,this._toneL=De,this._toneR=Qe,this._drivePh=k,this._blocks++,this._blocks>=8){this._blocks=0;try{this.port.postMessage({__ppMeter:{active:this._voices.some(O=>O.active)}})}catch{}}}}if(!a.PocketProdSurgeHybridProcessor){a.PocketProdSurgeHybridProcessor=M;try{r.registerProcessor(e,M)}catch(f){console.warn(f)}}return M},Et=class extends Ht{static async addModules(r,a){await super.addModules(r,a),await Pe(r.audioWorklet,Ya,a)}constructor(r){super(r,{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}})}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},Bt=class extends $t{constructor(r,a){super(r,a),Object.assign(this._descriptor,ca)}async createAudioNode(){await Et.addModules(this.audioContext,this.moduleId);let r=new Et(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a="#fb923c",i="#22d3ee",t=Math.PI*2,n={},s={};try{let[h,A]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);n=h||{},s=A||{}}catch(h){console.warn("SurgeHybrid GUI could not read parameters",h)}let o=new Map;for(let h of Object.values(n)){if(!h||typeof h!="object")continue;let A=typeof h.id=="string"&&h.id?h.id:"";A&&o.set(A,{...h,id:A})}let p=h=>{let A=s[h]?.value;return Number.isFinite(A)?A:o.get(h)?.defaultValue??0},c=(h,A)=>{o.get(h)&&Promise.resolve(r.setParameterValues({[h]:{id:h,value:A,normalized:!1}})).catch(()=>{})},b=h=>h>=1e3?`${(h/1e3).toFixed(2)} kHz`:`${Math.round(h)} Hz`,l=h=>`${Math.round(h*100)}%`,x=h=>`${Math.round(h*1e3)} ms`,v=h=>`${h>=0?"+":""}${Math.round(h)} ct`,y=h=>Math.abs(h)<.03?"C":h<0?`L${Math.round(-h*100)}`:`R${Math.round(h*100)}`,m=h=>`${h.toFixed(2)}\xD7`,C=h=>`${(h*24).toFixed(1)} dB`,M=h=>`${Math.round(h)} BPM`,f=oa({title:"SurgeHybrid",subtitle:"DUAL SCENE HYBRID",tagline:"Orange and charcoal modular synth with two blendable scenes, classic / FM / wavetable oscillators, dual SVF and waveshaper drive.",accent:a,variant:"black",screws:!0,presetId:ca.identifier,presets:[{name:"Granular Cloud",values:{bpm:120,sceneMix:.5,f1Type:0,f1Cutoff:3600,f1Res:.22,f2Type:2,f2Cutoff:5200,f2Res:.1,filterRoute:1,filterMix:.5,ampA:.28,ampD:.5,ampS:.72,ampR:.72,modA:.2,modD:.45,modS:.4,modR:.45,modFilterAmt:.35,lfoRate:4,lfoTarget:3,lfoDepth:.55,drive:.12,driveTone:.62,aAlgo:3,aWave:3,aShape:.72,aRatio:1,aLevel:.7,aOct:2,aDetune:-14,aPan:-.45,bAlgo:1,bWave:4,bShape:.6,bRatio:3.5,bLevel:.62,bOct:3,bDetune:12,bPan:.45,master:.76}},{name:"FM Glass Keys",values:{bpm:120,sceneMix:.72,f1Type:0,f1Cutoff:5200,f1Res:.18,f2Type:2,f2Cutoff:8200,f2Res:.1,filterRoute:1,filterMix:.45,ampA:.004,ampD:.36,ampS:.1,ampR:.48,modA:.004,modD:.26,modS:.08,modR:.35,modFilterAmt:.5,lfoRate:3,lfoTarget:0,lfoDepth:0,drive:.08,driveTone:.72,aAlgo:1,aWave:4,aShape:.3,aRatio:3.5,aLevel:.8,aOct:3,aDetune:0,aPan:-.15,bAlgo:2,bWave:4,bShape:.22,bRatio:2,bLevel:.62,bOct:3,bDetune:6,bPan:.2,master:.8}},{name:"Ambient Tape Pad",values:{bpm:120,sceneMix:.48,f1Type:0,f1Cutoff:1500,f1Res:.2,f2Type:1,f2Cutoff:2800,f2Res:.15,filterRoute:1,filterMix:.4,ampA:.42,ampD:.5,ampS:.84,ampR:.68,modA:.32,modD:.45,modS:.45,modR:.45,modFilterAmt:.28,lfoRate:0,lfoTarget:1,lfoDepth:.2,drive:.22,driveTone:.48,aAlgo:0,aWave:0,aShape:.36,aRatio:1,aLevel:.68,aOct:2,aDetune:-10,aPan:-.35,bAlgo:3,bWave:3,bShape:.45,bRatio:1,bLevel:.66,bOct:2,bDetune:10,bPan:.35,master:.78}},{name:"Evolving Texture",values:{bpm:120,sceneMix:.55,f1Type:0,f1Cutoff:1800,f1Res:.34,f2Type:3,f2Cutoff:4200,f2Res:.2,filterRoute:0,filterMix:.35,ampA:.3,ampD:.5,ampS:.8,ampR:.65,modA:.25,modD:.5,modS:.35,modR:.4,modFilterAmt:.58,lfoRate:2,lfoTarget:1,lfoDepth:.5,drive:.16,driveTone:.58,aAlgo:3,aWave:1,aShape:.55,aRatio:1,aLevel:.72,aOct:2,aDetune:-16,aPan:-.4,bAlgo:1,bWave:2,bShape:.48,bRatio:1.5,bLevel:.62,bOct:3,bDetune:16,bPan:.4,master:.78}},{name:"Hybrid Pad",values:{bpm:120,sceneMix:.45,f1Type:0,f1Cutoff:1400,f1Res:.22,f2Type:2,f2Cutoff:6200,f2Res:.15,filterRoute:1,filterMix:.5,ampA:.4,ampD:.5,ampS:.82,ampR:.55,modA:.35,modD:.45,modS:.45,modR:.4,modFilterAmt:.3,lfoRate:3,lfoTarget:1,lfoDepth:.18,drive:.12,driveTone:.6,aAlgo:0,aWave:0,aShape:.4,aRatio:1,aLevel:.72,aOct:2,aDetune:-8,aPan:-.3,bAlgo:3,bWave:3,bShape:.42,bRatio:1,bLevel:.68,bOct:2,bDetune:8,bPan:.3,master:.78}},{name:"FM Bell",values:{bpm:120,sceneMix:.68,f1Type:0,f1Cutoff:4200,f1Res:.2,f2Type:0,f2Cutoff:7600,f2Res:.12,filterRoute:1,filterMix:.45,ampA:.005,ampD:.3,ampS:.15,ampR:.4,modA:.005,modD:.22,modS:.1,modR:.3,modFilterAmt:.55,lfoRate:3,lfoTarget:0,lfoDepth:.1,drive:.1,driveTone:.7,aAlgo:1,aWave:4,aShape:.28,aRatio:3.5,aLevel:.78,aOct:2,aDetune:0,aPan:-.15,bAlgo:2,bWave:4,bShape:.22,bRatio:2,bLevel:.6,bOct:3,bDetune:6,bPan:.2,master:.8}},{name:"Wavetable Bass",values:{bpm:120,sceneMix:.25,f1Type:0,f1Cutoff:520,f1Res:.26,f2Type:2,f2Cutoff:3200,f2Res:.1,filterRoute:0,filterMix:.35,ampA:.005,ampD:.28,ampS:.84,ampR:.16,modA:.005,modD:.18,modS:.25,modR:.2,modFilterAmt:.45,lfoRate:3,lfoTarget:0,lfoDepth:0,drive:.22,driveTone:.55,aAlgo:3,aWave:3,aShape:.24,aRatio:1,aLevel:.86,aOct:1,aDetune:0,aPan:0,bAlgo:1,bWave:0,bShape:.3,bRatio:2,bLevel:.55,bOct:2,bDetune:0,bPan:0,master:.82}},{name:"Wide Lead",values:{bpm:120,sceneMix:.5,f1Type:0,f1Cutoff:4600,f1Res:.32,f2Type:1,f2Cutoff:3600,f2Res:.25,filterRoute:0,filterMix:.4,ampA:.01,ampD:.24,ampS:.72,ampR:.28,modA:.008,modD:.24,modS:.35,modR:.3,modFilterAmt:.42,lfoRate:3,lfoTarget:2,lfoDepth:.12,drive:.25,driveTone:.65,aAlgo:0,aWave:0,aShape:.38,aRatio:1,aLevel:.76,aOct:3,aDetune:-10,aPan:-.35,bAlgo:0,bWave:2,bShape:.42,bRatio:1,bLevel:.68,bOct:3,bDetune:10,bPan:.35,master:.8}},{name:"Dirty Stab",values:{bpm:120,sceneMix:.35,f1Type:0,f1Cutoff:1800,f1Res:.38,f2Type:2,f2Cutoff:4200,f2Res:.2,filterRoute:1,filterMix:.4,ampA:.005,ampD:.16,ampS:.12,ampR:.22,modA:.005,modD:.15,modS:.08,modR:.2,modFilterAmt:.62,lfoRate:3,lfoTarget:0,lfoDepth:0,drive:.62,driveTone:.52,aAlgo:1,aWave:2,aShape:.55,aRatio:4,aLevel:.82,aOct:2,aDetune:0,aPan:-.1,bAlgo:3,bWave:3,bShape:.5,bRatio:1,bLevel:.6,bOct:3,bDetune:0,bPan:.1,master:.76}}]}),g=f.root,u=f.body;g.classList.add("pp-sh"),g.style.background="repeating-linear-gradient(0deg, rgba(255,255,255,0.022) 0 1px, rgba(0,0,0,0.1) 1px 3px), radial-gradient(120% 80% at 16% 0%, rgba(249,115,22,0.27), transparent 56%), radial-gradient(100% 70% at 92% 6%, rgba(34,211,238,0.14), transparent 58%), linear-gradient(160deg, #261c15 0%, #0d0a08 55%, #18120e 100%)",g.style.setProperty("--wgk-line","rgba(251,146,60,0.18)"),g.style.setProperty("--wgk-ink-soft","#b9a999"),g.style.setProperty("--wgk-inset","rgba(0,0,0,0.28)"),g.style.setProperty("--wgk-value-bg","rgba(0,0,0,0.5)"),Ue("pp-sh-style",`.pp-sh .pp-wgk-tagline{color:#c7b6a6;}
.pp-sh-canvas{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(251,146,60,0.3);background:#080706;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.45);}
.pp-sh-card{display:flex;flex-direction:column;gap:7px;min-width:0;padding:8px;border-radius:11px;border:1px solid rgba(251,146,60,0.26);background:repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.1) 1px 3px), linear-gradient(160deg, #2c211a 0%, #14100d 54%, #1d1611 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -2px 5px rgba(0,0,0,0.45), 0 3px 8px rgba(0,0,0,0.3);}
.pp-sh-card--b{border-color:rgba(34,211,238,0.28);background:repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.1) 1px 3px), linear-gradient(160deg, #142127 0%, #0b1114 54%, #121b1f 100%);}
.pp-sh-card-head{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#fdba74;}
.pp-sh-card--b .pp-sh-card-head{color:#67e8f9;}
.pp-sh-card-head span:first-child{display:inline-flex;align-items:center;gap:5px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pp-sh-card-head span:first-child::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;flex:none;}
.pp-sh-card-head span:last-child{flex:none;font-size:7px;font-weight:600;letter-spacing:0.06em;color:#a8a29e;}
.pp-sh-sub{display:flex;align-items:center;gap:5px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#fdba74;}
.pp-sh-card--b .pp-sh-sub{color:#7dd3fc;}
.pp-sh-sub::after{content:"";flex:1 1 auto;height:1px;background:linear-gradient(90deg, rgba(251,146,60,0.36), transparent);}
.pp-sh-field{display:flex;flex-direction:column;gap:3px;min-width:0;}
.pp-sh-field-label{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#b8a99a;}
.pp-sh .pp-wgk-btn{min-height:31px;padding:0 1px;border-radius:6px;font-size:8px;letter-spacing:0;border-color:rgba(255,255,255,0.13);background:linear-gradient(180deg, rgba(255,255,255,0.09), rgba(0,0,0,0.28));color:#d6c8bc;}
.pp-sh .pp-wgk-btn[aria-pressed="true"]{color:#fff7ed;}
.pp-sh-card--b .pp-wgk-btn{color:#cbd5e1;}
.pp-sh .pp-wgk-section{color:#fdba74;}
.pp-sh .pp-wgk-section::after{background:linear-gradient(90deg, rgba(251,146,60,0.45), transparent);}
.pp-sh-knob-single{display:flex;justify-content:center;min-width:0;}
@media (max-width:350px){
  .pp-sh .pp-wgk-title-wrap{flex-basis:100%;}
  .pp-sh .pp-wgk-subtitle{text-align:left;}
}`);let d=document.createElement("canvas");d.width=520,d.height=200,d.className="pp-sh-canvas",d.setAttribute("aria-label","SurgeHybrid dual-scene waveform and filter visualizer"),u.appendChild(d);let _=new Map,S=new Map,L=new Map,I=(h,A=0)=>{let T=_.get(h);if(T)return T.getValue();let B=p(h);return Number.isFinite(B)?B:A},R=h=>{let A=S.get(h);return A?A.getIndex():Math.round(p(h))},N=(h,A,T={})=>{let B=o.get(A);if(!B)return null;let D=T.accent||a,U=la(r,B,p(A),{accent:D,size:T.size||48,cap:T.cap||"obsidian",label:T.label||B.label,format:T.format,pointerColor:T.pointerColor,onInput:F=>c(A,F)});return _.set(A,U),h.appendChild(U.el),U},w=(h,A,T={})=>{let B=o.get(A);if(!B)return null;let D=Array.isArray(B.choices)&&B.choices.length?B.choices:["Off","On"],U=T.columns||Math.min(4,D.length),F=T.accent||a,Y=pa(D,Math.round(p(A)),{accent:F,columns:U,variant:T.variant||"segment",ariaLabel:T.label||B.label||A,node:r,paramId:A,defaultIndex:Math.round(B.defaultValue??0),onChange:_e=>c(A,_e)});S.set(A,Y),L.set(A,_e=>Y.setIndex(Math.round(_e)));let ee=document.createElement("div");ee.className="pp-sh-field";let de=document.createElement("span");return de.className="pp-sh-field-label",de.textContent=T.labelText||B.label||A,ee.append(de,Y.el),h.appendChild(ee),Y},W=(h,A,T,B)=>{let D=ut(`pp-sh-card${B?" pp-sh-card--b":""}`),U=document.createElement("div");U.className="pp-sh-card-head";let F=document.createElement("span");F.textContent=`Scene ${A}`;let Y=document.createElement("span");Y.textContent=B?"FM / WT VOICE":"CLASSIC / FM VOICE",U.append(F,Y),D.appendChild(U),w(D,`${h}Algo`,{labelText:"Algorithm",columns:4,accent:T}),w(D,`${h}Wave`,{labelText:"Wave / Source",columns:3,accent:T}),w(D,`${h}Oct`,{labelText:"Octave",columns:5,accent:T});let ee=Ce(3,{gap:"8px 4px",narrowCols:2});return N(ee,`${h}Shape`,{accent:T,size:48,label:"Shape / FM / WT",format:l}),N(ee,`${h}Ratio`,{accent:T,size:48,label:"FM Ratio",format:m}),N(ee,`${h}Level`,{accent:T,size:48,label:"Level",format:l}),N(ee,`${h}Detune`,{accent:T,size:48,label:"Detune",format:v}),N(ee,`${h}Pan`,{accent:T,size:48,label:"Pan",format:y}),D.appendChild(ee),D};u.appendChild(W("a","A",a,!1)),u.appendChild(W("b","B",i,!0));let z=ut("pp-sh-card"),ne=document.createElement("div");ne.className="pp-sh-card-head";let qe=document.createElement("span");qe.textContent="Dual SVF Filter";let xe=document.createElement("span");xe.textContent="ROUTABLE",ne.append(qe,xe),z.appendChild(ne);let ie=document.createElement("div");ie.className="pp-sh-sub",ie.textContent="Filter 1 \xB7 Orange Channel",z.appendChild(ie),w(z,"f1Type",{labelText:"Filter 1 Type",columns:4,accent:a});let Le=Ce(2,{gap:"7px 6px",narrowCols:2});N(Le,"f1Cutoff",{accent:a,size:50,label:"F1 Cutoff",format:b}),N(Le,"f1Res",{accent:a,size:50,label:"F1 Resonance",format:l}),z.appendChild(Le);let fe=document.createElement("div");fe.className="pp-sh-sub",fe.textContent="Filter 2 \xB7 Cyan Channel",z.appendChild(fe),w(z,"f2Type",{labelText:"Filter 2 Type",columns:4,accent:i});let ce=Ce(2,{gap:"7px 6px",narrowCols:2});N(ce,"f2Cutoff",{accent:i,size:50,label:"F2 Cutoff",format:b}),N(ce,"f2Res",{accent:i,size:50,label:"F2 Resonance",format:l}),z.appendChild(ce);let ve=Ce(2,{gap:"7px 6px",narrowCols:2});w(ve,"filterRoute",{labelText:"Routing",columns:2,accent:"#f8fafc"});let P=document.createElement("div");N(P,"filterMix",{accent:"#f8fafc",size:50,label:"Parallel Mix",format:l}),ve.appendChild(P),z.appendChild(ve),u.appendChild(z);let E=ut("pp-sh-card"),V=document.createElement("div");V.className="pp-sh-card-head";let q=document.createElement("span");q.textContent="Modulation Matrix";let G=document.createElement("span");G.textContent="LFO \xB7 ADSR",V.append(q,G),E.appendChild(V),w(E,"lfoRate",{labelText:"LFO Rate",columns:4,accent:"#fdba74"}),w(E,"lfoTarget",{labelText:"LFO Target",columns:3,accent:"#fdba74"});let j=Ce(2,{gap:"7px 6px",narrowCols:2});N(j,"lfoDepth",{accent:"#fdba74",size:48,label:"LFO Depth",format:l}),N(j,"bpm",{accent:"#fdba74",size:48,label:"Tempo",format:M}),E.appendChild(j);let ke=document.createElement("div");ke.className="pp-sh-sub",ke.textContent="Amp Envelope",E.appendChild(ke);let je=Ce(4,{gap:"7px 4px",narrowCols:2});["A","D","S","R"].forEach((h,A)=>{N(je,`amp${h}`,{accent:"#fb923c",size:46,label:["Attack","Decay","Sustain","Release"][A],format:A===2?l:x})}),E.appendChild(je);let Ke=document.createElement("div");Ke.className="pp-sh-sub",Ke.textContent="Mod Envelope & Filter Amount",E.appendChild(Ke);let Ye=Ce(3,{gap:"7px 4px",narrowCols:2});["A","D","S","R"].forEach((h,A)=>{N(Ye,`mod${h}`,{accent:"#fbbf24",size:46,label:["Attack","Decay","Sustain","Release"][A],format:A===2?l:x})}),N(Ye,"modFilterAmt",{accent:"#fbbf24",size:46,label:"Filter Env Amt",format:l}),E.appendChild(Ye),u.appendChild(E);let ye=ut("pp-sh-card"),nt=document.createElement("div");nt.className="pp-sh-card-head";let gt=document.createElement("span");gt.textContent="Waveshaper Drive & Output";let mt=document.createElement("span");mt.textContent="SATURATION",nt.append(gt,mt),ye.appendChild(nt);let Ie=Ce(2,{gap:"8px 6px",narrowCols:2});N(Ie,"drive",{accent:a,size:54,label:"Drive",format:C}),N(Ie,"driveTone",{accent:a,size:54,label:"Post Drive Tone",format:l}),N(Ie,"sceneMix",{accent:"#f8fafc",size:54,label:"Scene A / B Blend",format:l}),N(Ie,"master",{accent:"#f8fafc",size:54,label:"Master",format:l}),ye.appendChild(Ie),u.appendChild(ye);let ht=h=>{let A=h&&h.detail&&h.detail.data;if(!A||!A.id)return;let T=o.get(A.id);if(!T)return;let B=Number(A.value);if(!Number.isFinite(B))return;A.normalized&&(B=T.minValue+B*(T.maxValue-T.minValue));let D=_.get(A.id);D&&D.setFromCode(B);let U=L.get(A.id);U&&U(B)};r.addEventListener("wam-automation",ht);let Re=(h,A)=>{let T=A-Math.floor(A);return h===0?2*T-1:h===1?T<.5?1:-1:h===2?T<.25?1:-1:h===3?1-4*Math.abs(T-.5):Math.sin(T*t)},De=(h,A)=>{let T=R(`${h}Algo`),B=R(`${h}Wave`),D=I(`${h}Shape`,.35),U=I(`${h}Ratio`,2),F=I(`${h}Detune`,0)/50,Y=A*(1+F*.025)+(h==="b"?.19:0),ee=Re(B,Y);if(T===0)return ee*(.72+.28*D);if(T===1)return Math.sin(Y*t+Math.sin(Y*t*U)*D*U*.9)*.9;if(T===2){let $e=Math.sin(Y*t+Math.sin(Y*t*(U+.5)*D*2.2)*1.8);return Math.tanh($e*(1+D*1.6))*.86}let de=1+Math.floor(D*3.99);return Re(B,Y*de+D*.3)*.82+Math.sin(Y*t*2.01)*.18},Qe=(h,A,T,B)=>{let D=A/Math.max(20,T);return h===0?1/Math.sqrt(1+Math.pow(D,2.6+B*2.2)):h===1?Math.exp(-Math.pow(Math.log2(D)*(1.7+B*1.3),2)):h===2?D/Math.sqrt(1+Math.pow(D,2.4+B*1.8)):1-Math.exp(-Math.pow(Math.log2(D)*(1.8+B),2))*.92},k=d.getContext("2d"),Je=0,Ne=!0,O=0,We=()=>{if(Ne){if(O+=.016,k){let h=d.width,A=d.height;k.clearRect(0,0,h,A);let T=k.createLinearGradient(0,0,h,A);T.addColorStop(0,"#17110d"),T.addColorStop(.52,"#090807"),T.addColorStop(1,"#14100e"),k.fillStyle=T,k.fillRect(0,0,h,A);let B=k.createRadialGradient(h*.24,12,4,h*.24,12,h*.65);B.addColorStop(0,"rgba(251,146,60,0.16)"),B.addColorStop(.55,"rgba(34,211,238,0.05)"),B.addColorStop(1,"rgba(0,0,0,0)"),k.fillStyle=B,k.fillRect(0,0,h,A);let D=typeof r.getMeterState=="function"?r.getMeterState():{active:!1},U=!!(D&&D.active),F=Math.max(0,Math.min(1,I("sceneMix",.5))),Y=I("bpm",120),ee=R("lfoRate"),de=[4,2,1,.5,.25,1/3,1/6][Math.max(0,Math.min(6,ee))]||1,_e=Y/60*(1/de),$e=I("lfoDepth",.25),Ze=R("lfoTarget"),st=Math.sin(O*_e*t)*$e,et=28,Me=110,be=et+Me*.5;k.strokeStyle="rgba(255,255,255,0.055)",k.lineWidth=1;for(let H=0;H<=4;H++){let le=et+Me/4*H;k.beginPath(),k.moveTo(12,le+.5),k.lineTo(h-12,le+.5),k.stroke()}for(let H=12;H<=h-12;H+=36)k.beginPath(),k.moveTo(H+.5,et),k.lineTo(H+.5,et+Me),k.stroke();k.strokeStyle="rgba(255,255,255,0.14)",k.beginPath(),k.moveTo(12,be),k.lineTo(h-12,be),k.stroke();let tt=(H,le,Q,Ae)=>{let he=I(`${H}Level`,.75),ot=R(`${H}Oct`)-2,Oe=I(`${H}Pan`,Ae?.2:-.2),Te=Me*.42*(.28+.72*he)*(.32+.68*Q);H==="a"&&Ze===4&&(Te*=1+st*.5),H==="b"&&Ze===4&&(Te*=1-st*.5);let ze=Ze===2?st*.8:0,Ve=1.8*Math.pow(2,ot*.42)*(H==="b"?1.16:1),He=16+Oe*8,re=Ve*(.9+.1*Math.sin(O*.35+(Ae?1.4:0)));k.save(),k.globalAlpha=.28+.72*Q,k.strokeStyle=le,k.lineJoin="round",(U||Q>.6)&&(k.shadowColor=le,k.shadowBlur=8+Q*6),k.lineWidth=2.4,k.beginPath();for(let K=0;K<=220;K++){let J=K/220,X=He+J*(h-32-Math.abs(Oe)*8),te=J*re*2.2+O*(.42+Ve*.12)+ze,$=be-Xe(De(H,te),-1.2,1.2)*Te;K===0?k.moveTo(X,$):k.lineTo(X,$)}k.stroke(),k.globalAlpha*=.42,k.lineWidth=1.1,k.beginPath();for(let K=0;K<=170;K++){let J=K/170,X=He+J*(h-32-Math.abs(Oe)*8),te=J*re*2.2+O*(.42+Ve*.12)+ze+.045,$=be-Xe(De(H,te),-1.2,1.2)*Te*.82;K===0?k.moveTo(X,$):k.lineTo(X,$)}k.stroke(),k.restore()};tt("a","#fb923c",1-F,!1),tt("b","#22d3ee",F,!0);let ue=16,Ee=136,we=A-18;k.fillStyle="rgba(255,255,255,0.1)",k.fillRect(ue,we,Ee,4),k.fillStyle="#fb923c",k.fillRect(ue,we,Ee*(1-F),4),k.fillStyle="#22d3ee",k.fillRect(ue+Ee*(1-F),we,Ee*F,4),k.strokeStyle="#f8fafc",k.lineWidth=1.5,k.beginPath(),k.moveTo(ue+Ee*(1-F),we-3),k.lineTo(ue+Ee*(1-F),we+7),k.stroke();let oe=168,Se=h-oe-14,ge=A-34,Fe=25;k.fillStyle="rgba(0,0,0,0.32)",k.fillRect(oe,ge,Se,Fe),k.strokeStyle="rgba(255,255,255,0.1)",k.strokeRect(oe+.5,ge+.5,Se-1,Fe-1);let it=(H,le,Q,Ae)=>{k.beginPath();for(let he=0;he<=Se;he+=3){let ot=he/Se,Oe=30*Math.pow(600,ot),Te=Qe(H,Oe,le,Q),ze=ge+Fe-2-Math.max(0,Math.min(1,Te))*(Fe-4);he===0?k.moveTo(oe+he,ze):k.lineTo(oe+he,ze)}k.strokeStyle=Ae,k.lineWidth=1.4,k.stroke()};it(R("f1Type"),I("f1Cutoff",2400),I("f1Res",.3),"rgba(251,146,60,0.8)"),it(R("f2Type"),I("f2Cutoff",6800),I("f2Res",.2),"rgba(34,211,238,0.75)");let me=(H,le)=>{let Q=Math.log(Math.max(30,Math.min(18e3,H))/30)/Math.log(600),Ae=oe+Q*Se;k.strokeStyle=le,k.lineWidth=1,k.beginPath(),k.moveTo(Ae,ge),k.lineTo(Ae,ge+Fe),k.stroke()};me(I("f1Cutoff",2400),"rgba(251,146,60,0.55)"),me(I("f2Cutoff",6800),"rgba(34,211,238,0.55)"),k.font='700 9px "JetBrains Mono", ui-monospace, monospace',k.textBaseline="top",k.textAlign="left",k.fillStyle="#fdba74",k.fillText("DUAL SCENE \xB7 LIVE WAVEFORM",14,8),k.textAlign="right",k.fillStyle="#9ddbe8",k.fillText(`A ${Math.round((1-F)*100)}% / B ${Math.round(F*100)}%`,h-14,8),k.font='700 7.5px "JetBrains Mono", ui-monospace, monospace',k.textBaseline="bottom",k.textAlign="left",k.fillStyle="rgba(253,186,116,0.8)",k.fillText(`A \xB7 ${["CLASSIC","FM 2","FM 3","WT"][Math.max(0,Math.min(3,R("aAlgo")))]}`,16,A-2),k.fillStyle="rgba(103,232,249,0.75)",k.textAlign="right",k.fillText(`B \xB7 ${["CLASSIC","FM 2","FM 3","WT"][Math.max(0,Math.min(3,R("bAlgo")))]} \xB7 SVF`,h-14,A-2)}Je=requestAnimationFrame(We)}},Xe=(h,A,T)=>Math.max(A,Math.min(T,h));return Je=requestAnimationFrame(We),g.disconnectGui=()=>{Ne=!1,cancelAnimationFrame(Je),r.removeEventListener("wam-automation",ht)},g}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{Bt as default};
