var St=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},et=St,Pt=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===n)return 0;let p=Math.min(this._availableWrite(n,o),t.length),c=Math.min(this._storageCapacity()-o,p),d=p-c;return this._copy(t,0,this.storage,o,c),this._copy(t,c,this.storage,0,d),Atomics.store(this.write_ptr,0,(o+p)%this._storageCapacity()),p}pop(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===n)return 0;let p=!Number.isInteger(t),c=Math.min(this._availableRead(n,o),p?t.length:t);if(p){let d=Math.min(this._storageCapacity()-n,c),u=c-d;this._copy(this.storage,n,t,0,d),this._copy(this.storage,0,t,d,u)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let o=t-n-1;return n>=t&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(t,n,o,p,c){for(let d=0;d<c;d++)o[p+d]=t[n+d]}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=a)}return a},tt=Pt,At=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,o,p=void 0){if(p===void 0?p=a.DefaultArrayCapacity:p=Math.max(p,a.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*p;return t.getStorageForCapacity(c,o)}constructor(t,n,o,p,c=void 0){if(!p.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=p,this._arrayElementSizeBytes=p.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=a.DefaultArrayCapacity:c=Math.max(c,a.DefaultArrayCapacity),this._arrayArray=new p(this._arrayLength),this._rb=new t(this._sab,p)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(t)!=this._arrayLength&&(o=!1),o}read(t,n){if(t.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;n&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let p=!1;return this._rb.pop(t)===this._arrayLength&&(p=!0),p}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=a)}return a},Ft=At;var Ct=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,o=void 0){o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent);let p=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o)*n;return t.getStorageForCapacity(p,Uint8Array)}constructor(t,n,o,p=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,u)=>{let l=0;switch(d){case"wam-automation":l=a.WamAutomationEventBytes;break;case"wam-transport":l=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=l,this._encodeEventType[d]=u,this._decodeEventType[u]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=n,p===void 0?p=a.DefaultExtraBytesPerEvent:p=Math.max(p,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+p,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,o){let p=0;return this._eventBytesView.setUint32(p,t),p+=4,this._eventBytesView.setUint8(p,this._encodeEventType[n]),p+=1,this._eventBytesView.setFloat64(p,Number.isFinite(o)?o:-1),p+=8,p}_encode(t){let n=0,{type:o,time:p}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,p);let{data:d}=t,u=this._encodeParameterId[d.id],{value:l,normalized:m}=d;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,p);let{data:d}=t,{currentBar:u,currentBarStarted:l,tempo:m,timeSigNumerator:k,timeSigDenominator:g,playing:h}=d;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,m),n+=8,this._eventBytesView.setUint8(n,k),n+=1,this._eventBytesView.setUint8(n,g),n+=1,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,p);let{data:d}=t,{bytes:u}=d,l=0;for(;l<3;)this._eventBytesView.setUint8(n,u[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:k}=t;c=new TextEncoder().encode(k.instanceId)}else{let{data:k}=t;c=k.bytes}let d=c.length,u=this._eventSizeBytes[o];n=this._writeHeader(u+d,o,p),this._eventBytesView.setUint32(n,d),n+=4;let l=n+d;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,d).set(c),n+=d}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let o=this._eventBytesView.getFloat64(t);switch(o===-1&&(o=void 0),t+=8,n){case"wam-automation":{let p=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(p in this._decodeParameterId))break;let u=this._decodeParameterId[p];return{type:n,time:o,data:{id:u,value:c,normalized:d}}}case"wam-transport":{let p=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let m=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:o,data:{currentBar:p,currentBarStarted:c,tempo:d,timeSigNumerator:u,timeSigDenominator:l,playing:m}}}case"wam-mpe":case"wam-midi":{let p=[0,0,0],c=0;for(;c<3;)p[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:o,data:{bytes:p}}}case"wam-osc":case"wam-sysex":case"wam-info":{let p=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(p);if(c.set(new Uint8Array(this._eventBytes,t,p)),t+=p,n==="wam-info"){let u={instanceId:new TextDecoder().decode(c)};return{type:n,time:o,data:u}}else return{type:n,time:o,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,o=this._rb.availableWrite,p=0,c=0;for(;c<n;){let d=t[c],u=this._encode(d),l=u.byteLength,m=0;if(o>=l)l===0?p++:m=this._rb.push(u);else break;o-=m,c++}return c-p}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,o=0;for(;n>0;){o=this._rb.pop(this._eventSizeArray),n-=o;let p=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,p-4);o=this._rb.pop(c),n-=o;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let o=-1;n in this._parameterCodes?o=this._parameterCodes[n]:(o=this._generateParameterCode(),this._parameterCodes[n]=o),this._encodeParameterId[n]=o,this._decodeParameterId[o]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=a)}return a},rt=Ct,Vt=(e,r,...a)=>{let i=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},ue=Vt,Bt=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=a)}return a},It=Bt,Lt=e=>{let r=globalThis,a=(c,d)=>d===0?c:c**1.5**-d,i=(c,d)=>d===0?c:c**1.5**d,t=(c,d,u,l=0)=>a(d===0&&u===1?c:(c-d)/(u-d)||0,l),n=(c,d,u,l=0)=>d===0&&u===1?i(c,l):i(c,l)*(u-d)+d,o=(c,d,u)=>c>=d&&c<=u;class p{constructor(d,u={}){let{type:l,label:m,defaultValue:k,minValue:g,maxValue:h,discreteStep:S,exponent:f,choices:_,units:M}=u;l===void 0&&(l="float"),m===void 0&&(m=""),k===void 0&&(k=0),_===void 0&&(_=[]),l==="boolean"||l==="choice"?(S=1,g=0,_.length?h=_.length-1:h=1):(g===void 0&&(g=0),h===void 0&&(h=1),S===void 0&&(S=0),f===void 0&&(f=0),M===void 0&&(M=""));let P=`Param config error | ${d}: `;if(g>=h)throw Error(P.concat("minValue must be less than maxValue"));if(!o(k,g,h))throw Error(P.concat("defaultValue out of range"));if(S%1||S<0)throw Error(P.concat("discreteStep must be a non-negative integer"));if(S>0&&(g%1||h%1||k%1))throw Error(P.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!_.length)throw Error(P.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=m,this.type=l,this.defaultValue=k,this.minValue=g,this.maxValue=h,this.discreteStep=S,this.exponent=f,this.choices=_,this.units=M}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return n(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(r.AudioWorkletProcessor){let c=r.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=p)}return p},Nt=Lt,Tt=e=>{let r=globalThis,a=128,i="0_0";class t{static _tables;static _tableReferences;constructor(o,p,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(a),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=o;this._discrete=!!d,this._N=this._discrete?0:p,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===i)return;let{id:p}=this.info,c=t._tableReferences[o];if(c){let d=c.indexOf(p);d!==-1&&c.splice(d,1),c.length===0&&(delete t._tables[o],delete t._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let p=[this._N,o].join("_"),c=this._tableKey,{id:d}=this.info;if(p!==c){if(t._tables[p]){let u=t._tableReferences[p];u?u.push(d):t._tableReferences[p]=[d]}else{let u=Math.abs(o);u=Math.pow(3-u,u*(u+2));let l=u===1,m=this._N,k=new Float32Array(m+1);if(l)for(let g=0;g<=m;++g)k[g]=g/m;else for(let g=0;g<=m;++g)k[g]=(g/m)**u;t._tables[p]=k,t._tableReferences[p]=[d]}this._removeTableReference(c),this._skew=o,this._tableKey=p,this._table=t._tables[this._tableKey]}}setStartValue(o,p=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,p?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,p){if(this.done)return;let c=p-o,d=0,u=this._N-this._n;if(this._discrete||!u)d=c;else{if(u<c&&(d=Math.min(c-u,a),p-=d),p>o)if(this._inverted)for(let l=o;l<p;++l){let m=1-this._table[this._N-++this._n];this.values[l]=this._startValue+m*this._deltaValue}else for(let l=o;l<p;++l){let m=this._table[++this._n];this.values[l]=this._startValue+m*this._deltaValue}d>0&&(o=p,p+=d)}d>0&&(this.values.fill(this._endValue,o,p),this._filled+=d),this._currentValue=this.values[p-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Rt=Tt,Dt=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:i}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:o,WamParameter:p,WamParameterInterpolator:c}=t;class d extends a{constructor(l){super();let{groupId:m,moduleId:k,instanceId:g,useSab:h}=l.processorOptions;if(!k)throw Error("must provide moduleId argument in processorOptions!");if(!g)throw Error("must provide instanceId argument in processorOptions!");this.groupId=m,this.moduleId=k,this.instanceId=g,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!h&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let m=0;for(;m<l.length;)this._eventQueue.push({id:0,event:l[m]}),m++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,m,k){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let g=this._getProcessingSlices(),h=0;for(;h<g.length;){let{range:S,events:f}=g[h],[_,M]=S,P=0;for(;P<f.length;)this._processEvent(f[P]),P++;this._interpolateParameterValues(_,M),this._process(_,M,l,m,k),h++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let m=this._parameterInfo[l];this._parameterState[l]=new p(this._parameterInfo[l]),this._parameterInterpolators[l]=new c(m,256)})}_configureSab(){let m=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(m),this._eventReader.setParameterIds(m)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:m}})}async _onMessage(l){if(l.data.request){let{id:m,request:k,content:g}=l.data,h={id:m,response:k},S=k.split("/"),f=S[0],_=S[1];if(h.content="error",f==="get")if(_==="parameterInfo"){let{parameterIds:M}=g;M.length||(M=Object.keys(this._parameterInfo));let P={},y=0;for(;y<M.length;){let E=M[y];P[E]=this._parameterInfo[E],y++}h.content=P}else if(_==="parameterValues"){let{normalized:M,parameterIds:P}=g;h.content=this._getParameterValues(M,P)}else _==="state"?h.content=this._getState():_==="compensationDelay"&&(h.content=this.getCompensationDelay());else if(f==="set"){if(_==="parameterValues"){let{parameterValues:M}=g;this._setParameterValues(M,!0),delete h.content}else if(_==="state"){let{state:M}=g;this._setState(M),delete h.content}}else if(f==="add"){if(_==="event"){let{event:M}=g;this._eventQueue.push({id:m,event:M}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(f==="remove"){if(_==="events"){let M=this._eventQueue.map(P=>P.id);this.clearEvents(),h.content=M}}else if(f==="connect"){if(_==="events"){let{wamInstanceId:M,output:P}=g;this._connectEvents(M,P),delete h.content}}else if(f==="disconnect"){if(_==="events"){let{wamInstanceId:M,output:P}=g;this._disconnectEvents(M,P),delete h.content}}else if(f==="initialize"){if(_==="processor")this._initialize(),this._initialized=!0,delete h.content;else if(_==="eventSab"){let{mainToAudioEventSab:M,audioToMainEventSab:P}=g;this._audioToMainEventSab=P,this._mainToAudioEventSab=M;let y=Object.keys(this._parameterInfo);this._eventWriter=new o(n,this._audioToMainEventSab,y),this._eventReader=new o(n,this._mainToAudioEventSab,y),this._eventSabReady=!0,delete h.content}}this.port.postMessage(h)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,m){let k={};(!m||!m.length)&&(m=Object.keys(this._parameterState));let g=0;for(;g<m.length;){let h=m[g],S=this._parameterState[h];k[h]={id:h,value:l?S.normalizedValue:S.value,normalized:l},g++}return k}_setParameterValues(l,m){let k=Object.keys(l),g=0;for(;g<k.length;)this._setParameterValue(l[k[g]],m),g++}_setParameterValue(l,m){let{id:k,value:g,normalized:h}=l,S=this._parameterState[k];if(!S)return;h?S.normalizedValue=g:S.value=g;let f=this._parameterInterpolators[k];m?f.setEndValue(S.value):f.setStartValue(S.value)}_interpolateParameterValues(l,m){let k=Object.keys(this._parameterInterpolators),g=0;for(;g<k.length;)this._parameterInterpolators[k[g]].process(l,m),g++}_connectEvents(l,m){i.connectEvents(this.groupId,this.instanceId,l,m)}_disconnectEvents(l,m){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,m)}_getProcessingSlices(){let l="add/event",{currentTime:m,sampleRate:k}=r,g={};this._eventQueueRequiresSort&&(this._eventQueue.sort((M,P)=>M.event.time-P.event.time),this._eventQueueRequiresSort=!1);let h=0;for(;h<this._eventQueue.length;){let{id:M,event:P}=this._eventQueue[h],y=P.time-m,E=y>0?Math.round(y*k):0;if(E<this._samplesPerQuantum)g[E]?g[E].push(P):g[E]=[P],M?this.port.postMessage({id:M,response:l}):this._eventSabReady?this._eventWriter.write(P):this.port.postMessage({event:P}),this._eventQueue.shift(),h=-1;else break;h++}let S=[],f=Object.keys(g);f[0]!=="0"&&(f.unshift("0"),g[0]=[]);let _=f.length-1;for(h=0;h<f.length;){let M=f[h],P=parseInt(M),y=h<_?parseInt(f[h+1]):this._samplesPerQuantum;S.push({range:[P,y],events:g[M]}),h++}return S}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,m,k,g,h){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},Wt=Dt,Ne=tt(),Te=rt(),at=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await ue(a,tt,r),await ue(a,rt,r),await ue(a,Ft,r),await ue(a,It,r),await ue(a,Nt,r),await ue(a,Rt,r),await ue(a,Wt,r)}constructor(e,r){let{audioContext:a,groupId:i,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:i,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let i=e[r],t="add/event",n=this._generateMessageId(),o=!1;new Promise((p,c)=>{this._pendingResponses[n]=p,this._pendingEvents[n]=()=>{o||c()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(p=>{o=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(p=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:i,eventSab:t}=r;if(a){let{id:n,content:o}=r,p=this._pendingResponses[n];p&&(delete this._pendingResponses[n],p(o))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:o}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=Te.getStorageForEventCapacity(Ne,n),this._audioToMainEventSab=Te.getStorageForEventCapacity(Ne,n),this._eventWriter=new Te(Ne,this._mainToAudioEventSab,o),this._eventReader=new Te(Ne,this._audioToMainEventSab,o);let p="initialize/eventSab",c=this._generateMessageId();new Promise((d,u)=>{this._pendingResponses[c]=d,this.port.postMessage({id:c,request:p,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var Q=e=>Math.max(0,Math.min(1,e)),ge=(e,r,a)=>e<r?r:e>a?a:e;function Me(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function be(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=p=>a===0?p:Math.pow(p,Math.pow(1.5,-a));if(i===0&&t===1)return Q(n(r));let o=(r-i)/(t-i||1);return Q(n(Number.isFinite(o)?o:0))}function Re(e,r){let a=Q(r),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=u=>i===0?u:Math.pow(u,Math.pow(1.5,i)),p=t===0&&n===1?o(a):o(a)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=p;return c>0&&(d=t+Math.round((p-t)/c)*c),ge(d,t,n)}function nt(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-c)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),o=2;t>=500?o=0:t>=20||n>=100?o=1:t>=1?o=2:o=3;let p=r.toFixed(o);return p.includes(".")&&(p=p.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${p} ${e.units}`:p}function zt(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function Ye(e){let r=document.createElement("span");return r.textContent=e,r}var Ue=`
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
`,it={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Ve="#FF8800",ut="#FFB259",ze="#4ADE80";function Ee(e,r,a,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function gt(e,r,a,i,t){let n=Ee(e,r,a,i),o=Ee(e,r,a,t),p=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${p} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function $t(e,r,a,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let o=it[e]||it.obsidian,p=-135+Q(t)*270,c=Ee(50,50,39.6,p),d=Ee(50,50,45.2,p),u=[];for(let l=0;l<=12;l++){let m=-135+270*l/12,k=l%2===0,g=Ee(50,50,k?45.5:46.2,m),h=Ee(50,50,k?49:48.2,m);u.push(`<line x1="${g.x.toFixed(2)}" y1="${g.y.toFixed(2)}" x2="${h.x.toFixed(2)}" y2="${h.y.toFixed(2)}" stroke="rgba(210,218,224,${k?.7:.36})" stroke-width="${k?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${Ve}"/>
        <stop offset="62%" stop-color="${ut}"/>
        <stop offset="100%" stop-color="${ze}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${gt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${ze}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${ze}"/>
    </g>
  `,n}var Ot="riffbox-studio",Gt=3,Oe="kv",De=null;function mt(){return De||(De=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=i=>{r||(r=!0,e(i))};try{let i=indexedDB.open(Ot,Gt);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>a(i.result),i.onerror=()=>a(null),i.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),De)}function Xe(e){return`pluginUserPresets:${e}`}function ht(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,i]of Object.entries(e)){let t=Number(i);a&&Number.isFinite(t)&&(r[a]=t)}return r}function bt(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,o=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!o)continue;let p=typeof n.id=="string"&&n.id?n.id:`p${i}`,c=p,d=1;for(;a.has(c);)d+=1,c=`${p}-${d}`;a.add(c);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:c,name:o,createdAt:u,values:ht(n.values)})}return r}function ft(e){return`riffbox:${Xe(e)}`}function qe(e){try{let r=window.localStorage.getItem(ft(e));return r?bt(JSON.parse(r)):[]}catch{return[]}}function We(e,r){try{return window.localStorage.setItem(ft(e),JSON.stringify(r)),!0}catch{return!1}}async function Ut(e){let r=await mt();return r?new Promise(a=>{try{let i=r.transaction(Oe,"readonly").objectStore(Oe).get(Xe(e));i.onsuccess=()=>a(bt(i.result)),i.onerror=()=>a(qe(e))}catch{a(qe(e))}}):qe(e)}async function Ht(e,r){let a=await mt();return a?new Promise(i=>{try{let t=a.transaction(Oe,"readwrite");t.objectStore(Oe).put(JSON.parse(JSON.stringify(r)),Xe(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(We(e,r)),t.onabort=()=>i(We(e,r))}catch{i(We(e,r))}}):We(e,r)}var st=new WeakMap,Fe=null,ot=0;function qt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=Fe;return r&&!r.node?(r.node=e,st.set(e,r),Fe=null,r):st.get(e)??null}function jt(e,r){if(!e)return;let a=qt(e);a&&a.addControl(r)}function Kt(e){let r=[],a=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:ht(i.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function Yt(e,r,a){let i=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Kt(a.presets),n=[],o=[],p="__custom",c=!1,d=!1,u="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let m=document.createElement("button");m.type="button",m.className="pp-wgk-preset-arrow pp-wgk-preset-prev",m.textContent="\u25C0",m.title="Previous preset",m.setAttribute("aria-label","Previous preset");let k=document.createElement("button");k.type="button",k.className="pp-wgk-preset-arrow pp-wgk-preset-next",k.textContent="\u25B6",k.title="Next preset",k.setAttribute("aria-label","Next preset");let g=document.createElement("span");g.className="pp-wgk-preset-pick";let h=document.createElement("select");h.className="pp-wgk-preset-select",h.setAttribute("aria-label","Preset"),h.title="Choose a factory or user preset",g.appendChild(h);let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-save",S.textContent="+ Save",S.title="Save the current knob positions as a custom preset",S.setAttribute("aria-label","Save current settings as a custom preset"),l.append(m,g,k,S);let f=document.createElement("form");f.className="pp-wgk-preset-form",f.hidden=!0;let _=document.createElement("input");_.type="text",_.className="pp-wgk-preset-input",_.maxLength=32,_.placeholder="Preset name",_.setAttribute("aria-label","New preset name"),_.autocomplete="off",_.spellcheck=!1;let M=document.createElement("button");M.type="submit",M.className="pp-wgk-preset-confirm",M.textContent="Save";let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-cancel",P.textContent="Cancel",f.append(_,M,P),r.append(l,f);let y=()=>[...t.map((x,v)=>({key:`f:${v}`,kind:"factory",name:x.name,values:x.values})),...n.map(x=>({key:`u:${x.id}`,kind:"user",name:x.name,values:x.values}))],E=()=>{let x=new Set,v=[];for(let F of o)x.has(F.paramId)||(x.add(F.paramId),v.push(F));return v},D=()=>{let x={};for(let v of E()){let F=v.getValue();Number.isFinite(F)&&(x[v.paramId]=F)}return x},s=(x,v)=>Object.prototype.hasOwnProperty.call(x,v.paramId)&&Number.isFinite(x[v.paramId])?x[v.paramId]:v.defaultValue,W=x=>{let v=E();if(v.length===0)return!1;for(let F of v){let $=F.getValue(),z=s(x.values,F);if(!Number.isFinite($)||Math.abs($-z)>Math.max(1e-4,Math.abs(z)*5e-4))return!1}return!0},N=()=>{let x=JSON.stringify([t.map(v=>v.name),n.map(v=>[v.id,v.name])]);if(x!==u){u=x,h.innerHTML="";let v=document.createElement("option");v.value="__custom",v.textContent="Custom",v.disabled=!0,h.appendChild(v);let F=document.createElement("optgroup");F.label="Factory Presets",t.forEach((z,J)=>{let me=document.createElement("option");me.value=`f:${J}`,me.textContent=z.name,F.appendChild(me)}),h.appendChild(F);let $=document.createElement("optgroup");if($.label="User Saved Presets",n.length===0){let z=document.createElement("option");z.value="__none",z.textContent="No saved presets yet",z.disabled=!0,$.appendChild(z)}else n.forEach(z=>{let J=document.createElement("option");J.value=`u:${z.id}`,J.textContent=z.name,$.appendChild(J)});h.appendChild($)}h.value=p,h.value!==p&&(h.value="__custom")},L=()=>{if(d||c)return;let v=y().find(F=>W(F));p=v?v.key:"__custom",N()},w=(x,v,F)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:x,presetKind:v,values:{...F}}}))}catch{}},B=x=>{d=!0;try{let v=new Map;for(let F of E())v.set(F.paramId,s(x.values,F));for(let F of o){let $=v.get(F.paramId);if($!==void 0)try{F.apply($)}catch{}}}finally{d=!1}p=x.key,N(),w(x.name,x.kind,D())},U=x=>{let v=y();if(v.length===0)return;let F=v.findIndex(J=>J.key===p),$=F<0?x>0?0:v.length-1:(F+x+v.length)%v.length;B(v[$]);let z=h.value;h.value=z};m.addEventListener("click",()=>U(-1)),k.addEventListener("click",()=>U(1)),h.addEventListener("change",()=>{let x=y().find(v=>v.key===h.value);x?B(x):N()});let K="",H=()=>{let x=y().find(F=>F.key===p),v=`My Preset ${n.length+1}`;x&&x.name.toLowerCase()!=="init"&&(v=`${x.name} Custom`),n.some(F=>F.name.toLowerCase()===v.toLowerCase())&&(v=`My Preset ${n.length+1}`),K=v,_.value=v,f.hidden=!1,window.setTimeout(()=>{try{_.focus({preventScroll:!0}),_.select()}catch{}},0)},R=()=>{f.hidden=!0},pe=(x,v)=>{S.textContent=x,S.dataset.state=v?"saved":"error",window.setTimeout(()=>{c||(S.textContent="+ Save",delete S.dataset.state)},1300)},ie=async()=>{let x=_.value.trim().slice(0,32)||K||`My Preset ${n.length+1}`,v=D(),F=n.find(J=>J.name.toLowerCase()===x.toLowerCase()),$="";if(F)F.values=v,F.createdAt=Date.now(),$=`u:${F.id}`;else{ot+=1;let J=`p${Date.now().toString(36)}${ot.toString(36)}`;n.push({id:J,name:x,values:v,createdAt:Date.now()}),$=`u:${J}`}let z=await Ht(i,n);c||(R(),p=$,N(),pe(z?"Saved":"Save failed",z),w(x,"user",v))};S.addEventListener("click",()=>{if(!f.hidden){R();return}H()}),P.addEventListener("click",()=>{R();try{S.focus({preventScroll:!0})}catch{}}),_.addEventListener("keydown",x=>{x.key==="Escape"&&(x.preventDefault(),R())}),f.addEventListener("submit",x=>{x.preventDefault(),ie()});let b=()=>{window.setTimeout(L,0)};e.addEventListener("pointerup",b),e.addEventListener("keyup",b),e.addEventListener("wheel",()=>window.setTimeout(L,30),{passive:!0});let A={node:null,element:l,addControl:x=>{o.push(x)}};return Fe=A,N(),(async()=>{let x=await Ut(i);if(c)return;n=x;let v=y();p.startsWith("u:")&&!v.some(F=>F.key===p)&&(p="__custom"),N(),L()})(),{element:l,destroy:()=>{c=!0,Fe===A&&(Fe=null),e.removeEventListener("pointerup",b),e.removeEventListener("keyup",b)}}}function wt(e){Me("pp-wgk-base",Ue);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${u}`,r.appendChild(l)}let a=document.createElement("div");a.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",t.append(n,o),i.appendChild(t),a.appendChild(i),e.subtitle){let u=Ye(e.subtitle);u.className="pp-wgk-subtitle",a.appendChild(u)}let p=Yt(r,a,e);r.appendChild(a);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,r.appendChild(c));let d=document.createElement("div");return d.className="pp-wgk-body",r.appendChild(d),{root:r,body:d,header:a,titleEl:t,taglineEl:c,presetBar:p.element}}function xt(e=2,r={}){Me("pp-wgk-base",Ue);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function kt(e){Me("pp-wgk-base",Ue);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}var je=0;function Qt(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function Jt(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function vt(e,r,a,i={}){Me("pp-wgk-base",Ue),je+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${je}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||Ve,o=i.size||70,p=i.cap||"obsidian",c=i.pointerColor||(p==="aluminum"||p==="cream"?"#1b2028":ut),d=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${o}px`),u.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let w=Ye(d.toUpperCase());w.className="pp-wgk-knob-label",w.title=d,u.appendChild(w)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",d);let m=be(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),k=$t(p,n,c,je,m);l.appendChild(k),u.appendChild(l);let g=null;i.showValue!==!1&&(g=Ye(""),g.className="pp-wgk-knob-value",u.appendChild(g));let h=k.querySelector(".pp-wgk-knob-arc"),S=k.querySelector(".pp-wgk-knob-arc-glow"),f=k.querySelector(".pp-wgk-knob-pointer"),_=document.createElement("span");_.className="pp-wgk-knob-aura",_.setAttribute("aria-hidden","true"),l.insertBefore(_,k),e&&nr(e,u,l,S,h,n);let M=Number(t.minValue),P=Number(t.maxValue),y=Number(t.defaultValue),E=Re(t,be(t,Number.isFinite(a)?a:y)),D=()=>{let w=be(t,E),B=-135+w*270;if(h&&S)if(w>.004){let U=gt(50,50,41.5,-135,B);h.setAttribute("d",U),S.setAttribute("d",U),h.style.opacity="1",S.style.opacity="0.7"}else h.setAttribute("d",""),S.setAttribute("d","");f&&f.setAttribute("transform",`rotate(${B.toFixed(2)} 50 50)`),g&&(g.textContent=nt(t,E)),l.setAttribute("aria-valuemin",String(M)),l.setAttribute("aria-valuemax",String(P)),l.setAttribute("aria-valuenow",String(E)),l.setAttribute("aria-valuetext",nt(t,E))},s=(w,B=!1)=>{if(!Number.isFinite(w))return;let U=Re(t,be(t,w));if(!B&&Math.abs(U-E)<1e-12){D();return}E=U,D(),B&&(i.onInput?i.onInput(E):zt(e,t.id,E),Jt(u,t.id,E))},W=(w,B=!1)=>s(Re(t,Q(w)),B),N=null;l.addEventListener("pointerdown",w=>{if(!(w.button!==void 0&&w.button!==0)){N={pointerId:w.pointerId,startY:w.clientY,startNorm:be(t,E)};try{l.setPointerCapture(w.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),w.preventDefault()}}),l.addEventListener("pointermove",w=>{if(!N||N.pointerId!==w.pointerId)return;let B=w.shiftKey?480:150;W(N.startNorm+(N.startY-w.clientY)/B,!0)});let L=w=>{!N||w&&N.pointerId!==w.pointerId||(N=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",L),l.addEventListener("pointercancel",L),l.addEventListener("lostpointercapture",L),l.addEventListener("wheel",w=>{w.preventDefault();let B=be(t,E),U=(w.deltaY<0?1:-1)*(w.shiftKey?.008:.025);W(B+U,!0)},{passive:!1}),l.addEventListener("dblclick",()=>s(y,!0)),l.addEventListener("keydown",w=>{let B=be(t,E);if(w.key==="ArrowUp"||w.key==="ArrowRight")B+=w.shiftKey?.1:.02;else if(w.key==="ArrowDown"||w.key==="ArrowLeft")B-=w.shiftKey?.1:.02;else if(w.key==="PageUp")B+=.1;else if(w.key==="PageDown")B-=.1;else if(w.key==="Home")B=0;else if(w.key==="End")B=1;else return;w.preventDefault(),W(B,!0)}),e&&jt(e,{paramId:t.id,getValue:()=>E,apply:w=>s(w,!0),defaultValue:y}),Qt(u,t.id,w=>s(w,!1)),D(),{el:u,info:t,getValue:()=>E,setValue:s,setFromCode:w=>{Number.isFinite(w)&&(E=Re(t,be(t,w)),D())}}}var ke=32,ne=64,lt=new WeakMap;function Xt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function pt(e,r=0,a=1){let i=Number(e);return Number.isFinite(i)?ge(i,r,a):r}function ct(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ke),wave:new Float32Array(ne),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Zt(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let i=r.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(a=i)}}catch{}if(!a)try{let i=r&&r.context;if(i&&typeof i.createAnalyser=="function"&&typeof r.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function er(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,i=null;try{a&&typeof a.getMeterState=="function"&&(i=a.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of o){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let p=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of p){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(n=Math.max(n,Math.min(1.5,d)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=pt(t),e.meterPeak=pt(n)}function tr(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let i=e.lastSample>0?ge((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,Zt(e),er(e,r);let t=0,n=0,o=0,p=0,c=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let f=e.timeFloat,_=0,M=0;for(let y=0;y<f.length;y++){let E=f[y];_+=E*E;let D=E<0?-E:E;D>M&&(M=D)}t=Math.sqrt(_/Math.max(1,f.length)),n=M;let P=Math.max(1,Math.floor(f.length/ne));for(let y=0;y<ne;y++)a.wave[y]=ge(f[Math.min(f.length-1,y*P)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let f=e.timeBytes,_=0,M=0;for(let y=0;y<f.length;y++){let E=(f[y]-128)/128;_+=E*E;let D=E<0?-E:E;D>M&&(M=D)}t=Math.sqrt(_/Math.max(1,f.length)),n=M;let P=Math.max(1,Math.floor(f.length/ne));for(let y=0;y<ne;y++)a.wave[y]=ge(((f[Math.min(f.length-1,y*P)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let f=e.freq.length,_=Math.max(2,Math.floor(f*.06)),M=Math.max(_+1,Math.floor(f*.28)),P=Math.max(M+1,Math.floor(f*.82)),y=(E,D)=>{let s=0,W=Math.min(f,D);for(let N=E;N<W;N++)s+=e.freq[N];return W>E?s/(W-E)/255:0};o=y(1,_),p=y(_,M),c=y(M,P);for(let E=0;E<ke;E++){let D=E/ke,s=(E+1)/ke,W=Math.max(1,Math.floor(1+Math.pow(D,1.8)*(f-2))),N=Math.max(W+1,Math.floor(1+Math.pow(s,1.8)*(f-2))),L=0;for(let w=W;w<Math.min(f,N);w++)L=Math.max(L,e.freq[w]);a.spectrum[E]=Math.pow(L/255,.82)}}}catch{}let u=Q(Math.max(t*2.8,e.meterLevel));n=Q(Math.max(n*1.35,e.meterPeak,u*.82));let l=u>.014||n>.03;if(!d)for(let f=0;f<ke;f++){let _=l?n*Math.pow(1-f/ke,.8)*(.55+.45*Math.sin(r*.004+f*.7)):0;a.spectrum[f]+=(Math.max(0,_)-a.spectrum[f])*.25}let m=ge(i*28,.05,.7),k=ge(i*6.5,.02,.25);a.level+=(u-a.level)*(u>a.level?m:k),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-i*5.2)),a.bass+=(Q(o*1.25)-a.bass)*(o>a.bass?.45:.16),a.mid+=(Q(p*1.2)-a.mid)*(p>a.mid?.45:.16),a.high+=(Q(c*1.35)-a.high)*(c>a.high?.45:.16),a.active=l,a.time=r/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let g=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let h=Q(Math.max(g*2.2,(n-e.slowLevel*.55)*1.15));a.transient=h,h>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,h*1.15)),e.springVel+=h*6.5),e.kick*=Math.exp(-i*4.8);let S=l?a.level*.55+a.peak*.65:0;return e.springVel+=(S-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=Q(Math.max(e.kick,e.spring*.55)),a}function rr(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=ct(e);return a.triedAnalyser=!0,a}let r=lt.get(e);return r||(r=ct(e),lt.set(e,r)),r}function Ge(e){let r=rr(e);return tr(r,Xt())}var Ae=[],ar=new WeakMap,dt=new WeakMap,Qe=new WeakMap,Ce=0,$e=0;function nr(e,r,a,i,t,n){Ae.push({node:e,el:r,stage:a,glowEl:i,arcEl:t,accent:n,deadFrames:0}),pr()}function ir(e){let r=(e||Ve).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Ke(e,r){let[a,i,t]=ir(e);return`rgba(${a},${i},${t},${Q(r).toFixed(3)})`}function sr(e,r){if(!e||dt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",a.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(ne),new Float32Array(ne),new Float32Array(ne)],deadFrames:0};r.overlayList.push(n),dt.set(e,n)}function or(e,r,a,i){let t=Qe.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Qe.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>sr(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function lr(e,r,a){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let o=t.width,p=t.height;n.clearRect(0,0,o,p);let c=a/1e3,d=r.level,u=r.peak,l=Math.min(1.4,r.spring),m=Q(d*.62+l*.48+u*.18),k=Ve;e.trails.pop();let g=new Float32Array(ne);for(let y=0;y<ne;y++){let E=r.wave[y]||0,D=Math.sin(c*2.2+y*.36)*.14+Math.sin(c*3.7+y*.91)*.05;g[y]=E*(.35+u*.9+l*.35)+D*(r.active?.25:.55)}e.trails.unshift(g),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let h=p*.58,S=p*(.04+Math.min(.14,m*.1+u*.055));for(let y=e.trails.length-1;y>=0;y--){let E=e.trails[y],D=(.1+m*.32)*(1-y*.3);n.beginPath();for(let s=0;s<ne;s++){let W=s/(ne-1)*o,N=h+E[s]*S;s===0?n.moveTo(W,N):n.lineTo(W,N)}n.strokeStyle=Ke(k,D),n.lineWidth=Math.max(.7,(.8+m*1.35)*(1-y*.2)*(o/480)),n.lineJoin="round",n.shadowColor=k,n.shadowBlur=4+u*8+l*5,n.stroke()}let f=ke,_=Math.max(1,o*.0035),M=Math.max(1.2,(o-_*(f-1))/f-_),P=p*(.06+Math.min(.2,m*.15+l*.06));for(let y=0;y<f;y++){let E=r.spectrum[y]||0;!r.active&&E<.01&&(E=.05+.05*Math.max(0,Math.sin(c*2.4+y*.55)));let D=Math.pow(Q(E),.85)*(.35+m*.75),s=Math.max(1,D*P),W=y*(M+_),N=n.createLinearGradient(0,p,0,p-s);N.addColorStop(0,Ke(Ve,.08+m*.18)),N.addColorStop(.65,Ke(ze,.2+m*.3)),N.addColorStop(1,`rgba(74,222,128,${(.16+m*.42).toFixed(3)})`),n.fillStyle=N,n.shadowColor=k,n.shadowBlur=2+u*5,n.fillRect(W,p-s,M,s)}n.restore()}function Je(e){Ce=0;let r=!1;for(let a=Ae.length-1;a>=0;a--){let i=Ae[a];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Ae.splice(a,1);continue}i.deadFrames=0,r=!0;let t=i.el.closest(".pp-wgk");t&&or(t,i.node,i.accent,e);let n=Ge(i.node),o=Q(n.level*.52+n.peak*.42+n.kick*.55),p=ge(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),i.stage.style.setProperty("--wgk-spring",p.toFixed(3)),i.stage.classList.toggle("is-hot",o>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=ge(.28+n.level*.32+p*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,p*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=p>.15?`drop-shadow(0 0 ${(2+p*6).toFixed(1)}px ${i.accent})`:"")}Ae.forEach(a=>{if(!a.el.isConnected)return;let i=a.el.closest(".pp-wgk");if(!i)return;let t=Qe.get(i);if(!t)return;let n=Ge(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let o of t.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(r=!0,lr(o,n,e));for(let o of t.meterList){if(!o.isConnected)continue;let p=ar.get(o);if(!p)continue;let c=Number(o.dataset.ppSet||"0");e-c>160&&p.set(n.level,Math.max(n.peak,n.kick)),o.style.setProperty("--wgk-pulse",Q(n.level*.5+n.kick*.7).toFixed(3))}}),r?($e=0,Ce=requestAnimationFrame(Je)):($e+=1,$e<40&&(Ce=requestAnimationFrame(Je)))}function pr(){typeof requestAnimationFrame=="function"&&(Ce||($e=0,Ce=requestAnimationFrame(Je)))}var cr="#fbbf24",yt={identifier:"com.riffbox.wam.tape-break",name:"PocketProd Tape Break",vendor:"PocketProd.",description:"Turntable and tape-stop effect with pitch ramp, curve slope and lo-fi slowdown filter sweep.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","tape stop","turntable","pitch","brake","lofi"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},dr=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=a,n=6.283185307179586,o=(d,u,l)=>d<u?u:d>l?l:d,p=(d,u)=>{if(d<=0)return 1;if(d>=1)return 0;if(u<.02)return 1-d;let l=u*6,m=1/(1-Math.exp(-l));return(Math.exp(-l*d)-Math.exp(-l))*m};class c extends i{constructor(u){super(u),this._blocks=0}_generateWamParameterInfo(){return{trigger:new t("trigger",{type:"float",label:"Stop / Break",defaultValue:0,minValue:0,maxValue:1,units:""}),stopTime:new t("stopTime",{type:"float",label:"Stop Time",defaultValue:800,minValue:10,maxValue:4e3,exponent:.5,units:"ms"}),startTime:new t("startTime",{type:"float",label:"Spin-Up Time",defaultValue:600,minValue:10,maxValue:4e3,exponent:.5,units:"ms"}),slope:new t("slope",{type:"float",label:"Curve Slope",defaultValue:.55,minValue:0,maxValue:1,units:""}),subDrop:new t("subDrop",{type:"float",label:"Sub-Drop",defaultValue:.45,minValue:0,maxValue:1,units:""}),lofi:new t("lofi",{type:"float",label:"Lo-Fi Filter",defaultValue:.4,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let u=r.sampleRate||48e3;this._sr=u;let l=64,m=Math.ceil(u*4.3)+2048;for(;l<m;)l<<=1;this._size=l,this._mask=l-1,this._ringL=new Float32Array(l),this._ringR=new Float32Array(l),this._write=0,this._readPos=0,this._mode=0,this._speed=1,this._phase=0,this._rampStart=1,this._dryMix=1,this._env=0,this._subPhase=0,this._ic1L=0,this._ic2L=0,this._ic1R=0,this._ic2R=0,this._meter={speed:1,mode:0,trigger:0,progress:0},this._blocks=0}_process(u,l,m,k){let g=m[0],h=k[0];if(!h||h.length===0)return;let S=this._sr||r.sampleRate||48e3,f=this._parameterInterpolators,_=Y=>f[Y].values[u],M=_("trigger")>=.5,P=o(_("stopTime"),10,4e3),y=o(_("startTime"),10,4e3),E=o(_("slope"),0,1),D=o(_("subDrop"),0,1),s=o(_("lofi"),0,1),W=!!(g&&g.length>0),N=W?g.length:0,L=Math.min(2,h.length),w=this._mode,B=this._phase,U=this._rampStart,K=this._readPos,H=this._dryMix,R=this._speed,pe=this._env,ie=this._subPhase,b=this._ic1L,A=this._ic2L,T=this._ic1R,x=this._ic2R,v=this._write;if(M&&(w===0||w===2))w=1,B=0,U=R,K=v;else if(!M&&(w===1||w===3)){let Y=w===3;w=2,B=0,U=Y?0:R,K=v}let F=1/Math.max(1,P/1e3*S),$=1/Math.max(1,y/1e3*S),z=1-Math.exp(-1/(.006*S)),J=1-Math.exp(-1/(.005*S)),me=1-Math.exp(-1/(.18*S)),Be=o(Math.min(S*.45,18e3*Math.pow(Math.max(R,.005),.4+s*3)),90,S*.45),X=Math.tan(Math.PI*Be/S),te=1/(1+X*(X+1.25)),se=X*te,fe=X*se,j=this._ringL,O=this._ringR,I=this._size,we=this._mask,Se=Math.PI;for(let Y=u;Y<l;Y++){let oe=W?g[0][Y]:0,he=W&&N>1?g[1][Y]:oe,ce=Number.isFinite(oe)?oe:0,xe=Number.isFinite(he)?he:0,G=v;j[G]=ce,O[G]=xe,v=G+1&we,w===1?(B+=F,B>=1?(B=1,R=0,w=3):R=U*p(B,E)):w===2?(B+=$,B>=1?(B=1,R=1,w=0):R=U+(1-U)*(1-p(1-B,E))):w===0?R=1:R=0;let de=w===0?1:0;H+=(de-H)*z,H>.999&&de===1&&(H=1),H<.001&&de===0&&(H=0);let ee,Z;if(w===0&&H>=.999)K=G,ee=ce,Z=xe;else{let q=K|0,re=K-q,ae=q+1&we,Le=R<=5e-4?0:Math.min(1,R/.045),ye=(j[q]+(j[ae]-j[q])*re)*Le,Pe=(O[q]+(O[ae]-O[q])*re)*Le;ee=ce*H+ye*(1-H),Z=xe*H+Pe*(1-H),K+=R,K>=I&&(K-=I),Number.isFinite(K)||(K=G)}if(w===0&&H>=.999&&R===1)b=0,A=0,T=0,x=0;else{let q=ee-A,re=te*b+se*q,ae=A+se*b+fe*q;b=2*re-b,A=2*ae-A,ee=ae,q=Z-x,re=te*T+se*q,ae=x+se*T+fe*q,T=2*re-T,x=2*ae-x,Z=ae}let le=Math.max(Math.abs(ce),Math.abs(xe));pe+=(le>pe?J:me)*(le-pe),ie+=(28+46*R)/S,ie>=1&&(ie-=1);let ve=1-R;if(D>1e-4&&ve>5e-4){let q=D*ve*Math.min(1,pe*1.8)*Math.min(1,R*12)*.75;if(q>1e-6){let re=Math.sin(n*ie)*q;ee+=re,Z+=re}}ee=Math.tanh(ee*1.05)/1.05,Z=Math.tanh(Z*1.05)/1.05,Number.isFinite(ee)||(ee=0),Number.isFinite(Z)||(Z=0),L>0&&(h[0][Y]=ee),L>1&&(h[1][Y]=Z)}if(this._write=v,this._readPos=K,this._mode=w,this._speed=R,this._phase=B,this._rampStart=U,this._dryMix=H,this._env=pe,this._subPhase=ie,this._ic1L=b,this._ic2L=A,this._ic1R=T,this._ic2R=x,this._meter.speed=R,this._meter.mode=w,this._meter.trigger=M?1:0,this._meter.progress=B,this._blocks++,this._blocks>=4){this._blocks=0;try{this.port.postMessage({__ppMeter:{speed:this._meter.speed,mode:this._meter.mode,trigger:this._meter.trigger,progress:this._meter.progress}})}catch{}}}}if(!a.PocketProdTapeBreakProcessor){a.PocketProdTapeBreakProcessor=c;try{r.registerProcessor(e,c)}catch(d){console.warn(d)}}return c},He=class extends at{static async addModules(r,a){await super.addModules(r,a),await ue(r.audioWorklet,dr,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={speed:1,mode:0,trigger:0,progress:0},this.port.addEventListener("message",a=>{let i=a.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}};var Ze=class extends et{constructor(r,a){super(r,a),Object.assign(this._descriptor,yt)}async createAudioNode(){await He.addModules(this.audioContext,this.moduleId);let r=new He(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},i={};try{let[b,A]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=b||{},i=A||{}}catch(b){console.warn("Tape Break GUI could not read parameters",b)}let t=new Map;for(let b of Object.values(a)){if(!b||typeof b!="object")continue;let A=typeof b.id=="string"&&b.id?b.id:"";A&&t.set(A,{...b,id:A})}let n=b=>{let A=i[b]?.value;return Number.isFinite(A)?A:t.get(b)?.defaultValue??0},o=(b,A)=>{t.get(b)&&Promise.resolve(r.setParameterValues({[b]:{id:b,value:A,normalized:!1}})).catch(()=>{})},p=b=>Math.max(0,Math.min(1,Number.isFinite(b)?b:0)),c=n("trigger")>=.5,d=wt({title:"Tape Break",subtitle:"TURNTABLE BRAKE",tagline:"Dark vinyl platter with physical brake. Hold STOP to slow the platter, release to spin back up.",accent:cr,variant:"obsidian",screws:!0,presetId:yt.identifier,presets:[{name:"Quick Brake",values:{stopTime:320,startTime:450,slope:.65,subDrop:.35,lofi:.3}},{name:"Long Spin-Down",values:{stopTime:1800,startTime:1400,slope:.35,subDrop:.6,lofi:.45}},{name:"Vinyl Rumble",values:{stopTime:900,startTime:900,slope:.5,subDrop:.8,lofi:.65}},{name:"Deep Sub Drop",values:{stopTime:1200,startTime:700,slope:.75,subDrop:.95,lofi:.2}},{name:"Tape Stop",values:{stopTime:700,startTime:900,slope:.85,subDrop:.25,lofi:.85}},{name:"Slow Pitch Down",values:{stopTime:2800,startTime:2e3,slope:.15,subDrop:.5,lofi:.55}},{name:"Instant Stop",values:{stopTime:90,startTime:120,slope:.9,subDrop:.1,lofi:.15}}]}),u=d.root,l=d.body;u.style.background="radial-gradient(120% 90% at 18% 0%, rgba(111, 36, 48, 0.3), transparent 55%), linear-gradient(160deg, #171114 0%, #090709 48%, #130f12 100%)",Me("pp-tb-style",`.pp-tb-stage{position:relative;width:100%;min-width:0;border-radius:3px;overflow:hidden;border:1px solid #111315;background:#0B0D0E;box-shadow:inset 0 2px 7px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.05);}
.pp-tb-stage canvas{display:block;width:100%;height:auto;border:0 !important;border-radius:0 !important;box-shadow:none !important;}
.pp-tb-stop{position:absolute;left:27.5%;top:50%;transform:translate(-50%,-50%);width:15.5%;max-width:78px;min-width:46px;aspect-ratio:1/1;border-radius:50%;padding:0;border:1px solid #111315;background:radial-gradient(circle at 35% 28%, #FFE0BF 0%, #FF9A2E 18%, #FF8800 44%, #B85E00 74%, #3A2208 100%);color:#1B1205;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:clamp(8px,2.4vw,11px);font-weight:800;letter-spacing:0.08em;line-height:1.05;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;text-shadow:0 1px 0 rgba(255,255,255,0.25);box-shadow:inset 0 3px 8px rgba(255,255,255,0.3), inset 0 -7px 13px rgba(0,0,0,0.45), 0 0 0 4px rgba(255,136,0,0.14), 0 0 20px rgba(255,136,0,0.4), 0 8px 14px rgba(0,0,0,0.55);transition:transform 80ms ease, filter 80ms ease, box-shadow 120ms ease;}
.pp-tb-stop:hover{filter:brightness(1.08);}
.pp-tb-stop:focus-visible{outline:2px solid #FFB259;outline-offset:3px;}
.pp-tb-stop[aria-pressed="true"]{transform:translate(-50%,-50%) scale(0.94);background:radial-gradient(circle at 35% 28%, #ffffff 0%, #FFD2A6 15%, #FF9A2E 42%, #D96F00 78%, #2A1608 100%);box-shadow:inset 0 3px 9px rgba(255,255,255,0.45), inset 0 -6px 12px rgba(0,0,0,0.5), 0 0 0 5px rgba(255,180,90,0.22), 0 0 30px rgba(255,136,0,0.8), 0 4px 10px rgba(0,0,0,0.55);}
.pp-tb-stop small{display:block;font-size:0.62em;font-weight:700;letter-spacing:0.14em;opacity:0.82;margin-top:2px;}`);let m=document.createElement("div");m.className="pp-tb-stage";let k=document.createElement("canvas");k.width=480,k.height=220,k.setAttribute("aria-label","Tape Break spinning turntable platter");let g=document.createElement("button");g.type="button",g.className="pp-tb-stop",g.setAttribute("aria-label","Stop and brake turntable"),g.setAttribute("aria-pressed",String(c)),g.innerHTML="<span>STOP</span><small>HOLD</small>",m.append(k,g),l.appendChild(m);let h=()=>{g.setAttribute("aria-pressed",String(c));let b=g.querySelector("small");b&&(b.textContent=c?"BRAKE":"HOLD")},S=b=>{c!==b&&(c=b,o("trigger",b?1:0),h())};g.addEventListener("pointerdown",b=>{if(!(b.button!==void 0&&b.button!==0)){try{g.setPointerCapture(b.pointerId)}catch{}S(!0),b.preventDefault()}});let f=()=>S(!1);g.addEventListener("pointerup",f),g.addEventListener("pointercancel",f),g.addEventListener("lostpointercapture",f),g.addEventListener("keydown",b=>{b.key!==" "&&b.key!=="Enter"||(b.preventDefault(),b.repeat||S(!0))}),g.addEventListener("keyup",b=>{b.key!==" "&&b.key!=="Enter"||(b.preventDefault(),S(!1))}),h(),t.get("stopTime")&&(t.get("stopTime").format=b=>`${Math.round(b)} ms`),t.get("startTime")&&(t.get("startTime").format=b=>`${Math.round(b)} ms`),t.get("slope")&&(t.get("slope").format=b=>`${Math.round(b*100)}%`),t.get("subDrop")&&(t.get("subDrop").format=b=>`${Math.round(b*100)}%`),t.get("lofi")&&(t.get("lofi").format=b=>`${Math.round(b*100)}%`),l.appendChild(kt("Brake Mechanics"));let _=xt(3,{gap:"6px 8px",narrowCols:2}),M=new Map,P=[],y=(b,A)=>{let T=t.get(b);if(!T)return;let x=vt(r,T,n(b),{accent:A,size:58,cap:"obsidian"});M.set(b,x),P.push({id:b,knob:x}),_.appendChild(x.el)};y("stopTime","#fb7185"),y("startTime","#fbbf24"),y("slope","#fb923c"),y("subDrop","#f472b6"),y("lofi","#94a3b8"),l.appendChild(_);let E=(b,A)=>{let T=M.get(b);return T&&Number.isFinite(T.getValue())?T.getValue():n(b)||A},D=b=>{let A=b&&b.detail&&b.detail.data;if(!A||!A.id)return;let T=t.get(A.id);if(!T)return;let x=Number(A.value);if(Number.isFinite(x)){A.normalized&&(x=T.minValue+x*(T.maxValue-T.minValue));for(let v of P)v.id===A.id&&v.knob.setFromCode(x);A.id==="trigger"&&(c=x>=.5,h())}};r.addEventListener("wam-automation",D);let s=k.getContext("2d"),W=0,N=!0,L=c?0:1,w=0,B=0,U=performance.now(),K=c,H=0,R=[],pe=(b,A,T)=>{let x=Math.random()*Math.PI*2,v=(50+Math.random()*130)*(.7+T*.8);R.push({x:b+(Math.random()-.5)*14,y:A+(Math.random()-.5)*10,px:b,py:A,vx:Math.cos(x)*v-30,vy:Math.sin(x)*v-45,life:.28+Math.random()*.42,maxLife:.7,size:1+Math.random()*1.8,color:Math.random()<.35?"#FFF1D6":Math.random()<.6?"#FFB259":"#FF8800"}),R.length>120&&R.shift()},ie=b=>{if(!N)return;let A=Math.min(.05,Math.max(.001,(b-U)/1e3||.016));U=b,B+=A;let T=typeof r.getMeterState=="function"?r.getMeterState():{speed:c?0:1,mode:0,trigger:c?1:0,progress:0},x=Number.isFinite(T.speed)?p(T.speed):c?0:1,v=c||(Number.isFinite(T.trigger)?T.trigger>=.5:!1),F=v?0:1,$=Math.max(10,E("stopTime",800)),z=Math.max(10,E("startTime",600)),J=Math.max(.03,(v?$:z)/1e3),me=A/J,Be=F-L;Math.abs(Be)<=me?L=F:L+=Math.sign(Be)*me,Number.isFinite(T.speed)&&Math.abs(x-L)>.08&&(L+=(x-L)*Math.min(1,A*10)),L=p(L);let X=Ge(r);w+=A*(.1+8.2*L+X.level*1.1);let Ie=v||Number.isFinite(T.mode)&&Math.round(T.mode)===1,te=k.width,se=k.height;if(!s){W=requestAnimationFrame(ie);return}s.clearRect(0,0,te,se);let fe=s.createLinearGradient(0,0,te,se);fe.addColorStop(0,"#171A1D"),fe.addColorStop(.55,"#0B0D0E"),fe.addColorStop(1,"#121517"),s.fillStyle=fe,s.fillRect(0,0,te,se);let j=te*.275,O=se*.5,I=Math.min(te*.205,se*.43),we=j+I*.82,Se=O+I*.62;if(Ie)for(H+=A*(18+70*Math.max(L,.25)+X.peak*55),K||(H+=10);H>=1;)H-=1,pe(we,Se,Math.max(L,X.peak));if(K=Ie,Ie){let C=s.createRadialGradient(we,Se,1,we,Se,34+X.peak*14);C.addColorStop(0,`rgba(255,214,140,${.42+L*.22})`),C.addColorStop(.45,"rgba(251,146,60,0.2)"),C.addColorStop(1,"rgba(251,146,60,0)"),s.fillStyle=C,s.beginPath(),s.arc(we,Se,40+X.peak*12,0,Math.PI*2),s.fill()}s.save(),s.shadowColor="rgba(0,0,0,0.85)",s.shadowBlur=20,s.shadowOffsetY=8,s.fillStyle="#1A1D20",s.beginPath(),s.arc(j,O,I+9,0,Math.PI*2),s.fill(),s.restore();let Y=s.createLinearGradient(j-I,O-I,j+I,O+I);Y.addColorStop(0,"#b9afaa"),Y.addColorStop(.28,"#4a4346"),Y.addColorStop(.55,"#968c88"),Y.addColorStop(.8,"#302b2d"),Y.addColorStop(1,"#7d7470"),s.fillStyle=Y,s.beginPath(),s.arc(j,O,I+5,0,Math.PI*2),s.fill();let oe=s.createRadialGradient(j-I*.28,O-I*.3,3,j,O,I);oe.addColorStop(0,"#343034"),oe.addColorStop(.34,"#17161a"),oe.addColorStop(.7,"#0a090b"),oe.addColorStop(.93,"#161317"),oe.addColorStop(1,"#070608"),s.fillStyle=oe,s.beginPath(),s.arc(j,O,I,0,Math.PI*2),s.fill(),s.save(),s.translate(j,O),s.rotate(w*.16);for(let C=0;C<13;C++){let V=I*(.34+C*.049);s.strokeStyle=C%3===0?"rgba(255,255,255,0.075)":"rgba(255,255,255,0.035)",s.lineWidth=C%3===0?1.1:.8,s.beginPath(),s.arc(0,0,V,0,Math.PI*2),s.stroke()}s.restore(),s.save(),s.translate(j,O),s.rotate(w),s.strokeStyle="rgba(214,207,199,0.32)",s.lineWidth=2.2,s.lineCap="round";for(let C=0;C<4;C++){let V=C*Math.PI/2;s.beginPath(),s.moveTo(Math.cos(V)*I*.34,Math.sin(V)*I*.34),s.lineTo(Math.cos(V)*I*.8,Math.sin(V)*I*.8),s.stroke()}for(let C=0;C<8;C++){let V=C*Math.PI/4+.2;s.fillStyle=C%2===0?"rgba(255,136,0,0.85)":"rgba(74,222,128,0.7)",s.beginPath(),s.arc(Math.cos(V)*I*.9,Math.sin(V)*I*.9,C%2===0?2.4:1.7,0,Math.PI*2),s.fill()}for(let C=0;C<3;C++){let V=C*(Math.PI*2)/3;s.beginPath(),s.moveTo(0,0),s.arc(0,0,I*.97,V,V+.34),s.closePath();let _e=s.createLinearGradient(0,0,Math.cos(V)*I,Math.sin(V)*I);_e.addColorStop(0,"rgba(255,244,230,0)"),_e.addColorStop(.6,"rgba(255,231,204,0.075)"),_e.addColorStop(1,"rgba(255,231,204,0.015)"),s.fillStyle=_e,s.fill()}let he=s.createLinearGradient(-I,-I,I,I);he.addColorStop(0,"rgba(255,255,255,0.12)"),he.addColorStop(.35,"rgba(255,255,255,0)"),he.addColorStop(.7,"rgba(255,255,255,0)"),he.addColorStop(1,"rgba(255,255,255,0.06)"),s.fillStyle=he,s.beginPath(),s.arc(0,0,I*.98,0,Math.PI*2),s.fill(),s.restore(),(X.level>.02||X.spring>.05)&&(s.save(),s.strokeStyle=`rgba(253,186,116,${.16+X.level*.3+X.spring*.25})`,s.lineWidth=2+Math.min(3.5,X.spring*2.5),s.shadowColor="#fbbf24",s.shadowBlur=6+X.spring*18,s.beginPath(),s.arc(j,O,I+3.5,0,Math.PI*2),s.stroke(),s.restore()),s.fillStyle="#3A2A16",s.beginPath(),s.arc(j,O,I*.31,0,Math.PI*2),s.fill(),s.strokeStyle="rgba(255,136,0,0.55)",s.lineWidth=1,s.beginPath(),s.arc(j,O,I*.31,0,Math.PI*2),s.stroke();let ce=j+I+26,xe=O-I*.85;s.strokeStyle="rgba(214,207,199,0.62)",s.lineWidth=3,s.lineCap="round",s.beginPath(),s.moveTo(ce+10,xe-10),s.lineTo(ce-4,O-I*.2),s.stroke(),s.fillStyle="#8f8882",s.beginPath(),s.arc(ce+10,xe-10,7,0,Math.PI*2),s.fill(),s.fillStyle="#f2ede2",s.fillRect(ce-10,O-I*.24,12,13),s.save(),s.globalCompositeOperation="lighter",s.lineCap="round";for(let C=R.length-1;C>=0;C--){let V=R[C];if(V.px=V.x,V.py=V.y,V.vy+=150*A,V.vx*=1-A*1.4,V.x+=V.vx*A,V.y+=V.vy*A,V.life-=A,V.life<=0){R.splice(C,1);continue}let _e=Math.min(1,V.life/V.maxLife*1.8);s.strokeStyle=V.color,s.globalAlpha=_e,s.lineWidth=V.size,s.shadowColor=V.color,s.shadowBlur=8,s.beginPath(),s.moveTo(V.px,V.py),s.lineTo(V.x,V.y),s.stroke()}s.restore();let G=te*.5,de=te-G-18;s.textAlign="left",s.textBaseline="top",s.font='700 10px "JetBrains Mono", ui-monospace, monospace',s.fillStyle="#FFB259",s.fillText("PLATTER SPEED",G,18),s.save(),s.font='800 36px "JetBrains Mono", ui-monospace, monospace';let ee=L<.05?"#FF4D3D":L<.6?"#FF8800":"#4ADE80";s.shadowColor=ee,s.shadowBlur=12,s.fillStyle=ee,s.fillText(`${Math.round(L*100)}%`,G,34),s.restore();let Z="PLAY",le="#4ADE80",ve=Number.isFinite(T.mode)?Math.round(T.mode):0;ve===1?(Z="BRAKING",le="#FF8800"):ve===2?(Z="STOPPED",le="#FF4D3D"):ve===3?(Z="SPIN UP",le="#FFB259"):v&&(Z="BRAKING",le="#FF8800"),s.font='700 10px "JetBrains Mono", ui-monospace, monospace';let q=74;s.fillStyle=le+"22",s.strokeStyle=le+"88",s.lineWidth=1,s.roundRect?(s.beginPath(),s.roundRect(G,82,q,20,10),s.fill(),s.stroke()):(s.fillRect(G,82,q,20),s.strokeRect(G,82,q,20)),s.fillStyle=le,s.textAlign="center",s.textBaseline="middle",s.fillText(Z,G+q/2,92.5);let re=L>.004?12*Math.log2(L):-60;s.textAlign="right",s.fillStyle="rgba(242,237,226,0.82)",s.font='700 10px "JetBrains Mono", ui-monospace, monospace',s.fillText(L>.004?`${re>=0?"+":""}${re.toFixed(1)} st`:"\u221E drop",te-18,92);let ae=122;s.fillStyle="rgba(255,255,255,0.08)",s.fillRect(G,ae,de,8);let Le=Math.max(2,de*L),ye=s.createLinearGradient(G,0,G+de,0);ye.addColorStop(0,"#FF8800"),ye.addColorStop(.55,"#FFB259"),ye.addColorStop(1,"#4ADE80"),s.save(),s.shadowColor=L<.05?"rgba(255,77,61,0.8)":"rgba(74,222,128,0.55)",s.shadowBlur=9,s.fillStyle=ye,s.fillRect(G,ae,Le,8),s.restore(),s.fillStyle="rgba(0,0,0,0.35)";for(let C=1;C<10;C++)s.fillRect(G+de*C/10,ae,1,8);s.textAlign="left",s.textBaseline="top",s.font='600 9px "JetBrains Mono", ui-monospace, monospace',s.fillStyle="rgba(168,160,150,0.9)",s.fillText("33\u2153 RPM \xB7 RING BUFFER VARISPEED",G,140),s.fillStyle="#FFB259",s.fillText(`STOP ${Math.round($)} ms \xB7 START ${Math.round(z)} ms`,G,158);let Pe=de/5,_t=[E("slope",.55),E("subDrop",.45),E("lofi",.4)],Et=["SLOPE","SUB","LO-FI"],Mt=["#FF8800","#4ADE80","#9AA5AE"];for(let C=0;C<3;C++){let V=G+C*Pe;s.fillStyle="rgba(255,255,255,0.07)",s.fillRect(V,184,Pe-10,5),s.fillStyle=Mt[C],s.fillRect(V,184,(Pe-10)*p(_t[C]),5),s.fillStyle="rgba(168,160,150,0.72)",s.font='700 7px "JetBrains Mono", ui-monospace, monospace',s.fillText(Et[C],V,194)}W=requestAnimationFrame(ie)};return W=requestAnimationFrame(ie),u.disconnectGui=()=>{N=!1,cancelAnimationFrame(W),r.removeEventListener("wam-automation",D),g.removeEventListener("pointerup",f),g.removeEventListener("pointercancel",f),g.removeEventListener("lostpointercapture",f)},u}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{Ze as default};
