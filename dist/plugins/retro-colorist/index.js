var da=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Ft=da,ua=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,s),t.length),d=Math.min(this._storageCapacity()-s,l),c=l-d;return this._copy(t,0,this.storage,s,d),this._copy(t,d,this.storage,0,c),Atomics.store(this.write_ptr,0,(s+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let l=!Number.isInteger(t),d=Math.min(this._availableRead(n,s),l?t.length:t);if(l){let c=Math.min(this._storageCapacity()-n,d),u=d-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,u)}return Atomics.store(this.read_ptr,0,(n+d)%this._storageCapacity()),d}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,l,d){for(let c=0;c<d;c++)s[l+c]=t[n+c]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},It=ua,ga=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,l=void 0){if(l===void 0?l=r.DefaultArrayCapacity:l=Math.max(l,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let d=n*l;return t.getStorageForCapacity(d,s)}constructor(t,n,s,l,d=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,d===void 0?d=r.DefaultArrayCapacity:d=Math.max(d,r.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},ha=ga;var ma=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let l=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,s,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,u)=>{let p=0;switch(c){case"wam-automation":p=r.WamAutomationEventBytes;break;case"wam-transport":p=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":p=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":p=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=p,this._encodeEventType[c]=u,this._decodeEventType[u]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,l===void 0?l=r.DefaultExtraBytesPerEvent:l=Math.max(l,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(s)?s:-1),l+=8,l}_encode(t){let n=0,{type:s,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let d=this._eventSizeBytes[s];n=this._writeHeader(d,s,l);let{data:c}=t,u=this._encodeParameterId[c.id],{value:p,normalized:m}=c;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-transport":{let d=this._eventSizeBytes[s];n=this._writeHeader(d,s,l);let{data:c}=t,{currentBar:u,currentBarStarted:p,tempo:m,timeSigNumerator:h,timeSigDenominator:o,playing:b}=c;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setFloat64(n,m),n+=8,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,o),n+=1,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let d=this._eventSizeBytes[s];n=this._writeHeader(d,s,l);let{data:c}=t,{bytes:u}=c,p=0;for(;p<3;)this._eventBytesView.setUint8(n,u[p]),n+=1,p++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let d=null;if(t.type==="wam-info"){let{data:h}=t;d=new TextEncoder().encode(h.instanceId)}else{let{data:h}=t;d=h.bytes}let c=d.length,u=this._eventSizeBytes[s];n=this._writeHeader(u+c,s,l),this._eventBytesView.setUint32(n,c),n+=4;let p=n+c;p>this._eventBytesAvailable&&console.error(`Event requires ${p} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(d),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let d=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let u=this._decodeParameterId[l];return{type:n,time:s,data:{id:u,value:d,normalized:c}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let d=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let p=this._eventBytesView.getUint8(t);t+=1;let m=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:l,currentBarStarted:d,tempo:c,timeSigNumerator:u,timeSigDenominator:p,playing:m}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],d=0;for(;d<3;)l[d]=this._eventBytesView.getUint8(t),t+=1,d++;return{type:n,time:s,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let d=new Uint8Array(l);if(d.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let u={instanceId:new TextDecoder().decode(d)};return{type:n,time:s,data:u}}else return{type:n,time:s,data:{bytes:d}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,l=0,d=0;for(;d<n;){let c=t[d],u=this._encode(c),p=u.byteLength,m=0;if(s>=p)p===0?l++:m=this._rb.push(u);else break;s-=m,d++}return d-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let l=this._eventSizeView.getUint32(0),d=new Uint8Array(this._eventBytes,0,l-4);s=this._rb.pop(d),n-=s;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},Nt=ma,ba=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},se=ba,fa=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},wa=fa,xa=e=>{let a=globalThis,r=(d,c)=>c===0?d:d**1.5**-c,i=(d,c)=>c===0?d:d**1.5**c,t=(d,c,u,p=0)=>r(c===0&&u===1?d:(d-c)/(u-c)||0,p),n=(d,c,u,p=0)=>c===0&&u===1?i(d,p):i(d,p)*(u-c)+c,s=(d,c,u)=>d>=c&&d<=u;class l{constructor(c,u={}){let{type:p,label:m,defaultValue:h,minValue:o,maxValue:b,discreteStep:E,exponent:g,choices:w,units:y}=u;p===void 0&&(p="float"),m===void 0&&(m=""),h===void 0&&(h=0),w===void 0&&(w=[]),p==="boolean"||p==="choice"?(E=1,o=0,w.length?b=w.length-1:b=1):(o===void 0&&(o=0),b===void 0&&(b=1),E===void 0&&(E=0),g===void 0&&(g=0),y===void 0&&(y=""));let A=`Param config error | ${c}: `;if(o>=b)throw Error(A.concat("minValue must be less than maxValue"));if(!s(h,o,b))throw Error(A.concat("defaultValue out of range"));if(E%1||E<0)throw Error(A.concat("discreteStep must be a non-negative integer"));if(E>0&&(o%1||b%1||h%1))throw Error(A.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(p==="choice"&&!w.length)throw Error(A.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=m,this.type=p,this.defaultValue=h,this.minValue=o,this.maxValue=b,this.discreteStep=E,this.exponent=g,this.choices=w,this.units=y}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let d=a.webAudioModules.getModuleScope(e);d.WamParameterInfo||(d.WamParameterInfo=l)}return l},ka=xa,va=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,l,d=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=s;this._discrete=!!c,this._N=this._discrete?0:l,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(d),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:l}=this.info,d=t._tableReferences[s];if(d){let c=d.indexOf(l);c!==-1&&d.splice(c,1),d.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,s].join("_"),d=this._tableKey,{id:c}=this.info;if(l!==d){if(t._tables[l]){let u=t._tableReferences[l];u?u.push(c):t._tableReferences[l]=[c]}else{let u=Math.abs(s);u=Math.pow(3-u,u*(u+2));let p=u===1,m=this._N,h=new Float32Array(m+1);if(p)for(let o=0;o<=m;++o)h[o]=o/m;else for(let o=0;o<=m;++o)h[o]=(o/m)**u;t._tables[l]=h,t._tableReferences[l]=[c]}this._removeTableReference(d),this._skew=s,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(s,l=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,l){if(this.done)return;let d=l-s,c=0,u=this._N-this._n;if(this._discrete||!u)c=d;else{if(u<d&&(c=Math.min(d-u,r),l-=c),l>s)if(this._inverted)for(let p=s;p<l;++p){let m=1-this._table[this._N-++this._n];this.values[p]=this._startValue+m*this._deltaValue}else for(let p=s;p<l;++p){let m=this._table[++this._n];this.values[p]=this._startValue+m*this._deltaValue}c>0&&(s=l,l+=c)}c>0&&(this.values.fill(this._endValue,s,l),this._filled+=c),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},ya=va,_a=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:l,WamParameterInterpolator:d}=t;class c extends r{constructor(p){super();let{groupId:m,moduleId:h,instanceId:o,useSab:b}=p.processorOptions;if(!h)throw Error("must provide moduleId argument in processorOptions!");if(!o)throw Error("must provide instanceId argument in processorOptions!");this.groupId=m,this.moduleId=h,this.instanceId=o,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!b&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...p){let m=0;for(;m<p.length;)this._eventQueue.push({id:0,event:p[m]}),m++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...p){i.emitEvents(this,...p)}clearEvents(){this._eventQueue=[]}process(p,m,h){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let o=this._getProcessingSlices(),b=0;for(;b<o.length;){let{range:E,events:g}=o[b],[w,y]=E,A=0;for(;A<g.length;)this._processEvent(g[A]),A++;this._interpolateParameterValues(w,y),this._process(w,y,p,m,h),b++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(p=>{let m=this._parameterInfo[p];this._parameterState[p]=new l(this._parameterInfo[p]),this._parameterInterpolators[p]=new d(m,256)})}_configureSab(){let m=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(m),this._eventReader.setParameterIds(m)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:m}})}async _onMessage(p){if(p.data.request){let{id:m,request:h,content:o}=p.data,b={id:m,response:h},E=h.split("/"),g=E[0],w=E[1];if(b.content="error",g==="get")if(w==="parameterInfo"){let{parameterIds:y}=o;y.length||(y=Object.keys(this._parameterInfo));let A={},v=0;for(;v<y.length;){let _=y[v];A[_]=this._parameterInfo[_],v++}b.content=A}else if(w==="parameterValues"){let{normalized:y,parameterIds:A}=o;b.content=this._getParameterValues(y,A)}else w==="state"?b.content=this._getState():w==="compensationDelay"&&(b.content=this.getCompensationDelay());else if(g==="set"){if(w==="parameterValues"){let{parameterValues:y}=o;this._setParameterValues(y,!0),delete b.content}else if(w==="state"){let{state:y}=o;this._setState(y),delete b.content}}else if(g==="add"){if(w==="event"){let{event:y}=o;this._eventQueue.push({id:m,event:y}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(g==="remove"){if(w==="events"){let y=this._eventQueue.map(A=>A.id);this.clearEvents(),b.content=y}}else if(g==="connect"){if(w==="events"){let{wamInstanceId:y,output:A}=o;this._connectEvents(y,A),delete b.content}}else if(g==="disconnect"){if(w==="events"){let{wamInstanceId:y,output:A}=o;this._disconnectEvents(y,A),delete b.content}}else if(g==="initialize"){if(w==="processor")this._initialize(),this._initialized=!0,delete b.content;else if(w==="eventSab"){let{mainToAudioEventSab:y,audioToMainEventSab:A}=o;this._audioToMainEventSab=A,this._mainToAudioEventSab=y;let v=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,v),this._eventReader=new s(n,this._mainToAudioEventSab,v),this._eventSabReady=!0,delete b.content}}this.port.postMessage(b)}else p.data.destroy&&this.destroy()}_onTransport(p){console.error("_onTransport not implemented!")}_onMidi(p){console.error("_onMidi not implemented!")}_onSysex(p){console.error("_onMidi not implemented!")}_onMpe(p){console.error("_onMpe not implemented!")}_onOsc(p){console.error("_onOsc not implemented!")}_setState(p){p.parameterValues&&this._setParameterValues(p.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(p,m){let h={};(!m||!m.length)&&(m=Object.keys(this._parameterState));let o=0;for(;o<m.length;){let b=m[o],E=this._parameterState[b];h[b]={id:b,value:p?E.normalizedValue:E.value,normalized:p},o++}return h}_setParameterValues(p,m){let h=Object.keys(p),o=0;for(;o<h.length;)this._setParameterValue(p[h[o]],m),o++}_setParameterValue(p,m){let{id:h,value:o,normalized:b}=p,E=this._parameterState[h];if(!E)return;b?E.normalizedValue=o:E.value=o;let g=this._parameterInterpolators[h];m?g.setEndValue(E.value):g.setStartValue(E.value)}_interpolateParameterValues(p,m){let h=Object.keys(this._parameterInterpolators),o=0;for(;o<h.length;)this._parameterInterpolators[h[o]].process(p,m),o++}_connectEvents(p,m){i.connectEvents(this.groupId,this.instanceId,p,m)}_disconnectEvents(p,m){if(typeof p>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,p,m)}_getProcessingSlices(){let p="add/event",{currentTime:m,sampleRate:h}=a,o={};this._eventQueueRequiresSort&&(this._eventQueue.sort((y,A)=>y.event.time-A.event.time),this._eventQueueRequiresSort=!1);let b=0;for(;b<this._eventQueue.length;){let{id:y,event:A}=this._eventQueue[b],v=A.time-m,_=v>0?Math.round(v*h):0;if(_<this._samplesPerQuantum)o[_]?o[_].push(A):o[_]=[A],y?this.port.postMessage({id:y,response:p}):this._eventSabReady?this._eventWriter.write(A):this.port.postMessage({event:A}),this._eventQueue.shift(),b=-1;else break;b++}let E=[],g=Object.keys(o);g[0]!=="0"&&(g.unshift("0"),o[0]=[]);let w=g.length-1;for(b=0;b<g.length;){let y=g[b],A=parseInt(y),v=b<w?parseInt(g[b+1]):this._samplesPerQuantum;E.push({range:[A,v],events:o[y]}),b++}return E}_processEvent(p){switch(p.type){case"wam-automation":this._setParameterValue(p.data,!0);break;case"wam-transport":this._onTransport(p.data);break;case"wam-midi":this._onMidi(p.data);break;case"wam-sysex":this._onSysex(p.data);break;case"wam-mpe":this._onMpe(p.data);break;case"wam-osc":this._onOsc(p.data);break;default:break}}_process(p,m,h,o,b){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Ea=_a,Qe=It(),Je=Nt(),Bt=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await se(r,It,a),await se(r,Nt,a),await se(r,ha,a),await se(r,wa,a),await se(r,ka,a),await se(r,ya,a),await se(r,Ea,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((l,d)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{s||d()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(l=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(l=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=Je.getStorageForEventCapacity(Qe,n),this._audioToMainEventSab=Je.getStorageForEventCapacity(Qe,n),this._eventWriter=new Je(Qe,this._mainToAudioEventSab,s),this._eventReader=new Je(Qe,this._audioToMainEventSab,s);let l="initialize/eventSab",d=this._generateMessageId();new Promise((c,u)=>{this._pendingResponses[d]=c,this.port.postMessage({id:d,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(p=>{this._onEvent(p)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var Y=e=>Math.max(0,Math.min(1,e)),Q=(e,a,r)=>e<a?a:e>r?r:e;function ue(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function de(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>r===0?l:Math.pow(l,Math.pow(1.5,-r));if(i===0&&t===1)return Y(n(a));let s=(a-i)/(t-i||1);return Y(n(Number.isFinite(s)?s:0))}function Xe(e,a){let r=Y(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=u=>i===0?u:Math.pow(u,Math.pow(1.5,i)),l=t===0&&n===1?s(r):s(r)*(n-t)+t,d=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=l;return d>0&&(c=t+Math.round((l-t)/d)*d),Q(c,t,n)}function Ot(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let d=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-d)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let l=a.toFixed(s);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function wt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Oe(e){let a=document.createElement("span");return a.textContent=e,a}var ve=`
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
`,Tt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},fe="#FF8800",Ht="#FFB259",tt="#4ADE80";function ke(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function qt(e,a,r,i,t){let n=ke(e,a,r,i),s=ke(e,a,r,t),l=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${l} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Ma(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=Tt[e]||Tt.obsidian,l=-135+Y(t)*270,d=ke(50,50,39.6,l),c=ke(50,50,45.2,l),u=[];for(let p=0;p<=12;p++){let m=-135+270*p/12,h=p%2===0,o=ke(50,50,h?45.5:46.2,m),b=ke(50,50,h?49:48.2,m);u.push(`<line x1="${o.x.toFixed(2)}" y1="${o.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="rgba(210,218,224,${h?.7:.36})" stroke-width="${h?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${fe}"/>
        <stop offset="62%" stop-color="${Ht}"/>
        <stop offset="100%" stop-color="${tt}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${qt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${d.x.toFixed(2)}" y1="${d.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${tt}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${tt}"/>
    </g>
  `,n}var Sa="riffbox-studio",Aa=3,rt="kv",Ze=null;function jt(){return Ze||(Ze=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(Sa,Aa);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),Ze)}function xt(e){return`pluginUserPresets:${e}`}function Kt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function Yt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${i}`,d=l,c=1;for(;r.has(d);)c+=1,d=`${l}-${c}`;r.add(d);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:d,name:s,createdAt:u,values:Kt(n.values)})}return a}function Qt(e){return`riffbox:${xt(e)}`}function gt(e){try{let a=window.localStorage.getItem(Qt(e));return a?Yt(JSON.parse(a)):[]}catch{return[]}}function et(e,a){try{return window.localStorage.setItem(Qt(e),JSON.stringify(a)),!0}catch{return!1}}async function Pa(e){let a=await jt();return a?new Promise(r=>{try{let i=a.transaction(rt,"readonly").objectStore(rt).get(xt(e));i.onsuccess=()=>r(Yt(i.result)),i.onerror=()=>r(gt(e))}catch{r(gt(e))}}):gt(e)}async function La(e,a){let r=await jt();return r?new Promise(i=>{try{let t=r.transaction(rt,"readwrite");t.objectStore(rt).put(JSON.parse(JSON.stringify(a)),xt(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(et(e,a)),t.onabort=()=>i(et(e,a))}catch{i(et(e,a))}}):et(e,a)}var Dt=new WeakMap,Ne=null,Wt=0;function Ca(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Ne;return a&&!a.node?(a.node=e,Dt.set(e,a),Ne=null,a):Dt.get(e)??null}function kt(e,a){if(!e)return;let r=Ca(e);r&&r.addControl(a)}function Va(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:Kt(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function Ra(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Va(r.presets),n=[],s=[],l="__custom",d=!1,c=!1,u="",p=document.createElement("div");p.className="pp-wgk-presetbar",p.setAttribute("role","group"),p.setAttribute("aria-label","Plugin presets");let m=document.createElement("button");m.type="button",m.className="pp-wgk-preset-arrow pp-wgk-preset-prev",m.textContent="\u25C0",m.title="Previous preset",m.setAttribute("aria-label","Previous preset");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-next",h.textContent="\u25B6",h.title="Next preset",h.setAttribute("aria-label","Next preset");let o=document.createElement("span");o.className="pp-wgk-preset-pick";let b=document.createElement("select");b.className="pp-wgk-preset-select",b.setAttribute("aria-label","Preset"),b.title="Choose a factory or user preset",o.appendChild(b);let E=document.createElement("button");E.type="button",E.className="pp-wgk-preset-save",E.textContent="+ Save",E.title="Save the current knob positions as a custom preset",E.setAttribute("aria-label","Save current settings as a custom preset"),p.append(m,o,h,E);let g=document.createElement("form");g.className="pp-wgk-preset-form",g.hidden=!0;let w=document.createElement("input");w.type="text",w.className="pp-wgk-preset-input",w.maxLength=32,w.placeholder="Preset name",w.setAttribute("aria-label","New preset name"),w.autocomplete="off",w.spellcheck=!1;let y=document.createElement("button");y.type="submit",y.className="pp-wgk-preset-confirm",y.textContent="Save";let A=document.createElement("button");A.type="button",A.className="pp-wgk-preset-cancel",A.textContent="Cancel",g.append(w,y,A),a.append(p,g);let v=()=>[...t.map((k,x)=>({key:`f:${x}`,kind:"factory",name:k.name,values:k.values})),...n.map(k=>({key:`u:${k.id}`,kind:"user",name:k.name,values:k.values}))],_=()=>{let k=new Set,x=[];for(let S of s)k.has(S.paramId)||(k.add(S.paramId),x.push(S));return x},O=()=>{let k={};for(let x of _()){let S=x.getValue();Number.isFinite(S)&&(k[x.paramId]=S)}return k},T=(k,x)=>Object.prototype.hasOwnProperty.call(k,x.paramId)&&Number.isFinite(k[x.paramId])?k[x.paramId]:x.defaultValue,z=k=>{let x=_();if(x.length===0)return!1;for(let S of x){let B=S.getValue(),$=T(k.values,S);if(!Number.isFinite(B)||Math.abs(B-$)>Math.max(1e-4,Math.abs($)*5e-4))return!1}return!0},R=()=>{let k=JSON.stringify([t.map(x=>x.name),n.map(x=>[x.id,x.name])]);if(k!==u){u=k,b.innerHTML="";let x=document.createElement("option");x.value="__custom",x.textContent="Custom",x.disabled=!0,b.appendChild(x);let S=document.createElement("optgroup");S.label="Factory Presets",t.forEach(($,V)=>{let D=document.createElement("option");D.value=`f:${V}`,D.textContent=$.name,S.appendChild(D)}),b.appendChild(S);let B=document.createElement("optgroup");if(B.label="User Saved Presets",n.length===0){let $=document.createElement("option");$.value="__none",$.textContent="No saved presets yet",$.disabled=!0,B.appendChild($)}else n.forEach($=>{let V=document.createElement("option");V.value=`u:${$.id}`,V.textContent=$.name,B.appendChild(V)});b.appendChild(B)}b.value=l,b.value!==l&&(b.value="__custom")},H=()=>{if(c||d)return;let x=v().find(S=>z(S));l=x?x.key:"__custom",R()},M=(k,x,S)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:k,presetKind:x,values:{...S}}}))}catch{}},N=k=>{c=!0;try{let x=new Map;for(let S of _())x.set(S.paramId,T(k.values,S));for(let S of s){let B=x.get(S.paramId);if(B!==void 0)try{S.apply(B)}catch{}}}finally{c=!1}l=k.key,R(),M(k.name,k.kind,O())},U=k=>{let x=v();if(x.length===0)return;let S=x.findIndex(V=>V.key===l),B=S<0?k>0?0:x.length-1:(S+k+x.length)%x.length;N(x[B]);let $=b.value;b.value=$};m.addEventListener("click",()=>U(-1)),h.addEventListener("click",()=>U(1)),b.addEventListener("change",()=>{let k=v().find(x=>x.key===b.value);k?N(k):R()});let oe="",le=()=>{let k=v().find(S=>S.key===l),x=`My Preset ${n.length+1}`;k&&k.name.toLowerCase()!=="init"&&(x=`${k.name} Custom`),n.some(S=>S.name.toLowerCase()===x.toLowerCase())&&(x=`My Preset ${n.length+1}`),oe=x,w.value=x,g.hidden=!1,window.setTimeout(()=>{try{w.focus({preventScroll:!0}),w.select()}catch{}},0)},f=()=>{g.hidden=!0},C=(k,x)=>{E.textContent=k,E.dataset.state=x?"saved":"error",window.setTimeout(()=>{d||(E.textContent="+ Save",delete E.dataset.state)},1300)},P=async()=>{let k=w.value.trim().slice(0,32)||oe||`My Preset ${n.length+1}`,x=O(),S=n.find(V=>V.name.toLowerCase()===k.toLowerCase()),B="";if(S)S.values=x,S.createdAt=Date.now(),B=`u:${S.id}`;else{Wt+=1;let V=`p${Date.now().toString(36)}${Wt.toString(36)}`;n.push({id:V,name:k,values:x,createdAt:Date.now()}),B=`u:${V}`}let $=await La(i,n);d||(f(),l=B,R(),C($?"Saved":"Save failed",$),M(k,"user",x))};E.addEventListener("click",()=>{if(!g.hidden){f();return}le()}),A.addEventListener("click",()=>{f();try{E.focus({preventScroll:!0})}catch{}}),w.addEventListener("keydown",k=>{k.key==="Escape"&&(k.preventDefault(),f())}),g.addEventListener("submit",k=>{k.preventDefault(),P()});let I=()=>{window.setTimeout(H,0)};e.addEventListener("pointerup",I),e.addEventListener("keyup",I),e.addEventListener("wheel",()=>window.setTimeout(H,30),{passive:!0});let L={node:null,element:p,addControl:k=>{s.push(k)}};return Ne=L,R(),(async()=>{let k=await Pa(i);if(d)return;n=k;let x=v();l.startsWith("u:")&&!x.some(S=>S.key===l)&&(l="__custom"),R(),H()})(),{element:p,destroy:()=>{d=!0,Ne===L&&(Ne=null),e.removeEventListener("pointerup",I),e.removeEventListener("keyup",I)}}}function Jt(e){ue("pp-wgk-base",ve);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let p=document.createElement("span");p.className=`pp-wgk-screw pp-wgk-screw--${u}`,a.appendChild(p)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let u=Oe(e.subtitle);u.className="pp-wgk-subtitle",r.appendChild(u)}let l=Ra(a,r,e);a.appendChild(r);let d=null;e.tagline&&(d=document.createElement("div"),d.className="pp-wgk-tagline",d.textContent=e.tagline,a.appendChild(d));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:d,presetBar:l.element}}function Xt(e=2,a={}){ue("pp-wgk-base",ve);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function vt(e=""){ue("pp-wgk-base",ve);let a=document.createElement("div");return a.className=`pp-wgk-panel${e?` ${e}`:""}`,a}var ht=0;function Fa(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function Ia(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function yt(e,a,r,i={}){ue("pp-wgk-base",ve),ht+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${ht}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||fe,s=i.size||70,l=i.cap||"obsidian",d=i.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":Ht),c=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${s}px`),u.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let M=Oe(c.toUpperCase());M.className="pp-wgk-knob-label",M.title=c,u.appendChild(M)}let p=document.createElement("div");p.className="pp-wgk-knob-stage",p.tabIndex=0,p.setAttribute("role","slider"),p.setAttribute("aria-label",c);let m=de(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),h=Ma(l,n,d,ht,m);p.appendChild(h),u.appendChild(p);let o=null;i.showValue!==!1&&(o=Oe(""),o.className="pp-wgk-knob-value",u.appendChild(o));let b=h.querySelector(".pp-wgk-knob-arc"),E=h.querySelector(".pp-wgk-knob-arc-glow"),g=h.querySelector(".pp-wgk-knob-pointer"),w=document.createElement("span");w.className="pp-wgk-knob-aura",w.setAttribute("aria-hidden","true"),p.insertBefore(w,h),e&&za(e,u,p,E,b,n);let y=Number(t.minValue),A=Number(t.maxValue),v=Number(t.defaultValue),_=Xe(t,de(t,Number.isFinite(r)?r:v)),O=()=>{let M=de(t,_),N=-135+M*270;if(b&&E)if(M>.004){let U=qt(50,50,41.5,-135,N);b.setAttribute("d",U),E.setAttribute("d",U),b.style.opacity="1",E.style.opacity="0.7"}else b.setAttribute("d",""),E.setAttribute("d","");g&&g.setAttribute("transform",`rotate(${N.toFixed(2)} 50 50)`),o&&(o.textContent=Ot(t,_)),p.setAttribute("aria-valuemin",String(y)),p.setAttribute("aria-valuemax",String(A)),p.setAttribute("aria-valuenow",String(_)),p.setAttribute("aria-valuetext",Ot(t,_))},T=(M,N=!1)=>{if(!Number.isFinite(M))return;let U=Xe(t,de(t,M));if(!N&&Math.abs(U-_)<1e-12){O();return}_=U,O(),N&&(i.onInput?i.onInput(_):wt(e,t.id,_),Ia(u,t.id,_))},z=(M,N=!1)=>T(Xe(t,Y(M)),N),R=null;p.addEventListener("pointerdown",M=>{if(!(M.button!==void 0&&M.button!==0)){R={pointerId:M.pointerId,startY:M.clientY,startNorm:de(t,_)};try{p.setPointerCapture(M.pointerId)}catch{}p.style.cursor="grabbing",p.focus({preventScroll:!0}),M.preventDefault()}}),p.addEventListener("pointermove",M=>{if(!R||R.pointerId!==M.pointerId)return;let N=M.shiftKey?480:150;z(R.startNorm+(R.startY-M.clientY)/N,!0)});let H=M=>{!R||M&&R.pointerId!==M.pointerId||(R=null,p.style.cursor="ns-resize")};return p.addEventListener("pointerup",H),p.addEventListener("pointercancel",H),p.addEventListener("lostpointercapture",H),p.addEventListener("wheel",M=>{M.preventDefault();let N=de(t,_),U=(M.deltaY<0?1:-1)*(M.shiftKey?.008:.025);z(N+U,!0)},{passive:!1}),p.addEventListener("dblclick",()=>T(v,!0)),p.addEventListener("keydown",M=>{let N=de(t,_);if(M.key==="ArrowUp"||M.key==="ArrowRight")N+=M.shiftKey?.1:.02;else if(M.key==="ArrowDown"||M.key==="ArrowLeft")N-=M.shiftKey?.1:.02;else if(M.key==="PageUp")N+=.1;else if(M.key==="PageDown")N-=.1;else if(M.key==="Home")N=0;else if(M.key==="End")N=1;else return;M.preventDefault(),z(N,!0)}),e&&kt(e,{paramId:t.id,getValue:()=>_,apply:M=>T(M,!0),defaultValue:v}),Fa(u,t.id,M=>T(M,!1)),O(),{el:u,info:t,getValue:()=>_,setValue:T,setFromCode:M=>{Number.isFinite(M)&&(_=Xe(t,de(t,M)),O())}}}function Zt(e,a,r,i={}){ue("pp-wgk-base",ve);let t=i.accent||fe,n=a.length?a:["Off","On"],s=Q(Math.round(r),0,n.length-1),l=Q(Math.round(i.defaultIndex??r),0,n.length-1),d=document.createElement("div");d.className="pp-wgk-switch",d.style.setProperty("--wgk-accent",t);let c=Oe(e.toUpperCase());c.className="pp-wgk-switch-label";let u=document.createElement("button");u.type="button",u.className="pp-wgk-switch-btn",u.setAttribute("role","switch"),u.setAttribute("aria-label",i.ariaLabel||e);let p=document.createElement("span");p.className="pp-wgk-switch-rail";let m=document.createElement("span");m.className="pp-wgk-switch-knob",p.appendChild(m);let h=document.createElement("span");h.className="pp-wgk-switch-text",u.append(p,h),d.append(c,u);let o=()=>{let E=n.length===2?s===1:s>0;u.setAttribute("aria-checked",String(E)),h.textContent=n[s]||"";let g=n.length===2?n[1-s]:n[(s+1)%n.length];u.title=g?`Switch to ${g}`:e};u.addEventListener("click",()=>{s=n.length===2?1-s:(s+1)%n.length,o(),i.onChange&&i.onChange(s)});let b=(E,g=!1)=>{let w=Q(Math.round(E),0,n.length-1);if(w===s){o();return}s=w,o(),g&&i.onChange&&i.onChange(s)};if(i.node&&i.paramId){let E=i.paramId;kt(i.node,{paramId:E,getValue:()=>s,apply:g=>{let w=Q(Math.round(g),0,n.length-1);b(w,!0),wt(i.node,E,w)},defaultValue:l})}return o(),{el:d,getIndex:()=>s,setIndex:b}}function ea(e,a,r={}){ue("pp-wgk-base",ve);let i=r.accent||fe,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let s=[],l=Q(Math.round(a),0,Math.max(0,e.length-1)),d=Q(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),c=()=>{s.forEach((p,m)=>{let h=m===l;p.setAttribute("aria-pressed",String(h)),p.style.borderColor=h?i:"",p.style.background=h?r.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",p.style.color=h?r.variant==="push"?"":"#ffffff":"",p.style.boxShadow=h&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((p,m)=>{let h=document.createElement("button");h.type="button",h.className="pp-wgk-btn",h.title=p,h.setAttribute("aria-label",p);let o=Oe(p);o.style.display="block",o.style.overflow="hidden",o.style.textOverflow="ellipsis",o.style.whiteSpace="nowrap",h.appendChild(o),h.addEventListener("click",()=>{l!==m&&(l=m,c(),r.onChange&&r.onChange(l))}),s.push(h),t.appendChild(h)});let u=(p,m=!1)=>{let h=Q(Math.round(p),0,Math.max(0,e.length-1));if(h===l){c();return}l=h,c(),m&&r.onChange&&r.onChange(l)};if(r.node&&r.paramId){let p=r.paramId;kt(r.node,{paramId:p,getValue:()=>l,apply:m=>{let h=Q(Math.round(m),0,Math.max(0,e.length-1));u(h,!0),wt(r.node,p,h)},defaultValue:d})}return c(),{el:t,getIndex:()=>l,setIndex:u}}var be=32,te=64,zt=new WeakMap;function Na(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function $t(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?Q(i,a,r):a}function Gt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(be),wave:new Float32Array(te),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Ba(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function Oa(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let d of s){let c=Number(i[d]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let d of l){let c=Number(i[d]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=$t(t),e.meterPeak=$t(n)}function Ta(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?Q((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,Ba(e),Oa(e,a);let t=0,n=0,s=0,l=0,d=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let g=e.timeFloat,w=0,y=0;for(let v=0;v<g.length;v++){let _=g[v];w+=_*_;let O=_<0?-_:_;O>y&&(y=O)}t=Math.sqrt(w/Math.max(1,g.length)),n=y;let A=Math.max(1,Math.floor(g.length/te));for(let v=0;v<te;v++)r.wave[v]=Q(g[Math.min(g.length-1,v*A)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let g=e.timeBytes,w=0,y=0;for(let v=0;v<g.length;v++){let _=(g[v]-128)/128;w+=_*_;let O=_<0?-_:_;O>y&&(y=O)}t=Math.sqrt(w/Math.max(1,g.length)),n=y;let A=Math.max(1,Math.floor(g.length/te));for(let v=0;v<te;v++)r.wave[v]=Q(((g[Math.min(g.length-1,v*A)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let g=e.freq.length,w=Math.max(2,Math.floor(g*.06)),y=Math.max(w+1,Math.floor(g*.28)),A=Math.max(y+1,Math.floor(g*.82)),v=(_,O)=>{let T=0,z=Math.min(g,O);for(let R=_;R<z;R++)T+=e.freq[R];return z>_?T/(z-_)/255:0};s=v(1,w),l=v(w,y),d=v(y,A);for(let _=0;_<be;_++){let O=_/be,T=(_+1)/be,z=Math.max(1,Math.floor(1+Math.pow(O,1.8)*(g-2))),R=Math.max(z+1,Math.floor(1+Math.pow(T,1.8)*(g-2))),H=0;for(let M=z;M<Math.min(g,R);M++)H=Math.max(H,e.freq[M]);r.spectrum[_]=Math.pow(H/255,.82)}}}catch{}let u=Y(Math.max(t*2.8,e.meterLevel));n=Y(Math.max(n*1.35,e.meterPeak,u*.82));let p=u>.014||n>.03;if(!c)for(let g=0;g<be;g++){let w=p?n*Math.pow(1-g/be,.8)*(.55+.45*Math.sin(a*.004+g*.7)):0;r.spectrum[g]+=(Math.max(0,w)-r.spectrum[g])*.25}let m=Q(i*28,.05,.7),h=Q(i*6.5,.02,.25);r.level+=(u-r.level)*(u>r.level?m:h),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(Y(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(Y(l*1.2)-r.mid)*(l>r.mid?.45:.16),r.high+=(Y(d*1.35)-r.high)*(d>r.high?.45:.16),r.active=p,r.time=a/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let o=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let b=Y(Math.max(o*2.2,(n-e.slowLevel*.55)*1.15));r.transient=b,b>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,b*1.15)),e.springVel+=b*6.5),e.kick*=Math.exp(-i*4.8);let E=p?r.level*.55+r.peak*.65:0;return e.springVel+=(E-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=Y(Math.max(e.kick,e.spring*.55)),r}function Da(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=Gt(e);return r.triedAnalyser=!0,r}let a=zt.get(e);return a||(a=Gt(e),zt.set(e,a)),a}function nt(e){let a=Da(e);return Ta(a,Na())}var Ie=[],Wa=new WeakMap,Ut=new WeakMap,bt=new WeakMap,Be=0,at=0;function za(e,a,r,i,t,n){Ie.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),qa()}function $a(e){let a=(e||fe).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function mt(e,a){let[r,i,t]=$a(e);return`rgba(${r},${i},${t},${Y(a).toFixed(3)})`}function Ga(e,a){if(!e||Ut.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(te),new Float32Array(te),new Float32Array(te)],deadFrames:0};a.overlayList.push(n),Ut.set(e,n)}function Ua(e,a,r,i){let t=bt.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},bt.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>Ga(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function Ha(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,l=t.height;n.clearRect(0,0,s,l);let d=r/1e3,c=a.level,u=a.peak,p=Math.min(1.4,a.spring),m=Y(c*.62+p*.48+u*.18),h=fe;e.trails.pop();let o=new Float32Array(te);for(let v=0;v<te;v++){let _=a.wave[v]||0,O=Math.sin(d*2.2+v*.36)*.14+Math.sin(d*3.7+v*.91)*.05;o[v]=_*(.35+u*.9+p*.35)+O*(a.active?.25:.55)}e.trails.unshift(o),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let b=l*.58,E=l*(.04+Math.min(.14,m*.1+u*.055));for(let v=e.trails.length-1;v>=0;v--){let _=e.trails[v],O=(.1+m*.32)*(1-v*.3);n.beginPath();for(let T=0;T<te;T++){let z=T/(te-1)*s,R=b+_[T]*E;T===0?n.moveTo(z,R):n.lineTo(z,R)}n.strokeStyle=mt(h,O),n.lineWidth=Math.max(.7,(.8+m*1.35)*(1-v*.2)*(s/480)),n.lineJoin="round",n.shadowColor=h,n.shadowBlur=4+u*8+p*5,n.stroke()}let g=be,w=Math.max(1,s*.0035),y=Math.max(1.2,(s-w*(g-1))/g-w),A=l*(.06+Math.min(.2,m*.15+p*.06));for(let v=0;v<g;v++){let _=a.spectrum[v]||0;!a.active&&_<.01&&(_=.05+.05*Math.max(0,Math.sin(d*2.4+v*.55)));let O=Math.pow(Y(_),.85)*(.35+m*.75),T=Math.max(1,O*A),z=v*(y+w),R=n.createLinearGradient(0,l,0,l-T);R.addColorStop(0,mt(fe,.08+m*.18)),R.addColorStop(.65,mt(tt,.2+m*.3)),R.addColorStop(1,`rgba(74,222,128,${(.16+m*.42).toFixed(3)})`),n.fillStyle=R,n.shadowColor=h,n.shadowBlur=2+u*5,n.fillRect(z,l-T,y,T)}n.restore()}function ft(e){Be=0;let a=!1;for(let r=Ie.length-1;r>=0;r--){let i=Ie[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Ie.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&Ua(t,i.node,i.accent,e);let n=nt(i.node),s=Y(n.level*.52+n.peak*.42+n.kick*.55),l=Q(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",l.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=Q(.28+n.level*.32+l*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${i.accent})`:"")}Ie.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=bt.get(i);if(!t)return;let n=nt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,Ha(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let l=Wa.get(s);if(!l)continue;let d=Number(s.dataset.ppSet||"0");e-d>160&&l.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",Y(n.level*.5+n.kick*.7).toFixed(3))}}),a?(at=0,Be=requestAnimationFrame(ft)):(at+=1,at<40&&(Be=requestAnimationFrame(ft)))}function qa(){typeof requestAnimationFrame=="function"&&(Be||(at=0,Be=requestAnimationFrame(ft)))}var ja="#f59e0b",ta={identifier:"com.riffbox.wam.retro-colorist",name:"PocketProd Retro Colorist",vendor:"PocketProd.",description:"Six-module serial lo-fi chain: vinyl/tape noise, wobble, tube distortion, digital crush, spring/plate space reverb and magnetic volume drop, with per-module toggles and master Magnitude.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","lofi","lo-fi","rc-20","retro color","noise","wobble","distortion","bitcrush","reverb","color"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Ka=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=6.283185307179586,s=(d,c,u)=>d<c?c:d>u?u:d;class l extends i{constructor(c){super(c),this._blocks=0}_generateWamParameterInfo(){return{magnitude:new t("magnitude",{type:"float",label:"Magnitude",defaultValue:.65,minValue:0,maxValue:1,units:""}),noiseOn:new t("noiseOn",{type:"boolean",label:"Noise On",defaultValue:1,minValue:0,maxValue:1,discreteStep:1}),noise:new t("noise",{type:"float",label:"Noise Amount",defaultValue:.35,minValue:0,maxValue:1,units:""}),noiseType:new t("noiseType",{type:"choice",label:"Noise Type",defaultValue:0,minValue:0,maxValue:1,choices:["Vinyl","Tape"]}),wobbleOn:new t("wobbleOn",{type:"boolean",label:"Wobble On",defaultValue:1,minValue:0,maxValue:1,discreteStep:1}),wobble:new t("wobble",{type:"float",label:"Wobble Amount",defaultValue:.25,minValue:0,maxValue:1,units:""}),distortOn:new t("distortOn",{type:"boolean",label:"Distort On",defaultValue:1,minValue:0,maxValue:1,discreteStep:1}),distort:new t("distort",{type:"float",label:"Distort Amount",defaultValue:.3,minValue:0,maxValue:1,units:""}),digitalOn:new t("digitalOn",{type:"boolean",label:"Digital On",defaultValue:0,minValue:0,maxValue:1,discreteStep:1}),digital:new t("digital",{type:"float",label:"Digital Amount",defaultValue:.2,minValue:0,maxValue:1,units:""}),spaceOn:new t("spaceOn",{type:"boolean",label:"Space On",defaultValue:1,minValue:0,maxValue:1,discreteStep:1}),space:new t("space",{type:"float",label:"Space Amount",defaultValue:.3,minValue:0,maxValue:1,units:""}),spaceType:new t("spaceType",{type:"choice",label:"Space Type",defaultValue:0,minValue:0,maxValue:1,choices:["Spring","Plate"]}),magneticOn:new t("magneticOn",{type:"boolean",label:"Magnetic On",defaultValue:1,minValue:0,maxValue:1,discreteStep:1}),magnetic:new t("magnetic",{type:"float",label:"Magnetic Amount",defaultValue:.3,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let c=a.sampleRate||48e3;this._sr=c;let u=1024,p=Math.ceil(c*.06)+512;for(;u<p;)u<<=1;this._wSize=u,this._wMask=u-1,this._wL=new Float32Array(u),this._wR=new Float32Array(u),this._wWrite=0,this._wowPhase=0,this._wow2Phase=0;let m=c/44100,h=g=>Math.max(8,Math.round(g*m)),o=h(23);this._plateCombL=[1116,1188,1277,1356].map(h),this._springCombL=[937,1013,1117,1231].map(h),this._plateCombR=this._plateCombL.map(g=>g+o),this._springCombR=this._springCombL.map(g=>g+o),this._plateApL=[556,441].map(h),this._springApL=[389,311].map(h),this._plateApR=this._plateApL.map(g=>g+o),this._springApR=this._springApL.map(g=>g+o);let b=this._plateCombL.map((g,w)=>Math.max(g,this._springCombL[w])+2),E=this._plateCombR.map((g,w)=>Math.max(g,this._springCombR[w])+2);this._combL=b.map(g=>new Float32Array(g+o)),this._combR=E.map(g=>new Float32Array(g+o)),this._combIdxL=[0,0,0,0],this._combIdxR=[0,0,0,0],this._combFiltL=[0,0,0,0],this._combFiltR=[0,0,0,0],this._apL=this._plateApL.map((g,w)=>new Float32Array(Math.max(g+o,this._springApL[w]+o)+2)),this._apR=this._plateApR.map((g,w)=>new Float32Array(Math.max(g+o,this._springApR[w]+o)+2)),this._apIdxL=[0,0],this._apIdxR=[0,0],this._rngL=19088743,this._rngR=2309737967,this._noiseLpL=0,this._noiseLpR=0,this._clickEnvL=0,this._clickEnvR=0,this._distLpL=0,this._distLpR=0,this._holdCountL=0,this._holdCountR=0,this._holdValL=0,this._holdValR=0,this._magLpL=0,this._magLpR=0,this._blocks=0}_process(c,u,p,m){let h=p[0],o=m[0];if(!o||o.length===0)return;let b=this._sr||a.sampleRate||48e3,E=this._parameterInterpolators,g=ae=>E[ae].values[c],w=s(g("magnitude"),0,1),y=g("noiseOn")>=.5,A=s(g("noise"),0,1)*w,v=Math.round(g("noiseType"))>=1?1:0,_=g("wobbleOn")>=.5,O=s(g("wobble"),0,1)*w,T=g("distortOn")>=.5,z=s(g("distort"),0,1)*w,R=g("digitalOn")>=.5,H=s(g("digital"),0,1)*w,M=g("spaceOn")>=.5,N=s(g("space"),0,1)*w,U=Math.round(g("spaceType"))>=1?1:0,oe=g("magneticOn")>=.5,le=s(g("magnetic"),0,1)*w,f=!!(h&&h.length>0),C=f?h.length:0,P=Math.min(2,o.length),I=o[0],L=P>1?o[1]:null,F=y&&A>5e-4,k=_&&O>5e-4,x=T&&z>5e-4,S=R&&H>5e-4,B=M&&N>5e-4,$=oe&&le>5e-4,V=1+z*14,D=z*.14,X=Math.tanh(D),we=1/(1+z*2.8),ge=Math.max(1,Math.round(1+H*28)),st=Math.max(3,Math.round(16-H*12)),ie=2/Math.pow(2,st),ye=1/ie,aa=s(14e3*Math.pow(.075,le),500,b*.45),Et=1-Math.exp(-n*aa/b),Mt=1-le*.55,xe=this._wWrite,_e=this._wowPhase,Ee=this._wow2Phase,St=this._wL,At=this._wR,Pt=this._wSize,Lt=this._wMask,re=this._rngL,ne=this._rngR,pe=this._noiseLpL,ce=this._noiseLpR,Me=this._clickEnvL,Se=this._clickEnvR,De=this._distLpL,We=this._distLpR,ze=S?this._holdCountL:0,$e=S?this._holdCountR:0,ot=this._holdValL,lt=this._holdValR,Ge=this._magLpL,Ue=this._magLpR,ra=this._combL,na=this._combR,pt=this._combIdxL.slice(),ct=this._combIdxR.slice(),He=this._combFiltL.slice(),qe=this._combFiltR.slice(),ia=this._apL,sa=this._apR,dt=this._apIdxL.slice(),ut=this._apIdxR.slice(),oa=U===0?this._springCombL:this._plateCombL,la=U===0?this._springCombR:this._plateCombR,pa=U===0?this._springApL:this._plateApL,ca=U===0?this._springApR:this._plateApR,Ct=s((U===0?.74:.8)+N*.08,0,.92),je=U===0?.26:.38,Vt=N*2.5,Rt=(ae,Ae)=>{let he=Ae%Pt;he<0&&(he+=Pt);let G=he|0,q=he-G,Z=G+1&Lt,J=ae[G],ee=ae[Z];return J+(ee-J)*q};for(let ae=c;ae<u;ae++){let Ae=f?h[0][ae]:0,he=f&&C>1?h[1][ae]:Ae,G=Number.isFinite(Ae)?Ae:0,q=Number.isFinite(he)?he:0;if(F){re=Math.imul(re,1664525)+1013904223>>>0;let Z=re/2147483648-1;ne=Math.imul(ne,1664525)+1013904223>>>0;let J=ne/2147483648-1;if(v===0){pe+=.35*(Z-pe),ce+=.35*(J-ce),Me*=.955,Se*=.955,re=Math.imul(re,1664525)+1013904223>>>0,re/4294967296<7e-4+A*.0016&&(re=Math.imul(re,1664525)+1013904223>>>0,Me=Math.max(Me,.35+.65*(re/4294967296))),ne=Math.imul(ne,1664525)+1013904223>>>0,ne/4294967296<7e-4+A*.0016&&(ne=Math.imul(ne,1664525)+1013904223>>>0,Se=Math.max(Se,.35+.65*(ne/4294967296)));let ee=(Z-pe)*.55+pe*.22,me=(J-ce)*.55+ce*.22;G+=(ee+Me*Z*1.2)*A*.32,q+=(me+Se*J*1.2)*A*.32}else pe+=.14*(Z-pe),ce+=.14*(J-ce),G+=pe*A*.55,q+=ce*A*.55}if(St[xe]=G,At[xe]=q,k){_e+=.72/b,_e>=1&&(_e-=1),Ee+=5.1/b,Ee>=1&&(Ee-=1);let Z=Math.sin(n*_e)+.22*Math.sin(n*Ee),J=Math.max(1,(.007+O*.006*Z)*b),ee=xe-J;G=Rt(St,ee),q=Rt(At,ee)}if(xe=xe+1&Lt,x){let Z=(Math.tanh(G*V+D)-X)*we,J=(Math.tanh(q*V+D)-X)*we;De+=.55*(Z-De),We+=.55*(J-We),G=De,q=We}if(S&&(ze<=0&&(ot=Math.round(G*ye)*ie,ze=ge),ze--,$e<=0&&(lt=Math.round(q*ye)*ie,$e=ge),$e--,G=ot,q=lt),B){let Z=0,J=0;for(let W=0;W<4;W++){let Pe=oa[W],j=pt[W];j>=Pe&&(j=0);let Le=ra[W],Ce=Le[j],Ke=Ce*(1-je)+He[W]*je;He[W]=Number.isFinite(Ke)?Ke:0,Le[j]=G*.025+He[W]*Ct,j++,j>=Pe&&(j=0),pt[W]=j,Z+=Ce;let Ve=la[W],K=ct[W];K>=Ve&&(K=0);let Re=na[W],Fe=Re[K],Ye=Fe*(1-je)+qe[W]*je;qe[W]=Number.isFinite(Ye)?Ye:0,Re[K]=q*.025+qe[W]*Ct,K++,K>=Ve&&(K=0),ct[W]=K,J+=Fe}let ee=Z*.25,me=J*.25;for(let W=0;W<2;W++){let Pe=pa[W],j=dt[W];j>=Pe&&(j=0);let Le=ia[W],Ce=Le[j],Ke=-ee+Ce;Le[j]=ee+Ce*.5,j++,j>=Pe&&(j=0),dt[W]=j,ee=Ke;let Ve=ca[W],K=ut[W];K>=Ve&&(K=0);let Re=sa[W],Fe=Re[K],Ye=-me+Fe;Re[K]=me+Fe*.5,K++,K>=Ve&&(K=0),ut[W]=K,me=Ye}Number.isFinite(ee)&&(G+=ee*Vt),Number.isFinite(me)&&(q+=me*Vt)}$&&(Ge+=Et*(G-Ge),Ue+=Et*(q-Ue),G=Ge*Mt,q=Ue*Mt),G=Math.tanh(G*1.04)/1.04,q=Math.tanh(q*1.04)/1.04,Number.isFinite(G)||(G=0),Number.isFinite(q)||(q=0),I[ae]=G,L&&(L[ae]=q)}this._wWrite=xe,this._wowPhase=_e,this._wow2Phase=Ee,this._rngL=re,this._rngR=ne,this._noiseLpL=pe,this._noiseLpR=ce,this._clickEnvL=Me,this._clickEnvR=Se,this._distLpL=De,this._distLpR=We,this._holdCountL=ze,this._holdCountR=$e,this._holdValL=ot,this._holdValR=lt,this._magLpL=Ge,this._magLpR=Ue,this._combIdxL=pt,this._combIdxR=ct,this._combFiltL=He,this._combFiltR=qe,this._apIdxL=dt,this._apIdxR=ut,this._blocks++}}if(!r.PocketProdRetroColoristProcessor){r.PocketProdRetroColoristProcessor=l;try{a.registerProcessor(e,l)}catch(d){console.warn(d)}}return l},it=class extends Bt{static async addModules(a,r){await super.addModules(a,r),await se(a.audioWorklet,Ka,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}})}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},Te=[{id:"noise",title:"Noise",sub:"Vinyl / tape hiss",color:"#fbbf24",typeId:"noiseType",typeChoices:["Vinyl","Tape"]},{id:"wobble",title:"Wobble",sub:"LFO pitch drift",color:"#38bdf8"},{id:"distort",title:"Distort",sub:"Tube saturation",color:"#fb7185"},{id:"digital",title:"Digital",sub:"Sample / bit crush",color:"#a78bfa"},{id:"space",title:"Space",sub:"Spring / plate reverb",color:"#5ce1b9",typeId:"spaceType",typeChoices:["Spring","Plate"]},{id:"magnetic",title:"Magnetic",sub:"Tape volume drop",color:"#94a3b8"}],_t=class extends Ft{constructor(a,r){super(a,r),Object.assign(this._descriptor,ta)}async createAudioNode(){await it.addModules(this.audioContext,this.moduleId);let a=new it(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},i={};try{let[f,C]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=f||{},i=C||{}}catch(f){console.warn("Retro Colorist GUI could not read parameters",f)}let t=new Map;for(let f of Object.values(r)){if(!f||typeof f!="object")continue;let C=typeof f.id=="string"&&f.id?f.id:"";C&&t.set(C,{...f,id:C})}let n=f=>{let C=i[f]?.value;return Number.isFinite(C)?C:t.get(f)?.defaultValue??0},s=(f,C)=>{t.get(f)&&Promise.resolve(a.setParameterValues({[f]:{id:f,value:C,normalized:!1}})).catch(()=>{})},l=Jt({title:"Retro Colorist",subtitle:"6-MODULE RACK",tagline:"Six color-coded lo-fi modules in a serial rack strip. Flip the glowing bypass switches to build the chain.",accent:ja,variant:"obsidian",screws:!0,presetId:ta.identifier,presets:[{name:"VHS Nostalgia",values:{magnitude:.72,noiseOn:1,noise:.4,noiseType:1,wobbleOn:1,wobble:.55,distortOn:1,distort:.3,digitalOn:1,digital:.3,spaceOn:0,space:.25,spaceType:1,magneticOn:1,magnetic:.45}},{name:"Dusty Vinyl 1970",values:{magnitude:.62,noiseOn:1,noise:.55,noiseType:0,wobbleOn:1,wobble:.3,distortOn:1,distort:.2,digitalOn:0,digital:.1,spaceOn:0,space:.2,spaceType:0,magneticOn:1,magnetic:.3}},{name:"Vinyl Warmth",values:{magnitude:.55,noiseOn:1,noise:.35,noiseType:0,wobbleOn:1,wobble:.22,distortOn:1,distort:.22,digitalOn:0,digital:.15,spaceOn:0,space:.25,spaceType:0,magneticOn:1,magnetic:.28}},{name:"Cassette Haze",values:{magnitude:.72,noiseOn:1,noise:.38,noiseType:1,wobbleOn:1,wobble:.5,distortOn:1,distort:.35,digitalOn:1,digital:.15,spaceOn:1,space:.35,spaceType:0,magneticOn:1,magnetic:.4}},{name:"Lo-Fi Radio",values:{magnitude:.8,noiseOn:1,noise:.25,noiseType:1,wobbleOn:0,wobble:.15,distortOn:1,distort:.6,digitalOn:1,digital:.5,spaceOn:0,space:.15,spaceType:1,magneticOn:1,magnetic:.3}},{name:"Broken VHS",values:{magnitude:.88,noiseOn:1,noise:.55,noiseType:1,wobbleOn:1,wobble:.8,distortOn:1,distort:.45,digitalOn:1,digital:.6,spaceOn:1,space:.55,spaceType:1,magneticOn:1,magnetic:.55}},{name:"Bedroom Pop",values:{magnitude:.5,noiseOn:0,noise:.2,noiseType:0,wobbleOn:1,wobble:.22,distortOn:1,distort:.18,digitalOn:0,digital:.12,spaceOn:1,space:.4,spaceType:1,magneticOn:0,magnetic:.15}},{name:"Cassette Demo",values:{magnitude:.66,noiseOn:1,noise:.45,noiseType:1,wobbleOn:1,wobble:.42,distortOn:1,distort:.4,digitalOn:0,digital:.12,spaceOn:0,space:.2,spaceType:0,magneticOn:1,magnetic:.38}}]}),d=l.root,c=l.body;d.style.background="repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.08) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 20% 0%, rgba(245,158,11,0.2), transparent 56%), linear-gradient(160deg, #241b12 0%, #0d0a07 50%, #1a130d 100%)",ue("pp-rc-style",`.pp-rc-card{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px 8px 9px 12px;border-radius:11px;border:1px solid rgba(255,255,255,0.09);background:linear-gradient(180deg, rgba(255,255,255,0.045), rgba(0,0,0,0.22));overflow:hidden;transition:border-color 140ms ease, box-shadow 140ms ease, background 140ms ease;}
.pp-rc-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--rc-color);opacity:0.6;box-shadow:0 0 8px var(--rc-color);}
.pp-rc-card.is-on{border-color:var(--rc-color);background:linear-gradient(180deg, color-mix(in srgb, var(--rc-color) 13%, rgba(255,255,255,0.04)), rgba(0,0,0,0.24));box-shadow:0 0 16px color-mix(in srgb, var(--rc-color) 28%, transparent), inset 0 1px 0 rgba(255,255,255,0.12);}
.pp-rc-card.is-on::before{opacity:1;}
.pp-rc-head{display:flex;align-items:center;gap:5px;min-width:0;}
.pp-rc-led{width:6px;height:6px;border-radius:50%;flex:none;background:#3b332b;}
.pp-rc-title{font-size:10.5px;font-weight:700;letter-spacing:0.03em;color:#d9cdbd;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}
.pp-rc-sub{font-size:7.5px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:#8f8172;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pp-rc-knobwrap{display:flex;align-items:center;justify-content:center;min-width:0;}
.pp-rc-master{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;min-width:0;padding:8px 10px;}
.pp-rc-master-knob{flex:0 0 auto;width:78px;}
.pp-rc-master-text{flex:1 1 140px;min-width:0;display:flex;flex-direction:column;gap:3px;}
.pp-rc-master-title{font-size:9px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#fbbf24;}
.pp-rc-master-desc{font-size:8.5px;line-height:1.4;color:#9c8f80;}
.pp-rc-chain{display:flex;flex-wrap:wrap;gap:3px 4px;margin-top:3px;}
.pp-rc-chip{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7px;font-weight:700;letter-spacing:0.05em;padding:2px 4px;border-radius:4px;border:1px solid rgba(255,255,255,0.08);color:#7a6e61;background:rgba(0,0,0,0.2);white-space:nowrap;}
.pp-rc-reel{display:block;width:100%;height:auto;border-radius:12px;border:1px solid rgba(245,158,11,0.28);background:#0b0705;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 6px 18px rgba(0,0,0,0.42);}`);let u=new Map,p=n("magnitude"),m={};Te.forEach(f=>{m[f.id]={on:n(`${f.id}On`)>=.5,choice:f.typeId?Math.max(0,Math.min(1,Math.round(n(f.typeId)))):0}});let h=document.createElement("canvas");h.width=480,h.height=148,h.className="pp-rc-reel",h.setAttribute("aria-label","Retro Colorist spinning tape reels and CRT scanline shimmer"),c.appendChild(h);let o=h.getContext("2d"),b=0,E=!0,g=0,w=.4,y=1.1,A=performance.now(),v=(f,C,P,I,L,F)=>{o.save(),o.translate(f,C),o.rotate(I);let k=o.createRadialGradient(0,0,P*.3,0,0,P);k.addColorStop(0,"#2a1b0d"),k.addColorStop(.7,"#6b4a26"),k.addColorStop(1,"#24160a"),o.fillStyle=k,o.beginPath(),o.arc(0,0,P,0,Math.PI*2),o.fill(),o.strokeStyle=L,o.globalAlpha=.75,o.lineWidth=1.6,o.beginPath(),o.arc(0,0,P,0,Math.PI*2),o.stroke(),o.globalAlpha=1,o.strokeStyle="rgba(245,158,11,0.22)",o.lineWidth=P*.12,o.beginPath(),o.arc(0,0,P*(.58+F*.16),0,Math.PI*2),o.stroke(),o.fillStyle="#f5e7cf",o.beginPath(),o.arc(0,0,P*.38,0,Math.PI*2),o.fill(),o.fillStyle="#1c1208",o.beginPath(),o.arc(0,0,P*.26,0,Math.PI*2),o.fill(),o.strokeStyle=L,o.lineWidth=Math.max(2,P*.075),o.lineCap="round";for(let x=0;x<6;x++){let S=x*Math.PI*2/6;o.beginPath(),o.moveTo(Math.cos(S)*P*.36,Math.sin(S)*P*.36),o.lineTo(Math.cos(S)*P*.68,Math.sin(S)*P*.68),o.stroke()}o.fillStyle="#160d06";for(let x=0;x<6;x++){let S=x*Math.PI*2/6+Math.PI/6;o.beginPath(),o.arc(Math.cos(S)*P*.54,Math.sin(S)*P*.54,P*.065,0,Math.PI*2),o.fill()}o.fillStyle=L,o.beginPath(),o.arc(0,0,P*.11,0,Math.PI*2),o.fill(),o.restore()},_=f=>{if(!E)return;let C=Math.min(.05,Math.max(.001,(f-A)/1e3||.016));A=f,g+=C;let P=nt(a),I=Math.max(P.level,P.peak*.8);w+=C*(1.55+I*1.4+Math.sin(g*1.3)*.12),y+=C*(1.85+I*1.7+Math.sin(g*1.1+.8)*.1);let L=h.width,F=h.height;if(!o){b=requestAnimationFrame(_);return}o.clearRect(0,0,L,F);let k=o.createLinearGradient(0,0,0,F);k.addColorStop(0,"#1a120b"),k.addColorStop(.5,"#0c0805"),k.addColorStop(1,"#140d08"),o.fillStyle=k,o.fillRect(0,0,L,F);let x=o.createRadialGradient(L*.5,F*.5,8,L*.5,F*.5,L*.62);x.addColorStop(0,`rgba(245,158,11,${.12+I*.14})`),x.addColorStop(.55,"rgba(56,189,248,0.05)"),x.addColorStop(1,"rgba(0,0,0,0)"),o.fillStyle=x,o.fillRect(0,0,L,F);let S=F*.5,B=Math.min(F*.33,46),$=L*.26,V=L*.74,D=S+B*.56;o.strokeStyle="#5a3c22",o.lineWidth=4,o.beginPath(),o.moveTo($,D),o.lineTo(V,D),o.stroke(),o.strokeStyle="rgba(251,191,36,0.35)",o.lineWidth=1,o.beginPath(),o.moveTo($,D-1.2),o.lineTo(V,D-1.2),o.stroke(),o.fillStyle="#cbd5e1",o.fillRect(L*.5-20,D+1,40,13),o.fillStyle="#1c1208",o.fillRect(L*.5-10,D+4,6,6),o.fillRect(L*.5+4,D+4,6,6),o.fillStyle="#fbbf24",o.beginPath(),o.arc(L*.5,D+7,2.2,0,Math.PI*2),o.fill();for(let[ie,ye]of[[$,"#fbbf24"],[V,"#38bdf8"]])I>.02&&(o.save(),o.shadowColor=ye,o.shadowBlur=8+P.spring*16,o.strokeStyle=ye,o.globalAlpha=.25+I*.45,o.lineWidth=1.5+Math.min(2.5,P.spring*2),o.beginPath(),o.arc(ie,S,B+4,0,Math.PI*2),o.stroke(),o.restore());v($,S,B,w,"#fbbf24",.5+.35*Math.sin(w*.07)),v(V,S,B,y,"#38bdf8",.5-.35*Math.sin(y*.06));let X=4;for(let ie=.5;ie<F;ie+=X)o.fillStyle="rgba(0,0,0,0.28)",o.fillRect(0,ie,L,1.5);let we=g*(34+I*80)%(F+40)-20,ge=o.createLinearGradient(0,we-16,0,we+16);ge.addColorStop(0,"rgba(255,255,255,0)"),ge.addColorStop(.5,`rgba(255,236,190,${.1+I*.22})`),ge.addColorStop(1,"rgba(255,255,255,0)"),o.fillStyle=ge,o.fillRect(0,we-16,L,32);let st=.03+.035*Math.sin(g*9.2)+I*.07;o.fillStyle=`rgba(251,191,36,${Math.max(0,st).toFixed(3)})`,o.fillRect(0,0,L,F),o.fillStyle="rgba(56,189,248,0.08)",o.fillRect(0,0,3,F),o.fillStyle="rgba(251,113,133,0.07)",o.fillRect(L-3,0,3,F),o.font='700 8px "JetBrains Mono", ui-monospace, monospace',o.textBaseline="top",o.fillStyle="#fbbf24",o.textAlign="left",o.fillText("TAPE TRANSPORT \xB7 CRT",12,9),o.textAlign="right",o.fillStyle="rgba(253,186,116,0.8)",o.fillText(`${I>.03?"SIGNAL":"STANDBY"} \xB7 ${Math.round(I*100)}%`,L-12,9),b=requestAnimationFrame(_)};b=requestAnimationFrame(_),t.get("magnitude")&&(t.get("magnitude").format=f=>`${Math.round(f*100)}%`);let O=vt("pp-rc-master"),T=yt(a,t.get("magnitude"),p,{accent:"#fbbf24",size:64,cap:"bakelite",label:"Magnitude"});T.el.classList.add("pp-rc-master-knob");let z=document.createElement("div");z.className="pp-rc-master-text";let R=document.createElement("span");R.className="pp-rc-master-title",R.textContent="Master Magnitude";let H=document.createElement("span");H.className="pp-rc-master-desc",H.textContent="Global wet amount across all six color modules.";let M=document.createElement("div");M.className="pp-rc-chain";let N=new Map;Te.forEach(f=>{let C=document.createElement("span");C.className="pp-rc-chip",C.textContent=f.title.toUpperCase(),N.set(f.id,C),M.appendChild(C)}),z.append(R,H,M),O.append(T.el,z),c.appendChild(O),u.set("magnitude",{kind:"knob",knob:T});let U=Xt(2,{gap:"6px",narrowCols:1});Te.forEach(f=>{let C=m[f.id],P=vt("pp-rc-card");P.style.setProperty("--rc-color",f.color),P.setAttribute("aria-label",`${f.title} module`);let I=document.createElement("div");I.className="pp-rc-head";let L=document.createElement("span");L.className="pp-rc-led";let F=document.createElement("span");F.className="pp-rc-title",F.textContent=f.title,I.append(L,F);let k=document.createElement("span");k.className="pp-rc-sub",k.textContent=f.sub;let x=Zt("Bypass",["Bypass","Active"],C.on?1:0,{accent:f.color,ariaLabel:`${f.title} bypass`,node:a,paramId:`${f.id}On`,defaultIndex:Math.round(t.get(`${f.id}On`)?.defaultValue??1),onChange:V=>{m[f.id].on=V===1,s(`${f.id}On`,V),B(),$()}});P.append(I,k,x.el),u.set(`${f.id}On`,{kind:"switch",sw:x,def:f});let S=t.get(f.id);if(S){let V=yt(a,S,n(f.id),{accent:f.color,size:50,cap:"obsidian",label:"Amount",format:X=>`${Math.round(X*100)}%`}),D=document.createElement("div");D.className="pp-rc-knobwrap",D.appendChild(V.el),P.appendChild(D),u.set(f.id,{kind:"knob",knob:V})}if(f.typeId&&t.get(f.typeId)){let V=t.get(f.typeId).choices&&t.get(f.typeId).choices.length?t.get(f.typeId).choices:f.typeChoices||[],D=ea(V,C.choice,{accent:f.color,variant:"key",columns:Math.max(2,V.length),ariaLabel:`${f.title} type`,node:a,paramId:f.typeId,defaultIndex:Math.round(t.get(f.typeId)?.defaultValue??0),onChange:X=>{m[f.id].choice=X,s(f.typeId,X),oe()}});P.appendChild(D.el),u.set(f.typeId,{kind:"row",row:D,def:f})}let B=()=>{let V=m[f.id].on;P.classList.toggle("is-on",V),L.style.background=V?f.color:"#3b332b",L.style.boxShadow=V?`0 0 8px ${f.color}`:"none",F.style.color=V?"#fff7ed":"#b8aa9c"},$=()=>{Te.forEach(V=>{let D=N.get(V.id);if(!D)return;let X=m[V.id].on;D.style.color=X?"#fff3dc":"#7a6e61",D.style.borderColor=X?V.color:"rgba(255,255,255,0.08)",D.style.background=X?"color-mix(in srgb, "+V.color+" 16%, transparent)":"rgba(0,0,0,0.2)"})};P.paintCard=B,U.appendChild(P),B()});let oe=()=>{Te.forEach(f=>{let C=N.get(f.id);if(!C)return;let P=m[f.id].on;C.style.color=P?"#fff3dc":"#7a6e61",C.style.borderColor=P?f.color:"rgba(255,255,255,0.08)",C.style.background=P?"color-mix(in srgb, "+f.color+" 16%, transparent)":"rgba(0,0,0,0.2)"})};c.appendChild(U),oe();let le=f=>{let C=f&&f.detail&&f.detail.data;if(!C||!C.id)return;let P=t.get(C.id);if(!P)return;let I=Number(C.value);if(!Number.isFinite(I))return;C.normalized&&(I=P.minValue+I*(P.maxValue-P.minValue));let L=u.get(C.id);if(L){if(L.kind==="knob")L.knob.setFromCode(I),C.id==="magnitude"&&(p=I);else if(L.kind==="switch"){let F=I>=.5;m[L.def.id].on=F,L.sw.setIndex(F?1:0);let k=L.sw.el.closest(".pp-rc-card");if(k){k.classList.toggle("is-on",F);let x=L.def,S=k.querySelector(".pp-rc-led"),B=k.querySelector(".pp-rc-title");S&&(S.style.background=F?x.color:"#3b332b",S.style.boxShadow=F?`0 0 8px ${x.color}`:"none"),B&&(B.style.color=F?"#fff7ed":"#b8aa9c")}oe()}else if(L.kind==="row"){let F=Math.max(0,Math.min(1,Math.round(I)));m[L.def.id].choice=F,L.row.setIndex(F)}}};return a.addEventListener("wam-automation",le),d.disconnectGui=()=>{E=!1,cancelAnimationFrame(b),a.removeEventListener("wam-automation",le)},d}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{_t as default};
