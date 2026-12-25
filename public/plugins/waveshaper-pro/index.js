var ua=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Nt=ua,ga=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,o),t.length),p=Math.min(this._storageCapacity()-o,l),c=l-p;return this._copy(t,0,this.storage,o,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(o+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===n)return 0;let l=!Number.isInteger(t),p=Math.min(this._availableRead(n,o),l?t.length:t);if(l){let c=Math.min(this._storageCapacity()-n,p),u=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,u)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let o=t-n-1;return n>=t&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(t,n,o,l,p){for(let c=0;c<p;c++)o[l+c]=t[n+c]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},Tt=ga,ha=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,o,l=void 0){if(l===void 0?l=r.DefaultArrayCapacity:l=Math.max(l,r.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*l;return t.getStorageForCapacity(p,o)}constructor(t,n,o,l,p=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(t)!=this._arrayLength&&(o=!1),o}read(t,n){if(t.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;n&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},ma=ha;var ba=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,o=void 0){o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent);let l=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,o,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,u)=>{let s=0;switch(c){case"wam-automation":s=r.WamAutomationEventBytes;break;case"wam-transport":s=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":s=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":s=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=s,this._encodeEventType[c]=u,this._decodeEventType[u]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=n,l===void 0?l=r.DefaultExtraBytesPerEvent:l=Math.max(l,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,o){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(o)?o:-1),l+=8,l}_encode(t){let n=0,{type:o,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[o];n=this._writeHeader(p,o,l);let{data:c}=t,u=this._encodeParameterId[c.id],{value:s,normalized:d}=c;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,s),n+=8,this._eventBytesView.setUint8(n,d?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[o];n=this._writeHeader(p,o,l);let{data:c}=t,{currentBar:u,currentBarStarted:s,tempo:d,timeSigNumerator:g,timeSigDenominator:b,playing:f}=c;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,s),n+=8,this._eventBytesView.setFloat64(n,d),n+=8,this._eventBytesView.setUint8(n,g),n+=1,this._eventBytesView.setUint8(n,b),n+=1,this._eventBytesView.setUint8(n,f?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[o];n=this._writeHeader(p,o,l);let{data:c}=t,{bytes:u}=c,s=0;for(;s<3;)this._eventBytesView.setUint8(n,u[s]),n+=1,s++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:g}=t;p=new TextEncoder().encode(g.instanceId)}else{let{data:g}=t;p=g.bytes}let c=p.length,u=this._eventSizeBytes[o];n=this._writeHeader(u+c,o,l),this._eventBytesView.setUint32(n,c),n+=4;let s=n+c;s>this._eventBytesAvailable&&console.error(`Event requires ${s} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let o=this._eventBytesView.getFloat64(t);switch(o===-1&&(o=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let u=this._decodeParameterId[l];return{type:n,time:o,data:{id:u,value:p,normalized:c}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let s=this._eventBytesView.getUint8(t);t+=1;let d=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:o,data:{currentBar:l,currentBarStarted:p,tempo:c,timeSigNumerator:u,timeSigDenominator:s,playing:d}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],p=0;for(;p<3;)l[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:o,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(l);if(p.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let u={instanceId:new TextDecoder().decode(p)};return{type:n,time:o,data:u}}else return{type:n,time:o,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,o=this._rb.availableWrite,l=0,p=0;for(;p<n;){let c=t[p],u=this._encode(c),s=u.byteLength,d=0;if(o>=s)s===0?l++:d=this._rb.push(u);else break;o-=d,p++}return p-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,o=0;for(;n>0;){o=this._rb.pop(this._eventSizeArray),n-=o;let l=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,l-4);o=this._rb.pop(p),n-=o;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let o=-1;n in this._parameterCodes?o=this._parameterCodes[n]:(o=this._generateParameterCode(),this._parameterCodes[n]=o),this._encodeParameterId[n]=o,this._decodeParameterId[o]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},Dt=ba,fa=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},Me=fa,wa=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},xa=wa,ka=e=>{let a=globalThis,r=(p,c)=>c===0?p:p**1.5**-c,i=(p,c)=>c===0?p:p**1.5**c,t=(p,c,u,s=0)=>r(c===0&&u===1?p:(p-c)/(u-c)||0,s),n=(p,c,u,s=0)=>c===0&&u===1?i(p,s):i(p,s)*(u-c)+c,o=(p,c,u)=>p>=c&&p<=u;class l{constructor(c,u={}){let{type:s,label:d,defaultValue:g,minValue:b,maxValue:f,discreteStep:P,exponent:w,choices:k,units:E}=u;s===void 0&&(s="float"),d===void 0&&(d=""),g===void 0&&(g=0),k===void 0&&(k=[]),s==="boolean"||s==="choice"?(P=1,b=0,k.length?f=k.length-1:f=1):(b===void 0&&(b=0),f===void 0&&(f=1),P===void 0&&(P=0),w===void 0&&(w=0),E===void 0&&(E=""));let A=`Param config error | ${c}: `;if(b>=f)throw Error(A.concat("minValue must be less than maxValue"));if(!o(g,b,f))throw Error(A.concat("defaultValue out of range"));if(P%1||P<0)throw Error(A.concat("discreteStep must be a non-negative integer"));if(P>0&&(b%1||f%1||g%1))throw Error(A.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(s==="choice"&&!k.length)throw Error(A.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=d,this.type=s,this.defaultValue=g,this.minValue=b,this.maxValue=f,this.discreteStep=P,this.exponent=w,this.choices=k,this.units=E}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=l)}return l},va=ka,ya=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(o,l,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=o;this._discrete=!!c,this._N=this._discrete?0:l,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===i)return;let{id:l}=this.info,p=t._tableReferences[o];if(p){let c=p.indexOf(l);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[o],delete t._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,o].join("_"),p=this._tableKey,{id:c}=this.info;if(l!==p){if(t._tables[l]){let u=t._tableReferences[l];u?u.push(c):t._tableReferences[l]=[c]}else{let u=Math.abs(o);u=Math.pow(3-u,u*(u+2));let s=u===1,d=this._N,g=new Float32Array(d+1);if(s)for(let b=0;b<=d;++b)g[b]=b/d;else for(let b=0;b<=d;++b)g[b]=(b/d)**u;t._tables[l]=g,t._tableReferences[l]=[c]}this._removeTableReference(p),this._skew=o,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(o,l=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,l){if(this.done)return;let p=l-o,c=0,u=this._N-this._n;if(this._discrete||!u)c=p;else{if(u<p&&(c=Math.min(p-u,r),l-=c),l>o)if(this._inverted)for(let s=o;s<l;++s){let d=1-this._table[this._N-++this._n];this.values[s]=this._startValue+d*this._deltaValue}else for(let s=o;s<l;++s){let d=this._table[++this._n];this.values[s]=this._startValue+d*this._deltaValue}c>0&&(o=l,l+=c)}c>0&&(this.values.fill(this._endValue,o,l),this._filled+=c),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},_a=ya,Ea=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:o,WamParameter:l,WamParameterInterpolator:p}=t;class c extends r{constructor(s){super();let{groupId:d,moduleId:g,instanceId:b,useSab:f}=s.processorOptions;if(!g)throw Error("must provide moduleId argument in processorOptions!");if(!b)throw Error("must provide instanceId argument in processorOptions!");this.groupId=d,this.moduleId=g,this.instanceId=b,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!f&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...s){let d=0;for(;d<s.length;)this._eventQueue.push({id:0,event:s[d]}),d++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...s){i.emitEvents(this,...s)}clearEvents(){this._eventQueue=[]}process(s,d,g){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let b=this._getProcessingSlices(),f=0;for(;f<b.length;){let{range:P,events:w}=b[f],[k,E]=P,A=0;for(;A<w.length;)this._processEvent(w[A]),A++;this._interpolateParameterValues(k,E),this._process(k,E,s,d,g),f++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(s=>{let d=this._parameterInfo[s];this._parameterState[s]=new l(this._parameterInfo[s]),this._parameterInterpolators[s]=new p(d,256)})}_configureSab(){let d=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(d),this._eventReader.setParameterIds(d)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:d}})}async _onMessage(s){if(s.data.request){let{id:d,request:g,content:b}=s.data,f={id:d,response:g},P=g.split("/"),w=P[0],k=P[1];if(f.content="error",w==="get")if(k==="parameterInfo"){let{parameterIds:E}=b;E.length||(E=Object.keys(this._parameterInfo));let A={},v=0;for(;v<E.length;){let x=E[v];A[x]=this._parameterInfo[x],v++}f.content=A}else if(k==="parameterValues"){let{normalized:E,parameterIds:A}=b;f.content=this._getParameterValues(E,A)}else k==="state"?f.content=this._getState():k==="compensationDelay"&&(f.content=this.getCompensationDelay());else if(w==="set"){if(k==="parameterValues"){let{parameterValues:E}=b;this._setParameterValues(E,!0),delete f.content}else if(k==="state"){let{state:E}=b;this._setState(E),delete f.content}}else if(w==="add"){if(k==="event"){let{event:E}=b;this._eventQueue.push({id:d,event:E}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(k==="events"){let E=this._eventQueue.map(A=>A.id);this.clearEvents(),f.content=E}}else if(w==="connect"){if(k==="events"){let{wamInstanceId:E,output:A}=b;this._connectEvents(E,A),delete f.content}}else if(w==="disconnect"){if(k==="events"){let{wamInstanceId:E,output:A}=b;this._disconnectEvents(E,A),delete f.content}}else if(w==="initialize"){if(k==="processor")this._initialize(),this._initialized=!0,delete f.content;else if(k==="eventSab"){let{mainToAudioEventSab:E,audioToMainEventSab:A}=b;this._audioToMainEventSab=A,this._mainToAudioEventSab=E;let v=Object.keys(this._parameterInfo);this._eventWriter=new o(n,this._audioToMainEventSab,v),this._eventReader=new o(n,this._mainToAudioEventSab,v),this._eventSabReady=!0,delete f.content}}this.port.postMessage(f)}else s.data.destroy&&this.destroy()}_onTransport(s){console.error("_onTransport not implemented!")}_onMidi(s){console.error("_onMidi not implemented!")}_onSysex(s){console.error("_onMidi not implemented!")}_onMpe(s){console.error("_onMpe not implemented!")}_onOsc(s){console.error("_onOsc not implemented!")}_setState(s){s.parameterValues&&this._setParameterValues(s.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(s,d){let g={};(!d||!d.length)&&(d=Object.keys(this._parameterState));let b=0;for(;b<d.length;){let f=d[b],P=this._parameterState[f];g[f]={id:f,value:s?P.normalizedValue:P.value,normalized:s},b++}return g}_setParameterValues(s,d){let g=Object.keys(s),b=0;for(;b<g.length;)this._setParameterValue(s[g[b]],d),b++}_setParameterValue(s,d){let{id:g,value:b,normalized:f}=s,P=this._parameterState[g];if(!P)return;f?P.normalizedValue=b:P.value=b;let w=this._parameterInterpolators[g];d?w.setEndValue(P.value):w.setStartValue(P.value)}_interpolateParameterValues(s,d){let g=Object.keys(this._parameterInterpolators),b=0;for(;b<g.length;)this._parameterInterpolators[g[b]].process(s,d),b++}_connectEvents(s,d){i.connectEvents(this.groupId,this.instanceId,s,d)}_disconnectEvents(s,d){if(typeof s>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,s,d)}_getProcessingSlices(){let s="add/event",{currentTime:d,sampleRate:g}=a,b={};this._eventQueueRequiresSort&&(this._eventQueue.sort((E,A)=>E.event.time-A.event.time),this._eventQueueRequiresSort=!1);let f=0;for(;f<this._eventQueue.length;){let{id:E,event:A}=this._eventQueue[f],v=A.time-d,x=v>0?Math.round(v*g):0;if(x<this._samplesPerQuantum)b[x]?b[x].push(A):b[x]=[A],E?this.port.postMessage({id:E,response:s}):this._eventSabReady?this._eventWriter.write(A):this.port.postMessage({event:A}),this._eventQueue.shift(),f=-1;else break;f++}let P=[],w=Object.keys(b);w[0]!=="0"&&(w.unshift("0"),b[0]=[]);let k=w.length-1;for(f=0;f<w.length;){let E=w[f],A=parseInt(E),v=f<k?parseInt(w[f+1]):this._samplesPerQuantum;P.push({range:[A,v],events:b[E]}),f++}return P}_processEvent(s){switch(s.type){case"wam-automation":this._setParameterValue(s.data,!0);break;case"wam-transport":this._onTransport(s.data);break;case"wam-midi":this._onMidi(s.data);break;case"wam-sysex":this._onSysex(s.data);break;case"wam-mpe":this._onMpe(s.data);break;case"wam-osc":this._onOsc(s.data);break;default:break}}_process(s,d,g,b,f){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Ma=Ea,it=Tt(),st=Dt(),Wt=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await Me(r,Tt,a),await Me(r,Dt,a),await Me(r,ma,a),await Me(r,xa,a),await Me(r,va,a),await Me(r,_a,a),await Me(r,Ma,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),o=!1;new Promise((l,p)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{o||p()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(l=>{o=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(l=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:o}=a,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(o))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:o}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=st.getStorageForEventCapacity(it,n),this._audioToMainEventSab=st.getStorageForEventCapacity(it,n),this._eventWriter=new st(it,this._mainToAudioEventSab,o),this._eventReader=new st(it,this._audioToMainEventSab,o);let l="initialize/eventSab",p=this._generateMessageId();new Promise((c,u)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(s=>{this._onEvent(s)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var ae=e=>Math.max(0,Math.min(1,e)),ge=(e,a,r)=>e<a?a:e>r?r:e;function Oe(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function Le(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>r===0?l:Math.pow(l,Math.pow(1.5,-r));if(i===0&&t===1)return ae(n(a));let o=(a-i)/(t-i||1);return ae(n(Number.isFinite(o)?o:0))}function ot(e,a){let r=ae(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=u=>i===0?u:Math.pow(u,Math.pow(1.5,i)),l=t===0&&n===1?o(r):o(r)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=l;return p>0&&(c=t+Math.round((l-t)/p)*p),ge(c,t,n)}function zt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),o=2;t>=500?o=0:t>=20||n>=100?o=1:t>=1?o=2:o=3;let l=a.toFixed(o);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function Qt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function ut(e){let a=document.createElement("span");return a.textContent=e,a}var et=`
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
`,Ot={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Qe="#FF8800",Yt="#FFB259",ct="#4ADE80";function Ke(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function Jt(e,a,r,i,t){let n=Ke(e,a,r,i),o=Ke(e,a,r,t),l=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${l} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function Sa(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let o=Ot[e]||Ot.obsidian,l=-135+ae(t)*270,p=Ke(50,50,39.6,l),c=Ke(50,50,45.2,l),u=[];for(let s=0;s<=12;s++){let d=-135+270*s/12,g=s%2===0,b=Ke(50,50,g?45.5:46.2,d),f=Ke(50,50,g?49:48.2,d);u.push(`<line x1="${b.x.toFixed(2)}" y1="${b.y.toFixed(2)}" x2="${f.x.toFixed(2)}" y2="${f.y.toFixed(2)}" stroke="rgba(210,218,224,${g?.7:.36})" stroke-width="${g?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${i}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${o[0]}"/>
        <stop offset="46%" stop-color="${o[1]}"/>
        <stop offset="100%" stop-color="${o[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${i}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${i}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${Qe}"/>
        <stop offset="62%" stop-color="${Yt}"/>
        <stop offset="100%" stop-color="${ct}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${Jt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${ct}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${ct}"/>
    </g>
  `,n}var Pa="riffbox-studio",Aa=3,gt="kv",lt=null;function Xt(){return lt||(lt=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(Pa,Aa);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),lt)}function _t(e){return`pluginUserPresets:${e}`}function Zt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function ea(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,o=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!o)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${i}`,p=l,c=1;for(;r.has(p);)c+=1,p=`${l}-${c}`;r.add(p);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:p,name:o,createdAt:u,values:Zt(n.values)})}return a}function ta(e){return`riffbox:${_t(e)}`}function wt(e){try{let a=window.localStorage.getItem(ta(e));return a?ea(JSON.parse(a)):[]}catch{return[]}}function pt(e,a){try{return window.localStorage.setItem(ta(e),JSON.stringify(a)),!0}catch{return!1}}async function Ca(e){let a=await Xt();return a?new Promise(r=>{try{let i=a.transaction(gt,"readonly").objectStore(gt).get(_t(e));i.onsuccess=()=>r(ea(i.result)),i.onerror=()=>r(wt(e))}catch{r(wt(e))}}):wt(e)}async function Fa(e,a){let r=await Xt();return r?new Promise(i=>{try{let t=r.transaction(gt,"readwrite");t.objectStore(gt).put(JSON.parse(JSON.stringify(a)),_t(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(pt(e,a)),t.onabort=()=>i(pt(e,a))}catch{i(pt(e,a))}}):pt(e,a)}var $t=new WeakMap,Xe=null,Ut=0;function Va(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Xe;return a&&!a.node?(a.node=e,$t.set(e,a),Xe=null,a):$t.get(e)??null}function aa(e,a){if(!e)return;let r=Va(e);r&&r.addControl(a)}function La(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:Zt(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function Ia(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=La(r.presets),n=[],o=[],l="__custom",p=!1,c=!1,u="",s=document.createElement("div");s.className="pp-wgk-presetbar",s.setAttribute("role","group"),s.setAttribute("aria-label","Plugin presets");let d=document.createElement("button");d.type="button",d.className="pp-wgk-preset-arrow pp-wgk-preset-prev",d.textContent="\u25C0",d.title="Previous preset",d.setAttribute("aria-label","Previous preset");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-next",g.textContent="\u25B6",g.title="Next preset",g.setAttribute("aria-label","Next preset");let b=document.createElement("span");b.className="pp-wgk-preset-pick";let f=document.createElement("select");f.className="pp-wgk-preset-select",f.setAttribute("aria-label","Preset"),f.title="Choose a factory or user preset",b.appendChild(f);let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-save",P.textContent="+ Save",P.title="Save the current knob positions as a custom preset",P.setAttribute("aria-label","Save current settings as a custom preset"),s.append(d,b,g,P);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let k=document.createElement("input");k.type="text",k.className="pp-wgk-preset-input",k.maxLength=32,k.placeholder="Preset name",k.setAttribute("aria-label","New preset name"),k.autocomplete="off",k.spellcheck=!1;let E=document.createElement("button");E.type="submit",E.className="pp-wgk-preset-confirm",E.textContent="Save";let A=document.createElement("button");A.type="button",A.className="pp-wgk-preset-cancel",A.textContent="Cancel",w.append(k,E,A),a.append(s,w);let v=()=>[...t.map((y,_)=>({key:`f:${_}`,kind:"factory",name:y.name,values:y.values})),...n.map(y=>({key:`u:${y.id}`,kind:"user",name:y.name,values:y.values}))],x=()=>{let y=new Set,_=[];for(let F of o)y.has(F.paramId)||(y.add(F.paramId),_.push(F));return _},N=()=>{let y={};for(let _ of x()){let F=_.getValue();Number.isFinite(F)&&(y[_.paramId]=F)}return y},W=(y,_)=>Object.prototype.hasOwnProperty.call(y,_.paramId)&&Number.isFinite(y[_.paramId])?y[_.paramId]:_.defaultValue,$=y=>{let _=x();if(_.length===0)return!1;for(let F of _){let j=F.getValue(),z=W(y.values,F);if(!Number.isFinite(j)||Math.abs(j-z)>Math.max(1e-4,Math.abs(z)*5e-4))return!1}return!0},B=()=>{let y=JSON.stringify([t.map(_=>_.name),n.map(_=>[_.id,_.name])]);if(y!==u){u=y,f.innerHTML="";let _=document.createElement("option");_.value="__custom",_.textContent="Custom",_.disabled=!0,f.appendChild(_);let F=document.createElement("optgroup");F.label="Factory Presets",t.forEach((z,U)=>{let re=document.createElement("option");re.value=`f:${U}`,re.textContent=z.name,F.appendChild(re)}),f.appendChild(F);let j=document.createElement("optgroup");if(j.label="User Saved Presets",n.length===0){let z=document.createElement("option");z.value="__none",z.textContent="No saved presets yet",z.disabled=!0,j.appendChild(z)}else n.forEach(z=>{let U=document.createElement("option");U.value=`u:${z.id}`,U.textContent=z.name,j.appendChild(U)});f.appendChild(j)}f.value=l,f.value!==l&&(f.value="__custom")},X=()=>{if(c||p)return;let _=v().find(F=>$(F));l=_?_.key:"__custom",B()},S=(y,_,F)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:y,presetKind:_,values:{...F}}}))}catch{}},G=y=>{c=!0;try{let _=new Map;for(let F of x())_.set(F.paramId,W(y.values,F));for(let F of o){let j=_.get(F.paramId);if(j!==void 0)try{F.apply(j)}catch{}}}finally{c=!1}l=y.key,B(),S(y.name,y.kind,N())},ee=y=>{let _=v();if(_.length===0)return;let F=_.findIndex(U=>U.key===l),j=F<0?y>0?0:_.length-1:(F+y+_.length)%_.length;G(_[j]);let z=f.value;f.value=z};d.addEventListener("click",()=>ee(-1)),g.addEventListener("click",()=>ee(1)),f.addEventListener("change",()=>{let y=v().find(_=>_.key===f.value);y?G(y):B()});let Ie="",Be=()=>{let y=v().find(F=>F.key===l),_=`My Preset ${n.length+1}`;y&&y.name.toLowerCase()!=="init"&&(_=`${y.name} Custom`),n.some(F=>F.name.toLowerCase()===_.toLowerCase())&&(_=`My Preset ${n.length+1}`),Ie=_,k.value=_,w.hidden=!1,window.setTimeout(()=>{try{k.focus({preventScroll:!0}),k.select()}catch{}},0)},fe=()=>{w.hidden=!0},pe=(y,_)=>{P.textContent=y,P.dataset.state=_?"saved":"error",window.setTimeout(()=>{p||(P.textContent="+ Save",delete P.dataset.state)},1300)},q=async()=>{let y=k.value.trim().slice(0,32)||Ie||`My Preset ${n.length+1}`,_=N(),F=n.find(U=>U.name.toLowerCase()===y.toLowerCase()),j="";if(F)F.values=_,F.createdAt=Date.now(),j=`u:${F.id}`;else{Ut+=1;let U=`p${Date.now().toString(36)}${Ut.toString(36)}`;n.push({id:U,name:y,values:_,createdAt:Date.now()}),j=`u:${U}`}let z=await Fa(i,n);p||(fe(),l=j,B(),pe(z?"Saved":"Save failed",z),S(y,"user",_))};P.addEventListener("click",()=>{if(!w.hidden){fe();return}Be()}),A.addEventListener("click",()=>{fe();try{P.focus({preventScroll:!0})}catch{}}),k.addEventListener("keydown",y=>{y.key==="Escape"&&(y.preventDefault(),fe())}),w.addEventListener("submit",y=>{y.preventDefault(),q()});let Y=()=>{window.setTimeout(X,0)};e.addEventListener("pointerup",Y),e.addEventListener("keyup",Y),e.addEventListener("wheel",()=>window.setTimeout(X,30),{passive:!0});let R={node:null,element:s,addControl:y=>{o.push(y)}};return Xe=R,B(),(async()=>{let y=await Ca(i);if(p)return;n=y;let _=v();l.startsWith("u:")&&!_.some(F=>F.key===l)&&(l="__custom"),B(),X()})(),{element:s,destroy:()=>{p=!0,Xe===R&&(Xe=null),e.removeEventListener("pointerup",Y),e.removeEventListener("keyup",Y)}}}function ra(e){Oe("pp-wgk-base",et);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let s=document.createElement("span");s.className=`pp-wgk-screw pp-wgk-screw--${u}`,a.appendChild(s)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",t.append(n,o),i.appendChild(t),r.appendChild(i),e.subtitle){let u=ut(e.subtitle);u.className="pp-wgk-subtitle",r.appendChild(u)}let l=Ia(a,r,e);a.appendChild(r);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:p,presetBar:l.element}}function na(e=2,a={}){Oe("pp-wgk-base",et);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function Et(e){Oe("pp-wgk-base",et);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var xt=0;function Ba(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function Ra(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function Mt(e,a,r,i={}){Oe("pp-wgk-base",et),xt+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${xt}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||Qe,o=i.size||70,l=i.cap||"obsidian",p=i.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":Yt),c=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${o}px`),u.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let S=ut(c.toUpperCase());S.className="pp-wgk-knob-label",S.title=c,u.appendChild(S)}let s=document.createElement("div");s.className="pp-wgk-knob-stage",s.tabIndex=0,s.setAttribute("role","slider"),s.setAttribute("aria-label",c);let d=Le(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),g=Sa(l,n,p,xt,d);s.appendChild(g),u.appendChild(s);let b=null;i.showValue!==!1&&(b=ut(""),b.className="pp-wgk-knob-value",u.appendChild(b));let f=g.querySelector(".pp-wgk-knob-arc"),P=g.querySelector(".pp-wgk-knob-arc-glow"),w=g.querySelector(".pp-wgk-knob-pointer"),k=document.createElement("span");k.className="pp-wgk-knob-aura",k.setAttribute("aria-hidden","true"),s.insertBefore(k,g),e&&$a(e,u,s,P,f,n);let E=Number(t.minValue),A=Number(t.maxValue),v=Number(t.defaultValue),x=ot(t,Le(t,Number.isFinite(r)?r:v)),N=()=>{let S=Le(t,x),G=-135+S*270;if(f&&P)if(S>.004){let ee=Jt(50,50,41.5,-135,G);f.setAttribute("d",ee),P.setAttribute("d",ee),f.style.opacity="1",P.style.opacity="0.7"}else f.setAttribute("d",""),P.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${G.toFixed(2)} 50 50)`),b&&(b.textContent=zt(t,x)),s.setAttribute("aria-valuemin",String(E)),s.setAttribute("aria-valuemax",String(A)),s.setAttribute("aria-valuenow",String(x)),s.setAttribute("aria-valuetext",zt(t,x))},W=(S,G=!1)=>{if(!Number.isFinite(S))return;let ee=ot(t,Le(t,S));if(!G&&Math.abs(ee-x)<1e-12){N();return}x=ee,N(),G&&(i.onInput?i.onInput(x):Qt(e,t.id,x),Ra(u,t.id,x))},$=(S,G=!1)=>W(ot(t,ae(S)),G),B=null;s.addEventListener("pointerdown",S=>{if(!(S.button!==void 0&&S.button!==0)){B={pointerId:S.pointerId,startY:S.clientY,startNorm:Le(t,x)};try{s.setPointerCapture(S.pointerId)}catch{}s.style.cursor="grabbing",s.focus({preventScroll:!0}),S.preventDefault()}}),s.addEventListener("pointermove",S=>{if(!B||B.pointerId!==S.pointerId)return;let G=S.shiftKey?480:150;$(B.startNorm+(B.startY-S.clientY)/G,!0)});let X=S=>{!B||S&&B.pointerId!==S.pointerId||(B=null,s.style.cursor="ns-resize")};return s.addEventListener("pointerup",X),s.addEventListener("pointercancel",X),s.addEventListener("lostpointercapture",X),s.addEventListener("wheel",S=>{S.preventDefault();let G=Le(t,x),ee=(S.deltaY<0?1:-1)*(S.shiftKey?.008:.025);$(G+ee,!0)},{passive:!1}),s.addEventListener("dblclick",()=>W(v,!0)),s.addEventListener("keydown",S=>{let G=Le(t,x);if(S.key==="ArrowUp"||S.key==="ArrowRight")G+=S.shiftKey?.1:.02;else if(S.key==="ArrowDown"||S.key==="ArrowLeft")G-=S.shiftKey?.1:.02;else if(S.key==="PageUp")G+=.1;else if(S.key==="PageDown")G-=.1;else if(S.key==="Home")G=0;else if(S.key==="End")G=1;else return;S.preventDefault(),$(G,!0)}),e&&aa(e,{paramId:t.id,getValue:()=>x,apply:S=>W(S,!0),defaultValue:v}),Ba(u,t.id,S=>W(S,!1)),N(),{el:u,info:t,getValue:()=>x,setValue:W,setFromCode:S=>{Number.isFinite(S)&&(x=ot(t,Le(t,S)),N())}}}function ht(e,a,r={}){Oe("pp-wgk-base",et);let i=r.accent||Qe,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let o=[],l=ge(Math.round(a),0,Math.max(0,e.length-1)),p=ge(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),c=()=>{o.forEach((s,d)=>{let g=d===l;s.setAttribute("aria-pressed",String(g)),s.style.borderColor=g?i:"",s.style.background=g?r.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",s.style.color=g?r.variant==="push"?"":"#ffffff":"",s.style.boxShadow=g&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((s,d)=>{let g=document.createElement("button");g.type="button",g.className="pp-wgk-btn",g.title=s,g.setAttribute("aria-label",s);let b=ut(s);b.style.display="block",b.style.overflow="hidden",b.style.textOverflow="ellipsis",b.style.whiteSpace="nowrap",g.appendChild(b),g.addEventListener("click",()=>{l!==d&&(l=d,c(),r.onChange&&r.onChange(l))}),o.push(g),t.appendChild(g)});let u=(s,d=!1)=>{let g=ge(Math.round(s),0,Math.max(0,e.length-1));if(g===l){c();return}l=g,c(),d&&r.onChange&&r.onChange(l)};if(r.node&&r.paramId){let s=r.paramId;aa(r.node,{paramId:s,getValue:()=>l,apply:d=>{let g=ge(Math.round(d),0,Math.max(0,e.length-1));u(g,!0),Qt(r.node,s,g)},defaultValue:p})}return c(),{el:t,getIndex:()=>l,setIndex:u}}var ze=32,me=64,Gt=new WeakMap;function Na(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function Ht(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?ge(i,a,r):a}function jt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ze),wave:new Float32Array(me),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Ta(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function Da(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of o){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of l){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=Ht(t),e.meterPeak=Ht(n)}function Wa(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?ge((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,Ta(e),Da(e,a);let t=0,n=0,o=0,l=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,k=0,E=0;for(let v=0;v<w.length;v++){let x=w[v];k+=x*x;let N=x<0?-x:x;N>E&&(E=N)}t=Math.sqrt(k/Math.max(1,w.length)),n=E;let A=Math.max(1,Math.floor(w.length/me));for(let v=0;v<me;v++)r.wave[v]=ge(w[Math.min(w.length-1,v*A)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,k=0,E=0;for(let v=0;v<w.length;v++){let x=(w[v]-128)/128;k+=x*x;let N=x<0?-x:x;N>E&&(E=N)}t=Math.sqrt(k/Math.max(1,w.length)),n=E;let A=Math.max(1,Math.floor(w.length/me));for(let v=0;v<me;v++)r.wave[v]=ge(((w[Math.min(w.length-1,v*A)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let w=e.freq.length,k=Math.max(2,Math.floor(w*.06)),E=Math.max(k+1,Math.floor(w*.28)),A=Math.max(E+1,Math.floor(w*.82)),v=(x,N)=>{let W=0,$=Math.min(w,N);for(let B=x;B<$;B++)W+=e.freq[B];return $>x?W/($-x)/255:0};o=v(1,k),l=v(k,E),p=v(E,A);for(let x=0;x<ze;x++){let N=x/ze,W=(x+1)/ze,$=Math.max(1,Math.floor(1+Math.pow(N,1.8)*(w-2))),B=Math.max($+1,Math.floor(1+Math.pow(W,1.8)*(w-2))),X=0;for(let S=$;S<Math.min(w,B);S++)X=Math.max(X,e.freq[S]);r.spectrum[x]=Math.pow(X/255,.82)}}}catch{}let u=ae(Math.max(t*2.8,e.meterLevel));n=ae(Math.max(n*1.35,e.meterPeak,u*.82));let s=u>.014||n>.03;if(!c)for(let w=0;w<ze;w++){let k=s?n*Math.pow(1-w/ze,.8)*(.55+.45*Math.sin(a*.004+w*.7)):0;r.spectrum[w]+=(Math.max(0,k)-r.spectrum[w])*.25}let d=ge(i*28,.05,.7),g=ge(i*6.5,.02,.25);r.level+=(u-r.level)*(u>r.level?d:g),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(ae(o*1.25)-r.bass)*(o>r.bass?.45:.16),r.mid+=(ae(l*1.2)-r.mid)*(l>r.mid?.45:.16),r.high+=(ae(p*1.35)-r.high)*(p>r.high?.45:.16),r.active=s,r.time=a/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let b=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let f=ae(Math.max(b*2.2,(n-e.slowLevel*.55)*1.15));r.transient=f,f>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,f*1.15)),e.springVel+=f*6.5),e.kick*=Math.exp(-i*4.8);let P=s?r.level*.55+r.peak*.65:0;return e.springVel+=(P-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=ae(Math.max(e.kick,e.spring*.55)),r}function za(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=jt(e);return r.triedAnalyser=!0,r}let a=Gt.get(e);return a||(a=jt(e),Gt.set(e,a)),a}function qt(e){let a=za(e);return Wa(a,Na())}var Je=[],Oa=new WeakMap,Kt=new WeakMap,vt=new WeakMap,Ze=0,dt=0;function $a(e,a,r,i,t,n){Je.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),qa()}function Ua(e){let a=(e||Qe).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function kt(e,a){let[r,i,t]=Ua(e);return`rgba(${r},${i},${t},${ae(a).toFixed(3)})`}function Ga(e,a){if(!e||Kt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(me),new Float32Array(me),new Float32Array(me)],deadFrames:0};a.overlayList.push(n),Kt.set(e,n)}function Ha(e,a,r,i){let t=vt.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},vt.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>Ga(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function ja(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let o=t.width,l=t.height;n.clearRect(0,0,o,l);let p=r/1e3,c=a.level,u=a.peak,s=Math.min(1.4,a.spring),d=ae(c*.62+s*.48+u*.18),g=Qe;e.trails.pop();let b=new Float32Array(me);for(let v=0;v<me;v++){let x=a.wave[v]||0,N=Math.sin(p*2.2+v*.36)*.14+Math.sin(p*3.7+v*.91)*.05;b[v]=x*(.35+u*.9+s*.35)+N*(a.active?.25:.55)}e.trails.unshift(b),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let f=l*.58,P=l*(.04+Math.min(.14,d*.1+u*.055));for(let v=e.trails.length-1;v>=0;v--){let x=e.trails[v],N=(.1+d*.32)*(1-v*.3);n.beginPath();for(let W=0;W<me;W++){let $=W/(me-1)*o,B=f+x[W]*P;W===0?n.moveTo($,B):n.lineTo($,B)}n.strokeStyle=kt(g,N),n.lineWidth=Math.max(.7,(.8+d*1.35)*(1-v*.2)*(o/480)),n.lineJoin="round",n.shadowColor=g,n.shadowBlur=4+u*8+s*5,n.stroke()}let w=ze,k=Math.max(1,o*.0035),E=Math.max(1.2,(o-k*(w-1))/w-k),A=l*(.06+Math.min(.2,d*.15+s*.06));for(let v=0;v<w;v++){let x=a.spectrum[v]||0;!a.active&&x<.01&&(x=.05+.05*Math.max(0,Math.sin(p*2.4+v*.55)));let N=Math.pow(ae(x),.85)*(.35+d*.75),W=Math.max(1,N*A),$=v*(E+k),B=n.createLinearGradient(0,l,0,l-W);B.addColorStop(0,kt(Qe,.08+d*.18)),B.addColorStop(.65,kt(ct,.2+d*.3)),B.addColorStop(1,`rgba(74,222,128,${(.16+d*.42).toFixed(3)})`),n.fillStyle=B,n.shadowColor=g,n.shadowBlur=2+u*5,n.fillRect($,l-W,E,W)}n.restore()}function yt(e){Ze=0;let a=!1;for(let r=Je.length-1;r>=0;r--){let i=Je[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Je.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&Ha(t,i.node,i.accent,e);let n=qt(i.node),o=ae(n.level*.52+n.peak*.42+n.kick*.55),l=ge(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),i.stage.style.setProperty("--wgk-spring",l.toFixed(3)),i.stage.classList.toggle("is-hot",o>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=ge(.28+n.level*.32+l*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${i.accent})`:"")}Je.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=vt.get(i);if(!t)return;let n=qt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let o of t.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(a=!0,ja(o,n,e));for(let o of t.meterList){if(!o.isConnected)continue;let l=Oa.get(o);if(!l)continue;let p=Number(o.dataset.ppSet||"0");e-p>160&&l.set(n.level,Math.max(n.peak,n.kick)),o.style.setProperty("--wgk-pulse",ae(n.level*.5+n.kick*.7).toFixed(3))}}),a?(dt=0,Ze=requestAnimationFrame(yt)):(dt+=1,dt<40&&(Ze=requestAnimationFrame(yt)))}function qa(){typeof requestAnimationFrame=="function"&&(Ze||(dt=0,Ze=requestAnimationFrame(yt)))}var tt="#f472b6",St=["1/4","1/2","1 Bar","2 Bars"];var ia=["Volume","Filter Cutoff","Pan","Time Stutter"],Ka=["VOLUME \xB7 SIDECHAIN PUMP","FILTER CUTOFF","PAN","TIME STUTTER"],Pt=["All Bands","Low","Mid","High"],oa=[.04,.04,.12,.34,.62,.84,.95,1,1,1,.98,.86,.66,.42,.2,.07],Qa=[{name:"Pump",values:oa},{name:"Swell",values:[.1,.25,.48,.72,.9,.98,1,1,1,.98,.9,.72,.48,.25,.1,.06]},{name:"Pan",values:[.6,.78,.92,.99,.99,.92,.78,.6,.4,.22,.08,.01,.01,.08,.22,.4]},{name:"Stutter",values:[0,0,0,0,1,1,1,1,0,0,0,0,1,1,1,1]}],sa={identifier:"com.riffbox.wam.waveshaper-pro",name:"PocketProd WaveShaper Pro",vendor:"PocketProd.",description:"Tempo-synced multi-band LFO shaper with Volume sidechain pump, Filter Cutoff, Pan and Time Stutter curves over an editable curve canvas.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","shaper","lfo","sidechain","pump","stutter","filter","pan"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Ya=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=Math.PI,o=[1,2,4,8],l=[.04,.04,.12,.34,.62,.84,.95,1,1,1,.98,.86,.66,.42,.2,.07],p=(s,d,g)=>s<d?d:s>g?g:s,c=s=>s>1?1+Math.tanh(s-1)*.12:s<-1?-1-Math.tanh(-s-1)*.12:s;class u extends i{constructor(d){super(d),this._blocks=0}_generateWamParameterInfo(){let d={mode:new t("mode",{type:"choice",label:"Shaper Mode",defaultValue:0,minValue:0,maxValue:3,choices:["Volume","Filter Cutoff","Pan","Time Stutter"]}),rate:new t("rate",{type:"choice",label:"Sync Rate",defaultValue:2,minValue:0,maxValue:3,choices:["1/4","1/2","1 Bar","2 Bars"]}),band:new t("band",{type:"choice",label:"Band Focus",defaultValue:0,minValue:0,maxValue:3,choices:["All Bands","Low","Mid","High"]}),tempo:new t("tempo",{type:"float",label:"Tempo (Sync)",defaultValue:120,minValue:70,maxValue:180,exponent:.4,units:"BPM"}),depth:new t("depth",{type:"float",label:"Depth",defaultValue:.78,minValue:0,maxValue:1,units:""}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:1,minValue:0,maxValue:1,units:""})};for(let g=0;g<16;g++)d["p"+g]=new t("p"+g,{type:"float",label:"Curve "+(g+1),defaultValue:l[g],minValue:0,maxValue:1});return d}_initialize(){super._initialize();let d=a.sampleRate||48e3;this._sr=d;let g=Math.ceil(d*3.2)+32;this._ringSize=g,this._ringL=new Float32Array(g),this._ringR=new Float32Array(g),this._write=0,this._phase=0,this._stutActive=!1,this._stutEnd=0,this._stutPos=0,this._stutLen=Math.max(64,Math.floor(d*.06)),this._curve=new Float32Array(16),this._bandL=new Float32Array(3),this._bandR=new Float32Array(3),this._sel=new Uint8Array(3),this._f1L=new Float64Array(3),this._f2L=new Float64Array(3),this._f1R=new Float64Array(3),this._f2R=new Float64Array(3),this._split={lo1L:0,lo2L:0,mid1L:0,mid2L:0,lo1R:0,lo2R:0,mid1R:0,mid2R:0},this._blocks=0,this._meter={phase:0,mode:0,band:0,gain:1,cutoff:14e3,pan:0}}_process(d,g,b,f){let P=b[0],w=f[0];if(!w||w.length===0)return;let k=this._sr||a.sampleRate||48e3,E=this._parameterInterpolators,A=K=>E[K].values[d],v=p(Math.round(A("mode")),0,3),x=p(Math.round(A("rate")),0,3),N=p(Math.round(A("band")),0,3),W=p(A("tempo"),70,180),$=p(A("depth"),0,1),B=p(A("mix"),0,1),X=this._curve;for(let K=0;K<16;K++){let oe="p"+K,ne=E[oe]?E[oe].values[d]:l[K];X[K]=p(Number.isFinite(ne)?ne:l[K],0,1)}let G=1/(Math.max(.04,60/W*o[x])*k),ee=!!(P&&P.length>0),Ie=ee?P.length:0,Be=w[0],fe=w.length>1?w[1]:null,pe=ee?P[0]:null,q=ee&&Ie>1?P[1]:pe,Y=N===0||N===1?1:0,R=N===0||N===2?1:0,ie=N===0||N===3?1:0,y=this._sel;y[0]=Y,y[1]=R,y[2]=ie;let _=this._bandL,F=this._bandR,j=K=>{let oe=Math.tan(n*K/k),he=1/(1+oe*(oe+1.4142)),Ve=oe*he;return{a1:he,a2:Ve,a3:oe*Ve}},z=j(220),U=j(2800),re=this._split,Re=re.lo1L,Se=re.lo2L,Pe=re.mid1L,Ae=re.mid2L,we=re.lo1R,Ce=re.lo2R,h=re.mid1R,ye=re.mid2R,m=this._f1L,M=this._f2L,C=this._f1R,I=this._f2R,H=this._ringL,Q=this._ringR,D=this._ringSize,T=this._write,te=this._phase,se=this._stutActive,be=this._stutEnd,le=this._stutPos,ce=this._stutLen,V=1,O=0,J=0,Z=14e3,xe=0,Fe=0,$e=1,Ct=K=>{let oe=14e3*Math.pow(.012857142857142857,$*(1-K));Z=p(oe,60,Math.min(16e3,k*.45));let ne=Math.tan(n*Z/k);V=1/(1+ne*(ne+1.15)),O=ne*V,J=ne*O};Ct(0);let Ft=(K,oe)=>{let ne=oe%D;ne<0&&(ne+=D);let he=ne|0,Ve=ne-he,de=he+1>=D?0:he+1,ke=K[he],ue=K[de];return ke+(ue-ke)*Ve};for(let K=d;K<g;K++){let oe=pe?pe[K]:0,ne=q?q[K]:oe,he=Number.isFinite(oe)?oe:0,Ve=Number.isFinite(ne)?ne:0,de=he-Se,ke=z.a1*Re+z.a2*de,ue=Se+z.a2*Re+z.a3*de;Re=2*ke-Re,Se=2*ue-Se;let Ne=ue,Vt=he-Ne;de=Vt-Ae,ke=U.a1*Pe+U.a2*de,ue=Ae+U.a2*Pe+U.a3*de,Pe=2*ke-Pe,Ae=2*ue-Ae;let Te=ue,Ue=Vt-Te;de=Ve-Ce,ke=z.a1*we+z.a2*de,ue=Ce+z.a2*we+z.a3*de,we=2*ke-we,Ce=2*ue-Ce;let De=ue,Lt=Ve-De;de=Lt-ye,ke=U.a1*h+U.a2*de,ue=ye+U.a2*h+U.a3*de,h=2*ke-h,ye=2*ue-ye;let We=ue,Ge=Lt-We,It=te*16-.5,He=Math.floor(It),la=It-He;He=(He%16+16)%16;let pa=He+1&15,Ye=X[He]+(X[pa]-X[He])*la;xe=Ye,Fe=(Ye*2-1)*$;let je=0,qe=0;if(v===0){let L=1-$*(1-Ye);$e=L,je=Ne*(Y?L:1)+Te*(R?L:1)+Ue*(ie?L:1),qe=De*(Y?L:1)+We*(R?L:1)+Ge*(ie?L:1)}else if(v===1){(K&7)===0&&Ct(Ye),_[0]=Ne,_[1]=Te,_[2]=Ue,F[0]=De,F[1]=We,F[2]=Ge;for(let L=0;L<3;L++)if(y[L]){let _e=_[L]-M[L],ve=V*m[L]+O*_e,Ee=M[L]+O*m[L]+J*_e;m[L]=2*ve-m[L],M[L]=2*Ee-M[L],je+=Ee,_e=F[L]-I[L],ve=V*C[L]+O*_e,Ee=I[L]+O*C[L]+J*_e,C[L]=2*ve-C[L],I[L]=2*Ee-I[L],qe+=Ee}else je+=_[L],qe+=F[L];$e=1}else if(v===2){let L=(Fe+1)*n*.25,_e=Math.SQRT2*Math.cos(L),ve=Math.SQRT2*Math.sin(L),Ee=Ne*Y+Te*R+Ue*ie,at=Ne*(1-Y)+Te*(1-R)+Ue*(1-ie),rt=De*Y+We*R+Ge*ie,nt=De*(1-Y)+We*(1-R)+Ge*(1-ie);je=Ee*_e+at,qe=rt*ve+nt,$e=1}else{let L=Ne*Y+Te*R+Ue*ie,_e=Ne*(1-Y)+Te*(1-R)+Ue*(1-ie),ve=De*Y+We*R+Ge*ie,Ee=De*(1-Y)+We*(1-R)+Ge*(1-ie);H[T]=L,Q[T]=ve;let at=p((.5-Ye)*2,0,1),rt=L,nt=ve;if(at>.001&&$>.001){se||(se=!0,be=T,le=0,ce=Math.max(64,Math.floor(k*(60/W)/8)));let Bt=be-ce,ca=Ft(H,Bt+le),da=Ft(Q,Bt+le),Rt=p(at*$,0,1);rt=L+(ca-L)*Rt,nt=ve+(da-ve)*Rt,le++,le>=ce&&(le=0)}else se=!1;je=_e+rt,qe=Ee+nt,$e=1}let bt=he*(1-B)+je*B,ft=Ve*(1-B)+qe*B;Number.isFinite(bt)||(bt=0),Number.isFinite(ft)||(ft=0),Be[K]=c(bt),fe&&(fe[K]=c(ft)),T++,T>=D&&(T=0),te+=G,te>=1&&(te-=1)}if(this._split.lo1L=Re,this._split.lo2L=Se,this._split.mid1L=Pe,this._split.mid2L=Ae,this._split.lo1R=we,this._split.lo2R=Ce,this._split.mid1R=h,this._split.mid2R=ye,this._write=T,this._phase=te,this._stutActive=se,this._stutEnd=be,this._stutPos=le,this._stutLen=ce,this._meter.phase=te,this._meter.mode=v,this._meter.band=N,this._meter.gain=$e,this._meter.cutoff=Z,this._meter.pan=Fe,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{phase:te,mode:v,band:N,gain:$e,cutoff:Z,pan:Fe,cv:xe}})}catch{}}}}if(!r.PocketProdWaveShaperProProcessor){r.PocketProdWaveShaperProProcessor=u;try{a.registerProcessor(e,u)}catch(s){console.warn(s)}}return u},mt=class extends Wt{static async addModules(a,r){await super.addModules(a,r),await Me(a.audioWorklet,Ya,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={phase:0,mode:0,band:0,gain:1,cutoff:14e3,pan:0,cv:0},this.port.addEventListener("message",r=>{let i=r.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},At=class extends Nt{constructor(a,r){super(a,r),Object.assign(this._descriptor,sa)}async createAudioNode(){await mt.addModules(this.audioContext,this.moduleId);let a=new mt(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},i={};try{let[m,M]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=m||{},i=M||{}}catch(m){console.warn("WaveShaper Pro GUI could not read parameters",m)}let t=new Map;for(let m of Object.values(r)){if(!m||typeof m!="object")continue;let M=typeof m.id=="string"&&m.id?m.id:"";M&&t.set(M,{...m,id:M})}let n=m=>{let M=i[m]?.value;return Number.isFinite(M)?M:t.get(m)?.defaultValue??0},o=m=>{let M={};for(let[C,I]of Object.entries(m))!t.get(C)||!Number.isFinite(I)||(M[C]={id:C,value:I,normalized:!1});Object.keys(M).length!==0&&Promise.resolve(a.setParameterValues(M)).catch(()=>{})},l=(m,M)=>o({[m]:M}),p=m=>Math.max(0,Math.min(1,Number.isFinite(m)?m:0)),c=Math.max(0,Math.min(3,Math.round(n("mode")))),u=Math.max(0,Math.min(3,Math.round(n("rate")))),s=Math.max(0,Math.min(3,Math.round(n("band")))),d=[];for(let m=0;m<16;m++)d.push(p(n("p"+m)));let g=0,b=m=>Object.fromEntries(m.map((M,C)=>["p"+C,p(M)])),f=ra({title:"WaveShaper Pro",subtitle:"EDITABLE LFO",tagline:"Crisp touch-editable 16-point envelope with glowing neon bars, live playhead sync and one-tap shape presets.",accent:tt,variant:"purple",screws:!0,presetId:sa.identifier,presets:[{name:"Sidechain Pump",values:{mode:0,rate:2,band:0,tempo:128,depth:.86,mix:1,...b(oa)}},{name:"1/2 Bar Sidechain Pump",values:{mode:0,rate:1,band:0,tempo:140,depth:.9,mix:1,...b([.02,.02,.08,.22,.48,.74,.92,1,.98,.9,.72,.5,.3,.16,.08,.03])}},{name:"Half-Time Swell",values:{mode:0,rate:3,band:0,tempo:120,depth:.75,mix:.9,...b([.08,.18,.36,.58,.78,.92,.98,1,1,.96,.86,.7,.5,.32,.18,.1])}},{name:"Filter Sweep",values:{mode:1,rate:2,band:0,tempo:124,depth:.8,mix:.9,...b([.15,.25,.4,.58,.74,.88,.96,1,.92,.78,.62,.46,.32,.22,.15,.1])}},{name:"Stereo Pan Chop",values:{mode:2,rate:0,band:0,tempo:124,depth:.9,mix:1,...b([.62,.8,.94,1,1,.94,.8,.62,.38,.2,.06,0,0,.06,.2,.38])}},{name:"Glitch Stutter",values:{mode:3,rate:0,band:0,tempo:120,depth:.95,mix:1,...b([0,0,0,0,1,1,1,1,0,0,0,0,1,1,1,1])}},{name:"Trance Gate Volume",values:{mode:0,rate:0,band:0,tempo:138,depth:.95,mix:1,...b([1,.85,.15,.05,1,.9,.2,.04,1,.8,.12,.04,1,.88,.18,.05])}},{name:"Dubstep Wobble",values:{mode:1,rate:1,band:1,tempo:140,depth:.9,mix:1,...b([.2,.95,.35,.9,.25,1,.3,.88,.15,.92,.28,.85,.22,.96,.3,.8])}}]}),P=f.root,w=[];for(let m=0;m<16;m++){let M="p"+m,C=t.get(M);if(!C){w.push(null);continue}w.push(Mt(a,C,n(M),{accent:tt,label:"Curve "+(m+1),showLabel:!1,showValue:!1}))}let k=f.body;P.classList.add("pp-wsp"),P.style.background="radial-gradient(120% 90% at 80% 0%, rgba(192,132,252,0.22), transparent 56%), radial-gradient(100% 80% at 12% 0%, rgba(244,114,182,0.2), transparent 58%), linear-gradient(160deg, #1d0f20 0%, #0b0710 52%, #170d19 100%)",Oe("pp-wsp-style",`.pp-wsp-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(244,114,182,0.25);background:#0d0711;touch-action:none;cursor:crosshair;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.4);}
.pp-wsp-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;min-width:0;}
.pp-wsp-preset{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;min-height:52px;padding:4px 3px 3px;border:1px solid rgba(255,255,255,0.1);border-radius:9px;background:linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.18));color:#c9b6c8;font-family:inherit;font-size:8px;font-weight:700;cursor:pointer;touch-action:manipulation;overflow:hidden;}
.pp-wsp-preset canvas{display:block;width:100%;height:22px;border-radius:4px;background:rgba(0,0,0,0.35);}
.pp-wsp-preset span{display:block;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;}
.pp-wsp-preset[aria-pressed="true"]{border-color:#f472b6;color:#fdf2f8;background:linear-gradient(180deg, rgba(244,114,182,0.24), rgba(126,34,206,0.2));box-shadow:0 0 12px rgba(244,114,182,0.28), inset 0 1px 0 rgba(255,255,255,0.2);}
.pp-wsp-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(244,114,182,0.2);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-wsp-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#fce7f3;}
.pp-wsp-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#f9a8d4;letter-spacing:0.06em;}
@media (max-width:350px){.pp-wsp .pp-wgk-title-wrap{flex-basis:100%;}.pp-wsp .pp-wgk-subtitle{text-align:left;}}`);let E=document.createElement("div");E.className="pp-wsp-strip";let A=document.createElement("span"),v=document.createElement("span");E.append(A,v),k.appendChild(E);let x=document.createElement("canvas");x.width=480,x.height=205,x.className="pp-wsp-canvas",x.setAttribute("aria-label","WaveShaper Pro touch-editable 16-point curve canvas"),k.appendChild(x),k.appendChild(Et("Curve Shapes"));let N=document.createElement("div");N.className="pp-wsp-presets";let W=[],$=()=>{W.forEach((m,M)=>m.btn.setAttribute("aria-pressed",String(M===g)))};Qa.forEach((m,M)=>{let C=document.createElement("button");C.type="button",C.className="pp-wsp-preset",C.title=m.name,C.setAttribute("aria-label",`${m.name} curve preset`);let I=document.createElement("canvas");I.width=96,I.height=28;let H=document.createElement("span");H.textContent=m.name,C.append(I,H);let Q=I.getContext("2d");if(Q){let D=I.width,T=I.height;Q.clearRect(0,0,D,T),Q.fillStyle="rgba(244,114,182,0.08)",Q.fillRect(0,0,D,T),Q.beginPath();for(let se=0;se<=48;se++){let be=se/48,le=be*16-.5,ce=Math.floor(le),V=le-ce;ce=(ce%16+16)%16;let O=ce+1&15,J=m.values[ce]+(m.values[O]-m.values[ce])*V,Z=4+be*(D-8),xe=T-4-J*(T-8);se===0?Q.moveTo(Z,xe):Q.lineTo(Z,xe)}let te=Q.createLinearGradient(0,0,D,0);te.addColorStop(0,"#fb7185"),te.addColorStop(.5,"#f472b6"),te.addColorStop(1,"#c084fc"),Q.strokeStyle=te,Q.lineWidth=2,Q.lineJoin="round",Q.stroke()}C.addEventListener("click",()=>{g=M;for(let D=0;D<16;D++)d[D]=p(m.values[D]),w[D]&&w[D].setFromCode(d[D]);F=!0,$(),pe()}),W.push({btn:C}),N.appendChild(C)}),k.appendChild(N),k.appendChild(Et("Target & Sync"));let B=ht(ia,c,{node:a,paramId:"mode",defaultIndex:0,accent:tt,variant:"key",columns:2,ariaLabel:"Target curve mode",onChange:m=>{c=m,l("mode",m),pe()}});k.appendChild(B.el);let X=ht(St,u,{node:a,paramId:"rate",defaultIndex:2,accent:"#c084fc",variant:"pill",columns:4,ariaLabel:"Sync rate",onChange:m=>{u=m,l("rate",m),pe()}});k.appendChild(X.el);let S=ht(Pt,s,{node:a,paramId:"band",defaultIndex:0,accent:"#f472b6",variant:"pill",columns:4,ariaLabel:"Band focus",onChange:m=>{s=m,l("band",m),pe()}});k.appendChild(S.el),t.get("tempo")&&(t.get("tempo").format=m=>`${Math.round(m)} BPM`),t.get("depth")&&(t.get("depth").format=m=>`${Math.round(m*100)}%`),t.get("mix")&&(t.get("mix").format=m=>`${Math.round(m*100)}%`);let G=na(3,{gap:"6px 8px",narrowCols:3}),ee=new Map,Ie=[],Be=(m,M)=>{let C=t.get(m);if(!C)return;let I=Mt(a,C,n(m),{accent:M,size:58,cap:"obsidian"});ee.set(m,I),Ie.push({id:m,knob:I}),G.appendChild(I.el)};Be("tempo",tt),Be("depth","#c084fc"),Be("mix","#f2ede2"),k.appendChild(G);let fe=(m,M)=>{let C=ee.get(m);return C&&Number.isFinite(C.getValue())?C.getValue():n(m)||M},pe=()=>{let m=Math.max(70,Math.min(180,fe("tempo",120)));A.textContent=`${Ka[c]} \xB7 ${St[u]} \xB7 ${Math.round(m)} BPM`,v.textContent=`${Pt[s].toUpperCase()} \xB7 ${Math.round(p(fe("depth",.78))*100)}%`};pe(),$();let q=22,Y=20,R=24,ie=26,y=!1,_=-1,F=!1,j=0,z=!0,U=0,re=m=>{let M=m*16-.5,C=Math.floor(M),I=M-C;C=(C%16+16)%16;let H=C+1&15;return p(d[C]+(d[H]-d[C])*I)},Re=m=>{let M=x.getBoundingClientRect();if(!M.width||!M.height)return{idx:0,value:d[0]};let C=x.width,I=x.height,H=C-q-Y,Q=I-R-ie,D=(m.clientX-M.left)/M.width*C,T=(m.clientY-M.top)/M.height*I,te=p((D-q)/H),se=p(1-(T-R)/Q);return{idx:Math.max(0,Math.min(15,Math.round(te*16-.5))),value:se}},Se=m=>{let M=Re(m);_=M.idx,Math.abs(d[M.idx]-M.value)>5e-4&&(d[M.idx]=M.value,w[M.idx]&&w[M.idx].setFromCode(M.value),F=!0,g=-1,$(),pe())},Pe=m=>{y=!0;try{x.setPointerCapture(m.pointerId)}catch{}Se(m),m.preventDefault()},Ae=m=>{y&&(Se(m),m.preventDefault())},we=m=>{if(y){y=!1,_=-1;try{x.releasePointerCapture(m.pointerId)}catch{}F=!0}};x.addEventListener("pointerdown",Pe),x.addEventListener("pointermove",Ae),x.addEventListener("pointerup",we),x.addEventListener("pointercancel",we);let Ce=m=>{let M=m&&m.detail&&m.detail.data;if(!M||!M.id)return;let C=t.get(M.id);if(!C)return;let I=Number(M.value);if(Number.isFinite(I)){if(M.normalized&&(I=C.minValue+I*(C.maxValue-C.minValue)),/^p\d+$/.test(M.id)){let H=parseInt(M.id.slice(1),10);H>=0&&H<16&&!y&&(d[H]=p(I),w[H]&&w[H].setFromCode(d[H]),g=-1,$());return}for(let H of Ie)H.id===M.id&&H.knob.setFromCode(I);M.id==="mode"?(c=Math.max(0,Math.min(3,Math.round(I))),B.setIndex(c)):M.id==="rate"?(u=Math.max(0,Math.min(3,Math.round(I))),X.setIndex(u)):M.id==="band"&&(s=Math.max(0,Math.min(3,Math.round(I))),S.setIndex(s)),pe()}};a.addEventListener("wam-automation",Ce);let h=x.getContext("2d"),ye=()=>{if(!z)return;if(F){F=!1;let V={};for(let O=0;O<16;O++){let J="p"+O;t.get(J)&&(V[J]={id:J,value:p(d[O]),normalized:!1})}Object.keys(V).length>0&&Promise.resolve(a.setParameterValues(V)).catch(()=>{})}let m=typeof a.getMeterState=="function"?a.getMeterState():{phase:0,mode:c,band:s,gain:1,cutoff:14e3,pan:0},C=(Number.isFinite(m.phase)?(m.phase%1+1)%1:0)-U;C<-.5?C+=1:C>.5&&(C-=1),U=(U+C*.28+1)%1;let I=x.width,H=x.height;if(!h){j=requestAnimationFrame(ye);return}h.clearRect(0,0,I,H);let Q=h.createLinearGradient(0,0,0,H);Q.addColorStop(0,"#1c0d22"),Q.addColorStop(.55,"#0b0611"),Q.addColorStop(1,"#140a19"),h.fillStyle=Q,h.fillRect(0,0,I,H);let D=I-q-Y,T=H-R-ie,te=D/16;h.fillStyle="rgba(255,255,255,0.025)",h.fillRect(q,R,D,T),h.lineWidth=1;for(let V=0;V<=4;V++){let O=q+D*V/4;h.strokeStyle=V===0||V===4?"rgba(244,114,182,0.28)":"rgba(244,114,182,0.1)",h.beginPath(),h.moveTo(O,R),h.lineTo(O,R+T),h.stroke()}for(let V=0;V<=2;V++){let O=R+T*V/2;h.strokeStyle=V===1?"rgba(255,255,255,0.12)":"rgba(255,255,255,0.06)",h.beginPath(),h.moveTo(q,O),h.lineTo(q+D,O),h.stroke()}for(let V=0;V<16;V++){let O=p(d[V]),J=Math.max(2,O*(T-6)),Z=q+V*te+2,xe=Math.max(2,te-4);h.save(),h.shadowColor="rgba(244,114,182,0.68)",h.shadowBlur=7;let Fe=h.createLinearGradient(0,R+T-J,0,R+T);Fe.addColorStop(0,"rgba(192,132,252,0.55)"),Fe.addColorStop(1,"rgba(244,114,182,0.16)"),h.fillStyle=Fe,h.roundRect?(h.beginPath(),h.roundRect(Z,R+T-J,xe,J,Math.min(3,xe/2)),h.fill()):h.fillRect(Z,R+T-J,xe,J),h.restore(),h.fillStyle="rgba(255,228,245,0.8)",h.fillRect(Z+1,R+T-J,Math.max(1,xe-2),1.3)}h.beginPath(),h.moveTo(q,R+T);for(let V=0;V<=120;V++){let O=V/120;h.lineTo(q+O*D,R+(1-re(O))*T)}h.lineTo(q+D,R+T),h.closePath();let se=h.createLinearGradient(0,R,0,R+T);se.addColorStop(0,"rgba(244,114,182,0.32)"),se.addColorStop(1,"rgba(192,132,252,0.03)"),h.fillStyle=se,h.fill(),h.beginPath();for(let V=0;V<=120;V++){let O=V/120,J=q+O*D,Z=R+(1-re(O))*T;V===0?h.moveTo(J,Z):h.lineTo(J,Z)}h.save(),h.shadowColor="rgba(244,114,182,0.85)",h.shadowBlur=8;let be=h.createLinearGradient(q,0,q+D,0);be.addColorStop(0,"#fb7185"),be.addColorStop(.5,"#f472b6"),be.addColorStop(1,"#c084fc"),h.strokeStyle=be,h.lineWidth=2.5,h.lineJoin="round",h.lineCap="round",h.stroke(),h.restore();for(let V=0;V<16;V++){let O=q+(V+.5)/16*D,J=R+(1-p(d[V]))*T,Z=y&&V===_;h.beginPath(),h.arc(O,J,Z?5.4:3.8,0,Math.PI*2),h.fillStyle=Z?"#fdf2f8":"rgba(25,12,24,0.94)",h.fill(),h.strokeStyle=Z?"#ffffff":"#f472b6",h.lineWidth=Z?2.2:1.5,h.stroke()}let le=q+U*D,ce=R+(1-re(U))*T;h.save(),h.strokeStyle="rgba(255,255,255,0.55)",h.lineWidth=1.4,h.shadowColor="rgba(255,255,255,0.6)",h.shadowBlur=6,h.beginPath(),h.moveTo(le,R),h.lineTo(le,R+T),h.stroke(),h.beginPath(),h.arc(le,ce,4.8,0,Math.PI*2),h.fillStyle="#fff7fb",h.fill(),h.strokeStyle=tt,h.lineWidth=2,h.stroke(),h.restore(),h.font='700 9px "JetBrains Mono", ui-monospace, monospace',h.textBaseline="top",h.fillStyle="#f9a8d4",h.textAlign="left",h.fillText(`EDITABLE LFO \xB7 ${St[u]} \xB7 ${Pt[s].toUpperCase()}`,q,7),h.fillStyle="#fce7f3",h.textAlign="right",h.fillText(ia[c].toUpperCase(),I-Y,7),h.fillStyle="rgba(226,190,218,0.8)",h.textBaseline="bottom",h.textAlign="left",h.fillText("TOUCH OR DRAG POINTS TO SHAPE",q,H-6),h.textAlign="right",h.fillText(`PHASE ${Math.round(U*100)}%`,I-Y,H-6),j=requestAnimationFrame(ye)};return j=requestAnimationFrame(ye),P.disconnectGui=()=>{z=!1,cancelAnimationFrame(j),a.removeEventListener("wam-automation",Ce),x.removeEventListener("pointerdown",Pe),x.removeEventListener("pointermove",Ae),x.removeEventListener("pointerup",we),x.removeEventListener("pointercancel",we)},P}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{At as default};
